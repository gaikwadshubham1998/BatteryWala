import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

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
      const res = await api.get('/public/settings');
      setSettings((prev) => ({ ...prev, ...res.data }));
    } catch {
      // Keep fallback defaults if backend is offline
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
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
