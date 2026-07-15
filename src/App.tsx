import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import NavBar from '@/components/NavBar';
import OfflineBanner from '@/components/OfflineBanner';
import HomePage from '@/pages/HomePage';
import DestinationPage from '@/pages/DestinationPage';
import JourneyPage from '@/pages/JourneyPage';
import SettingsPage from '@/pages/SettingsPage';
import HistoryPage from '@/pages/HistoryPage';
import { primeVoices } from '@/services/speech';

export default function App() {
  useEffect(() => {
    primeVoices();
  }, []);

  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col">
        <OfflineBanner />
        <NavBar />
        <main className="flex-1 pb-20 sm:pb-0">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destination" element={<DestinationPage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </AppProvider>
  );
}
