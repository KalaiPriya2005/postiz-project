'use client';

import React, { useCallback, useState } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR from 'swr';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubMetric {
  name: string;
  value: number;
  prefix?: string;
  suffix?: string;
}

interface FunnelStage {
  id: string;
  label: string;
  description: string;
  value: number;
  metrics: SubMetric[];
}

interface WebsiteRawMetrics {
  websiteVisitors: number;
  repeatVisitors: number;
  socialImpressions: number;
  socialEngagement: number;
  leadFormSubmissions: number;
  proposalRequests: number;
  paymentConversions: number;
}

interface WebsiteMetricsResponse {
  raw: WebsiteRawMetrics;
  funnelStages: FunnelStage[];
}

// ─── Default zero fallback ────────────────────────────────────────────────────

const DEFAULT_STAGES: FunnelStage[] = [
  {
    id: 'awareness',
    label: 'Awareness',
    description: 'Total brand reach — Social impressions + Website visitors',
    value: 0,
    metrics: [
      { name: 'Website Visitors', value: 0 },
      { name: 'Social Impressions', value: 0 },
      { name: 'Unique Sessions', value: 0 },
    ],
  },
  {
    id: 'attention',
    label: 'Attention',
    description: 'Active engagement — Social interactions + Return visits',
    value: 0,
    metrics: [
      { name: 'Repeat Visitors', value: 0 },
      { name: 'Social Engagement', value: 0 },
      { name: 'Return Rate', value: 0, suffix: '%' },
    ],
  },
  {
    id: 'acquisition_l1',
    label: 'Acquisition L1',
    description: 'Visitors who submitted a lead form — expressing intent',
    value: 0,
    metrics: [
      { name: 'Lead Forms', value: 0 },
      { name: 'Form Conv. Rate', value: 0, suffix: '%' },
      { name: 'New Leads', value: 0 },
    ],
  },
  {
    id: 'acquisition_l2',
    label: 'Acquisition L2',
    description: 'Leads who requested a proposal — high purchase intent',
    value: 0,
    metrics: [
      { name: 'Proposal Requests', value: 0 },
      { name: 'Lead → Proposal', value: 0, suffix: '%' },
      { name: 'Hot Prospects', value: 0 },
    ],
  },
  {
    id: 'acquisition_l3',
    label: 'Acquisition L3',
    description: 'Prospects who completed a payment — became customers',
    value: 0,
    metrics: [
      { name: 'Conversions', value: 0 },
      { name: 'Close Rate', value: 0, suffix: '%' },
      { name: 'Revenue Events', value: 0 },
    ],
  },
  {
    id: 'retention',
    label: 'Retention',
    description: 'Customers who returned to the site after converting',
    value: 0,
    metrics: [
      { name: 'Retained Customers', value: 0 },
      { name: 'Retention Rate', value: 0, suffix: '%' },
      { name: 'Churned', value: 0 },
    ],
  },
];

const DEFAULT_RAW: WebsiteRawMetrics = {
  websiteVisitors: 0,
  repeatVisitors: 0,
  socialImpressions: 0,
  socialEngagement: 0,
  leadFormSubmissions: 0,
  proposalRequests: 0,
  paymentConversions: 0,
};

// ─── Theme / colour palette ───────────────────────────────────────────────────

const STAGE_THEMES = [
  { gradient: 'from-blue-600 to-blue-500',     bg: 'bg-blue-500/10',    text: 'text-blue-400',    badge: 'bg-blue-500/15 text-blue-300',    border: 'border-blue-500/20' },
  { gradient: 'from-violet-600 to-violet-500', bg: 'bg-violet-500/10',  text: 'text-violet-400',  badge: 'bg-violet-500/15 text-violet-300', border: 'border-violet-500/20' },
  { gradient: 'from-emerald-600 to-emerald-500', bg: 'bg-emerald-500/10', text: 'text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300', border: 'border-emerald-500/20' },
  { gradient: 'from-amber-600 to-amber-500',   bg: 'bg-amber-500/10',   text: 'text-amber-400',   badge: 'bg-amber-500/15 text-amber-300',   border: 'border-amber-500/20' },
  { gradient: 'from-rose-600 to-rose-500',     bg: 'bg-rose-500/10',    text: 'text-rose-400',    badge: 'bg-rose-500/15 text-rose-300',    border: 'border-rose-500/20' },
  { gradient: 'from-cyan-600 to-cyan-500',     bg: 'bg-cyan-500/10',    text: 'text-cyan-400',    badge: 'bg-cyan-500/15 text-cyan-300',    border: 'border-cyan-500/20' },
];

