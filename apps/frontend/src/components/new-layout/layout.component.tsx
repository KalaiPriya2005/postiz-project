'use client';

import React, { ReactNode, useCallback } from 'react';
import { Logo } from '@gitroom/frontend/components/new-layout/logo';
import { Plus_Jakarta_Sans } from 'next/font/google';
const ModeComponent = dynamic(
  () => import('@gitroom/frontend/components/layout/mode.component'),
  {
    ssr: false,
  }
);

import clsx from 'clsx';
import dynamic from 'next/dynamic';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { CheckPayment } from '@gitroom/frontend/components/layout/check.payment';
import { ToolTip } from '@gitroom/frontend/components/layout/top.tip';
import { ShowMediaBoxModal } from '@gitroom/frontend/components/media/media.component';
import { ShowLinkedinCompany } from '@gitroom/frontend/components/launches/helpers/linkedin.component';
import { MediaSettingsLayout } from '@gitroom/frontend/components/launches/helpers/media.settings.component';
import { Toaster } from '@gitroom/react/toaster/toaster';
import { ShowPostSelector } from '@gitroom/frontend/components/post-url-selector/post.url.selector';
import { NewSubscription } from '@gitroom/frontend/components/layout/new.subscription';
import { Support } from '@gitroom/frontend/components/layout/support';
import { ContinueProvider } from '@gitroom/frontend/components/layout/continue.provider';
import { ContextWrapper } from '@gitroom/frontend/components/layout/user.context';
import { CopilotKit } from '@copilotkit/react-core';
import { MantineWrapper } from '@gitroom/react/helpers/mantine.wrapper';
import { Impersonate } from '@gitroom/frontend/components/layout/impersonate';
import { Title } from '@gitroom/frontend/components/layout/title';
import { TopMenu } from '@gitroom/frontend/components/layout/top.menu';
import { LanguageComponent } from '@gitroom/frontend/components/layout/language.component';
import { ChromeExtensionComponent } from '@gitroom/frontend/components/layout/chrome.extension.component';
import NotificationComponent from '@gitroom/frontend/components/notifications/notification.component';
import { OrganizationSelector } from '@gitroom/frontend/components/layout/organization.selector';
import { StreakComponent } from '@gitroom/frontend/components/layout/streak.component';
import { PreConditionComponent } from '@gitroom/frontend/components/layout/pre-condition.component';
import { AttachToFeedbackIcon } from '@gitroom/frontend/components/new-layout/sentry.feedback.component';
import { FirstBillingComponent } from '@gitroom/frontend/components/billing/first.billing.component';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const jakartaSans = Plus_Jakarta_Sans({
  weight: ['600', '500', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
});

export const LayoutComponent = ({ children }: { children: ReactNode }) => {
  const fetch = useFetch();
  const pathname = usePathname();

  const { backendUrl, billingEnabled, isGeneral } = useVariables();

  // Feedback icon component attaches Sentry feedback to a top-bar icon when DSN is present
  const searchParams = useSearchParams();
  const load = useCallback(async (path: string) => {
    return await (await fetch(path)).json();
  }, []);
  const { data: user, mutate } = useSWR('/user/self', load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    refreshWhenOffline: false,
    refreshWhenHidden: false,
  });

  if (!user) return null;

  const tabs = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Growth Analytics', path: '/growth-analytics' },
    { name: 'Channel Statistics', path: '/channel-statistics' },
    { name: 'SM Analytics', path: '/sm-analytics' },
    { name: 'Channel Analytics', path: '/analytics' },
  ];

  return (
    <ContextWrapper user={user}>
      <CopilotKit
        credentials="include"
        runtimeUrl={backendUrl + '/copilot/chat'}
        showDevConsole={false}
      >
        <MantineWrapper>
          <ToolTip />
          <Toaster />
          <CheckPayment check={searchParams.get('check') || ''} mutate={mutate}>
            <ShowMediaBoxModal />
            <ShowLinkedinCompany />
            <MediaSettingsLayout />
            <ShowPostSelector />
            <PreConditionComponent />
            <NewSubscription />
            <ContinueProvider />
            <div
              className={clsx(
                'flex flex-col min-h-screen min-w-screen text-newTextColor p-[12px]',
                jakartaSans.className
              )}
            >
              <div>{user?.admin ? <Impersonate /> : <div />}</div>
              {user.tier === 'FREE' && isGeneral && billingEnabled ? (
                <FirstBillingComponent />
              ) : (
                <div className="flex-1 flex gap-[12px] flex-col">
                  <Support />

                  <div className="flex-1 bg-newBgLineColor rounded-[12px] overflow-hidden flex flex-col gap-[1px] blurMe">
                    <div className="flex bg-newBgColorInner h-[68px] px-[24px] lg:px-[32px] items-center border-b border-tableBorder/50 sticky top-0 z-50">
                      <div className="mr-[32px] flex items-center">
                        <Logo />
                      </div>
                      <div className="text-[20px] font-[600] flex flex-1 tracking-wide text-newTextColor">
                        <Title />
                      </div>
                      <div className="flex gap-[20px] lg:gap-[24px] text-textItemBlur items-center text-[14px]">
                        <StreakComponent />
                        <div className="w-[1px] h-[24px] bg-blockSeparator" />
                        <OrganizationSelector />
                        <div className="hover:text-newTextColor transition-colors flex items-center cursor-pointer">
                          <ModeComponent />
                        </div>
                        <div className="w-[1px] h-[24px] bg-blockSeparator" />
                        <LanguageComponent />
                        <ChromeExtensionComponent />
                        <div className="w-[1px] h-[24px] bg-blockSeparator" />
                        <AttachToFeedbackIcon />
                        <NotificationComponent />
                      </div>
                    </div>

                    {/* Top-Level Tab Navigation */}
                    <div className="bg-newBgColorInner px-[24px] lg:px-[32px] pt-[12px] flex gap-[28px] border-b border-tableBorder relative z-40">
                      {tabs.map((tab) => {
                        const isActive = pathname === tab.path || (tab.path === '/dashboard' && pathname === '/');
                        return (
                          <Link
                            key={tab.path}
                            href={tab.path}
                            className={clsx(
                              "pb-[12px] pt-[4px] text-[14px] font-[500] transition-colors relative group",
                              isActive
                                ? "text-newTextColor"
                                : "text-textItemBlur hover:text-newTextColor"
                            )}
                          >
                            <span className="relative z-10 tracking-wide">{tab.name}</span>
                            {isActive && (
                              <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-buttonActive rounded-t-sm shadow-[0_-2px_10px_rgba(var(--button-active-rgb,255,255,255),0.4)]" />
                            )}
                            {/* Hover effect for inactive tabs */}
                            {!isActive && (
                              <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-transparent group-hover:bg-tableBorder/50 transition-colors rounded-t-sm" />
                            )}
                          </Link>
                        );
                      })}
                    </div>

                    <div className="flex flex-1 gap-[1px] bg-newBgColor overflow-hidden">
                      {/* Sidebar */}
                      <div className="w-[240px] min-w-[240px] bg-newBgColorInner flex flex-col py-[16px] px-[8px] overflow-y-auto">
                        <TopMenu />
                      </div>
                      {/* Main content area */}
                      <div className="flex flex-1 bg-newBgColor overflow-y-auto">{children}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CheckPayment>
        </MantineWrapper>
      </CopilotKit>
    </ContextWrapper>
  );
};
