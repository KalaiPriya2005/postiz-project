'use client';
import { FC, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import Link from 'next/link';

export const MenuItem: FC<{ label: string; icon: ReactNode; path: string }> = ({
  label,
  icon,
  path,
}) => {
  const currentPath = usePathname();
  const isActive = currentPath === path || (path !== '/dashboard' && currentPath.startsWith(path));

  return (
    <Link
      prefetch={true}
      href={path}
      className={clsx(
        'group flex items-center gap-[12px] px-[14px] py-[10px] rounded-[12px] transition-all duration-200 ease-in-out w-full',
        isActive
          ? 'bg-gradient-to-r from-buttonActive/10 to-buttonActive/5 text-newTextColor shadow-[0_4px_12px_rgba(0,0,0,0.1)] border border-buttonActive/20'
          : 'text-textItemBlur hover:bg-newBgLineColor hover:text-newTextColor'
      )}
    >
      <div className={clsx(
        'transition-colors duration-200',
        isActive ? 'text-buttonActive' : 'group-hover:text-newTextColor'
      )}>
        {icon}
      </div>
      <span className={clsx(
        'text-[15px] font-[500] whitespace-nowrap transition-all duration-200',
        isActive ? 'text-newTextColor font-[600]' : ''
      )}>
        {label}
      </span>
      {isActive && (
        <div className="ml-auto w-[4px] h-[16px] bg-buttonActive rounded-full shadow-[0_0_8px_rgba(var(--buttonActive-rgb),0.5)]" />
      )}
    </Link>
  );
};
