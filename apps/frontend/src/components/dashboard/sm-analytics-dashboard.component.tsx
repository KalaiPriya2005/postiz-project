'use client';

import React, { useMemo } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { ChartSocial } from '@gitroom/frontend/components/analytics/chart-social';
import clsx from 'clsx';
import { BestTimeHeatmap } from '@gitroom/frontend/components/analytics/best-time-heatmap.component';
import { postPerformanceMockData } from '@gitroom/frontend/components/platform-analytics/post-mock-data';
import { SVGLine } from '@gitroom/frontend/components/ui/svg-line';

interface Metric {
    label: string;
    value: string;
    change: number;
    icon: string;
}

interface ChartData {
    date: string;
    value: number;
}

interface Chart {
    label: string;
    type: 'line' | 'bar';
    data: ChartData[];
}

interface PlatformAnalytics {
    platform: string;
    metrics: Metric[];
    charts: Chart[];
}

const PlatformIcon = ({ platform }: { platform: string }) => {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return (
                <svg className="w-6 h-6 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg className="w-6 h-6 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
            );
        case 'youtube':
            return (
                <svg className="w-6 h-6 text-[#FF0000]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
            );
        case 'instagram':
            return (
                <svg className="w-6 h-6 text-[#E4405F]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12c0 3.26.015 3.667.072 4.947.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.984 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.079 1.335 20.667.935 19.87.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838c3.403 0 6.162 2.759 6.162 6.162s-2.759 6.162-6.162 6.162-6.162-2.759-6.162-6.162 2.759-6.162 6.162-6.162zM12 16c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.645-1.44-1.44s.645-1.44 1.44-1.44c.794 0 1.44.645 1.44 1.44z" />
                </svg>
            );
        default:
            return null;
    }
};

const MetricCard = ({ metric, platform }: { metric: Metric, platform: string }) => {
    return (
        <div className="bg-newBgColorInner/40 backdrop-blur-md border border-tableBorder rounded-[16px] p-[20px] flex flex-col gap-[16px] hover:border-buttonActive/40 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[60px] h-[60px] bg-buttonActive/5 rounded-bl-[40px] -mr-[10px] -mt-[10px] transition-transform group-hover:scale-110" />
            <div className="flex items-center justify-between relative z-10">
                <div className="flex flex-col gap-1">
                    <span className="text-textItemBlur text-[13px] font-[600] uppercase tracking-wider">{metric.label}</span>
                    <span className="text-buttonActive/60 text-[11px] font-[700] uppercase">{platform}</span>
                </div>
                <div className="p-[8px] rounded-[10px] bg-buttonActive/10 text-buttonActive group-hover:bg-buttonActive group-hover:text-white transition-all">
                    <PlatformIcon platform={platform} />
                </div>
            </div>
            <div className="flex items-end justify-between relative z-10">
                <span className="text-[32px] font-[800] text-newTextColor tracking-tight">{metric.value}</span>
                <div className={clsx(
                    "flex items-center gap-[4px] px-[10px] py-[4px] rounded-full text-[12px] font-[700] shadow-sm",
                    metric.change >= 0 ? "text-emerald-400 bg-emerald-400/10 border border-emerald-400/20" : "text-rose-400 bg-rose-400/10 border border-rose-400/20"
                )}>
                    {metric.change >= 0 ? '↑' : '↓'} {Math.abs(metric.change)}%
                </div>
            </div>
        </div>
    );
};

