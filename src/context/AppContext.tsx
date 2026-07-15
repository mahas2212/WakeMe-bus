import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AppSettings, Destination } from '@/types';
import { useSettings } from '@/hooks/useSettings';
import { storage } from '@/services/storage';

interface AppContextValue {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  destination: Destination | null;
  setDestination: (destination: Destination | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { settings, updateSettings } = useSettings();
  const [destination, setDestinationState] = useState<Destination | null>(() => storage.getActiveJourney());

  const setDestination = (dest: Destination | null) => {
    setDestinationState(dest);
    storage.setActiveJourney(dest);
  };

  return (
    <AppContext.Provider value={{ settings, updateSettings, destination, setDestination }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
