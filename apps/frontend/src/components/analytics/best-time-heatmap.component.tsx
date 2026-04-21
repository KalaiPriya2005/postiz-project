'use client';

import React from 'react';
import clsx from 'clsx';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

interface HeatmapDataItem {
    day: string;
    dayIndex: number;
    hour: number;
    value: number;
}

interface BestTimeHeatmapProps {
    data: HeatmapDataItem[];
}

export const BestTimeHeatmap = ({ data }: BestTimeHeatmapProps) => {
    const t = useT();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    // Group data by day and hour for easier access
    const grid = React.useMemo(() => {
        const matrix: { [key: string]: number } = {};
        data?.forEach(item => {
            matrix[`${item.dayIndex}-${item.hour}`] = item.value;
        });
        return matrix;
    }, [data]);

    const getIntensityColor = (value: number) => {
        if (value > 0.8) return 'bg-[#612bd3]';
        if (value > 0.6) return 'bg-[#612bd3]/70';
        if (value > 0.4) return 'bg-[#612bd3]/40';
        if (value > 0.2) return 'bg-[#612bd3]/20';
        return 'bg-newBgLineColor/30';
    };

    return (
        <div className="flex flex-col gap-4 overflow-x-auto pb-4">
            <div className="min-w-[800px]">
                <div className="flex mb-2">
                    <div className="w-12 h-6" /> {/* Spacer for day labels */}
                    <div className="flex-1 flex justify-between">
                        {hours.map(h => (
                            <span key={h} className="text-[10px] text-textItemBlur w-full text-center">
                                {h === 0 || h === 6 || h === 12 || h === 18 ? `${h % 12 || 12}${h >= 12 ? 'pm' : 'am'}` : ''}
                            </span>
                        ))}
                    </div>
                </div>

                {days.map((day, dIdx) => (
                    <div key={day} className="flex items-center group mb-1">
                        <span className="w-12 text-[12px] text-textItemBlur font-medium">{day}</span>
                        <div className="flex-1 flex gap-1">
                            {hours.map(hour => {
                                const value = grid[`${dIdx}-${hour}`] || 0;
                                return (
                                    <div
                                        key={hour}
                                        title={`${day} ${hour}:00 - Engagement Score: ${(value * 100).toFixed(0)}`}
                                        className={clsx(
                                            "flex-1 h-10 rounded-[4px] transition-all hover:ring-2 hover:ring-white/20 cursor-pointer",
                                            getIntensityColor(value)
                                        )}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center justify-end gap-2 text-[11px] text-textItemBlur mt-2 pr-4 font-medium uppercase tracking-wider">
                <span>{t('engagement_low', 'Low Engagement')}</span>
                <div className="flex gap-1 items-center mx-1">
                    <div className="w-3 h-3 rounded-[2px] bg-newBgLineColor/30" />
                    <div className="w-3 h-3 rounded-[2px] bg-[#612bd3]/20" />
                    <div className="w-3 h-3 rounded-[2px] bg-[#612bd3]/40" />
                    <div className="w-3 h-3 rounded-[2px] bg-[#612bd3]/70" />
                    <div className="w-3 h-3 rounded-[2px] bg-[#612bd3]" />
                </div>
                <span>{t('engagement_high', 'High Engagement')}</span>
            </div>
        </div>
    );
};
