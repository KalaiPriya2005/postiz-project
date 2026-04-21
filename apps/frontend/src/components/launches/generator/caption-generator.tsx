'use client';

import React, { FC, useCallback, useState } from 'react';
import { useUser } from '@gitroom/frontend/components/layout/user.context';
import { useRouter } from 'next/navigation';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useModals } from '@gitroom/frontend/components/layout/new-modal';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { Button } from '@gitroom/react/form/button';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { Textarea } from '@gitroom/react/form/textarea';
import { Select } from '@gitroom/react/form/select';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { useToaster } from '@gitroom/react/toaster/toaster';

const CaptionGeneratorInner: FC = () => {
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
            const data = await response.json();
            setGeneratedCaption(data.caption);
        } catch (e) {
            toaster.show(t('failed_to_generate_caption', 'Failed to generate caption'), 'error');
        } finally {
            setLoading(false);
        }
    }, [t, toaster]);

    const copyToClipboard = useCallback(() => {
        navigator.clipboard.writeText(generatedCaption);
        toaster.show(t('copied_to_clipboard', 'Copied to clipboard'), 'success');
    }, [generatedCaption, t, toaster]);

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormProvider {...form}>
                <Textarea
                    label={t('topic_description', 'Topic or Description')}
                    placeholder={t('enter_topic_placeholder', 'e.g. Launching Aram Analytics dashboard')}
                    {...register('topic', { required: true, minLength: 5 })}
                />
                <Select label={t('tone', 'Tone')} {...register('tone')}>
                    <option value="professional">{t('professional', 'Professional')}</option>
                    <option value="casual">{t('casual', 'Casual')}</option>
                    <option value="marketing">{t('marketing', 'Marketing')}</option>
                </Select>
                <div className="flex justify-end mt-2">
                    <Button type="submit" loading={loading} disabled={topicValue.length < 5}>
                        {t('generate_caption', 'Generate Caption')}
                    </Button>
                </div>

                {generatedCaption && (
                    <div className="mt-6 p-4 bg-newBgColor rounded-lg border border-newBorder relative group">
                        <h3 className="text-sm font-semibold mb-2 text-textItemBlur uppercase tracking-wider">
                            {t('generated_output', 'Generated Output')}
                        </h3>
                        <div className="whitespace-pre-wrap text-newTextColor mb-8">
                            {generatedCaption}
                        </div>
                        <button
                            type="button"
                            onClick={copyToClipboard}
                            className="absolute bottom-4 right-4 px-4 py-2 bg-[#612BD3] hover:bg-[#5221b3] transition-colors rounded-md text-sm font-bold text-white flex items-center gap-2 shadow-lg"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            {t('copy', 'Copy')}
                        </button>
                    </div>
                )}
            </FormProvider>
        </form>
    );
};

export const CaptionGeneratorComponent = () => {
    const t = useT();
    const user = useUser();
    const router = useRouter();
    const modal = useModals();

    const openGenerator = useCallback(async () => {
        if (!user?.tier?.ai) {
            if (
                await deleteDialog(
                    t('upgrade_required', 'You need to upgrade to use this feature'),
                    t('move_to_billing', 'Move to billing'),
                    t('payment_required', 'Payment Required')
                )
            ) {
                router.push('/billing');
            }
            return;
        }
        modal.openModal({
            title: t('ai_caption_generator', 'AI Caption Generator'),
            size: 'xl',
            children: <div className="p-6 bg-newBgColorInner text-textColor rounded-lg"><CaptionGeneratorInner /></div>,
        });
    }, [user, t, router, modal]);

    return (
        <div
            className="h-[44px] w-[44px] group-[.sidebar]:w-full bg-[#3b82f6] hover:bg-[#2563eb] transition-colors justify-center items-center flex rounded-[8px] cursor-pointer"
            onClick={openGenerator}
            title={t('ai_caption_generator', 'AI Caption Generator')}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <path d="M13 8l3 3-3 3" />
                <path d="M8 11h8" />
            </svg>
        </div>
    );
};
