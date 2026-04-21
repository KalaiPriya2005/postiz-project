'use client';

import React, { useState } from 'react';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import clsx from 'clsx';

interface ContentIdea {
    topic: string;
    caption: string;
}

const IDEAS_DATA: Record<string, ContentIdea[]> = {
    Marketing: [
        { topic: 'Customer Case Study', caption: 'Seeing is believing! 🚀 Check out how [Customer Name] achieved [Result] using our platform. Real results for real growth. #SuccessStory #MarketingROI' },
        { topic: 'Social Proof Showcase', caption: 'Don\'t just take our word for it. Here\'s what the community is saying! ✨ [Testimonial Quote]. Join the revolution today. #UserFeedback #AramAnalytics' },
        { topic: 'Industry Trend Analysis', caption: 'The marketing landscape is changing! 📈 We analyze the latest trends in [Trend] and what they mean for your business in 2024. #MarketingTrends #Strategy' },
        { topic: 'The Power of Consistency', caption: 'Brand recall isn\'t accidental. It\'s the result of consistent messaging. 🎯 Learn how to maintain your voice across all channels. #Branding #Consistency' },
        { topic: 'Interactive Poll', caption: 'What\'s your biggest marketing hurdle right now? 🧐 A) Lead Gen B) Content Creation C) Analytics D) Automation. Let us know below! 👇 #MarketingPoll #DigitalStrategy' }
    ],
    Technology: [
        { topic: 'Future of AI Integration', caption: 'AI isn\'t just a buzzword; it\'s an engine. 🤖 Discover how we\'re integrating cutting-edge machine learning to predict your next big win. #AITechnology #Innovation' },
        { topic: 'Cybersecurity Best Practices', caption: 'Your data is your fortress. 🏰 Are you doing enough to protect it? Check out these 5 non-negotiable security habits. #CyberSecurity #DataProtection' },
        { topic: 'Tech Stack Optimization', caption: 'Is your tech stack weighing you down? ⚙️ Learn how to trim the fat and integrate tools that actually talk to each other. #DevOps #TechStack' },
        { topic: 'The Shift to Edge Computing', caption: 'Speed is the new currency. ⚡ Why edge computing is becoming the backbone of real-time analytics. #EdgeComputing #TechTalk' },
        { topic: 'Developer Tool Spotlight', caption: 'Built for developers, by developers. 🛠️ Exploring the hidden features of our API that will save you hours of manual work. #DevTools #CodingLife' }
    ],
    'Product Promotion': [
        { topic: 'New Feature Reveal', caption: 'The wait is over! 🎉 Say hello to [Feature Name] - the tool you\'ve been asking for to solve [Pain Point]. Try it now! #FeatureLaunch #NewRelease' },
        { topic: 'Limited Time Offer', caption: 'Ready to scale? 🚀 Get 30% off our Premium plan for the next 48 hours only. Use code SCALE30 at checkout! #Sale #SpecialOffer' },
        { topic: 'Product Walkthrough', caption: 'Unlock the full potential of Aram Analytics! 🗝️ A quick 60-second tour of your new dashboard. #ProductTour #HowTo' },
        { topic: 'Behind the Scenes', caption: 'Meet the architects. 🏗️ See what went into building our latest update and the coffee that fueled it. #BuildingInPublic #ProductDesign' },
        { topic: 'User Milestone Celebration', caption: 'We hit 10,000 active users! 🎊 To celebrate, we\'re giving away a Lifetime Pro account. Tag a friend to enter! #CommunityLove #Milestone' }
    ],
    Educational: [
        { topic: 'Mastering Analytics 101', caption: 'Data is useless without insight. 📊 Learn how to read between the lines of your engagement metrics. #DataScience #Learning' },
        { topic: 'Step-by-Step Tutorial', caption: 'Automate your workflow in 3 simple steps. 🔄 Follow this guide to reclaiming 5 hours of your week. #Efficiency #LifeHack' },
        { topic: 'Common Pitfalls to Avoid', caption: 'Stop making these 3 mistakes with your social strategy! 🚫 We show you how to pivot for better reach. #MarketingTips #Advice' },
        { topic: 'The Science of Engagement', caption: 'Why do some posts go viral while others flop? 🧬 Exploring the psychology behind user interaction. #SocialMediaScience #EdTech' },
        { topic: 'Weekly Q&A Session', caption: 'You asked, we answered! 🙋‍♂️ Addressing the most frequent questions from our community this week. Check the thread! #QA #AskUsAnything' }
    ]
};

