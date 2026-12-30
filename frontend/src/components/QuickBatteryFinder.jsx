import { useEffect, useState } from 'react';
import { Car, Bike, Truck, Tractor, Search, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from './ProductCard';

const CATEGORY_ICONS = {
  'Two-Wheeler': Bike,
  'Three-Wheeler': Truck,
  Car: Car,
  'Taxi & Fleet': Car,
  'SUV & MUV': Car,
  Commercial: Truck,
  Tractor: Tractor,
};

export default function QuickBatteryFinder() {
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [models, setModels] = useState([]);

  const [selectedCat, setSelectedCat] = useState('');
  const [selectedMan, setSelectedMan] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/public/compatibility/categories')
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        if (list.length > 0) {
          handleCatSelect(list[0]);
        }
      })
      .catch(() => {});
  }, []);

  const handleCatSelect = async (cat) => {
    setSelectedCat(cat);
    setSelectedMan('');
    setSelectedModel('');
    setModels([]);
    setResults(null);
    if (!cat) {
      setManufacturers([]);
      return;
    }
    const res = await api.get(`/public/compatibility/manufacturers?vehicleCategory=${encodeURIComponent(cat)}`);
    setManufacturers(res.data || []);
  };

  const handleManSelect = async (mId) => {
    setSelectedMan(mId);
    setSelectedModel('');
    setResults(null);
    if (!mId) {
      setModels([]);
      return;
    }
    const res = await api.get(`/public/compatibility/models?manufacturerId=${mId}`);
    setModels(res.data || []);
  };

  const handleFind = async (e) => {
    e.preventDefault();
    if (!selectedModel) return;
    setLoading(true);
    try {
      const res = await api.get(`/public/compatibility/search?vehicleModelId=${selectedModel}`);
      setResults(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  if (categories.length === 0) return null;

  return (
    <section className="py-4 bg-white border-bottom shadow-sm position-relative" style={{ zIndex: 10 }}>
      <div className="container">
        <div className="bw-card p-3 p-lg-4 border-0 shadow-sm bg-bw-light">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <span className="badge bg-bw-navy text-bw-yellow me-2">INSTANT FITMENT</span>
              <span className="fw-bold text-bw-navy fs-5">Find the Exact Battery for Your Bike or Car</span>
            </div>
            <Link to="/find-battery" className="small fw-semibold text-bw-navy text-decoration-none">
              Advanced Finder <ArrowRight size={14} />
            </Link>
          </div>

          {/* Vehicle Type Pills */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || Car;
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCatSelect(cat)}
                  className={`btn btn-sm d-inline-flex align-items-center gap-1 rounded-pill px-3 ${
                    active ? 'btn-bw-primary' : 'btn-outline-secondary bg-white'
                  }`}
                >
                  <Icon size={14} /> {cat}
                </button>
              );
            })}
          </div>

          {/* Make & Model Selector */}
          <form onSubmit={handleFind} className="row g-2 align-items-center">
            <div className="col-md-4">
              <select
                className="form-select"
                value={selectedMan}
                onChange={(e) => handleManSelect(e.target.value)}
                required
              >
                <option value="">Select Brand (e.g. Honda, Maruti)...</option>
                {manufacturers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <select
                className="form-select"
                disabled={!selectedMan}
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                required
              >
                <option value="">Select Exact Model (e.g. Activa 6G, Swift)...</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.fuelType ? `(${m.fuelType})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <button
                type="submit"
                disabled={!selectedModel || loading}
                className="btn btn-bw-accent w-100 d-flex align-items-center justify-content-center gap-1"
              >
                <Search size={16} />
                {loading ? 'Checking...' : 'Show Exact Battery'}
              </button>
            </div>
          </form>

          {/* Instant Results */}
          {results !== null && (
            <div className="mt-4 pt-3 border-top">
              {results.length > 0 ? (
                <>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0 text-success fw-bold">
                      Verified Compatible Batteries ({results.length})
                    </h6>
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-muted p-0"
                      onClick={() => setResults(null)}
                    >
                      Clear Results
                    </button>
                  </div>
                  <div className="row g-3">
                    {results.map((item) => (
                      <div key={item.id} className="col-sm-6 col-lg-3">
                        <ProductCard product={item.product} />
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="alert alert-light border mb-0 d-flex justify-content-between align-items-center">
                  <span className="small">No verified battery mapped yet for this model.</span>
                  <Link to="/find-battery" className="btn btn-sm btn-bw-primary">Request Assistance</Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
