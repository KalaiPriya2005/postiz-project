'use client';

export const Logo = () => {
  return (
    <div className="flex items-center gap-[12px] pl-[8px] pr-[16px] select-none cursor-pointer transition-opacity hover:opacity-80">
      <img
        src="/aram-logo.png"
        alt="Aram logo"
        className="h-[32px] w-auto object-contain drop-shadow-sm"
        onError={(e) => {
          // Fallback if logo doesn't exist
          e.currentTarget.style.display = 'none';
        }}
      />
    </div>
  );
};