export const SMContentIdeasGeneratorComponent = () => {
    const t = useT();
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [ideas, setIdeas] = useState<ContentIdea[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const categories = ['Marketing', 'Technology', 'Product Promotion', 'Educational'];

    const handleGenerate = (category: string) => {
        setIsGenerating(true);
        setSelectedCategory(category);
        // Simulate AI generation
        setTimeout(() => {
            setIdeas(IDEAS_DATA[category] || []);
            setIsGenerating(false);
        }, 1200);
    };

    return (
        <div className="flex-1 flex flex-col p-[32px] gap-[48px] overflow-y-auto bg-gradient-to-tr from-purple-500/5 via-transparent to-blue-500/5">
            <header className="flex flex-col gap-2">
                <h1 className="text-[36px] font-[800] tracking-tight text-white leading-tight">
                    {t('content_ideas_generator', 'Content Ideas Generator')}
                </h1>
                <p className="text-textItemBlur text-[18px]">
                    {t('content_ideas_subtitle', 'Struggling with what to post? Let our intelligence engine spark your creativity.')}
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => handleGenerate(cat)}
                        className={clsx(
                            "p-6 rounded-2xl border transition-all text-left group overflow-hidden relative",
                            selectedCategory === cat
                                ? "bg-buttonActive border-buttonActive"
                                : "bg-newBgColorInner/40 border-tableBorder hover:border-buttonActive/60 hover:bg-newBgColorInner/60"
                        )}
                    >
                        <div className={clsx(
                            "absolute top-0 right-0 w-16 h-16 rounded-bl-3xl transition-transform group-hover:scale-110 opacity-10",
                            selectedCategory === cat ? "bg-white" : "bg-buttonActive"
                        )} />
                        <span className={clsx(
                            "text-[18px] font-[750] block mb-1",
                            selectedCategory === cat ? "text-white" : "text-white/90"
                        )}>{cat}</span>
                        <span className={clsx(
                            "text-[12px] font-[600] uppercase tracking-widest",
                            selectedCategory === cat ? "text-white/70" : "text-buttonActive"
                        )}>
                            {t('generate_ideas', 'Generate Ideas')}
                        </span>
                    </button>
                ))}
            </div>

            {isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center py-[100px] gap-6">
                    <div className="relative w-24 h-24">
                        <div className="absolute inset-0 border-4 border-buttonActive/10 rounded-full" />
                        <div className="absolute inset-0 border-t-4 border-buttonActive rounded-full animate-spin" />
                        <div className="absolute inset-4 border-2 border-purple-500/20 rounded-full animate-reverse-spin" />
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-buttonActive font-[800] uppercase tracking-[0.3em] text-[14px] animate-pulse">Brainstorming...</span>
                        <p className="text-textItemBlur text-[14px]">Consulting the creativity engine for {selectedCategory}</p>
                    </div>
                </div>
            ) : ideas.length > 0 ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-[24px] pb-[40px]">
                    {ideas.map((idea, idx) => (
                        <div key={idx} className="bg-newBgColorInner/60 border border-tableBorder rounded-[24px] p-[32px] flex flex-col gap-6 hover:shadow-2xl transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-[4px] h-full bg-buttonActive opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-buttonActive/10 text-buttonActive flex items-center justify-center font-[800] text-[15px]">
                                        {idx + 1}
                                    </div>
                                    <h3 className="text-[20px] font-[750] text-white group-hover:text-buttonActive transition-colors">{idea.topic}</h3>
                                </div>
                                <button className="p-2 rounded-lg bg-white/5 hover:bg-buttonActive/20 text-white/40 hover:text-buttonActive transition-all">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                    </svg>
                                </button>
                            </div>
                            <div className="bg-black/20 rounded-2xl p-6 border border-white/5 relative group/caption">
                                <p className="text-white/80 leading-relaxed font-[500] text-[16px]">
                                    {idea.caption}
                                </p>
                                <div className="absolute bottom-4 right-4 text-[11px] font-[700] text-buttonActive opacity-0 group-hover/caption:opacity-100 transition-opacity uppercase tracking-widest">
                                    Suggested Caption
                                </div>
                            </div>
                            <div className="flex items-center gap-4 mt-auto">
                                <button className="flex-1 bg-buttonActive text-white font-[700] py-3 rounded-xl hover:scale-[1.02] transition-all text-[14px]">
                                    {t('use_this_idea', 'Create Post')}
                                </button>
                                <button className="px-6 py-3 rounded-xl bg-white/5 text-white/60 font-[700] hover:bg-white/10 transition-all text-[14px]">
                                    {t('save_to_drafts', 'Save Draft')}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-[120px] bg-newBgColorInner/20 rounded-[40px] border border-dashed border-tableBorder">
                    <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center text-white/20 mb-6">
                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                    </div>
                    <h2 className="text-[22px] font-[750] text-white/40 mb-2">{t('select_category_prompt', 'Select a category to begin')}</h2>
                    <p className="text-textItemBlur max-w-sm text-center">Choose a theme above and our AI will generate tailored social media ideas for you.</p>
                </div>
            )}
        </div>
    );
};
