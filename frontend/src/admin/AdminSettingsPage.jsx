import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';

export default function AdminSettingsPage() {
  const { refreshSettings } = useSettings();
  const [settingsList, setSettingsList] = useState([]);
  const [values, setValues] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then((res) => {
      const list = res.data || [];
      setSettingsList(list);
      const map = {};
      list.forEach((s) => { map[s.settingKey] = s.settingValue || ''; });
      setValues(map);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(false);
    await api.put('/admin/settings', values);
    await refreshSettings();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <h2 className="h4 mb-4">Website &amp; Business Settings</h2>
      {saved && <div className="alert alert-success py-2 small">Settings saved successfully!</div>}

      <form onSubmit={handleSave} className="admin-card p-3 p-md-4">
        <div className="row g-3">
          {settingsList.map((s) => (
            <div key={s.settingKey} className="col-md-6">
              <label className="form-label small fw-semibold text-uppercase">
                {s.settingKey.replace(/_/g, ' ')}
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={values[s.settingKey] ?? ''}
                onChange={(e) => setValues({ ...values, [s.settingKey]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <button type="submit" className="btn btn-bw-primary d-inline-flex align-items-center gap-2">
            <Save size={16} /> Save All Settings
          </button>
        </div>
      </form>
    </div>
  );
}
