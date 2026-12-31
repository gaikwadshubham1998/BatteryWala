import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import api from '../services/api';

export default function AdminCategoriesBrandsPage() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');

  const loadAll = async () => {
    const [cRes, bRes] = await Promise.all([api.get('/admin/categories'), api.get('/admin/brands')]);
    setCategories(cRes.data || []);
    setBrands(bRes.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await api.post('/admin/categories', { name: catName, description: catDesc, active: true, displayOrder: categories.length + 1 });
    setCatName('');
    setCatDesc('');
    loadAll();
  };

  const addBrand = async (e) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    await api.post('/admin/brands', { name: brandName, description: brandDesc, active: true });
    setBrandName('');
    setBrandDesc('');
    loadAll();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Categories &amp; Brands</h2>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="admin-card p-3 p-md-4">
            <h5 className="mb-3">Product Categories</h5>
            <form onSubmit={addCategory} className="row g-2 mb-3">
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Category name"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                />
              </div>
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Short description"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-sm btn-bw-primary w-100"><Plus size={15} /></button>
              </div>
            </form>
            <ul className="list-group list-group-flush small">
              {categories.map((c) => (
                <li key={c.id} className="list-group-item bg-transparent d-flex justify-content-between align-items-center px-0">
                  <div>
                    <div className="fw-semibold">{c.name}</div>
                    <div className="text-muted">{c.slug}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={async () => {
                      if (window.confirm('Delete category?')) {
                        await api.delete(`/admin/categories/${c.id}`);
                        loadAll();
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="admin-card p-3 p-md-4">
            <h5 className="mb-3">Battery Brands</h5>
            <form onSubmit={addBrand} className="row g-2 mb-3">
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Brand name"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                />
              </div>
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Description"
                  value={brandDesc}
                  onChange={(e) => setBrandDesc(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-sm btn-bw-primary w-100"><Plus size={15} /></button>
              </div>
            </form>
            <ul className="list-group list-group-flush small">
              {brands.map((b) => (
                <li key={b.id} className="list-group-item bg-transparent d-flex justify-content-between align-items-center px-0">
                  <div>
                    <div className="fw-semibold">{b.name}</div>
                    <div className="text-muted">{b.slug}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={async () => {
                      if (window.confirm('Delete brand?')) {
                        await api.delete(`/admin/brands/${b.id}`);
                        loadAll();
                      }
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
