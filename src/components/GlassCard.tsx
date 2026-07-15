import type { HTMLAttributes, ReactNode } from 'react';
import clsx from '@/utils/clsx';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

export default function GlassCard({ children, className, padded = true, ...rest }: GlassCardProps) {
  return (
    <div
      className={clsx(
        'rounded-3xl border border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl shadow-glass dark:shadow-glass-dark',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
