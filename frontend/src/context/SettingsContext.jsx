import { createContext, useContext, useEffect, useState } from 'react';
import api, { fetchPublicWithCache } from '../services/api';

const SettingsContext = createContext({});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    business_name: 'Pune Power & Battery Solutions',
    business_tagline: 'Powering Every Journey. Energising Every Home.',
    working_hours: 'Mon - Sun: 9:00 AM - 9:00 PM',
    business_address: 'Pune, Maharashtra, India',
  });
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = async () => {
    try {
      await fetchPublicWithCache('settings', '/public/settings', (data) => {
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      });
    } catch {
      // Keep fallback defaults if backend is offline
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    api.get('/public/ping', { timeout: 60000 }).catch(() => {});
    refreshSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loaded, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