export const SMAnalyticsDashboardComponent = () => {
    const t = useT();
    const fetch = useFetch();

    const { data: platformsData, isLoading: isPlatformsLoading } = useSWR('/analytics/platforms', (url) => fetch(url).then(res => res.json()), {
        revalidateOnFocus: false,
        dedupingInterval: 60000
    });

    const { data: bestTimeData, isLoading: isBestTimeLoading } = useSWR('/analytics/best-time', (url) => fetch(url).then(res => res.json()), {
        revalidateOnFocus: false,
        dedupingInterval: 60000
    });

    const isLoading = isPlatformsLoading || isBestTimeLoading;

    // Aggregate data for structured sections
    const engagementCharts = useMemo(() => {
        return platformsData?.flatMap((p: PlatformAnalytics) =>
            p.charts.map(c => ({ ...c, platform: p.platform }))
        ) || [];
    }, [platformsData]);

    const platformMetrics = useMemo(() => {
        return platformsData?.flatMap((p: PlatformAnalytics) =>
            p.metrics.map(m => ({ ...m, platform: p.platform }))
        ) || [];
    }, [platformsData]);

    // Mock data for Best Time if needed
    const finalBestTimeData = useMemo(() => {
        if (bestTimeData && bestTimeData.heatmap?.length > 0) return bestTimeData;

        // Generate mock data as per requirements
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const mockHeatmap = [];
        for (let d = 0; d < 7; d++) {
            for (let h = 0; h < 24; h++) {
                // Peek mid-week and evening
                const dayWeight = (d >= 1 && d <= 5) ? 0.7 : 0.3;
                const hourWeight = (h >= 17 && h <= 21) ? 0.9 : (h >= 9 && h <= 12 ? 0.5 : 0.1);
                mockHeatmap.push({
                    day: days[d],
                    dayIndex: d,
                    hour: h,
                    value: Math.min(1, (dayWeight + hourWeight) / 2 + Math.random() * 0.15)
                });
            }
        }

        return {
            heatmap: mockHeatmap,
            bestSlots: [
                { day: 'Wednesday', hour: '7 PM', score: 0.95 },
                { day: 'Friday', hour: '6 PM', score: 0.88 },
                { day: 'Sunday', hour: '5 PM', score: 0.82 }
            ],
            summary: {
                bestDay: 'Wednesday',
                bestHour: '7 PM'
            }
        };
    }, [bestTimeData]);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center bg-newBgLineColor/10 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-16 h-16">
                        <div className="absolute top-0 left-0 w-full h-full border-4 border-buttonActive/20 rounded-full animate-pulse"></div>
                        <div className="absolute top-0 left-0 w-full h-full border-t-4 border-buttonActive rounded-full animate-spin"></div>
                    </div>
                    <span className="text-buttonActive font-bold animate-pulse uppercase tracking-[0.2em] text-[12px]">Analyzing Data...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[64px] overflow-y-auto bg-gradient-to-b from-newBgLineColor/20 to-transparent">
            {/* Header Section */}
            <header className="flex flex-col gap-[12px] relative">
                <div className="absolute -left-[32px] top-0 bottom-0 w-[4px] bg-gradient-to-b from-buttonActive to-transparent rounded-r-full" />
                <h1 className="text-[42px] font-[900] tracking-tight text-white leading-tight">
                    {t('sm_analytics_dashboard', 'Social Media Analytics')}
                </h1>
                <p className="text-textItemBlur text-[20px] max-w-2xl font-[500] leading-relaxed">
                    {t('sm_analytics_subtitle', 'Comprehensive intelligence and engagement patterns across your digital presence.')}
                </p>
            </header>

            {/* Engagement Charts Section */}
            <section className="flex flex-col gap-[32px]">
                <div className="flex items-center justify-between border-b border-tableBorder pb-[20px]">
                    <div className="flex items-center gap-[16px]">
                        <div className="p-3 bg-purple-500/10 rounded-xl">
                            <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                            </svg>
                        </div>
                        <h2 className="text-[26px] font-[800] text-white tracking-tight">{t('engagement_charts', 'Engagement Charts')}</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-[24px]">
                    {engagementCharts.length > 0 ? engagementCharts.map((chart: any, i: number) => (
                        <div key={i} className="bg-newBgColorInner/60 border border-tableBorder rounded-[20px] p-[28px] flex flex-col gap-[24px] h-[380px] hover:shadow-2xl hover:bg-newBgColorInner transition-all group">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col">
                                    <h3 className="text-[17px] font-[700] text-white">{chart.label}</h3>
                                    <span className="text-buttonActive/60 text-[11px] font-[800] uppercase tracking-widest">{chart.platform}</span>
                                </div>
                                <div className="opacity-40 group-hover:opacity-100 transition-opacity">
                                    <PlatformIcon platform={chart.platform} />
                                </div>
                            </div>
                            <div className="flex-1 min-h-0 relative">
                                <ChartSocial
                                    data={chart.data.map((d: any) => ({ date: d.date, total: d.value }))}
                                    color={i % 3 === 0 ? 'purple' : (i % 3 === 1 ? 'blue' : 'green')}
                                />
                            </div>
                        </div>
                    )) : (
                        <div className="col-span-full py-[100px] text-center bg-newBgColorInner/20 rounded-[20px] border border-dashed border-tableBorder">
                            <p className="text-textItemBlur text-[18px]">No engagement charts available yet.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Platform Performance Section */}
            <section className="flex flex-col gap-[32px]">
                <div className="flex items-center justify-between border-b border-tableBorder pb-[20px]">
                    <div className="flex items-center gap-[16px]">
                        <div className="p-3 bg-blue-500/10 rounded-xl">
                            <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h2 className="text-[26px] font-[800] text-white tracking-tight">{t('platform_performance', 'Platform Performance')}</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[24px]">
                    {platformMetrics.length > 0 ? platformMetrics.map((m: any, i: number) => (
                        <MetricCard key={i} metric={m} platform={m.platform} />
                    )) : (
                        <div className="col-span-full py-[60px] text-center bg-newBgColorInner/20 rounded-[20px] border border-dashed border-tableBorder">
                            <p className="text-textItemBlur text-[18px]">Connecting performance data...</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Best Time To Post Section (New Widget) */}
            <section className="flex flex-col gap-[32px] mb-[40px]">
                <div className="flex items-center justify-between border-b border-tableBorder pb-[20px]">
                    <div className="flex items-center gap-[16px]">
                        <div className="p-3 bg-buttonActive/10 rounded-xl">
                            <svg className="w-6 h-6 text-buttonActive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h2 className="text-[26px] font-[800] text-white tracking-tight">
                            {t('best_time_to_post', 'Best Time To Post')}
                        </h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-[32px]">
                    <div className="xl:col-span-2 bg-newBgColorInner/60 backdrop-blur-xl border border-tableBorder rounded-[24px] p-[32px] flex flex-col gap-[24px] shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <h3 className="text-[18px] font-[700] text-white">{t('engagement_heatmap', 'Engagement Heatmap')}</h3>
                                <p className="text-textItemBlur text-[14px]">Distribution of interaction intensity across the week</p>
                            </div>
                            <span className="text-[12px] text-buttonActive bg-buttonActive/10 px-4 py-1.5 rounded-full uppercase font-[800] tracking-widest">{t('weekly_view', 'Weekly View')}</span>
                        </div>
                        <BestTimeHeatmap data={finalBestTimeData.heatmap} />
                    </div>

                    <div className="bg-newBgColorInner/60 backdrop-blur-xl border border-tableBorder rounded-[24px] p-[32px] flex flex-col gap-[32px] shadow-2xl relative overflow-hidden">
                        <div className="absolute -right-20 -top-20 w-[200px] h-[200px] bg-buttonActive/10 rounded-full blur-[80px]" />

                        <div className="relative z-10">
                            <h3 className="text-[18px] font-[700] text-white mb-1">{t('recommended_times', 'Best Posting Times')}</h3>
                            <p className="text-textItemBlur text-[14px]">Optimal windows for maximum reach</p>
                        </div>

                        <div className="flex flex-col gap-[20px] relative z-10">
                            {finalBestTimeData.bestSlots.map((slot: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-[18px] p-[20px] rounded-[18px] bg-white/[0.03] border border-white/[0.05] hover:border-buttonActive/40 hover:bg-white/[0.05] transition-all cursor-default group backdrop-blur-md">
                                    <div className="w-[52px] h-[52px] rounded-2xl bg-gradient-to-br from-buttonActive/20 to-buttonActive/5 text-buttonActive flex items-center justify-center font-[800] text-[20px] group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(var(--buttonActive-rgb),0.3)] transition-all">
                                        {idx === 0 ? '🏆' : idx + 1}
                                    </div>
                                    <div className="flex flex-col flex-1">
                                        <span className="text-white font-[750] text-[17px]">{slot.day} – {slot.hour}</span>
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-buttonActive/50 to-buttonActive rounded-full"
                                                    style={{ width: `${(slot.score || 0) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-[12px] text-textItemBlur font-[700] min-w-[35px]">{((slot.score || 0) * 100).toFixed(0)}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-auto p-[20px] rounded-[16px] bg-buttonActive/10 border border-buttonActive/20 text-center relative z-10 group cursor-help">
                            <span className="text-[14px] text-buttonActive font-[600] leading-relaxed block group-hover:scale-[1.02] transition-transform">
                                {finalBestTimeData.summary ? t('best_time_summary', {
                                    defaultValue: `Overall: ${finalBestTimeData.summary.bestDay} around ${finalBestTimeData.summary.bestHour} is currently your highest performing slot.`,
                                    day: finalBestTimeData.summary.bestDay,
                                    hour: finalBestTimeData.summary.bestHour
                                }) : 'Wednesday around 7 PM is currently your highest performing slot.'}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
            {/* Post Analytics Section (New Widget) */}
            <section className="flex flex-col gap-[32px] mb-[64px]">
                <div className="flex items-center justify-between border-b border-tableBorder pb-[20px]">
                    <div className="flex items-center gap-[16px]">
                        <div className="p-3 bg-emerald-500/10 rounded-xl">
                            <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-[26px] font-[800] text-white tracking-tight">
                            {t('post_analytics', 'Post Analytics')}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-[12px] text-textItemBlur font-[700] uppercase tracking-widest">{t('latest_activity', 'Latest Activity')}</span>
                    </div>
                </div>

                <div className="bg-newBgColorInner/60 backdrop-blur-xl border border-tableBorder rounded-[24px] overflow-hidden shadow-2xl">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/[0.02]">
                            <tr>
                                <th className="px-8 py-5 text-[12px] font-[800] text-textItemBlur uppercase tracking-widest border-b border-tableBorder">{t('post_content', 'Post Content')}</th>
                                <th className="px-6 py-5 text-[12px] font-[800] text-textItemBlur uppercase tracking-widest border-b border-tableBorder text-center">{t('likes', 'Likes')}</th>
                                <th className="px-6 py-5 text-[12px] font-[800] text-textItemBlur uppercase tracking-widest border-b border-tableBorder text-center">{t('comments', 'Comments')}</th>
                                <th className="px-6 py-5 text-[12px] font-[800] text-textItemBlur uppercase tracking-widest border-b border-tableBorder text-center">{t('shares', 'Shares')}</th>
                                <th className="px-6 py-5 text-[12px] font-[800] text-textItemBlur uppercase tracking-widest border-b border-tableBorder text-center">{t('reach', 'Reach')}</th>
                                <th className="px-8 py-5 text-[12px] font-[800] text-white uppercase tracking-widest border-b border-tableBorder text-right bg-white/[0.03]">{t('performance_score', 'Performance Score')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-tableBorder/30">

                            {postPerformanceMockData.map((post, index) => {
                                // Score = (Likes × 0.4) + (Comments × 0.3) + (Shares × 0.2) + (Reach × 0.1)
                                const rawScore = (post.likes * 0.4) + (post.comments * 0.3) + (post.shares * 0.2) + (post.reach * 0.1);
                                // Normalize: Divide by a factor that maps common raw scores to a 0-100 range
                                const score = Math.min(100, Math.max(0, Math.round(rawScore / 60)));

                                return (
                                    <tr key={index} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 rounded-lg bg-newBgColorInner border border-tableBorder group-hover:border-buttonActive/30 transition-all">
                                                    <PlatformIcon platform={post.platform} />
                                                </div>
                                                <span className="text-white font-[550] line-clamp-1 max-w-[400px]">{post.content}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-center text-newTextColor font-[600]">{post.likes.toLocaleString()}</td>
                                        <td className="px-6 py-5 text-center text-newTextColor font-[600]">{post.comments.toLocaleString()}</td>
                                        <td className="px-6 py-5 text-center text-newTextColor font-[600]">{post.shares.toLocaleString()}</td>
                                        <td className="px-6 py-5 text-center text-newTextColor font-[600]">{(post.reach / 1000).toFixed(1)}K</td>
                                        <td className="px-8 py-5 bg-white/[0.01]">
                                            <div className="flex flex-col gap-2 items-end">
                                                <span className={clsx(
                                                    "text-[16px] font-[900] tracking-tight",
                                                    score > 80 ? "text-emerald-400" : (score > 60 ? "text-buttonActive" : "text-amber-400")
                                                )}>
                                                    {score} / 100
                                                </span>
                                                <div className="w-[120px] h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                    <div
                                                        className={clsx(
                                                            "h-full rounded-full transition-all duration-1000",
                                                            score > 80 ? "bg-emerald-500" : (score > 60 ? "bg-buttonActive" : "bg-amber-500")
                                                        )}
                                                        style={{ width: `${score}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};
