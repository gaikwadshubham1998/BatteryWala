import { useEffect, useState } from 'react';
import { Car, Search, HelpCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import SeoHead from '../components/SeoHead';

export default function FindBatteryPage() {
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [models, setModels] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('');

  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const [assistForm, setAssistForm] = useState({ customerName: '', customerPhone: '', message: '' });
  const [assistSent, setAssistSent] = useState(false);

  useEffect(() => {
    api.get('/public/compatibility/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleCategoryChange = async (cat) => {
    setSelectedCategory(cat);
    setSelectedManufacturer('');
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

  const handleManufacturerChange = async (mId) => {
    setSelectedManufacturer(mId);
    setSelectedModel('');
    setResults(null);
    if (!mId) {
      setModels([]);
      return;
    }
    const res = await api.get(`/public/compatibility/models?manufacturerId=${mId}`);
    setModels(res.data || []);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedModel) return;
    setSearching(true);
    try {
      const res = await api.get(`/public/compatibility/search?vehicleModelId=${selectedModel}`);
      setResults(res.data || []);
    } finally {
      setSearching(false);
    }
  };

  const handleAssistSubmit = async (e) => {
    e.preventDefault();
    const vehicleDesc = `${selectedCategory} | Manufacturer ID: ${selectedManufacturer} | Model ID: ${selectedModel} | Year: ${selectedYear} | Fuel: ${selectedFuel}`;
    await api.post('/public/enquiries', {
      customerName: assistForm.customerName,
      customerPhone: assistForm.customerPhone,
      enquiryType: 'COMPATIBILITY_ASSISTANCE',
      subject: 'Battery Compatibility Assistance Request',
      message: `${vehicleDesc}\nCustomer note: ${assistForm.message}`,
      source: 'COMPATIBILITY_FINDER',
    });
    setAssistSent(true);
  };

  return (
    <>
      <SeoHead
        title="Find Your Compatible Battery | Pune Vehicle Battery Finder"
        description="Select your vehicle category, manufacturer, model, year and fuel type to find verified compatible batteries in Pune."
        canonicalPath="/find-battery"
      />

      <div className="bg-bw-navy text-white py-5">
        <div className="container">
          <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-2">
            <Car size={18} /> VERIFIED VEHICLE COMPATIBILITY FINDER
          </div>
          <h1 className="h2 text-white mb-2">Find the Right Battery for Your Vehicle</h1>
          <p className="opacity-75 mb-0">
            Select your vehicle details below to view admin-verified compatible batteries.
          </p>
        </div>
      </div>

      <div className="container py-5">
        <div className="bw-card p-4 mb-5">
          <form onSubmit={handleSearch} className="row g-3 align-items-end">
            <div className="col-md-4 col-lg-2">
              <label className="form-label small fw-semibold">1. Vehicle Category</label>
              <select
                className="form-select"
                required
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold">2. Manufacturer</label>
              <select
                className="form-select"
                required
                disabled={!selectedCategory}
                value={selectedManufacturer}
                onChange={(e) => handleManufacturerChange(e.target.value)}
              >
                <option value="">Select Brand</option>
                {manufacturers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold">3. Vehicle Model</label>
              <select
                className="form-select"
                required
                disabled={!selectedManufacturer}
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                <option value="">Select Model</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.fuelType ? `(${m.fuelType})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 col-lg-2">
              <label className="form-label small fw-semibold">4. Year (Optional)</label>
              <input
                type="number"
                className="form-control"
                placeholder="e.g. 2022"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              />
            </div>

            <div className="col-md-3 col-lg-2">
              <label className="form-label small fw-semibold">5. Fuel Type</label>
              <select
                className="form-select"
                value={selectedFuel}
                onChange={(e) => setSelectedFuel(e.target.value)}
              >
                <option value="">Any</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

            <div className="col-12 mt-3">
              <button type="submit" disabled={!selectedModel || searching} className="btn btn-bw-accent px-4">
                <Search size={16} className="me-1" />
                {searching ? 'Searching...' : 'Find Compatible Batteries'}
              </button>
            </div>
          </form>
        </div>

        {results !== null && (
          <div>
            {results.length > 0 ? (
              <>
                <h4 className="mb-3">
                  Verified Compatible Batteries ({results.length})
                </h4>
                <div className="row g-4">
                  {results.map((item) => (
                    <div key={item.id} className="col-sm-6 col-lg-3">
                      <ProductCard product={item.product} />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="bw-card p-4 p-lg-5">
                <div className="row g-4 align-items-center">
                  <div className="col-lg-6">
                    <HelpCircle size={36} className="text-bw-navy mb-2" />
                    <h4>No Verified Compatibility Record Found</h4>
                    <p className="text-muted mb-0">
                      We only display compatibility records verified by our technical team. Request assistance below and our Pune battery specialist will confirm the exact battery model for your vehicle.
                    </p>
                  </div>
                  <div className="col-lg-6">
                    {assistSent ? (
                      <div className="alert alert-success d-flex align-items-center gap-2 mb-0">
                        <CheckCircle2 size={20} />
                        <span>Assistance request submitted! Our team will contact you shortly.</span>
                      </div>
                    ) : (
                      <form onSubmit={handleAssistSubmit} className="row g-2">
                        <div className="col-md-6">
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Your Name *"
                            required
                            value={assistForm.customerName}
                            onChange={(e) => setAssistForm({ ...assistForm, customerName: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <input
                            type="tel"
                            className="form-control form-control-sm"
                            placeholder="Mobile Number *"
                            required
                            value={assistForm.customerPhone}
                            onChange={(e) => setAssistForm({ ...assistForm, customerPhone: e.target.value })}
                          />
                        </div>
                        <div className="col-12">
                          <textarea
                            rows="2"
                            className="form-control form-control-sm"
                            placeholder="Vehicle details / existing battery model"
                            required
                            value={assistForm.message}
                            onChange={(e) => setAssistForm({ ...assistForm, message: e.target.value })}
                          />
                        </div>
                        <div className="col-12">
                          <button type="submit" className="btn btn-bw-primary btn-sm">Request Assistance</button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
