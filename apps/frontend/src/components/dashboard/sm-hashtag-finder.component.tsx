'use client';

import React, { useState } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import clsx from 'clsx';

interface Hashtag {
    tag: string;
    reach: string;
    score: number;
}

const MOCK_HASHTAGS: Record<string, Hashtag[]> = {
    marketing: [
        { tag: '#DigitalMarketing', reach: '125.4M', score: 98 },
        { tag: '#MarketingStrategy', reach: '45.2M', score: 85 },
        { tag: '#SocialMediaMarketing', reach: '89.7M', score: 92 },
        { tag: '#ContentMarketing', reach: '34.1M', score: 78 },
        { tag: '#BrandBuilding', reach: '12.5M', score: 65 },
        { tag: '#GrowthHacking', reach: '28.9M', score: 72 },
        { tag: '#SMMA', reach: '15.4M', score: 60 },
        { tag: '#B2BMarketing', reach: '8.2M', score: 55 },
    ],
    tech: [
        { tag: '#TechNews', reach: '250.1M', score: 99 },
        { tag: '#ArtificialIntelligence', reach: '180.4M', score: 97 },
        { tag: '#WebDevelopment', reach: '95.2M', score: 88 },
        { tag: '#CodingLife', reach: '67.8M', score: 82 },
        { tag: '#Startups', reach: '112.5M', score: 94 },
        { tag: '#CloudComputing', reach: '42.6M', score: 75 },
        { tag: '#CyberSecurity', reach: '38.9M', score: 70 },
        { tag: '#Innovation', reach: '150.2M', score: 95 },
    ],
};

export const SMHashtagFinderComponent = () => {
    const t = useT();
    const [keyword, setKeyword] = useState('');
    const [results, setResults] = useState<Hashtag[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [copiedTag, setCopiedTag] = useState<string | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!keyword.trim()) return;

        setIsSearching(true);
        // Simulate API delay
        setTimeout(() => {
            const key = keyword.toLowerCase().includes('tech') ? 'tech' : 'marketing';
            setResults(MOCK_HASHTAGS[key] || MOCK_HASHTAGS.marketing);
            setIsSearching(false);
        }, 1000);
    };

    const copyToClipboard = (tag: string) => {
        navigator.clipboard.writeText(tag);
        setCopiedTag(tag);
        setTimeout(() => setCopiedTag(null), 2000);
    };

    const copyAll = () => {
        const allTags = results.map(r => r.tag).join(' ');
        navigator.clipboard.writeText(allTags);
        setCopiedTag('all');
        setTimeout(() => setCopiedTag(null), 2000);
    };

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[48px] overflow-y-auto bg-gradient-to-tr from-cyan-500/5 via-transparent to-blue-500/5">
            <header className="flex flex-col gap-2">
                <h1 className="text-[36px] font-[800] tracking-tight text-white leading-tight">
                    {t('hashtag_finder_title', 'Trending Hashtag Finder')}
                </h1>
                <p className="text-textItemBlur text-[18px]">
                    {t('hashtag_finder_subtitle', 'Maximize your reach by discovering the most powerful hashtags for your niche.')}
                </p>
            </header>

            <form onSubmit={handleSearch} className="relative max-w-2xl group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-cyan-400 opacity-60 group-focus-within:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={t('hashtag_search_placeholder', 'Enter a keyword (e.g. Marketing, Tech)...')}
                    className="w-full bg-newBgColorInner/40 border border-tableBorder rounded-2xl py-5 pl-14 pr-32 text-white placeholder:text-white/20 outline-none focus:border-cyan-400 focus:bg-newBgColorInner/60 transition-all shadow-xl"
                />
                <button
                    type="submit"
                    disabled={isSearching}
                    className="absolute right-2 top-2 bottom-2 px-6 rounded-xl bg-cyan-500 text-white font-[700] hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isSearching ? t('searching', 'Searching...') : t('find_tags', 'Find Tags')}
                </button>
            </form>

            {isSearching ? (
                <div className="flex-1 flex flex-col items-center justify-center py-[80px] gap-6">
                    <div className="relative w-20 h-20">
                        <div className="absolute inset-0 border-4 border-cyan-500/10 rounded-full" />
                        <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full animate-spin" />
                    </div>
                    <span className="text-cyan-400 font-[800] uppercase tracking-[0.2em] text-[13px] animate-pulse">Scanning Trends...</span>
                </div>
            ) : results.length > 0 ? (
                <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="flex items-center justify-between border-b border-tableBorder pb-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-[22px] font-[750] text-white">Results for "{keyword}"</h2>
                            <span className="bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full text-[12px] font-[800] tracking-wider uppercase">{results.length} Found</span>
                        </div>
                        <button
                            onClick={copyAll}
                            className="bg-white/5 hover:bg-white/10 text-white font-[700] px-6 py-2 rounded-xl transition-all border border-white/5 flex items-center gap-2"
                        >
                            {copiedTag === 'all' ? (
                                <><svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg> Copied All</>
                            ) : (
                                <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg> Copy All Tags</>
                            )}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {results.map((r, i) => (
                            <div key={i} className="bg-newBgColorInner/60 border border-tableBorder rounded-2xl p-6 flex flex-col gap-4 hover:border-cyan-400/30 transition-all group shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-12 h-12 bg-cyan-400/5 rounded-bl-3xl group-hover:scale-110 transition-transform" />
                                <div className="flex items-center justify-between">
                                    <span className="text-[17px] font-[800] text-white tracking-tight">{r.tag}</span>
                                    <button
                                        onClick={() => copyToClipboard(r.tag)}
                                        className="text-textItemBlur hover:text-cyan-400 transition-colors p-1"
                                    >
                                        {copiedTag === r.tag ? (
                                            <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                        )}
                                    </button>
                                </div>

                                <div className="flex items-center justify-between text-[13px]">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-textItemBlur font-[600] uppercase tracking-wider text-[11px]">{t('est_reach', 'Est. Reach')}</span>
                                        <span className="text-white font-[750]">{r.reach}</span>
                                    </div>
                                    <div className="flex flex-col items-end gap-0.5">
                                        <span className="text-textItemBlur font-[600] uppercase tracking-wider text-[11px]">{t('popularity_score', 'Popularity')}</span>
                                        <span className={clsx(
                                            "font-[800]",
                                            r.score > 90 ? "text-cyan-400" : (r.score > 70 ? "text-emerald-400" : "text-amber-400")
                                        )}>{r.score}/100</span>
                                    </div>
                                </div>

                                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full"
                                        style={{ width: `${r.score}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-[100px] bg-newBgColorInner/20 rounded-[32px] border border-dashed border-tableBorder">
                    <div className="w-20 h-20 rounded-3xl bg-cyan-500/5 flex items-center justify-center text-cyan-400/30 mb-6">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                        </svg>
                    </div>
                    <h2 className="text-[20px] font-[750] text-white/40 mb-2">{t('enter_keyword_prompt', 'Discover trends by keyword')}</h2>
                    <p className="text-textItemBlur max-w-sm text-center">Enter a broad topic or keyword above to find high-performing hashtags that drive engagement.</p>
                </div>
            )}
        </div>
    );
};
