import React, { useState, useEffect } from 'react';
import { Store, Phone, Clock, MapPin, Loader } from 'lucide-react';
import { getStores } from '../api';

export default function StoresPage() {
  const [stores, setStores]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStores().then(setStores).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="empty" style={{paddingTop:80}}><Loader size={28} className="spin"/><p>Loading…</p></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Stores</div>
          <div className="page-subtitle">{stores.length} location{stores.length !== 1 ? 's' : ''}</div>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:16 }}>
        {stores.map(s => (
          <div className="card" key={s.id} style={{ padding:24 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <div style={{ width:44, height:44, borderRadius:10, background:'var(--surface2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Store size={20}/>
              </div>
              <div style={{ fontWeight:700, fontSize:16 }}>{s.name}</div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:13.5 }}><MapPin size={14} color="var(--text3)"/> {s.address}</div>
              <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:13.5 }}><Phone size={14} color="var(--text3)"/> {s.phone}</div>
              <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:13.5 }}><Clock size={14} color="var(--text3)"/> {s.working_hours}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
