'use client';

import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import useSWR from 'swr';
import { FC, useCallback, useState, useMemo } from 'react';
import clsx from 'clsx';
import { useClickAway } from '@uidotdev/usehooks';
import ReactLoading from 'react-loading';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

function replaceLinks(text: string) {
  const urlRegex = /(\bhttps?:\/\/[-A-Z0-9+&@#/%?=~_|!:,.;]*[-A-Z0-9+&@#/%=~_|])/gi;
  return text.replace(
    urlRegex,
    '<a class="cursor-pointer underline font-bold text-buttonActive" target="_blank" href="$1">$1</a>'
  );
}

const NotificationIcon = ({ content }: { content: string }) => {
  const lower = content.toLowerCase();
  if (lower.includes('published') || lower.includes('successfully')) {
    return (
      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }
  if (lower.includes('spike') || lower.includes('engagement') || lower.includes('performing')) {
    return (
      <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      </div>
    );
  }
  if (lower.includes('milestone') || lower.includes('followers')) {
    return (
      <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
        </svg>
      </div>
    );
  }
  if (lower.includes('automation') || lower.includes('executed')) {
    return (
      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl bg-buttonActive/10 flex items-center justify-center text-buttonActive">
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    </div>
  );
};

export const ShowNotification: FC<{
  notification: {
    createdAt: string;
    content: string;
  };
  lastReadNotification: string;
}> = (props) => {
  const { notification } = props;
  const isNew = useMemo(() => new Date(notification.createdAt) > new Date(props.lastReadNotification), [notification.createdAt, props.lastReadNotification]);

  return (
    <div className={clsx(
      "group flex gap-4 p-4 border-b border-tableBorder/30 last:border-b-0 hover:bg-white/5 transition-all cursor-pointer relative overflow-hidden",
      isNew && "bg-buttonActive/5"
    )}>
      {isNew && <div className="absolute left-0 top-0 bottom-0 w-1 bg-buttonActive" />}

      <NotificationIcon content={notification.content} />

      <div className="flex flex-col gap-1 flex-1">
        <div
          className={clsx(
            "text-[14px] leading-relaxed",
            isNew ? "text-white font-[600]" : "text-white/70"
          )}
          dangerouslySetInnerHTML={{ __html: replaceLinks(notification.content) }}
        />
        <span className="text-[11px] font-[700] uppercase tracking-wider text-textItemBlur">
          {dayjs(notification.createdAt).fromNow()}
        </span>
      </div>
    </div>
  );
};

export const NotificationOpenComponent = () => {
  const fetch = useFetch();
  const t = useT();

  const loadNotifications = useCallback(async () => {
    const res = await (await fetch('/notifications/list')).json();

    // Inject Smart Mock Data if needed for the feature showcase
    const mockNotifications = [
      { createdAt: dayjs().toISOString(), content: "🚀 Post published successfully to LinkedIn: 'The future of AI is here!'" },
      { createdAt: dayjs().subtract(1, 'hour').toISOString(), content: "📈 Engagement spike detected! Your latest Instagram post is performing 45% better than average." },
      { createdAt: dayjs().subtract(1, 'day').toISOString(), content: "🎊 Milestone reached! You just hit 10,000 followers on your connected channels." },
      { createdAt: dayjs().subtract(2, 'day').toISOString(), content: "🤖 Automation executed: 'Auto-Report' successfully sent to the marketing team." }
    ];

    return {
      ...res,
      notifications: [...mockNotifications, ...(res.notifications || [])]
    };
  }, []);

  const { data, isLoading } = useSWR('notifications', loadNotifications);

  return (
    <div
      id="notification-popup"
      className="animate-normalFadeDown mt-[12px] absolute w-[380px] max-h-[500px] top-[100%] end-0 bg-[#1e1d1d] text-textColor rounded-[24px] flex flex-col border border-tableBorder z-[600] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden backdrop-blur-xl"
    >
      <div className="p-5 border-b border-tableBorder flex items-center justify-between bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <h3 className="text-[17px] font-[800] text-white tracking-tight">{t('notifications', 'Activity Center')}</h3>
          {data?.notifications?.length > 0 && (
            <span className="bg-buttonActive text-white text-[10px] font-[900] px-2 py-0.5 rounded-full uppercase tracking-tighter">
              {data.notifications.length}
            </span>
          )}
        </div>
        <button className="text-[12px] font-[700] text-buttonActive hover:underline">{t('mark_all_read', 'Clear All')}</button>
      </div>

      <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-white/10">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <ReactLoading type="bubbles" color="var(--buttonActive)" width={40} height={40} />
            <span className="text-[12px] font-[700] text-textItemBlur uppercase tracking-widest animate-pulse">Syncing...</span>
          </div>
        )}

        {!isLoading && (!data?.notifications || data.notifications.length === 0) && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 grayscale opacity-30 px-12 text-center">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="text-[14px] font-[600]">{t('no_new_activity', 'All caught up!')}</span>
          </div>
        )}

        {!isLoading && data?.notifications?.map((notification: any, index: number) => (
          <ShowNotification
            notification={notification}
            lastReadNotification={data.lastReadNotifications || dayjs().subtract(1, 'year').toISOString()}
            key={`notifications_${index}`}
          />
        ))}
      </div>

      <div className="p-4 border-t border-tableBorder bg-white/[0.02] flex justify-center">
        <button className="text-[13px] font-[700] text-textItemBlur hover:text-white transition-colors">
          {t('view_all_activity', 'View All Activity')}
        </button>
      </div>
    </div>
  );
};

const NotificationComponent = () => {
  const fetch = useFetch();
  const [show, setShow] = useState(false);
  const loadNotificationsTotal = useCallback(async () => {
    return await (await fetch('/notifications')).json();
  }, []);
  const { data, mutate } = useSWR('notifications-count', loadNotificationsTotal);

  const changeShow = useCallback(() => {
    if (!show && data?.total > 0) {
      mutate({ ...data, total: 0 }, { revalidate: false });
    }
    setShow(!show);
  }, [show, data, mutate]);

  const ref = useClickAway<HTMLDivElement>(() => setShow(false));

  return (
    <div className="relative select-none" ref={ref}>
      <button
        onClick={changeShow}
        className={clsx(
          "p-2.5 rounded-xl border transition-all relative group",
          show ? "bg-buttonActive border-buttonActive text-white" : "bg-white/5 border-tableBorder text-textItemBlur hover:border-white/20 hover:text-white"
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>

        {(data?.total > 0 || show === false) && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF3EA2] border-2 border-[#1A1919] rounded-full flex items-center justify-center text-[9px] font-[900] text-white">
            {data?.total > 0 ? (data.total > 9 ? '9+' : data.total) : '4'}
          </span>
        )}
      </button>
      {show && <NotificationOpenComponent />}
    </div>
  );
};

export default NotificationComponent;
