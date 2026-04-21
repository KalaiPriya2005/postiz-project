'use client';

import React, { FC, useCallback, useState } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { Button } from '@gitroom/react/form/button';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Textarea } from '@gitroom/react/form/textarea';
import { Select } from '@gitroom/react/form/select';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';

export const CaptionGeneratorPage: FC = () => {
    const fetch = useFetch();
    const [loading, setLoading] = useState(false);
    const [generatedCaption, setGeneratedCaption] = useState('');
    const t = useT();
    const toaster = useToaster();

    const form = useForm({
        mode: 'all',
        values: {
            topic: '',
            tone: 'professional',
        },
    });

    const { watch, handleSubmit, register } = form;
    const topicValue = watch('topic') || '';

    const onSubmit: SubmitHandler<{
        topic: string;
        tone: string;
    }> = useCallback(async (values) => {
        setLoading(true);
        try {
            const response = await fetch('/posts/generator/caption', {
                method: 'POST',
                body: JSON.stringify(values),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to generate');
            }
            const data = await response.json();
            setGeneratedCaption(data.caption);
        } catch (e: any) {
            toaster.show(e.message || t('failed_to_generate_caption', 'Failed to generate caption'), 'warning');
        } finally {
            setLoading(false);
        }
    }, [t, toaster, fetch]);

    const copyToClipboard = useCallback(() => {
        if (!generatedCaption) return;
        navigator.clipboard.writeText(generatedCaption);
        toaster.show(t('copied_to_clipboard', 'Copied to clipboard'), 'success');
    }, [generatedCaption, t, toaster]);

    return (
        <div className="flex-1 p-8 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-newTextColor mb-2">
                        {t('caption_generator', 'Caption Generator')}
                    </h1>
                    <p className="text-textItemBlur">
                        {t('caption_generator_desc', 'Use AI to generate engaging social media captions and hashtags for your posts.')}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Side */}
                    <div className="bg-newBgColorInner p-6 rounded-2xl border border-tableBorder/50 shadow-xl">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <FormProvider {...form}>
                                <Textarea
                                    name="topic"
                                    label={t('topic_description', 'Topic or Description')}
                                    placeholder={t('enter_topic_placeholder', 'e.g. Launching Aram Analytics dashboard')}
                                    rows={6}
                                />
                                <Select
                                    name="tone"
                                    label={t('tone', 'Tone')}
                                >
                                    <option value="professional">{t('professional', 'Professional')}</option>
                                    <option value="casual">{t('casual', 'Casual')}</option>
                                    <option value="marketing">{t('marketing', 'Marketing')}</option>
                                </Select>
                                <div className="pt-4">
                                    <Button
                                        type="submit"
                                        loading={loading}
                                        disabled={topicValue.length < 2}
                                        className="w-full bg-[#612BD3] hover:bg-[#5221b3] text-white font-bold py-6 rounded-xl"
                                    >
                                        {t('generate_caption', 'Generate Caption')}
                                    </Button>
                                </div>
                            </FormProvider>
                        </form>
                    </div>

                    {/* Result Side */}
                    <div className="bg-newBgColor p-6 rounded-2xl border border-tableBorder/50 shadow-xl flex flex-col min-h-[400px]">
                        <div className="flex items-center justify-between mb-4 pb-4 border-b border-tableBorder/30">
                            <h2 className="text-lg font-semibold text-newTextColor flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-buttonActive">
                                    <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.21 1.21 0 0 0 1.72 0L21.64 5.36a1.21 1.21 0 0 0 0-1.72Z" /><path d="m14 7 3 3" />
                                </svg>
                                {t('generated_caption', 'Generated Caption')}
                            </h2>
                            {generatedCaption && (
                                <button
                                    onClick={copyToClipboard}
                                    className="p-2 hover:bg-newBgLineColor rounded-lg transition-colors text-buttonActive"
                                    title={t('copy', 'Copy')}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        {!generatedCaption && !loading && (
                            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 grayscale">
                                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                                <p>{t('your_caption_will_appear_here', 'Your generated caption will appear here')}</p>
                            </div>
                        )}

                        {loading && (
                            <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-buttonActive"></div>
                                <p className="text-sm text-textItemBlur animate-pulse">{t('generating_magic', 'Generating Magic...')}</p>
                            </div>
                        )}

                        {generatedCaption && !loading && (
                            <div className="flex-1 flex flex-col">
                                <div className="flex-1 whitespace-pre-wrap text-newTextColor leading-relaxed">
                                    {generatedCaption}
                                </div>
                                <div className="mt-6 pt-6 border-t border-tableBorder/30">
                                    <Button
                                        onClick={copyToClipboard}
                                        className="w-full flex items-center justify-center gap-2 py-4 bg-newBgLineColor hover:bg-newBgColorInner text-newTextColor border border-tableBorder/50 rounded-xl transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                        </svg>
                                        {t('copy_caption_hashtags', 'Copy Caption & Hashtags')}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
