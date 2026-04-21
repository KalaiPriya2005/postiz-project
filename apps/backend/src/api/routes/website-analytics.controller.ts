import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { Organization } from '@prisma/client';
import { IntegrationService } from '@gitroom/nestjs-libraries/database/prisma/integrations/integration.service';

// ─── In-memory event store (per-org) ─────────────────────────────────────────
// In production this should be replaced with TimescaleDB / ClickHouse / Redis
// aggregation. For the current phase these stores reset on server restart.

export type WebsiteEventType =
  | 'page_view'
  | 'repeat_visit'
  | 'lead_form'
  | 'proposal_request'
  | 'payment_conversion';

interface WebsiteEvent {
  type: WebsiteEventType;
  orgId: string;
  visitorId?: string;
  url?: string;
  referrer?: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// orgId → events[]
export const eventStore = new Map<string, WebsiteEvent[]>();

// orgId → Set of visitorIds (for repeat-visit detection)
export const visitorStore = new Map<string, Set<string>>();

function getOrgEvents(orgId: string): WebsiteEvent[] {
  if (!eventStore.has(orgId)) eventStore.set(orgId, []);
  return eventStore.get(orgId)!;
}

function getOrgVisitors(orgId: string): Set<string> {
  if (!visitorStore.has(orgId)) visitorStore.set(orgId, new Set());
  return visitorStore.get(orgId)!;
}

function countType(events: WebsiteEvent[], type: WebsiteEventType): number {
  return events.filter((e) => e.type === type).length;
}

// ─── Controller ───────────────────────────────────────────────────────────────

@ApiTags('Website Analytics')
@Controller('/website-analytics')
export class WebsiteAnalyticsController {
  constructor(private _integrationService: IntegrationService) {}

