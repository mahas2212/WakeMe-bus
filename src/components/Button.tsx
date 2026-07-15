import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import clsx from '@/utils/clsx';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-transit-blue text-white shadow-glow hover:bg-transit-blue-dark active:bg-transit-blue-dark disabled:bg-transit-blue/50',
  secondary:
    'bg-white text-transit-ink border border-slate-200 hover:bg-slate-50 dark:bg-white/10 dark:text-white dark:border-white/10 dark:hover:bg-white/20',
  danger: 'bg-transit-alarm text-white hover:bg-red-600 active:bg-red-700',
  success: 'bg-transit-go text-white hover:bg-emerald-600 active:bg-emerald-700',
  ghost: 'bg-transparent text-transit-blue hover:bg-transit-blue/10 dark:text-transit-blue-light',
};

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm px-3.5 py-2 gap-1.5',
  md: 'text-sm sm:text-base px-5 py-3 gap-2',
  lg: 'text-base sm:text-lg px-7 py-4 gap-2.5',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.96 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      className={clsx(
        'inline-flex items-center justify-center rounded-2xl font-display font-semibold tracking-tight transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      disabled={disabled}
      {...rest}
    >
      {icon}
      {children}
    </motion.button>
  );
}
