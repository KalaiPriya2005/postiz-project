'use client';

import React, { useState, useMemo } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import clsx from 'clsx';

interface PredictionResult {
    score: number;
    level: 'Low' | 'Moderate' | 'High' | 'Viral';
    insights: string[];
}

const PlatformIcon = ({ platform }: { platform: string }) => {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return (
                <svg className="w-5 h-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg className="w-5 h-5 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
            );
        case 'instagram':
            return (
                <svg className="w-5 h-5 text-[#E4405F]" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12c0 3.26.015 3.667.072 4.947.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.984 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.079 1.335 20.667.935 19.87.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 5.838c3.403 0 6.162 2.759 6.162 6.162s-2.759 6.162-6.162 6.162-6.162-2.759-6.162-6.162 2.759-6.162 6.162-6.162zM12 16c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.645-1.44-1.44s.645-1.44 1.44-1.44c.794 0 1.44.645 1.44 1.44z" />
                </svg>
            );
        default:
            return null;
    }
};

export const SMEngagementPredictionComponent = () => {
    const t = useT();
    const [platform, setPlatform] = useState('Linkedin');
    const [postingTime, setPostingTime] = useState('19:00');
    const [content, setContent] = useState('');
    const [isPredicting, setIsPredicting] = useState(false);
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);

    const handlePredict = (e: React.FormEvent) => {
        e.preventDefault();
        setIsPredicting(true);

        setTimeout(() => {
            // Mock Prediction Logic
            const hashtags = (content.match(/#[a-z0-9]+/gi) || []).length;
            const length = content.length;
            const hour = parseInt(postingTime.split(':')[0]);

            let score = 50;

            // Time Factor (Best time is 7 PM - 10 PM)
            if (hour >= 18 && hour <= 22) score += 20;
            else if (hour >= 9 && hour <= 12) score += 10;
            else score -= 10;

            // Content Length Factor
            if (platform === 'Linkedin') {
                if (length > 200 && length < 800) score += 15;
                else if (length < 50) score -= 10;
            } else if (platform === 'Instagram') {
                if (length > 50 && length < 150) score += 15;
                else if (length > 1000) score -= 20;
            }

            // Hashtag Factor
            if (hashtags >= 3 && hashtags <= 5) score += 10;
            else if (hashtags > 10) score -= 15;
            else if (hashtags === 0) score -= 5;

            // Diversity Factor
            score += Math.floor(Math.random() * 10);

            const finalScore = Math.min(100, Math.max(0, score));

            let level: 'Low' | 'Moderate' | 'High' | 'Viral' = 'Moderate';
            if (finalScore >= 85) level = 'Viral';
            else if (finalScore >= 70) level = 'High';
            else if (finalScore >= 40) level = 'Moderate';
            else level = 'Low';

            const insights = [];
            if (hour >= 18 && hour <= 22) insights.push('✨ Your posting time is optimal for this platform.');
            else insights.push('⏰ Consider shifting to evening hours for better reach.');

            if (hashtags >= 3 && hashtags <= 5) insights.push('🏷️ Perfect number of hashtags for discoverability.');
            else if (hashtags > 10) insights.push('⚠️ Too many hashtags may look like spam to algorithms.');

            if (platform === 'Linkedin' && length < 100) insights.push('📝 LinkedIn users prefer longer, more detailed insights.');

            setPrediction({ score: finalScore, level, insights });
            setIsPredicting(false);
        }, 1500);
    };

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[48px] overflow-y-auto bg-gradient-to-tr from-amber-500/5 via-transparent to-rose-500/5">
            <header className="flex flex-col gap-2">
                <h1 className="text-[36px] font-[800] tracking-tight text-white leading-tight">
                    {t('engagement_prediction_title', 'Engagement Predictor')}
                </h1>
                <p className="text-textItemBlur text-[18px]">
                    {t('engagement_prediction_subtitle', 'Forecast your performance using AI-driven behavioral analytics BEFORE you post.')}
                </p>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-[48px]">
                {/* Input Section */}
                <form onSubmit={handlePredict} className="flex flex-col gap-8 bg-newBgColorInner/40 border border-tableBorder rounded-[32px] p-8 shadow-2xl backdrop-blur-md">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-[12px] font-[800] text-textItemBlur uppercase tracking-widest">{t('platform', 'Platform')}</label>
                            <div className="flex gap-2">
                                {['Linkedin', 'Instagram', 'Facebook'].map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setPlatform(p)}
                                        className={clsx(
                                            "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                                            platform === p ? "bg-amber-500/20 border-amber-500 text-white" : "bg-white/5 border-tableBorder text-textItemBlur hover:bg-white/10"
                                        )}
                                    >
                                        <PlatformIcon platform={p} />
                                        <span className="text-[13px] font-[700]">{p}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-[12px] font-[800] text-textItemBlur uppercase tracking-widest">{t('posting_time', 'Posting Time')}</label>
                            <input
                                type="time"
                                value={postingTime}
                                onChange={(e) => setPostingTime(e.target.value)}
                                className="bg-white/5 border border-tableBorder rounded-xl p-3 text-white outline-none focus:border-amber-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[12px] font-[800] text-textItemBlur uppercase tracking-widest">{t('post_content', 'Post Content')}</label>
                            <div className="flex items-center gap-4 text-[11px] font-[700]">
                                <span className={clsx(content.length > 500 ? "text-amber-400" : "text-textItemBlur")}>
                                    {content.length} {t('characters', 'chars')}
                                </span>
                                <span className="text-textItemBlur">
                                    {(content.match(/#[a-z0-9]+/gi) || []).length} {t('hashtags', 'hashtags')}
                                </span>
                            </div>
                        </div>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder={t('prediction_textarea_placeholder', 'Paste your post content here to analyze engagement potential...')}
                            className="w-full h-[240px] bg-white/5 border border-tableBorder rounded-2xl p-6 text-white placeholder:text-white/20 outline-none focus:border-amber-500 transition-all resize-none leading-relaxed"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isPredicting || !content}
                        className="w-full bg-amber-500 text-white font-[800] py-5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 transition-all shadow-[0_10px_30px_rgba(245,158,11,0.3)] flex items-center justify-center gap-3"
                    >
                        {isPredicting ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                {t('analyzing', 'Analyzing Patterns...')}
                            </>
                        ) : (
                            <>
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                {t('predict_engagement', 'Predict Engagement')}
                            </>
                        )}
                    </button>
                </form>

                {/* Prediction Result Section */}
                <div className="flex flex-col gap-8">
                    {prediction ? (
                        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-8 duration-700">
                            {/* Score Card */}
                            <div className="bg-newBgColorInner/60 border border-tableBorder rounded-[32px] p-8 flex flex-col items-center gap-6 relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-[100px]" />

                                <h3 className="text-[18px] font-[800] text-white uppercase tracking-[0.2em]">{t('prediction_score', 'Prediction Score')}</h3>

                                <div className="relative w-48 h-48 flex items-center justify-center">
                                    <svg className="w-full h-full -rotate-90">
                                        <circle cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="12" className="text-white/5" />
                                        <circle
                                            cx="96" cy="96" r="88" fill="none" stroke="currentColor" strokeWidth="12"
                                            strokeDasharray={552.92}
                                            strokeDashoffset={552.92 - (552.92 * prediction.score) / 100}
                                            className={clsx(
                                                "transition-all duration-1000 ease-out",
                                                prediction.score >= 85 ? "text-rose-500" : (prediction.score >= 70 ? "text-amber-500" : "text-blue-500")
                                            )}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <div className="absolute flex flex-col items-center">
                                        <span className="text-[52px] font-[900] text-white leading-none">{prediction.score}</span>
                                        <span className="text-[14px] font-[700] text-textItemBlur uppercase tracking-widest">/ 100</span>
                                    </div>
                                </div>

                                <div className={clsx(
                                    "px-6 py-2 rounded-full text-[14px] font-[800] uppercase tracking-widest",
                                    prediction.level === 'Viral' ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" :
                                        prediction.level === 'High' ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                )}>
                                    {prediction.level} {t('potential', 'Potential')}
                                </div>
                            </div>

                            {/* Insights Card */}
                            <div className="bg-newBgColorInner/60 border border-tableBorder rounded-[32px] p-8 flex flex-col gap-6 shadow-2xl">
                                <h3 className="text-[18px] font-[800] text-white flex items-center gap-3">
                                    <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    {t('ai_insights', 'AI Performance Insights')}
                                </h3>
                                <div className="flex flex-col gap-4">
                                    {prediction.insights.map((insight, idx) => (
                                        <div key={idx} className="p-5 rounded-2xl bg-white/5 border border-white/5 text-[15px] text-white/90 font-[500] leading-relaxed">
                                            {insight}
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-2 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                                    <p className="text-[13px] text-amber-400 font-[700] italic">
                                        💡 {t('prediction_disclaimer', 'Pro Tip: Optimizing post length and timing can increase engagement by up to 24% on average.')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center bg-newBgColorInner/20 rounded-[32px] border border-dashed border-tableBorder p-12 text-center">
                            <div className="w-24 h-24 rounded-full bg-amber-500/5 flex items-center justify-center text-amber-500/30 mb-8 blur-sm group-hover:blur-none transition-all">
                                <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                                </svg>
                            </div>
                            <h2 className="text-[22px] font-[800] text-white/40 mb-3">{t('start_prediction_prompt', 'Ready for a forecast?')}</h2>
                            <p className="text-textItemBlur max-w-sm font-[500] leading-relaxed">
                                Complete your post draft and details on the left, then click predict to see how your audience might react.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