  // POST /event is handled by PublicWebsiteAnalyticsController (no auth required)
  // so external websites can fire pixel events without a session token.
  /**
   * GET /website-analytics/metrics
   * Returns aggregated website metrics for the authenticated organization,
   * already mapped to the 5 funnel-relevant counters.
   */
  @Get('/metrics')
  @ApiOperation({ summary: 'Get website-centric analytics metrics combined with social stats' })
  async getMetrics(@GetOrgFromRequest() org: Organization) {
    const events = getOrgEvents(org.id);

    // ─── Website Metrics ───
    const websiteVisitors = countType(events, 'page_view') + countType(events, 'repeat_visit');
    const repeatVisitors = countType(events, 'repeat_visit');
    const leadForms = countType(events, 'lead_form');
    const proposalRequests = countType(events, 'proposal_request');
    const paymentConversions = countType(events, 'payment_conversion');

    // ─── Social Media Metrics ───
    let socialImpressions = 0;
    let socialEngagement = 0;

    try {
      const integrations = (await this._integrationService.getIntegrationsList(org.id)).filter(f => f.type === 'social');
      const allAnalyticsPromises = integrations.map(i => this._integrationService.checkAnalytics(org, i.id, '30'));
      const allAnalyticsData = await Promise.all(allAnalyticsPromises);

      for (const channelData of allAnalyticsData) {
        for (const metric of channelData) {
          const totalValue = metric.data.reduce((sum, d) => sum + (parseInt(d.total) || 0), 0);
          const label = metric.label.toUpperCase();

          if (label.includes('IMPRESSION')) {
            socialImpressions += totalValue;
          } else {
            // Treat LIKES, REPLIES, RETWEETS, etc. as engagement/attention
            socialEngagement += totalValue;
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch social analytics:', err);
    }

    // ─── Aggregate into Funnel ───
    const totalAwareness = websiteVisitors + socialImpressions;
    const totalAttention = repeatVisitors + socialEngagement;

    // Retention: customers who converted AND returned
    const retentionCount = Math.min(repeatVisitors, paymentConversions);

    return {
      raw: {
        websiteVisitors,
        repeatVisitors,
        socialImpressions,
        socialEngagement,
        leadFormSubmissions: leadForms,
        proposalRequests,
        paymentConversions,
      },
      funnelStages: [
        {
          id: 'awareness',
          label: 'Awareness',
          description: 'Total brand reach — Social impressions + Website visitors',
          value: totalAwareness,
          metrics: [
            { name: 'Website Visitors', value: websiteVisitors },
            { name: 'Social Impressions', value: socialImpressions },
            { name: 'Unique Sessions', value: Math.max(0, websiteVisitors - repeatVisitors) },
          ],
        },
        {
          id: 'attention',
          label: 'Attention',
          description: 'Active engagement — Social interactions + Return visits',
          value: totalAttention,
          metrics: [
            { name: 'Repeat Visitors', value: repeatVisitors },
            { name: 'Social Engagement', value: socialEngagement },
            { name: 'Return Rate', value: websiteVisitors > 0 ? Math.round((repeatVisitors / websiteVisitors) * 100) : 0, suffix: '%' },
          ],
        },
        {
          id: 'acquisition_l1',
          label: 'Acquisition L1',
          description: 'Visitors who submitted a lead form — expressing intent',
          value: leadForms,
          metrics: [
            { name: 'Lead Forms', value: leadForms },
            { name: 'Form Conv. Rate', value: websiteVisitors > 0 ? Math.round((leadForms / websiteVisitors) * 100) : 0, suffix: '%' },
            { name: 'New Leads', value: leadForms },
          ],
        },
        {
          id: 'acquisition_l2',
          label: 'Acquisition L2',
          description: 'Leads who requested a proposal — high purchase intent',
          value: proposalRequests,
          metrics: [
            { name: 'Proposal Requests', value: proposalRequests },
            { name: 'Lead → Proposal', value: leadForms > 0 ? Math.round((proposalRequests / leadForms) * 100) : 0, suffix: '%' },
            { name: 'Hot Prospects', value: proposalRequests },
          ],
        },
        {
          id: 'acquisition_l3',
          label: 'Acquisition L3',
          description: 'Prospects who completed a payment — became customers',
          value: paymentConversions,
          metrics: [
            { name: 'Conversions', value: paymentConversions },
            { name: 'Close Rate', value: proposalRequests > 0 ? Math.round((paymentConversions / proposalRequests) * 100) : 0, suffix: '%' },
            { name: 'Revenue Events', value: paymentConversions },
          ],
        },
        {
          id: 'retention',
          label: 'Retention',
          description: 'Customers who returned to the site after converting',
          value: retentionCount,
          metrics: [
            { name: 'Retained Customers', value: retentionCount },
            { name: 'Retention Rate', value: paymentConversions > 0 ? Math.round((retentionCount / paymentConversions) * 100) : 0, suffix: '%' },
            { name: 'Churned', value: Math.max(0, paymentConversions - retentionCount) },
          ],
        },
      ],
    };
  }

  /**
   * GET /website-analytics/snippet
   * Returns the embeddable JS tracking snippet for the organization.
   */
  @Get('/snippet')
  @ApiOperation({ summary: 'Get the JS tracking snippet for this org' })
  async getSnippet(@GetOrgFromRequest() org: Organization) {
    const apiKey = org.apiKey || org.id;
    const baseUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000';

    const snippet = `<!-- Aram Analytics Website Tracker -->
<script>
(function(){
  var AA_KEY = '${apiKey}';
  var AA_URL = '${baseUrl}/website-analytics/event';
  var vid = localStorage.getItem('_aa_vid');
  if(!vid){ vid = Math.random().toString(36).slice(2)+Date.now(); localStorage.setItem('_aa_vid', vid); }
  function track(type, meta){
    fetch(AA_URL, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ apiKey: AA_KEY, type: type, visitorId: vid,
        url: location.href, referrer: document.referrer, metadata: meta||{} })
    }).catch(function(){});
  }
  // Auto page-view
  track('page_view');
  // Expose helpers for manual event firing
  window.AramAnalytics = {
    trackLeadForm: function(meta){ track('lead_form', meta); },
    trackProposalRequest: function(meta){ track('proposal_request', meta); },
    trackPayment: function(meta){ track('payment_conversion', meta); }
  };
})();
</script>`;

    return { snippet, apiKey };
  }
}