const CLIP_PATHS = [
  'polygon(0% 0%,   100% 5%,  100% 95%, 0% 100%)',
  'polygon(0% 5%,   100% 10%, 100% 90%, 0% 95%)',
  'polygon(0% 10%,  100% 16%, 100% 84%, 0% 90%)',
  'polygon(0% 16%,  100% 22%, 100% 78%, 0% 84%)',
  'polygon(0% 22%,  100% 28%, 100% 72%, 0% 78%)',
  'polygon(0% 28%,  100% 34%, 100% 66%, 0% 72%)',
];

// ─── Website metric icons ────────────────────────────────────────────────────

const WebMetricIcons: Record<string, React.ReactNode> = {
  socialImpressions: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  socialEngagement: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  websiteVisitors: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 004 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
    </svg>
  ),
  repeatVisitors: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  leadFormSubmissions: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  proposalRequests: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
    </svg>
  ),
  paymentConversions: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
};

const WEB_METRIC_META = [
  { key: 'socialImpressions',   label: 'Social Impressions',   color: 'from-blue-500/20 to-blue-600/10',   text: 'text-blue-400',   border: 'border-blue-500/20',   funnelStage: 'Awareness' },
  { key: 'socialEngagement',    label: 'Social Engagement',    color: 'from-purple-500/20 to-purple-600/10', text: 'text-purple-400', border: 'border-purple-500/20', funnelStage: 'Attention' },
  { key: 'websiteVisitors',     label: 'Website Visitors',     color: 'from-cyan-500/20 to-cyan-600/10',   text: 'text-cyan-400',   border: 'border-cyan-500/20',   funnelStage: 'Awareness' },
  { key: 'repeatVisitors',      label: 'Repeat Visitors',      color: 'from-violet-500/20 to-violet-600/10', text: 'text-violet-400', border: 'border-violet-500/20', funnelStage: 'Attention' },
  { key: 'leadFormSubmissions', label: 'Lead Form Submissions', color: 'from-emerald-500/20 to-emerald-600/10', text: 'text-emerald-400', border: 'border-emerald-500/20', funnelStage: 'Acq L1' },
  { key: 'proposalRequests',    label: 'Proposal Requests',    color: 'from-amber-500/20 to-amber-600/10', text: 'text-amber-400',  border: 'border-amber-500/20',  funnelStage: 'Acq L2' },
  { key: 'paymentConversions',  label: 'Payment Conversions',  color: 'from-rose-500/20 to-rose-600/10',   text: 'text-rose-400',   border: 'border-rose-500/20',   funnelStage: 'Acq L3' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n);

function conversionPct(current: number, previous: number): string {
  if (previous === 0) return '0%';
  return Math.round((current / previous) * 100) + '%';
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const FunnelChart = ({ stages }: { stages: FunnelStage[] }) => (
  <div className="min-w-[900px] h-[320px] flex gap-[3px]">
    {stages.map((stage, i) => {
      const theme = STAGE_THEMES[i];
      const prevValue = stages[i - 1]?.value ?? stage.value;
      const pct = conversionPct(stage.value, prevValue);
      return (
        <div
          key={stage.id}
          className={`flex-1 flex flex-col items-center justify-center text-white bg-gradient-to-r ${theme.gradient} group hover:brightness-110 transition-all cursor-default`}
          style={{ clipPath: CLIP_PATHS[i] }}
        >
          <div className="flex flex-col items-center justify-center w-full px-2 text-center group-hover:scale-105 transition-transform duration-300">
            <span className="text-[11px] font-[800] uppercase tracking-[0.15em] mb-1 opacity-80 drop-shadow">
              {stage.label}
            </span>
            <span className="text-[28px] font-[900] leading-none mb-1.5 drop-shadow-lg">
              {fmt(stage.value)}
            </span>
            <span className="text-[11px] font-[700] bg-black/25 px-2.5 py-[2px] rounded-full backdrop-blur-sm border border-white/10">
              {i === 0 ? '100%' : pct}
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

const StageCard = ({ stage, index, prevValue }: { stage: FunnelStage; index: number; prevValue: number }) => {
  const theme = STAGE_THEMES[index];
  const pct = index === 0 ? '100%' : conversionPct(stage.value, prevValue);
  return (
    <div className={`bg-[#1a1a1a] border ${theme.border} rounded-[16px] p-[20px] flex flex-col gap-[14px] hover:border-opacity-60 transition-all`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-[10px] ${theme.bg} flex items-center justify-center`}>
            <span className={`text-[14px] font-[800] ${theme.text}`}>{index + 1}</span>
          </div>
          <div>
            <h4 className="text-[15px] font-[700] text-white leading-tight">{stage.label}</h4>
            <p className="text-[11px] text-textItemBlur leading-snug mt-[2px]">{stage.description}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[22px] font-[900] text-white">{fmt(stage.value)}</span>
          <span className={`block text-[12px] font-[700] ${theme.text}`}>{pct}</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[10px]">
        {stage.metrics.map((m) => (
          <div key={m.name} className="bg-newBgColor rounded-[10px] p-[12px]">
            <span className="text-[11px] text-textItemBlur font-[500] block mb-[4px] truncate">{m.name}</span>
            <span className="text-[16px] font-[800] text-white">
              {m.prefix || ''}{fmt(m.value)}{m.suffix || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Website Metrics Bar ──────────────────────────────────────────────────────

const WebsiteMetricsBar = ({ raw }: { raw: WebsiteRawMetrics }) => (
  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-[12px]">
    {WEB_METRIC_META.map(({ key, label, color, text, border, funnelStage }) => {
      const value = (raw as any)[key] as number;
      return (
        <div key={key} className={`relative bg-gradient-to-br ${color} border ${border} rounded-[14px] p-[16px] flex flex-col gap-[6px] overflow-hidden`}>
          <div className="flex items-center justify-between mb-1">
            <span className={`${text}`}>{WebMetricIcons[key]}</span>
            <span className={`text-[9px] font-[700] uppercase tracking-wider ${text} bg-black/20 px-2 py-[2px] rounded-full`}>
              → {funnelStage}
            </span>
          </div>
          <span className="text-[26px] font-[900] text-white leading-none">{fmt(value)}</span>
          <span className="text-[11px] text-textItemBlur font-[500] leading-snug">{label}</span>
        </div>
      );
    })}
  </div>
);

// ─── Tracking Snippet Panel ───────────────────────────────────────────────────

const SnippetPanel = ({ fetch }: { fetch: any }) => {
  const [snippet, setSnippet] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadSnippet = useCallback(async () => {
    setLoading(true);
    try {
      const res = await (await fetch('/website-analytics/snippet')).json();
      setSnippet(res.snippet);
      setApiKey(res.apiKey);
    } catch (e) {
      setSnippet('// Could not load snippet — ensure backend is running.');
    }
    setLoading(false);
  }, [fetch]);

  const copySnippet = useCallback(() => {
    if (!snippet) return;
    navigator.clipboard.writeText(snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [snippet]);

  return (
    <div className="bg-[#111] border border-tableBorder rounded-[20px] p-[24px] flex flex-col gap-[20px]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-emerald-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-[700] text-white">Website Tracking Snippet</h3>
            <p className="text-[12px] text-textItemBlur">Paste this script into your website's &lt;head&gt; to start tracking</p>
          </div>
        </div>
        {!snippet ? (
          <button
            id="btn-load-snippet"
            onClick={loadSnippet}
            disabled={loading}
            className="px-[16px] py-[8px] bg-emerald-600 hover:bg-emerald-500 text-white text-[13px] font-[600] rounded-[10px] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : null}
            {loading ? 'Generating…' : 'Generate Snippet'}
          </button>
        ) : (
          <button
            id="btn-copy-snippet"
            onClick={copySnippet}
            className={`px-[16px] py-[8px] text-[13px] font-[600] rounded-[10px] transition-all flex items-center gap-2 ${
              copied ? 'bg-green-600 text-white' : 'bg-white/10 hover:bg-white/15 text-white'
            }`}
          >
            {copied ? (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                Copy Snippet
              </>
            )}
          </button>
        )}
      </div>

      {/* Snippet code block */}
      {snippet && (
        <pre className="bg-[#0a0a0a] border border-tableBorder rounded-[12px] p-[16px] text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
          {snippet}
        </pre>
      )}

      {/* Manual event helpers info */}
      {snippet && (
        <div className="flex flex-col gap-[8px]">
          <p className="text-[12px] font-[600] text-textItemBlur uppercase tracking-wider">Manual Event Tracking</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-[8px]">
            {[
              { fn: 'AramAnalytics.trackLeadForm()', label: 'Lead Form Submit', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { fn: 'AramAnalytics.trackProposalRequest()', label: 'Proposal Request', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
              { fn: 'AramAnalytics.trackPayment()', label: 'Payment Conversion', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
            ].map(({ fn, label, color }) => (
              <div key={fn} className={`border rounded-[10px] p-[10px] ${color}`}>
                <p className="text-[10px] font-[600] uppercase tracking-wider opacity-70 mb-[4px]">{label}</p>
                <code className="text-[11px] font-mono break-all">{fn}</code>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info banner (before snippet loaded) */}
      {!snippet && !loading && (
        <div className="flex items-start gap-3 bg-blue-500/5 border border-blue-500/20 rounded-[12px] p-[14px]">
          <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-[1px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-[13px] text-white font-[600] mb-1">How it works</p>
            <ul className="text-[12px] text-textItemBlur space-y-1 list-disc list-inside">
              <li>The snippet auto-tracks every <strong className="text-white">page view</strong> and <strong className="text-white">repeat visit</strong></li>
              <li>Call <code className="text-emerald-400 text-[11px]">AramAnalytics.trackLeadForm()</code> on form submits</li>
              <li>Call <code className="text-amber-400 text-[11px]">AramAnalytics.trackProposalRequest()</code> on proposal clicks</li>
              <li>Call <code className="text-rose-400 text-[11px]">AramAnalytics.trackPayment()</code> on checkout success</li>
              <li>All data feeds directly into the Pirate Funnel above</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

export const GrowthAnalyticsComponent = () => {
  const t = useT();
  const fetch = useFetch();

  // Load website metrics (which include funnel stages already mapped)
  const loadWebsiteMetrics = useCallback(async (): Promise<WebsiteMetricsResponse> => {
    try {
      const res = await (await fetch('/website-analytics/metrics')).json();
      if (res?.funnelStages?.length) return res as WebsiteMetricsResponse;
    } catch (e) { /* fall through */ }
    return { raw: DEFAULT_RAW, funnelStages: DEFAULT_STAGES };
  }, [fetch]);

  const { data: websiteData } = useSWR('website-metrics', loadWebsiteMetrics, {
    revalidateOnFocus: false,
    refreshInterval: 30_000, // Refresh every 30 s
  });

  const funnelData  = websiteData?.funnelStages ?? DEFAULT_STAGES;
  const rawMetrics  = websiteData?.raw ?? DEFAULT_RAW;
  const isZeroData  = funnelData.every((s) => s.value === 0);

  return (
    <div className="flex-1 flex flex-col p-[32px] gap-[32px] overflow-y-auto">

      {/* ── Page header ── */}
      <section className="flex flex-col gap-[6px]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <h1 className="text-[28px] font-[800] text-white leading-tight">
              {t('growth_analytics_title', 'Growth Analytics')}
            </h1>
            <p className="text-textItemBlur text-[14px]">
              {t('growth_analytics_subtitle', 'Website-centric pirate funnel — every social touchpoint drives users to your website.')}
            </p>
          </div>
        </div>
      </section>

      {/* ── Website Metrics Overview ── */}
      <section className="flex flex-col gap-[12px] animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-textItemBlur" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 004 0 2 2 0 012-2h1.064" />
          </svg>
          <h2 className="text-[16px] font-[700] text-white">Website Metrics</h2>
          <span className="ml-auto text-[11px] text-textItemBlur bg-white/5 px-2 py-[2px] rounded-full">Feeds Pirate Funnel ↓</span>
        </div>
        <WebsiteMetricsBar raw={rawMetrics} />
      </section>

      {/* ── Pirate Funnel Visualisation ── */}
      <section className="flex flex-col gap-[12px] animate-in fade-in slide-in-from-bottom-3 duration-500">
        <div className="flex items-center gap-2 mb-1">
          <svg className="w-4 h-4 text-textItemBlur" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707L14 14v5l-4 2v-7L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <h2 className="text-[16px] font-[700] text-white">Conversion Funnel</h2>
        </div>
        <div className="bg-[#1a1a1a] border border-tableBorder rounded-[20px] p-[24px] overflow-x-auto shadow-xl">
          <FunnelChart stages={funnelData} />
          {isZeroData && (
            <div className="mt-6 flex items-center justify-center gap-2 text-[13px] text-textItemBlur italic">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              No analytics data available yet. Install the tracking snippet on your website to start collecting funnel metrics.
            </div>
          )}
        </div>
      </section>

      {/* ── Stage breakdown cards ── */}
      <section className="flex flex-col gap-[12px] animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
        <h2 className="text-[16px] font-[700] text-white flex items-center gap-2">
          <svg className="w-4 h-4 text-textItemBlur" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Stage Breakdown
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">
          {funnelData.map((stage, i) => (
            <StageCard
              key={stage.id}
              stage={stage}
              index={i}
              prevValue={funnelData[i - 1]?.value ?? stage.value}
            />
          ))}
        </div>
      </section>

      {/* ── Tracking Snippet ── */}
      <section className="flex flex-col gap-[12px] animate-in fade-in slide-in-from-bottom-5 duration-500 delay-200">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-textItemBlur" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <h2 className="text-[16px] font-[700] text-white">Website Tracking Setup</h2>
        </div>
        <SnippetPanel fetch={fetch} />
      </section>

    </div>
  );
};
