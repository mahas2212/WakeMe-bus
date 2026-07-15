import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, VolumeX } from 'lucide-react';
import Button from '@/components/Button';
import { formatDistance } from '@/utils/geo';

interface AlarmOverlayProps {
  visible: boolean;
  destinationName: string;
  distanceMeters: number | null;
  onStop: () => void;
}

export default function AlarmOverlay({ visible, destinationName, distanceMeters, onStop }: AlarmOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-transit-alarm/95 px-6 text-center text-white"
        >
          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            className="relative grid h-32 w-32 place-items-center rounded-full bg-white/15"
          >
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-white/40" />
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-white/40 [animation-delay:0.6s]" />
            <BellRing size={56} strokeWidth={2} />
          </motion.div>

          <div className="space-y-2">
            <p className="font-display text-2xl sm:text-4xl font-bold">Wake up!</p>
            <p className="text-base sm:text-lg text-white/90">
              You're approaching <span className="font-semibold">{destinationName}</span>
            </p>
            {distanceMeters !== null && (
              <p className="text-sm sm:text-base text-white/75">{formatDistance(distanceMeters)} remaining</p>
            )}
          </div>

          <Button
            variant="secondary"
            size="lg"
            icon={<VolumeX size={22} />}
            onClick={onStop}
            className="!bg-white !text-transit-alarm hover:!bg-white/90 shadow-2xl"
          >
            Stop Alarm
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
