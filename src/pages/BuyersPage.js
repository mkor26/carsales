import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, Users, Loader, X, Mail, Phone, MapPin, Car, DollarSign, Calendar } from 'lucide-react';
import { getBuyers, addBuyer, deleteBuyer } from '../api';

const emptyForm = { full_name:'', phone:'', email:'', city:'', preferred_brand:'', preferred_model:'', preferred_year:'', preferred_condition:'Any', max_price:'' };

function BuyerDetailModal({ buyer, onClose, onDelete }) {
  const initials = buyer.full_name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <div className="modal-header">
          <div>
            <div className="modal-title">{buyer.full_name}</div>
            <div style={{ fontSize:13, color:'var(--text3)', marginTop:2 }}>Buyer · ID #{buyer.id}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16}/></button>
        </div>

        <div className="buyer-avatar-row">
          <div className="buyer-avatar">{initials}</div>
          <div>
            <div style={{ fontWeight:700, fontSize:17 }}>{buyer.full_name}</div>
            <div style={{ fontSize:13, color:'var(--text3)', marginTop:3 }}>ID #{buyer.id}</div>
          </div>
        </div>

        <div className="detail-section-title">Contact Information</div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label"><Phone size={11} style={{marginRight:4}}/>Phone</div>
            <div className="detail-value">{buyer.phone || '—'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label"><Mail size={11} style={{marginRight:4}}/>Email</div>
            <div className="detail-value">{buyer.email || '—'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label"><MapPin size={11} style={{marginRight:4}}/>City</div>
            <div className="detail-value">{buyer.city || '—'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label"><DollarSign size={11} style={{marginRight:4}}/>Max Price</div>
            <div className="detail-value" style={{ fontFamily:'Syne', fontWeight:800, fontSize:18, color:'var(--blue)' }}>
              {Number(buyer.max_price).toLocaleString()} ₽
            </div>
          </div>
        </div>

        <div className="detail-section-title" style={{marginTop:16}}>Car Preferences</div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label"><Car size={11} style={{marginRight:4}}/>Brand</div>
            <div className="detail-value">{buyer.preferred_brand || <span style={{color:'var(--text3)'}}>Any</span>}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label"><Car size={11} style={{marginRight:4}}/>Model</div>
            <div className="detail-value">{buyer.preferred_model || <span style={{color:'var(--text3)'}}>Any</span>}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label"><Calendar size={11} style={{marginRight:4}}/>Year from</div>
            <div className="detail-value">{buyer.preferred_year || <span style={{color:'var(--text3)'}}>Any</span>}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Condition</div>
            <div className="detail-value">
              <span className={`badge ${buyer.preferred_condition==='New'?'badge-new':buyer.preferred_condition==='Used'?'badge-used':'badge-manual'}`}>
                {buyer.preferred_condition}
              </span>
            </div>
          </div>
        </div>

        <div className="form-actions" style={{ borderTop:'1px solid var(--border)', paddingTop:16, marginTop:16 }}>
          <button className="btn btn-danger" onClick={() => { onDelete(buyer.id); onClose(); }}>
            <Trash2 size={14}/> Delete
          </button>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function BuyersPage() {
  const [buyers, setBuyers]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [addModal, setAddModal]       = useState(false);
  const [detailBuyer, setDetailBuyer] = useState(null);
  const [form, setForm]               = useState(emptyForm);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBuyers({ search });
      setBuyers(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!form.full_name || !form.max_price) return;
    setSaving(true);
    try {
      await addBuyer({ ...form, preferred_year:+form.preferred_year||null, max_price:+form.max_price });
      setAddModal(false);
      setForm(emptyForm);
      load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBuyer(id);
      setBuyers(prev => prev.filter(b => b.id !== id));
    } catch (e) { setError(e.message); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Buyers</div>
          <div className="page-subtitle">{buyers.length} registered</div>
        </div>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <Plus size={15}/> Add Buyer
        </button>
      </div>

      {error && <div className="error-banner">{error} <button onClick={() => setError('')}>×</button></div>}

      <div className="filter-bar">
        <div className="search-wrap">
          <Search className="search-icon" size={15}/>
          <input className="search-input" placeholder="Search by name, city, brand…" value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty"><Loader size={28} className="spin"/><p>Loading…</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Full Name</th><th>Contacts</th><th>City</th><th>Preferred Brand</th><th>Year from</th><th>Condition</th><th>Max Price</th><th></th></tr>
              </thead>
              <tbody>
                {buyers.length === 0 && <tr><td colSpan={8}><div className="empty"><Users size={32}/><p>No buyers found</p></div></td></tr>}
                {buyers.map(b => (
                  <tr key={b.id} className="row-clickable" onClick={() => setDetailBuyer(b)}>
                    <td><strong>{b.full_name}</strong></td>
                    <td style={{fontSize:'12.5px'}}>
                      <div>{b.phone}</div>
                      <div style={{color:'var(--text3)'}}>{b.email}</div>
                    </td>
                    <td>{b.city}</td>
                    <td>{b.preferred_brand
                      ? <><strong>{b.preferred_brand}</strong>{b.preferred_model ? ' '+b.preferred_model : ''}</>
                      : <span style={{color:'var(--text3)'}}>Any</span>}
                    </td>
                    <td>{b.preferred_year || <span style={{color:'var(--text3)'}}>—</span>}</td>
                    <td>
                      <span className={`badge ${b.preferred_condition==='New'?'badge-new':b.preferred_condition==='Used'?'badge-used':'badge-manual'}`}>
                        {b.preferred_condition}
                      </span>
                    </td>
                    <td><strong>{Number(b.max_price).toLocaleString()} ₽</strong></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); handleDelete(b.id); }}>
                        <Trash2 size={13}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailBuyer && <BuyerDetailModal buyer={detailBuyer} onClose={() => setDetailBuyer(null)} onDelete={handleDelete}/>}

      {addModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setAddModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">New Buyer</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setAddModal(false)}><X size={16}/></button>
            </div>
            <div className="form-grid">
              <div className="form-group full"><label>Full Name *</label><input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="John Smith"/></div>
              <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+7 (999) 000-00-00"/></div>
              <div className="form-group"><label>Email</label><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="email@mail.com"/></div>
              <div className="form-group"><label>City</label><input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="Moscow"/></div>
              <div className="form-group"><label>Preferred Brand</label><input value={form.preferred_brand} onChange={e=>setForm({...form,preferred_brand:e.target.value})} placeholder="Toyota"/></div>
              <div className="form-group"><label>Preferred Model</label><input value={form.preferred_model} onChange={e=>setForm({...form,preferred_model:e.target.value})} placeholder="Camry"/></div>
              <div className="form-group"><label>Year from</label><input type="number" value={form.preferred_year} onChange={e=>setForm({...form,preferred_year:e.target.value})} placeholder="2019"/></div>
              <div className="form-group"><label>Condition</label>
                <select value={form.preferred_condition} onChange={e=>setForm({...form,preferred_condition:e.target.value})}>
                  <option>Any</option><option>New</option><option>Used</option>
                </select>
              </div>
              <div className="form-group full"><label>Max Price (₽) *</label><input type="number" value={form.max_price} onChange={e=>setForm({...form,max_price:e.target.value})} placeholder="3000000"/></div>
            </div>
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving?'Saving…':'Add Buyer'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
