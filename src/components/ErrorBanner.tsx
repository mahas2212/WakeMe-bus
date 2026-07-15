import { AlertTriangle, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';

interface ErrorBannerProps {
  message: string;
  variant?: 'error' | 'offline';
}

export default function ErrorBanner({ message, variant = 'error' }: ErrorBannerProps) {
  const Icon = variant === 'offline' ? WifiOff : AlertTriangle;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3 rounded-2xl border border-transit-alarm/30 bg-transit-alarm/10 px-4 py-3 text-sm text-transit-alarm"
      role="alert"
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <p className="font-medium leading-snug">{message}</p>
    </motion.div>
  );
}
