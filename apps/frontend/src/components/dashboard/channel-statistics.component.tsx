'use client';

import React, { useMemo } from 'react';
import { ChannelSelector } from '@gitroom/frontend/components/channel-selector/channel-selector.component';
import { ConnectedChannels } from '@gitroom/frontend/components/connected-channels/connected-channels.component';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { Calendar } from '@gitroom/frontend/components/launches/calendar';
import { Filters } from '@gitroom/frontend/components/launches/filters';
import { CalendarWeekProvider } from '@gitroom/frontend/components/launches/calendar.context';
import { DNDProvider } from '@gitroom/frontend/components/launches/helpers/dnd.provider';
import { useIntegrationList } from '@gitroom/frontend/components/launches/helpers/use.integration.list';
import { Onboarding } from '@gitroom/frontend/components/onboarding/onboarding';
import { NewPost } from '@gitroom/frontend/components/launches/new.post';

export const ChannelStatisticsComponent = () => {
    const t = useT();
    const { data: integrations } = useIntegrationList();

    const sortedIntegrations = useMemo(() => {
        return (integrations || []).sort((a: any, b: any) => a.name.localeCompare(b.name));
    }, [integrations]);

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[40px] overflow-y-auto">
            {/* Section 1: Channel Overview */}
            <section className="flex flex-col gap-[8px]">
                <h1 className="text-[32px] font-[700] text-newTextColor">
                    {t('channel_statistics', 'Channel Statistics')}
                </h1>
                <p className="text-textItemBlur text-[16px]">
                    {t('channel_statistics_subtitle', 'Monitor your social media performance and manage connected channels.')}
                </p>
            </section>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[20px]">
                {[
                    { label: t('total_followers', 'Total Followers'), value: '128.4K', growth: '+5.2%' },
                    { label: t('avg_engagement', 'Avg. Engagement'), value: '4.8%', growth: '+1.1%' },
                    { label: t('total_posts', 'Total Posts'), value: '842', growth: '+24' },
                    { label: t('monthly_growth', 'Monthly Growth'), value: '12.3%', growth: '+2.4%' }
                ].map((metric, i) => (
                    <div key={i} className="bg-newBgColorInner border border-tableBorder rounded-[12px] p-[24px] flex flex-col gap-[8px]">
                        <span className="text-textItemBlur text-[14px] font-[500]">{metric.label}</span>
                        <div className="flex items-center justify-between">
                            <span className="text-[24px] font-[700] text-newTextColor">{metric.value}</span>
                            <span className="text-[12px] font-[600] text-green-500 bg-green-500/10 px-[8px] py-[2px] rounded-full">
                                {metric.growth}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 2: Connected Channels */}
            <section className="flex flex-col gap-[24px]">
                <h2 className="text-[20px] font-[600] text-newTextColor border-b border-tableBorder pb-[16px]">
                    {t('connected_channels', 'Connected Channels')}
                </h2>
                <ConnectedChannels />
            </section>

            {/* Section 3: Scheduling Calendar */}
            <section className="flex flex-col gap-[24px]">
                <div className="flex items-center justify-between border-b border-tableBorder pb-[16px]">
                    <h2 className="text-[20px] font-[600] text-newTextColor">
                        {t('scheduling_calendar', 'Scheduling Calendar')}
                    </h2>
                    {sortedIntegrations?.length > 0 && <NewPost />}
                </div>
                <div className="bg-newBgColorInner border border-tableBorder rounded-[16px] p-[24px] shadow-sm">
                    <DNDProvider>
                        <Onboarding />
                        <CalendarWeekProvider integrations={sortedIntegrations}>
                            <div className="flex flex-col gap-[20px]">
                                <Filters />
                                <div className="min-h-[600px] flex flex-col flex-1 relative">
                                    <Calendar />
                                </div>
                            </div>
                        </CalendarWeekProvider>
                    </DNDProvider>
                </div>
            </section>

            {/* Section 4: Add Channels */}
            <section className="flex flex-col gap-[24px]">
                <h2 className="text-[20px] font-[600] text-newTextColor border-b border-tableBorder pb-[16px]">
                    {t('add_new_channels', 'Connect New Channels')}
                </h2>
                <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                    <ChannelSelector />
                </div>
            </section>
        </div>
    );
};
