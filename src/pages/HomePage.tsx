import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BellRing, MapPinned, MoonStar, Radar, ShieldCheck, Zap } from 'lucide-react';
import Button from '@/components/Button';
import GlassCard from '@/components/GlassCard';
import { useAppContext } from '@/context/AppContext';

const FEATURES = [
  {
    icon: Radar,
    title: 'Live GPS tracking',
    body: 'Your position updates continuously in the background, calculated with precise Haversine distance math.',
  },
  {
    icon: BellRing,
    title: 'Loud multi-sensory alarm',
    body: 'Siren, vibration, notification, and a spoken announcement all fire together — impossible to sleep through.',
  },
  {
    icon: MapPinned,
    title: 'Set your stop, your way',
    body: 'Search by name, drop a pin on the map, or use your current location as the destination.',
  },
  {
    icon: ShieldCheck,
    title: 'Works when you doze off',
    body: 'A screen wake lock and background-safe tracking keep watch even while your phone is idle.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { destination } = useAppContext();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* Hero */}
      <section className="relative overflow-hidden pt-14 pb-16 sm:pt-24 sm:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-[-10%] h-72 w-72 rounded-full bg-transit-blue/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-[-10%] h-64 w-64 rounded-full bg-transit-blue-light/20 blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative flex flex-col items-start gap-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-transit-blue/20 bg-transit-blue/10 px-4 py-1.5 text-xs font-semibold text-transit-blue dark:text-transit-blue-light">
            <MoonStar size={14} /> Built for every commuter who dozes off
          </span>

          <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.05] tracking-tight text-transit-ink dark:text-white max-w-2xl">
            Sleep peacefully.
            <br />
            We'll wake you at <span className="text-transit-blue dark:text-transit-blue-light">the right stop.</span>
          </h1>

          <p className="max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-300">
            WakeMe Bus watches your live location on the map and jolts you awake — siren, buzz, and voice — the moment
            your stop is close. Set it once, close your eyes, arrive on time.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button size="lg" onClick={() => navigate('/destination')} icon={<Zap size={20} />}>
              {destination ? 'Change Destination' : 'Start Journey'}
            </Button>
            {destination && (
              <Button size="lg" variant="secondary" onClick={() => navigate('/journey')}>
                Resume to {destination.name.split(',')[0]}
              </Button>
            )}
          </div>
        </motion.div>
      </section>

      {/* Feature grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-20">
        {FEATURES.map(({ icon: Icon, title, body }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
          >
            <GlassCard className="h-full flex gap-4 items-start">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-transit-blue text-white shadow-glow">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-display font-semibold text-transit-ink dark:text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{body}</p>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
