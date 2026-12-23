'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [vulns, setVulns] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [days, setDays] = useState('30');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/kev');
        if (!res.ok) throw new Error('Failed to load KEV data');
        const data = await res.json();
        const list = data.vulnerabilities || [];
        setVulns(list);
        setFiltered(list);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    let result = [...vulns];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(v =>
        v.cveID.toLowerCase().includes(q) ||
        (v.vendorProject && v.vendorProject.toLowerCase().includes(q)) ||
        (v.product && v.product.toLowerCase().includes(q)) ||
        (v.vulnerabilityName && v.vulnerabilityName.toLowerCase().includes(q))
      );
    }

    if (days !== 'all') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - parseInt(days));
      result = result.filter(v => {
        const added = new Date(v.dateAdded);
        return added >= cutoff;
      });
    }

    // Sort by dateAdded descending
    result.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

    setFiltered(result);
  }, [search, days, vulns]);

  return (
    <div className="container">
      <header>
        <div className="ship">🚀</div>
        <h1>KEV ALERT</h1>
        <p>CISA Known Exploited Vulnerabilities — Clear the threats</p>
      </header>

      <div className="controls">
        <input
          type="text"
          placeholder="Search CVE, vendor, product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={days} onChange={(e) => setDays(e.target.value)}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All</option>
        </select>
        <button onClick={() => window.location.reload()}>Rescan</button>
      </div>

      {loading && <div className="loading">Scanning threat radar...</div>}
      {error && <div className="error">Error: {error}</div>}

      {!loading && !error && (
        <div className="grid">
          {filtered.length === 0 ? (
            <div className="loading">No threats detected in this range.</div>
          ) : (
            filtered.map((v) => (
              <div key={v.cveID} className="card">
                <h3>{v.cveID}</h3>
                <div className="meta">
                  <span className="vendor">{v.vendorProject || 'Unknown'}</span> — {v.product || ''}
                </div>
                <div className="meta">{v.vulnerabilityName}</div>
                <div className="meta">
                  Added: {v.dateAdded} | <span className="due">Due: {v.dueDate}</span>
                </div>
                <div className="meta" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                  {v.shortDescription || v.notes || 'No additional details.'}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <footer>
        Data from CISA Known Exploited Vulnerabilities Catalog. For awareness only.
      </footer>
    </div>
  );
}
