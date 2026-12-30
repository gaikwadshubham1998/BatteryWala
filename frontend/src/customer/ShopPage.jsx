import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, BatteryCharging, RotateCcw } from 'lucide-react';
import api, { fetchPublicWithCache } from '../services/api';
import ProductCard from '../components/ProductCard';
import SeoHead from '../components/SeoHead';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [capacities, setCapacities] = useState([]);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const capacity = searchParams.get('capacity') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 0);

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    Promise.allSettled([
      fetchPublicWithCache('categories', '/public/categories', (d) => setCategories(d || [])),
      fetchPublicWithCache('brands', '/public/brands', (d) => setBrands(d || [])),
      fetchPublicWithCache('capacities', '/public/products/capacities', (d) => setCapacities(d || [])),
    ]);
  }, []);

  const fetchProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (brand) params.set('brand', brand);
    if (capacity) params.set('capacity', capacity);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('size', '12');

    const queryStr = params.toString();
    const cacheKey = `shop_${queryStr}`;
    setLoading(true);
    try {
      await fetchPublicWithCache(cacheKey, `/public/products?${queryStr}`, (data) => {
        setProducts(data?.content || []);
        setTotalPages(data?.totalPages || 0);
        setTotalElements(data?.totalElements || 0);
        setLoading(false);
      });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, brand, capacity, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '0');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter('q', searchInput.trim());
  };

  return (
    <>
      <SeoHead
        title="Shop Automotive, Inverter & Solar Batteries in Pune"
        description="Browse genuine Exide, Amaron & Luminous car, bike, SUV, truck, inverter and solar batteries in Pune with doorstep installation."
        canonicalPath="/shop"
      />

      <div className="bg-bw-light py-4 border-bottom">
        <div className="container">
          <h1 className="h3 mb-1">Shop Batteries &amp; Power Solutions</h1>
          <p className="text-muted small mb-0">
            Showing {totalElements} genuine product{totalElements === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-4">
          {/* Sidebar Filters (Sticky on Desktop) */}
          <div className="col-lg-3">
            <div
              className="bw-card p-3 position-sticky"
              style={{ top: '84px', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}
            >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold d-flex align-items-center gap-1 text-bw-navy">
                  <Filter size={16} /> Filters
                </span>
                <button type="button" onClick={resetFilters} className="btn btn-link btn-sm text-decoration-none p-0">
                  <RotateCcw size={13} className="me-1" /> Reset
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="mb-3">
                <label className="form-label small fw-semibold">Search Name / Model</label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. DIN50, Amaron..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                  <button className="btn btn-bw-primary" type="submit">
                    <Search size={14} />
                  </button>
                </div>
              </form>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Category</label>
                <select
                  className="form-select form-select-sm"
                  value={category}
                  onChange={(e) => updateFilter('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Brand</label>
                <select
                  className="form-select form-select-sm"
                  value={brand}
                  onChange={(e) => updateFilter('brand', e.target.value)}
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.slug}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Capacity (Ah)</label>
                <select
                  className="form-select form-select-sm"
                  value={capacity}
                  onChange={(e) => updateFilter('capacity', e.target.value)}
                >
                  <option value="">All Capacities</option>
                  {capacities.map((cap) => (
                    <option key={cap} value={cap}>{cap}</option>
                  ))}
                </select>
              </div>

              <div className="mb-2">
                <label className="form-label small fw-semibold">Price Range (₹)</label>
                <div className="row g-2">
                  <div className="col-6">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => updateFilter('minPrice', e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="small text-muted">
                Page {page + 1} of {Math.max(1, totalPages)}
              </span>
              <select
                className="form-select form-select-sm w-auto"
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
              >
                <option value="newest">Sort: Newest</option>
                <option value="brand_asc">Sort: Brand Wise (A-Z)</option>
                <option value="category_asc">Sort: Vehicle / Category Wise</option>
                <option value="popularity">Sort: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-5 text-muted">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="bw-card p-5 text-center">
                <BatteryCharging size={44} className="text-muted mb-2" />
                <h5>No Matching Batteries Found</h5>
                <p className="text-muted small mb-3">Try clearing your filters or searching with a different model number.</p>
                <button type="button" onClick={resetFilters} className="btn btn-bw-primary btn-sm">
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="row g-3">
                  {products.map((product) => (
                    <div key={product.id} className="col-sm-6 col-md-4">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav className="mt-4 d-flex justify-content-center">
                    <ul className="pagination pagination-sm">
                      <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => updateFilter('page', String(page - 1))}
                        >
                          Previous
                        </button>
                      </li>
                      {Array.from({ length: totalPages }).map((_, i) => (
                        <li key={i} className={`page-item ${i === page ? 'active' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => updateFilter('page', String(i))}
                          >
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${page >= totalPages - 1 ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => updateFilter('page', String(page + 1))}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
