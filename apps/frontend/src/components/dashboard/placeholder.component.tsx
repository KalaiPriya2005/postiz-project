'use client';

import React from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';

export const PlaceholderComponent = ({ title, description }: { title: string, description: string }) => {
    const t = useT();

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[40px] items-center justify-center text-center">
            <div className="flex flex-col gap-[16px] max-w-[500px]">
                <h1 className="text-[32px] font-[700] text-newTextColor">
                    {title}
                </h1>
                <p className="text-textItemBlur text-[18px]">
                    {description}
                </p>
                <div className="mt-[24px] p-[40px] bg-newBgColorInner border border-dashed border-tableBorder rounded-[12px]">
                    <span className="text-textItemBlur italic">
                        {t('feature_coming_soon', 'This feature is currently under development. Stay tuned for updates!')}
                    </span>
                </div>
            </div>
        </div>
    );
};
