'use client';

import React, { FC, useCallback } from 'react';
import useSWR from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import ImageWithFallback from '@gitroom/react/helpers/image.with.fallback';
import Image from 'next/image';

export const ConnectedChannels: FC = () => {
    const fetch = useFetch();
    const t = useT();
    const toaster = useToaster();

    const loadIntegrations = useCallback(async () => {
        const data = await (await fetch('/integrations/list')).json();
        return data.integrations;
    }, [fetch]);

    const { data: integrations, mutate, isLoading } = useSWR('connected-integrations', loadIntegrations);

    const disconnectChannel = useCallback(async (id: string) => {
        if (!(await deleteDialog(t('are_you_sure_delete_channel', 'Are you sure you want to disconnect this channel?')))) {
            return;
        }

        const response = await fetch('/integrations', {
            method: 'DELETE',
            body: JSON.stringify({ id }),
        });

        if (response.ok) {
            toaster.show(t('channel_deleted', 'Channel disconnected successfully'), 'success');
            mutate();
        } else {
            if (response.status === 406) {
                toaster.show(t('delete_posts_before_channel', 'Please delete all posts for this channel before disconnecting.'), 'warning');
            } else {
                toaster.show(t('error_deleting_channel', 'Failed to disconnect channel'), 'error');
            }
        }
    }, [fetch, t, toaster, mutate]);

    if (isLoading) {
        return <div className="animate-pulse flex space-x-4">Loading...</div>;
    }

    if (!integrations?.length) {
        return (
            <div className="bg-newBgColorInner border border-tableBorder rounded-[12px] p-[40px] text-center">
                <p className="text-textItemBlur text-[16px]">
                    {t('no_channels_connected', 'No channels connected. Connect your social media accounts to start scheduling and analyzing your posts.')}
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[16px]">
            {integrations.map((integration: any) => (
                <div
                    key={integration.id}
                    className="bg-newBgColorInner border border-tableBorder rounded-[12px] p-[20px] flex items-center gap-[16px] group transition-all hover:bg-boxHover"
                >
                    <div className="relative w-[48px] h-[48px]">
                        <ImageWithFallback
                            src={integration.picture}
                            fallbackSrc={`/icons/platforms/${integration.identifier}.png`}
                            alt={integration.name}
                            fill
                            className="rounded-full object-cover"
                        />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-newBgColorInner rounded-full p-1 border border-tableBorder">
                            <Image
                                src={`/icons/platforms/${integration.identifier}.png`}
                                alt={integration.identifier}
                                width={16}
                                height={16}
                            />
                        </div>
                    </div>
                    <div className="flex-1 flex flex-col min-w-0">
                        <span className="text-[16px] font-[600] text-newTextColor truncate">
                            {integration.name}
                        </span>
                        <span className="text-[12px] text-green-500 font-[500]">
                            {t('status_connected', 'Connected')}
                        </span>
                    </div>
                    <button
                        onClick={() => disconnectChannel(integration.id)}
                        className="text-[12px] font-[500] text-red-400 hover:text-red-300 transition-colors py-1 px-3 rounded-md hover:bg-red-400/10"
                    >
                        {t('disconnect', 'Disconnect')}
                    </button>
                </div>
            ))}
        </div>
    );
};
