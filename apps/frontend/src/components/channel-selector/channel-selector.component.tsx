'use client';

import React, { FC, useCallback, useState } from 'react';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import Image from 'next/image';

interface Platform {
    name: string;
    identifier: string;
    logo: string;
}

const platforms: Platform[] = [
    { name: 'X', identifier: 'x', logo: '/icons/platforms/x.png' },
    { name: 'LinkedIn', identifier: 'linkedin', logo: '/icons/platforms/linkedin.png' },
    { name: 'LinkedIn Page', identifier: 'linkedin-page', logo: '/icons/platforms/linkedin-page.png' },
    { name: 'Reddit', identifier: 'reddit', logo: '/icons/platforms/reddit.png' },
    { name: 'Instagram (Facebook Business)', identifier: 'instagram', logo: '/icons/platforms/instagram.png' },
    { name: 'Instagram (Standalone)', identifier: 'instagram-standalone', logo: '/icons/platforms/instagram-standalone.png' },
    { name: 'Facebook Page', identifier: 'facebook', logo: '/icons/platforms/facebook.png' },
    { name: 'Threads', identifier: 'threads', logo: '/icons/platforms/threads.png' },
    { name: 'YouTube', identifier: 'youtube', logo: '/icons/platforms/youtube.png' },
    { name: 'Google My Business', identifier: 'gmb', logo: '/icons/platforms/gmb.png' },
    { name: 'Tiktok', identifier: 'tiktok', logo: '/icons/platforms/tiktok.png' },
    { name: 'Pinterest', identifier: 'pinterest', logo: '/icons/platforms/pinterest.png' },
    { name: 'Dribbble', identifier: 'dribbble', logo: '/icons/platforms/dribbble.png' },
    { name: 'Discord', identifier: 'discord', logo: '/icons/platforms/discord.png' },
    { name: 'Slack', identifier: 'slack', logo: '/icons/platforms/slack.png' },
    { name: 'Kick', identifier: 'kick', logo: '/icons/platforms/kick.png' },
    { name: 'Twitch', identifier: 'twitch', logo: '/icons/platforms/twitch.png' },
    { name: 'Mastodon', identifier: 'mastodon', logo: '/icons/platforms/mastodon.png' },
    { name: 'Bluesky', identifier: 'bluesky', logo: '/icons/platforms/bluesky.png' },
    { name: 'Lemmy', identifier: 'lemmy', logo: '/icons/platforms/lemmy.png' },
    { name: 'Farcaster', identifier: 'wrapcast', logo: '/icons/platforms/wrapcast.png' },
    { name: 'Telegram', identifier: 'telegram', logo: '/icons/platforms/telegram.png' },
    { name: 'Nostr', identifier: 'nostr', logo: '/icons/platforms/nostr.png' },
    { name: 'VK', identifier: 'vk', logo: '/icons/platforms/vk.png' },
    { name: 'Medium', identifier: 'medium', logo: '/icons/platforms/medium.png' },
    { name: 'Dev.to', identifier: 'devto', logo: '/icons/platforms/devto.png' },
    { name: 'Hashnode', identifier: 'hashnode', logo: '/icons/platforms/hashnode.png' },
    { name: 'WordPress', identifier: 'wordpress', logo: '/icons/platforms/wordpress.png' },
    { name: 'ListMonk', identifier: 'listmonk', logo: '/icons/platforms/listmonk.png' },
    { name: 'Moltbook', identifier: 'moltbook', logo: '/icons/platforms/moltbook.png' },
    { name: 'Whop', identifier: 'whop', logo: '/icons/platforms/whop.png' },
    { name: 'Skool', identifier: 'skool', logo: '/icons/platforms/skool.png' },
    { name: 'WhatsApp', identifier: 'whatsapp', logo: '/icons/platforms/whatsapp.png' },
    { name: 'Email', identifier: 'email', logo: '/icons/platforms/email.png' },
];

export const ChannelSelector: FC = () => {
    const fetch = useFetch();
    const t = useT();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loadingPlatform, setLoadingPlatform] = useState<string | null>(null);

    const connectPlatform = useCallback(async (identifier: string) => {
        setErrorMsg(null);
        setLoadingPlatform(identifier);
        try {
            const response = await (await fetch(`/integrations/social/${identifier}`)).json();

            if (response.url) {
                // Success — redirect to the OAuth provider
                window.location.href = response.url;
                return;
            }

            // Provider returned an error (e.g. missing credentials)
            if (response.err) {
                setErrorMsg(
                    response.message ||
                    t(
                        'oauth_not_configured',
                        `The ${identifier} integration is not configured. Please add the required API credentials to your .env file and restart the server.`
                    )
                );
            }
        } catch (error) {
            console.error(`Failed to connect to ${identifier}:`, error);
            setErrorMsg(
                t('oauth_connection_error', 'Failed to start the connection. Please check that the backend is running and try again.')
            );
        } finally {
            setLoadingPlatform(null);
        }
    }, [fetch, t]);

    return (
        <div className="flex flex-col gap-[24px]">
            {/* Error banner */}
            {errorMsg && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-[12px] p-[16px] animate-in fade-in duration-300">
                    <div className="mt-[2px] flex-shrink-0">
                        <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-[600] text-red-300 mb-1">
                            {t('oauth_credentials_missing', 'OAuth Credentials Not Configured')}
                        </p>
                        <p className="text-[13px] text-red-300/80 leading-relaxed break-words">
                            {errorMsg}
                        </p>
                        <p className="text-[12px] text-red-300/60 mt-2">
                            {t('oauth_env_hint', 'Edit your .env file, add the credentials, then restart the backend server.')}
                        </p>
                    </div>
                    <button
                        onClick={() => setErrorMsg(null)}
                        className="flex-shrink-0 text-red-400 hover:text-red-300 transition-colors"
                        aria-label="Dismiss"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-[16px]">
                {platforms.map((platform) => {
                    const isLoading = loadingPlatform === platform.identifier;
                    return (
                        <div
                            key={platform.identifier}
                            onClick={() => !loadingPlatform && connectPlatform(platform.identifier)}
                            className={`bg-newBgColorInner border border-tableBorder hover:border-buttonActive rounded-[12px] p-[24px] flex flex-col items-center justify-center gap-[12px] transition-all group
                                ${loadingPlatform
                                    ? isLoading
                                        ? 'cursor-wait border-blue-500/50'
                                        : 'cursor-not-allowed opacity-50'
                                    : 'cursor-pointer hover:bg-boxHover'
                                }`}
                        >
                            <div className="relative w-[48px] h-[48px]">
                                {isLoading ? (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <svg className="animate-spin w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                    </div>
                                ) : (
                                    <Image
                                        src={platform.logo}
                                        alt={platform.name}
                                        fill
                                        className="object-contain grayscale group-hover:grayscale-0 transition-all"
                                    />
                                )}
                            </div>
                            <span className={`text-[14px] font-[500] text-center transition-colors
                                ${isLoading ? 'text-blue-400' : 'text-newTextColor group-hover:text-buttonActive'}`}>
                                {isLoading ? 'Connecting…' : platform.name}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
