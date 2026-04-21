import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import {
  eventStore,
  visitorStore,
  WebsiteEventType,
} from '@gitroom/backend/api/routes/website-analytics.controller';

/**
 * Public (no-auth) controller for website pixel event ingestion.
 * External websites POST events here using only the org API key in the body.
 * Registered in NoAuthIntegrationsController / the public routes group.
 */
@ApiTags('Website Analytics Public')
@Controller('/website-analytics')
export class PublicWebsiteAnalyticsController {
  @Post('/event')
  @ApiOperation({ summary: 'Ingest a website tracking event (public, no auth)' })
  async ingestEvent(
    @Body()
    body: {
      apiKey: string;
      type: WebsiteEventType;
      visitorId?: string;
      url?: string;
      referrer?: string;
      metadata?: Record<string, any>;
    }
  ) {
    const orgId = body.apiKey;
    if (!orgId) return { ok: false, error: 'Missing apiKey' };

    if (!eventStore.has(orgId)) eventStore.set(orgId, []);
    if (!visitorStore.has(orgId)) visitorStore.set(orgId, new Set());

    const events = eventStore.get(orgId)!;
    const visitors = visitorStore.get(orgId)!;

    const isRepeat = body.visitorId ? visitors.has(body.visitorId) : false;
    if (body.visitorId) visitors.add(body.visitorId);

    events.push({
      type: body.type === 'page_view' && isRepeat ? 'repeat_visit' : body.type,
      orgId,
      visitorId: body.visitorId,
      url: body.url,
      referrer: body.referrer,
      timestamp: new Date(),
      metadata: body.metadata,
    });

    return { ok: true };
  }
}
