import { useEffect, useState } from 'react';
import { Trash2, Upload, Download, Search, Edit } from 'lucide-react';
import api, { BACKEND_ORIGIN } from '../services/api';

const VEHICLE_CATEGORIES = [
  'Two-Wheeler',
  'Three-Wheeler',
  'Car',
  'Taxi & Fleet',
  'SUV & MUV',
  'Commercial',
  'Tractor',
];

export default function AdminCompatibilityPage() {
  const [manufacturers, setManufacturers] = useState([]);
  const [models, setModels] = useState([]);
  const [products, setProducts] = useState([]);
  const [mappings, setMappings] = useState([]);

  const [mName, setMName] = useState('');
  const [mCat, setMCat] = useState('Car');
  const [modManId, setModManId] = useState('');
  const [modName, setModName] = useState('');
  const [modFuel, setModFuel] = useState('Petrol');
  const [editingModelId, setEditingModelId] = useState(null);

  const [mapProdId, setMapProdId] = useState('');
  const [mapModId, setMapModId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const loadAll = async () => {
    const [manRes, modRes, prodRes, mapRes] = await Promise.all([
      api.get('/admin/compatibility/manufacturers'),
      api.get('/admin/compatibility/models'),
      api.get('/admin/products?size=200'),
      api.get('/admin/compatibility/mappings'),
    ]);
    setManufacturers(manRes.data || []);
    setModels(modRes.data || []);
    setProducts(prodRes.data?.content || []);
    setMappings(mapRes.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addManufacturer = async (e) => {
    e.preventDefault();
    await api.post('/admin/compatibility/manufacturers', { name: mName, vehicleCategory: mCat, active: true });
    setMName('');
    loadAll();
  };

  const saveModel = async (e) => {
    e.preventDefault();
    const payload = {
      manufacturerId: Number(modManId),
      name: modName,
      fuelType: modFuel,
      yearFrom: 2016,
      yearTo: 2026,
    };
    if (editingModelId) {
      await api.put(`/admin/compatibility/models/${editingModelId}`, payload);
      setEditingModelId(null);
    } else {
      await api.post('/admin/compatibility/models', payload);
    }
    setModName('');
    loadAll();
  };

  const startEditModel = (vm) => {
    setEditingModelId(vm.id);
    setModManId(String(vm.manufacturer?.id || ''));
    setModName(vm.name);
    setModFuel(vm.fuelType || 'Petrol');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addMapping = async (e) => {
    e.preventDefault();
    await api.post('/admin/compatibility/mappings', {
      productId: Number(mapProdId),
      vehicleModelId: Number(mapModId),
      verified: true,
    });
    loadAll();
  };

  const downloadCsv = async (path, filename) => {
    const token = localStorage.getItem('bw_token');
    const res = await fetch(`${BACKEND_ORIGIN}${path}`, { headers: { Authorization: `Bearer ${token}` } });
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = window.URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/admin/compatibility/import/csv', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportResult(res.data);
      await loadAll();
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const matchesSearch = (cat, make, modelName, extra = '') => {
    if (catFilter && cat !== catFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return `${cat} ${make} ${modelName} ${extra}`.toLowerCase().includes(q);
  };

  const filteredModels = models.filter((vm) =>
    matchesSearch(vm.manufacturer?.vehicleCategory, vm.manufacturer?.name, vm.name, vm.fuelType)
  );
  const filteredMappings = mappings.filter((m) =>
    matchesSearch(
      m.vehicleModel?.manufacturer?.vehicleCategory,
      m.vehicleModel?.manufacturer?.name,
      m.vehicleModel?.name,
      `${m.product?.name} ${m.product?.modelNumber} ${m.product?.sku}`
    )
  );

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Vehicle &amp; Compatibility Management</h2>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadCsv('/api/admin/compatibility/template/csv', 'vehicles-import-template.csv')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
          >
            <Download size={15} /> CSV Template
          </button>
          <label className="btn btn-sm btn-bw-accent mb-0 d-flex align-items-center gap-1">
            <Upload size={15} /> {importing ? 'Importing...' : 'Import Vehicles CSV'}
            <input type="file" accept=".csv,text/csv" hidden onChange={handleImportCsv} />
          </label>
          <button
            type="button"
            onClick={() => downloadCsv('/api/admin/compatibility/export/csv', 'vehicles-compatibility-export.csv')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {importResult && (
        <div className="alert alert-success py-2 small d-flex justify-content-between align-items-center mb-3">
          <span>
            <strong>Vehicles Import Complete:</strong> {importResult.modelsProcessed} vehicle models processed, {importResult.mappingsCreated} new battery mappings linked.
          </span>
          <button type="button" className="btn-close btn-sm" onClick={() => setImportResult(null)} />
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <div className="admin-card p-3 h-100">
            <h6 className="mb-3">1. Add Vehicle Manufacturer</h6>
            <form onSubmit={addManufacturer} className="d-flex flex-column gap-2">
              <select className="form-select form-select-sm" value={mCat} onChange={(e) => setMCat(e.target.value)}>
                {VEHICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. Bajaj, Maruti Suzuki, Piaggio"
                required
                value={mName}
                onChange={(e) => setMName(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-bw-primary">Add Manufacturer</button>
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="admin-card p-3 h-100">
            <h6 className="mb-3">{editingModelId ? 'Edit Vehicle Model' : '2. Add Vehicle Model'}</h6>
            <form onSubmit={saveModel} className="d-flex flex-column gap-2">
              <select className="form-select form-select-sm" required value={modManId} onChange={(e) => setModManId(e.target.value)}>
                <option value="">Select Manufacturer</option>
                {manufacturers.map((m) => (
                  <option key={m.id} value={m.id}>{m.vehicleCategory} - {m.name}</option>
                ))}
              </select>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Model name (e.g. Swift, RE Compact, Activa)"
                required
                value={modName}
                onChange={(e) => setModName(e.target.value)}
              />
              <select className="form-select form-select-sm" value={modFuel} onChange={(e) => setModFuel(e.target.value)}>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="Electric">Electric</option>
              </select>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-sm btn-bw-primary flex-grow-1">
                  {editingModelId ? 'Save Model' : 'Add Model'}
                </button>
                {editingModelId && (
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => { setEditingModelId(null); setModName(''); }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="admin-card p-3 h-100">
            <h6 className="mb-3">3. Link Verified Battery</h6>
            <form onSubmit={addMapping} className="d-flex flex-column gap-2">
              <select className="form-select form-select-sm" required value={mapModId} onChange={(e) => setMapModId(e.target.value)}>
                <option value="">Select Vehicle Model</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>{m.manufacturer?.vehicleCategory}: {m.manufacturer?.name} {m.name} ({m.fuelType})</option>
                ))}
              </select>
              <select className="form-select form-select-sm" required value={mapProdId} onChange={(e) => setMapProdId(e.target.value)}>
                <option value="">Select Battery Product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.brand?.name} {p.name} ({p.modelNumber})</option>
                ))}
              </select>
              <button type="submit" className="btn btn-sm btn-bw-accent">Link &amp; Verify</button>
            </form>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="admin-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><Search size={14} /></span>
              <input
                type="search"
                className="form-control"
                placeholder="Search vehicle, brand, fuel, or battery SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select className="form-select form-select-sm" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="">All Vehicle Types</option>
              {VEHICLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-2 text-md-end small text-muted fw-semibold">
            {filteredModels.length} models &bull; {filteredMappings.length} links
          </div>
        </div>
      </div>

      {/* Vehicle Models Table */}
      <div className="admin-card p-3 mb-4">
        <h6 className="mb-3">Vehicle Models ({filteredModels.length})</h6>
        <div className="table-responsive" style={{ maxHeight: '280px', overflowY: 'auto' }}>
          <table className="table table-sm table-hover small mb-0">
            <thead>
              <tr><th>Type</th><th>Manufacturer</th><th>Model</th><th>Fuel</th><th className="text-end">Actions</th></tr>
            </thead>
            <tbody>
              {filteredModels.map((vm) => (
                <tr key={vm.id}>
                  <td><span className="badge bg-light text-dark border">{vm.manufacturer?.vehicleCategory}</span></td>
                  <td>{vm.manufacturer?.name}</td>
                  <td className="fw-semibold">{vm.name}</td>
                  <td>{vm.fuelType}</td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => startEditModel(vm)}>
                        <Edit size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={async () => {
                          if (window.confirm('Delete this vehicle model?')) {
                            await api.delete(`/admin/compatibility/models/${vm.id}`);
                            loadAll();
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verified Mappings Table */}
      <div className="admin-card p-3">
        <h6 className="mb-3">Verified Compatibility Records ({filteredMappings.length})</h6>
        <div className="table-responsive" style={{ maxHeight: '320px', overflowY: 'auto' }}>
          <table className="table table-sm table-hover small mb-0">
            <thead>
              <tr>
                <th>Vehicle Type</th>
                <th>Vehicle</th>
                <th>Fuel</th>
                <th>Compatible Battery</th>
                <th>Model / SKU</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMappings.map((m) => (
                <tr key={m.id}>
                  <td><span className="badge bg-light text-dark border">{m.vehicleModel?.manufacturer?.vehicleCategory}</span></td>
                  <td>{m.vehicleModel?.manufacturer?.name} {m.vehicleModel?.name}</td>
                  <td>{m.vehicleModel?.fuelType}</td>
                  <td>{m.product?.name}</td>
                  <td>{m.product?.modelNumber}</td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={async () => {
                        await api.delete(`/admin/compatibility/mappings/${m.id}`);
                        loadAll();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
