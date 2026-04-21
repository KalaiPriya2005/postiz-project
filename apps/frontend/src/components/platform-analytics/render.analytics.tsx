import { FC, useCallback, useMemo, useState } from 'react';
import { Integration } from '@prisma/client';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { ChartSocial } from '@gitroom/frontend/components/analytics/chart-social';
import { LoadingComponent } from '@gitroom/frontend/components/layout/loading';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import clsx from 'clsx';
import { postPerformanceMockData } from '@gitroom/frontend/components/platform-analytics/post-mock-data';
import { BestTimeHeatmap } from '@gitroom/frontend/components/analytics/best-time-heatmap.component';

interface AnalyticsDataItem {
  label: string;
  data: Array<{ total: number; date: string }>;
  average?: boolean;
  percentageChange?: number;
}

const TrendIndicator: FC<{ value: number; average?: boolean }> = ({
  value,
  average,
}) => {
  if (value === 0) return null;

  const isPositive = value > 0;
  const displayValue = Math.abs(value).toFixed(1);

  return (
    <div
      className={`flex items-center gap-[4px] text-[13px] font-medium ${isPositive ? 'text-[#32d583]' : 'text-[#f97066]'
        }`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        className={isPositive ? '' : 'rotate-180'}
      >
        <path
          d="M6 2.5L10 7.5H2L6 2.5Z"
          fill="currentColor"
        />
      </svg>
      <span>
        {displayValue}
        {average ? 'pp' : '%'}
      </span>
    </div>
  );
};

const AnalyticsCard: FC<{
  item: AnalyticsDataItem;
  total: string | number;
  index: number;
}> = ({ item, total, index }) => {
  const colorVariants = ['purple', 'green', 'blue'] as const;
  const color = colorVariants[index % colorVariants.length];

  const hasMultipleDataPoints = item.data.length > 1;

  return (
    <div className="group relative">
      <div
        className={`
          flex flex-col h-full
          bg-newTableHeader
          border border-newTableBorder
          rounded-[12px]
          overflow-hidden
          transition-all duration-200
          hover:border-[#612bd3]/50
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-[16px] pt-[14px] pb-[8px]">
          <div className="flex items-center gap-[10px]">
            <div
              className={`
                w-[8px] h-[8px] rounded-full
                ${color === 'purple' ? 'bg-[#612bd3]' : ''}
                ${color === 'green' ? 'bg-[#32d583]' : ''}
                ${color === 'blue' ? 'bg-[#1d9bf0]' : ''}
              `}
            />
            <span className="text-[15px] font-medium text-newTableText">
              {item.label}
            </span>
          </div>
          {item.percentageChange !== undefined && (
            <TrendIndicator value={item.percentageChange} average={item.average} />
          )}
        </div>

        {/* Content */}
        {hasMultipleDataPoints ? (
          <>
            {/* Chart */}
            <div className="flex-1 px-[12px] py-[8px]">
              <div className="h-[120px] relative">
                <ChartSocial data={item.data} color={color} key={`chart-${index}`} />
              </div>
            </div>

            {/* Value */}
            <div className="px-[16px] pb-[14px]">
              <div className="text-[36px] leading-[42px] font-semibold tracking-tight">
                {total}
              </div>
            </div>
          </>
        ) : (
          /* Single value display */
          <div className="flex-1 flex flex-col items-center justify-center py-[32px] px-[16px]">
            <div className="text-[48px] leading-[56px] font-semibold tracking-tight">
              {total}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const EmptyState: FC<{ onRefresh: () => void }> = ({ onRefresh }) => {
  const t = useT();

  return (
    <div className="col-span-full flex flex-col items-center justify-center py-[48px] px-[24px] bg-newTableHeader border border-newTableBorder rounded-[12px]">
      <div className="w-[48px] h-[48px] mb-[16px] rounded-full bg-[#612bd3]/10 flex items-center justify-center">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-[#612bd3]"
        >
          <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          <path d="M12 8v4l2 2" />
        </svg>
      </div>
      <p className="text-[15px] text-newTableText text-center mb-[12px]">
        {t(
          'this_channel_needs_to_be_refreshed',
          'This channel needs to be refreshed to display analytics'
        )}
      </p>
      <button
        onClick={onRefresh}
        className="inline-flex items-center gap-[6px] px-[16px] py-[8px] text-[14px] font-medium text-white bg-[#612bd3] hover:bg-[#5023b8] rounded-[8px] transition-colors"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M23 4v6h-6M1 20v-6h6" />
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
        </svg>
        {t('refresh_channel', 'Refresh Channel')}
      </button>
    </div>
  );
};

export const RenderAnalytics: FC<{
  integration: Integration & { identifier: string };
  date: number;
}> = (props) => {
  const { integration, date } = props;
  const [loading, setLoading] = useState(true);
  const fetch = useFetch();

  const load = useCallback(async () => {
    setLoading(true);
    const load = (
      await fetch(`/analytics/${integration.id}?date=${date}`)
    ).json();
    setLoading(false);
    return load;
  }, [integration, date]);

  const { data } = useSWR(`/analytics-${integration?.id}-${date}`, load, {
    refreshInterval: 0,
    refreshWhenHidden: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    refreshWhenOffline: false,
    revalidateOnMount: true,
  });

  const { data: bestTimeData } = useSWR(`/analytics/best-time`, async () => {
    return (await (await fetch('/analytics/best-time')).json());
  }, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
  });

  const refreshChannel = useCallback(
    (
      integrationData: Integration & {
        identifier: string;
      }
    ) =>
      async () => {
        const { url } = await (
          await fetch(
            `/integrations/social/${integrationData.identifier}?refresh=${integrationData.internalId}`,
            {
              method: 'GET',
            }
          )
        ).json();
        window.location.href = url;
      },
    []
  );

  const t = useT();

  const totals = useMemo(() => {
    return data?.map((p: AnalyticsDataItem) => {
      const value =
        (p?.data.reduce((acc: number, curr: { total: number }) => acc + curr.total, 0) || 0) /
        (p.average ? p.data.length : 1);
      if (p.average) {
        return value.toFixed(2) + '%';
      }
      return new Intl.NumberFormat().format(Math.round(value));
    });
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-[48px]">
        <LoadingComponent />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[32px]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[16px]">
        {data?.length === 0 && (
          <EmptyState onRefresh={refreshChannel(integration as any)} />
        )}
        {data?.map((item: AnalyticsDataItem, index: number) => (
          <AnalyticsCard
            key={`analytics-${index}`}
            item={item}
            total={totals[index]}
            index={index}
          />
        ))}
      </div>

      {/* Best Time To Post Section */}
      {bestTimeData && (
        <section className="bg-newBgColorInner border border-tableBorder rounded-[24px] p-[32px] flex flex-col gap-[32px]">
          <div className="flex justify-between items-center">
            <div className="flex flex-col gap-[4px]">
              <h3 className="text-white text-[20px] font-bold">
                {t('best_time_to_post', 'Best Time To Post')}
              </h3>
              <p className="text-textItemBlur text-[14px]">
                {t('best_time_desc', 'Engagement heatmap based on historical performance')}
              </p>
            </div>
            {bestTimeData.summary && (
              <div className="flex items-center gap-[8px] bg-newBgColor px-[16px] py-[8px] rounded-[12px] border border-tableBorder text-[14px] text-white">
                <span className="text-textItemBlur uppercase font-bold text-[11px] tracking-wider">{t('recommendation', 'Top Slot')}:</span>
                <span className="font-bold text-[#612BD3]">{bestTimeData.summary.bestDay} around {bestTimeData.summary.bestHour}</span>
              </div>
            )}
          </div>

          <BestTimeHeatmap data={bestTimeData.heatmap} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px]">
            {bestTimeData.bestSlots?.map((slot: any, idx: number) => (
              <div key={idx} className="bg-newBgColor p-[16px] rounded-[12px] border border-tableBorder flex flex-col gap-1">
                <span className="text-textItemBlur uppercase font-bold text-[10px] tracking-widest">{t('slot_rank', 'Rank')} #{idx + 1}</span>
                <div className="flex justify-between items-end">
                  <span className="text-white font-semibold">{slot.day} {slot.hour}</span>
                  <span className="text-[#32d583] text-[12px] font-bold">{(slot.score * 100).toFixed(0)}% Score</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Content Performance Section */}
      <div className="col-span-full flex flex-col gap-[20px]">
        <div className="flex items-center justify-between border-b border-tableBorder pb-[16px]">
          <div className="flex items-center gap-[12px]">
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-[20px] font-[700] text-white uppercase tracking-tight">
              {t('post_performance_score', 'Recent Content Performance')}
            </h2>
          </div>
          <div className="text-[12px] font-[700] text-textItemBlur uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/5">
            {t('top_performing', 'Top Performance Ranking')}
          </div>
        </div>

        <div className="flex flex-col gap-[12px]">
          {postPerformanceMockData.map((post, i) => {
            const score = Math.round(
              (post.likes * 0.4 +
                post.comments * 0.3 +
                post.shares * 0.2 +
                post.reach * 0.1) /
              60
            );
            const finalScore = Math.min(100, Math.max(0, score));

            return (
              <div key={i} className="bg-newTableHeader border border-newTableBorder rounded-[16px] p-[20px] flex items-center justify-between hover:border-[#612bd3]/30 transition-all group relative overflow-hidden">
                <div className="flex items-center gap-[24px] flex-1">
                  {/* Score Indicator */}
                  <div className="relative w-[64px] h-[64px] flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-white/5"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        strokeDasharray={175.9}
                        strokeDashoffset={175.9 - (175.9 * finalScore) / 100}
                        className={clsx(
                          finalScore > 80 ? "text-emerald-500" : (finalScore > 50 ? "text-[#612bd3]" : "text-amber-500")
                        )}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[16px] font-[900] text-white">{finalScore}</span>
                  </div>

                  <div className="flex flex-col gap-1 pr-[40px]">
                    <p className="text-[15px] font-[600] text-white/90 line-clamp-1">{post.content}</p>
                    <span className="text-[11px] font-[700] text-textItemBlur uppercase tracking-wider">{post.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-[48px]">
                  <div className="flex gap-[24px]">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-[800] text-textItemBlur uppercase text-[9px] tracking-widest">{t('likes', 'Likes')}</span>
                      <span className="text-[15px] font-[800] text-white">{post.likes}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-[800] text-textItemBlur uppercase text-[9px] tracking-widest">{t('comments', 'Comments')}</span>
                      <span className="text-[15px] font-[800] text-white">{post.comments}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-[800] text-textItemBlur uppercase text-[9px] tracking-widest">{t('shares', 'Shares')}</span>
                      <span className="text-[15px] font-[800] text-white">{post.shares}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-[800] text-textItemBlur uppercase text-[9px] tracking-widest">{t('reach', 'Reach')}</span>
                      <span className="text-[15px] font-[800] text-emerald-400">{post.reach}</span>
                    </div>
                  </div>
                  <div className="bg-white/5 w-[1px] h-[30px]" />
                  <div className="flex flex-col items-end min-w-[100px]">
                    <span className="text-[10px] font-[800] text-textItemBlur uppercase tracking-widest mb-1">{t('rating', 'Performance')}</span>
                    <span className={clsx(
                      "text-[12px] font-[900] px-3 py-1 rounded-full uppercase",
                      finalScore > 80 ? "bg-emerald-500/10 text-emerald-400" : (finalScore > 50 ? "bg-[#612bd3]/10 text-[#612bd3]" : "bg-amber-500/10 text-amber-400")
                    )}>
                      {finalScore > 80 ? 'Viral' : (finalScore > 50 ? 'Strong' : 'Average')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

