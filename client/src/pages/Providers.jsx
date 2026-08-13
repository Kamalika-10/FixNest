import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProviders } from '../api/endpoints';
import ProviderCard from '../components/ProviderCard';
import Loader from '../components/Loader';

const CATEGORIES = ['', 'Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'];

const Providers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  useEffect(() => {
    setLoading(true);
    const params = { page };
    if (category) params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;

    getProviders(params)
      .then(({ data }) => {
        setProviders(data.data);
        setPages(data.pages || 1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, search, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
    setPage(1);
  };

  return (
    <div className="container section">
      <h1>Find a Service Provider</h1>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name or skill..."
          defaultValue={search}
          onChange={(e) => updateParam('search', e.target.value)}
        />
        <select value={category} onChange={(e) => updateParam('category', e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c || 'All Categories'}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
          <option value="">Top Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : providers.length === 0 ? (
        <p className="empty-state">No providers found matching your criteria.</p>
      ) : (
        <>
          <div className="grid grid-3">
            {providers.map((p) => (
              <ProviderCard key={p._id} provider={p} />
            ))}
          </div>
          {pages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn btn-outline btn-sm">Prev</button>
              <span>Page {page} of {pages}</span>
              <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="btn btn-outline btn-sm">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Providers;
