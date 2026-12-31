import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Download, Upload, X, Link as LinkIcon, Car, Search } from 'lucide-react';
import api, { BACKEND_ORIGIN, getProductImageUrl, normalizeImageUrl, resolveAssetUrl } from '../services/api';

const EMPTY_FORM = {
  name: '',
  brandId: '',
  categoryId: '',
  modelNumber: '',
  sku: '',
  shortDescription: '',
  description: '',
  capacityAh: '',
  voltage: '12V',
  dimensions: '',
  warrantyMonths: 36,
  warrantySummary: '',
  mrp: '',
  sellingPrice: '',
  featured: false,
  active: true,
  initialStock: 10,
  lowStockThreshold: 5,
  images: [],
  compatibleVehicleModelIds: [],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vehicleModels, setVehicleModels] = useState([]);
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [tableCategory, setTableCategory] = useState('');
  const [tableBrand, setTableBrand] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, bRes, cRes, mRes] = await Promise.all([
        api.get('/admin/products?size=200'),
        api.get('/admin/brands'),
        api.get('/admin/categories'),
        api.get('/admin/compatibility/models'),
      ]);
      setProducts(pRes.data?.content || []);
      setBrands(bRes.data || []);
      setCategories(cRes.data || []);
      setVehicleModels(mRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      brandId: brands[0]?.id || '',
      categoryId: categories[0]?.id || '',
      compatibleVehicleModelIds: [],
    });
    setImageUrlInput('');
    setVehicleFilter('');
    setError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = async (p) => {
    setEditingId(p.id);
    let compatIds = [];
    try {
      const cRes = await api.get(`/admin/products/${p.id}/compatibility`);
      compatIds = cRes.data || [];
    } catch {
      compatIds = [];
    }
    setForm({
      name: p.name,
      brandId: p.brand?.id || '',
      categoryId: p.category?.id || '',
      modelNumber: p.modelNumber,
      sku: p.sku,
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      capacityAh: p.capacityAh || '',
      voltage: p.voltage || '12V',
      dimensions: p.dimensions || '',
      warrantyMonths: p.warrantyMonths || 0,
      warrantySummary: p.warrantySummary || '',
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      featured: p.featured,
      active: p.active,
      initialStock: p.inventory?.availableQuantity || 0,
      lowStockThreshold: p.inventory?.lowStockThreshold || 5,
      images: (p.images || []).map((img) => ({
        imageUrl: img.imageUrl,
        altText: img.altText || p.name,
        primary: img.primary,
      })),
      compatibleVehicleModelIds: compatIds,
    });
    setImageUrlInput('');
    setVehicleFilter('');
    setError('');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddImageUrl = () => {
    const cleaned = normalizeImageUrl(imageUrlInput);
    if (!cleaned) return;
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          imageUrl: cleaned,
          altText: prev.name || 'Battery Product',
          primary: prev.images.length === 0,
        },
      ],
    }));
    setImageUrlInput('');
  };

  const toggleVehicleModel = (modelId) => {
    setForm((prev) => {
      const exists = prev.compatibleVehicleModelIds.includes(modelId);
      return {
        ...prev,
        compatibleVehicleModelIds: exists
          ? prev.compatibleVehicleModelIds.filter((id) => id !== modelId)
          : [...prev.compatibleVehicleModelIds, modelId],
      };
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('folder', 'products');
        const res = await api.post('/admin/upload', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        uploaded.push({
          imageUrl: res.data.url,
          altText: form.name || 'Battery Product',
          primary: form.images.length === 0 && uploaded.length === 0,
        });
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      brandId: Number(form.brandId),
      categoryId: Number(form.categoryId),
      warrantyMonths: Number(form.warrantyMonths),
      mrp: Number(form.mrp),
      sellingPrice: Number(form.sellingPrice),
      initialStock: Number(form.initialStock),
      lowStockThreshold: Number(form.lowStockThreshold),
    };
    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/admin/products/${id}`);
    await loadData();
  };

  const handleExportCsv = async () => {
    const token = localStorage.getItem('bw_token');
    const res = await fetch(`${BACKEND_ORIGIN}/api/admin/products/export/csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-export.csv';
    a.click();
  };

  const handleDownloadTemplate = async () => {
    const token = localStorage.getItem('bw_token');
    const res = await fetch(`${BACKEND_ORIGIN}/api/admin/products/template/csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-import-template.csv';
    a.click();
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/admin/products/import/csv', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setImportResult(res.data);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'CSV import failed');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Product Management</h2>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" onClick={handleDownloadTemplate} className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
            <Download size={15} /> CSV Template
          </button>
          <label className="btn btn-sm btn-bw-accent mb-0 d-flex align-items-center gap-1">
            <Upload size={15} /> {importing ? 'Importing...' : 'Import CSV'}
            <input type="file" accept=".csv,text/csv" hidden onChange={handleImportCsv} />
          </label>
          <button type="button" onClick={handleExportCsv} className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
            <Download size={15} /> Export CSV
          </button>
          <button type="button" onClick={openCreate} className="btn btn-sm btn-bw-primary d-flex align-items-center gap-1">
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {error && !showForm && (
        <div className="alert alert-danger py-2 small d-flex justify-content-between align-items-center mb-3">
          <span>{error}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setError('')} />
        </div>
      )}

      {importResult && (
        <div className={`alert ${importResult.errors?.length > 0 ? 'alert-warning' : 'alert-success'} py-2 small mb-3`}>
          <div className="d-flex justify-content-between align-items-center">
            <span>
              <strong>Bulk Import Complete:</strong> {importResult.created} created, {importResult.updated} updated, {importResult.compatibilityLinked} vehicle mappings linked.
              {importResult.errors?.length > 0 && ` (${importResult.errors.length} row errors)`}
            </span>
            <button type="button" className="btn-close btn-sm" onClick={() => setImportResult(null)} />
          </div>
          {importResult.errors?.length > 0 && (
            <ul className="mb-0 mt-2 ps-3">
              {importResult.errors.slice(0, 10).map((errMsg, idx) => (
                <li key={idx}>{errMsg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {showForm && (
        <div className="admin-card p-3 p-md-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">{editingId ? 'Edit Product' : 'Add New Product'}</h5>
            <button type="button" className="btn btn-sm btn-light" onClick={() => setShowForm(false)}>
              <X size={16} />
            </button>
          </div>
          {error && <div className="alert alert-danger py-2 small">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Product Name *</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Brand *</label>
                <select
                  className="form-select form-select-sm"
                  required
                  value={form.brandId}
                  onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                >
                  <option value="">Select Brand</option>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Category *</label>
                <select
                  className="form-select form-select-sm"
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Model Number *</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  required
                  value={form.modelNumber}
                  onChange={(e) => setForm({ ...form, modelNumber: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">SKU *</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Capacity (Ah)</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g. 50Ah"
                  value={form.capacityAh}
                  onChange={(e) => setForm({ ...form, capacityAh: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Voltage</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={form.voltage}
                  onChange={(e) => setForm({ ...form, voltage: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-semibold">Warranty (Months)</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={form.warrantyMonths}
                  onChange={(e) => setForm({ ...form, warrantyMonths: e.target.value })}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">MRP (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  required
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Selling Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  required
                  value={form.sellingPrice}
                  onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Stock Quantity *</label>
                <input
                  type="number"
                  min="0"
                  className="form-control form-control-sm"
                  required
                  value={form.initialStock}
                  onChange={(e) => setForm({ ...form, initialStock: e.target.value })}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Low Stock Alert Threshold</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Short Description</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Dimensions</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="L x W x H mm"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Full Description</label>
                <textarea
                  rows="3"
                  className="form-control form-control-sm"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">
                  Product Images (Upload File or Paste Google Drive Share Link)
                </label>
                <div className="row g-2 align-items-center mb-2">
                  <div className="col-md-auto">
                    <label className="btn btn-sm btn-outline-secondary mb-0 d-inline-flex align-items-center gap-1">
                      <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Files'}
                      <input type="file" multiple accept="image/*" hidden onChange={handleImageUpload} />
                    </label>
                  </div>
                  <div className="col-md">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text"><LinkIcon size={13} /></span>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="Paste Google Drive link (Anyone with link) or Image URL..."
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                      />
                      <button type="button" onClick={handleAddImageUrl} className="btn btn-bw-primary">
                        <span className="d-none d-sm-inline">Add Image URL</span>
                        <span className="d-sm-none">Add</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {form.images.map((img, i) => (
                    <div key={i} className="position-relative border rounded p-1 bg-white" style={{ width: '84px', height: '84px' }}>
                      <img src={resolveAssetUrl(img.imageUrl)} alt="" className="w-100 h-100 object-fit-contain" />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm position-absolute top-0 end-0 p-0"
                        style={{ width: '20px', height: '20px', fontSize: '11px' }}
                        onClick={() =>
                          setForm((prev) => ({ ...prev, images: prev.images.filter((_, idx) => idx !== i) }))
                        }
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-12">
                <div className="border rounded p-3">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <label className="form-label small fw-semibold mb-0 d-flex align-items-center gap-1">
                      <Car size={15} /> Compatible Vehicles (Bikes, Cars, SUVs, Tractors) — {form.compatibleVehicleModelIds.length} selected
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={{ maxWidth: '240px' }}
                      placeholder="Filter bike/car model..."
                      value={vehicleFilter}
                      onChange={(e) => setVehicleFilter(e.target.value)}
                    />
                  </div>
                  <div className="row g-2" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                    {vehicleModels
                      .filter((vm) => {
                        const txt = `${vm.manufacturer?.vehicleCategory} ${vm.manufacturer?.name} ${vm.name}`.toLowerCase();
                        return !vehicleFilter || txt.includes(vehicleFilter.toLowerCase());
                      })
                      .map((vm) => {
                        const checked = form.compatibleVehicleModelIds.includes(vm.id);
                        return (
                          <div key={vm.id} className="col-md-4 col-sm-6">
                            <label className={`form-check border rounded px-2 py-1 small d-flex align-items-center gap-2 mb-0 ${checked ? 'border-primary bg-primary bg-opacity-10' : ''}`}>
                              <input
                                type="checkbox"
                                className="form-check-input m-0"
                                checked={checked}
                                onChange={() => toggleVehicleModel(vm.id)}
                              />
                              <span>
                                <strong>{vm.manufacturer?.name} {vm.name}</strong>
                                <span className="text-muted d-block" style={{ fontSize: '11px' }}>
                                  {vm.manufacturer?.vehicleCategory} &bull; {vm.fuelType || 'All'}
                                </span>
                              </span>
                            </label>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              <div className="col-12 d-flex gap-4">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="chkFeatured"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <label className="form-check-label small" htmlFor="chkFeatured">Featured on Homepage</label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="chkActive"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <label className="form-check-label small" htmlFor="chkActive">Active (Visible to Customers)</label>
                </div>
              </div>

              <div className="col-12">
                <button type="submit" className="btn btn-bw-primary btn-sm px-4">
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="admin-card p-3">
        <div className="row g-2 mb-3 align-items-center">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text"><Search size={14} /></span>
              <input
                type="search"
                className="form-control"
                placeholder="Search by name, SKU, or model..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={tableCategory} onChange={(e) => setTableCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={tableBrand} onChange={(e) => setTableBrand(e.target.value)}>
              <option value="">All Brands</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-1 text-md-end small text-muted fw-semibold">
            {products.length}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-4 text-muted">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-5 text-muted">No products found. Click &ldquo;Add Product&rdquo; to create your first battery listing.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product</th>
                  <th>SKU / Model</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .filter((p) => {
                    if (tableCategory && String(p.category?.id) !== String(tableCategory)) return false;
                    if (tableBrand && String(p.brand?.id) !== String(tableBrand)) return false;
                    if (tableSearch) {
                      const q = tableSearch.toLowerCase();
                      const match =
                        p.name?.toLowerCase().includes(q) ||
                        p.sku?.toLowerCase().includes(q) ||
                        p.modelNumber?.toLowerCase().includes(q);
                      if (!match) return false;
                    }
                    return true;
                  })
                  .map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img
                        src={getProductImageUrl(p)}
                        alt={p.name}
                        className="rounded border bg-bw-light"
                        style={{ width: '44px', height: '44px', objectFit: 'contain' }}
                      />
                    </td>
                    <td className="fw-semibold">{p.name}</td>
                    <td>{p.sku}<br /><span className="text-muted">{p.modelNumber}</span></td>
                    <td>{p.brand?.name}</td>
                    <td>{p.category?.name}</td>
                    <td>
                      ₹{Number(p.sellingPrice).toLocaleString('en-IN')}
                      <div className="text-muted text-decoration-line-through">₹{Number(p.mrp).toLocaleString('en-IN')}</div>
                    </td>
                    <td>{p.inventory?.availableQuantity ?? 0}</td>
                    <td>
                      <span className={`badge ${p.active ? 'bg-success' : 'bg-secondary'}`}>
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-1">
                        <button type="button" onClick={() => openEdit(p)} className="btn btn-sm btn-outline-primary">
                          <Edit size={14} />
                        </button>
                        <button type="button" onClick={() => handleDelete(p.id)} className="btn btn-sm btn-outline-danger">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
