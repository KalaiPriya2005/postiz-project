'use client';

import React, { useState } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { GrowthAnalyticsComponent } from '@gitroom/frontend/components/growth-analytics/growth-analytics.component';
import { ChannelStatisticsComponent } from '@gitroom/frontend/components/dashboard/channel-statistics.component';
import { SMAnalyticsDashboardComponent } from '@gitroom/frontend/components/dashboard/sm-analytics-dashboard.component';
import { PlatformAnalytics } from '@gitroom/frontend/components/platform-analytics/platform.analytics';
import clsx from 'clsx';

const PlatformIcon = ({ platform }: { platform: string }) => {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return (
                <svg className="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg className="w-4 h-4 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
            );
        case 'instagram':
            return (
                <svg className="w-4 h-4 text-[#E4405F]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12c0 3.26.015 3.667.072 4.947.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.984 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.079 1.335 20.667.935 19.87.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838c3.403 0 6.162 2.759 6.162 6.162s-2.759 6.162-6.162 6.162-6.162-2.759-6.162-6.162 2.759-6.162 6.162-6.162zM12 16c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.645-1.44-1.44s.645-1.44 1.44-1.44c.794 0 1.44.645 1.44 1.44z" />
                </svg>
            );
        default:
            return null;
    }
};

export const DashboardComponent = () => {
    const t = useT();

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[40px] overflow-y-auto">
            <div className="flex flex-col gap-[40px]">
                {/* High-Level Metrics Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-[20px]">
                    <div className="bg-newBgColorInner border border-tableBorder rounded-[16px] p-[28px] shadow-sm flex flex-col gap-[12px] hover:border-buttonActive transition-all cursor-default">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-2">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                        </div>
                        <span className="text-textItemBlur text-[15px] font-[600] tracking-wide uppercase">{t('total_connected_channels', 'Total Connected Channels')}</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-[40px] font-[900] text-newTextColor leading-none">12</span>
                            <span className="text-[14px] text-emerald-400 font-[700]">+2 this week</span>
                        </div>
                    </div>

                    <div className="bg-newBgColorInner border border-tableBorder rounded-[16px] p-[28px] shadow-sm flex flex-col gap-[12px] hover:border-rose-500/30 transition-all cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 rounded-bl-full" />
                        <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 mb-2">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.99 7.99 0 01-2.343 5.657z" />
                            </svg>
                        </div>
                        <span className="text-textItemBlur text-[15px] font-[600] tracking-wide uppercase">{t('viral_portion_detector', 'Viral Portion Detector')}</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-[40px] font-[900] text-newTextColor leading-none">8.4%</span>
                            <span className="text-[14px] text-rose-400 font-[700]">{t('high_velocity_spikes', '2 high-velocity spikes')}</span>
                        </div>
                    </div>

                    <div className="bg-newBgColorInner border border-tableBorder rounded-[16px] p-[28px] shadow-sm flex flex-col gap-[12px] hover:border-amber-500/30 transition-all cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-full" />
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-2">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        </div>
                        <span className="text-textItemBlur text-[15px] font-[600] tracking-wide uppercase">{t('growth_insights', 'Growth Insights')}</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-[40px] font-[900] text-newTextColor leading-none">24</span>
                            <span className="text-[14px] text-amber-500 font-[700]">{t('urgent_actions', '3 urgent actions')}</span>
                        </div>
                    </div>
                </div>

                {/* Detailed Sections moved to tabs, removed from here */}
                <div className="bg-newBgColorInner/30 border-2 border-dashed border-tableBorder rounded-[24px] p-[60px] flex flex-col items-center justify-center text-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
                        <svg className="w-8 h-8 text-textItemBlur" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                    </div>
                    <h3 className="text-[20px] font-[700] text-white">Main Dashboard Overview</h3>
                    <p className="text-textItemBlur max-w-[400px]">
                        Switch to the other tabs above to see detailed analytics, funnel visualizations, and channel performance metrics.
                    </p>
                </div>
            </div>
        </div>
    );
};
