import React, { useState, useEffect } from 'react';
import { Search, User, Car, Loader } from 'lucide-react';
import { getBuyers, matchCarsForBuyer, matchBuyersForCar } from '../api';

export default function MatchPage() {
  const [mode, setMode]             = useState('byBuyer');
  const [buyers, setBuyers]         = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [results, setResults]       = useState([]);
  const [loading, setLoading]       = useState(false);
  const [carParams, setCarParams]   = useState({ brand:'', model:'', condition:'', price:'' });

  useEffect(() => { getBuyers().then(setBuyers); }, []);

  useEffect(() => {
    if (mode !== 'byBuyer' || !selectedId) { setResults([]); return; }
    setLoading(true);
    matchCarsForBuyer(selectedId).then(setResults).finally(() => setLoading(false));
  }, [selectedId, mode]);

  const handleCarSearch = async () => {
    setLoading(true);
    try {
      const data = await matchBuyersForCar(carParams);
      setResults(data);
    } finally { setLoading(false); }
  };

  const buyer = buyers.find(b => b.id === +selectedId);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Match</div>
          <div className="page-subtitle">Automatic buyer-car matching</div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {[['byBuyer','Cars for Buyer'],['byCar','Buyers for Car']].map(([v,l]) => (
            <button key={v} className="btn btn-ghost btn-sm"
              style={mode===v ? {background:'var(--text)',color:'#fff',border:'none'} : {}}
              onClick={() => { setMode(v); setResults([]); setSelectedId(''); }}>{l}
            </button>
          ))}
        </div>
      </div>

      {mode === 'byBuyer' && (
        <div>
          <div className="card" style={{ padding:20, marginBottom:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <User size={16} color="var(--text3)"/>
              <select style={{ flex:1 }} value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                <option value="">— Select a buyer —</option>
                {buyers.map(b => <option key={b.id} value={b.id}>{b.full_name} (up to {Number(b.max_price).toLocaleString()} ₽)</option>)}
              </select>
            </div>
          </div>

          {loading && <div className="empty"><Loader size={28} className="spin"/><p>Searching…</p></div>}
          {!loading && buyer && (
            <div>
              <div style={{ marginBottom:14, fontWeight:600, color:'var(--text2)' }}>
                Found {results.length} match{results.length !== 1 ? 'es' : ''} for "{buyer.full_name}"
              </div>
              {results.length === 0 ? (
                <div className="card" style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>
                  <Car size={32} style={{ margin:'0 auto 8px' }}/><p>No matching cars found</p>
                </div>
              ) : (
                <div className="match-grid">
                  {results.map(car => (
                    <div className="match-card" key={car.id}>
                      <div className="match-card-title">{car.brand} {car.model}</div>
                      <div className="match-card-sub">{car.year} · {car.power} hp · {car.transmission}</div>
                      <div style={{ display:'flex', gap:6, marginBottom:10 }}>
                        <span className={`badge ${car.condition==='New'?'badge-new':'badge-used'}`}>{car.condition}</span>
                        {car.condition==='Used' && <span className="badge badge-manual">{Number(car.mileage).toLocaleString()} km</span>}
                      </div>
                      {car.features && <div style={{ fontSize:12, color:'var(--text3)', marginBottom:10 }}>{car.features}</div>}
                      <div className="match-price">{Number(car.price).toLocaleString()} ₽</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'byCar' && (
        <div>
          <div className="card" style={{ padding:20, marginBottom:20 }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:12 }}>
              <div className="form-group"><label>Brand</label><input value={carParams.brand} onChange={e=>setCarParams({...carParams,brand:e.target.value})} placeholder="Toyota"/></div>
              <div className="form-group"><label>Model</label><input value={carParams.model} onChange={e=>setCarParams({...carParams,model:e.target.value})} placeholder="Camry"/></div>
              <div className="form-group"><label>Condition</label>
                <select value={carParams.condition} onChange={e=>setCarParams({...carParams,condition:e.target.value})}>
                  <option value="">Any</option><option>New</option><option>Used</option>
                </select>
              </div>
              <div className="form-group"><label>Price (₽)</label><input type="number" value={carParams.price} onChange={e=>setCarParams({...carParams,price:e.target.value})} placeholder="2500000"/></div>
            </div>
            <div style={{ marginTop:14 }}>
              <button className="btn btn-primary" onClick={handleCarSearch}><Search size={14}/> Find Buyers</button>
            </div>
          </div>

          {loading && <div className="empty"><Loader size={28} className="spin"/><p>Searching…</p></div>}
          {!loading && results.length > 0 && (
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Full Name</th><th>City</th><th>Wants</th><th>Max Price</th></tr></thead>
                  <tbody>
                    {results.map(b => (
                      <tr key={b.id}>
                        <td><strong>{b.full_name}</strong><div style={{fontSize:12,color:'var(--text3)'}}>{b.phone}</div></td>
                        <td>{b.city}</td>
                        <td>{b.preferred_brand||'Any'} {b.preferred_model}</td>
                        <td><strong>{Number(b.max_price).toLocaleString()} ₽</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {!loading && results.length === 0 && carParams.price && (
            <div className="card" style={{ padding:48, textAlign:'center', color:'var(--text3)' }}>
              <p>No matching buyers found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
