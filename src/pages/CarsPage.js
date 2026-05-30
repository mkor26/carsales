import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Trash2, Car, Loader, X, Image, Pencil, Check } from 'lucide-react';
import { getCars, addCar, deleteCar, updateCarPhoto } from '../api';

const emptyForm = { brand:'', model:'', year:'', power:'', transmission:'AT', condition:'New', mileage:'', features:'', photo:'', price:'' };

// ─── Карточка автомобиля ─────────────────────────────────────
function CarDetailModal({ car: initialCar, onClose, onDelete, onPhotoUpdate }) {
  const [car, setCar]           = useState(initialCar);
  const [editingPhoto, setEditingPhoto] = useState(false);
  const [photoInput, setPhotoInput]     = useState(initialCar.photo || '');
  const [saving, setSaving]             = useState(false);

  const handleSavePhoto = async () => {
    setSaving(true);
    try {
      const updated = await updateCarPhoto(car.id, photoInput);
      setCar(updated);
      onPhotoUpdate(updated); // обновить строку в таблице
      setEditingPhoto(false);
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <div className="modal-header">
          <div>
            <div className="modal-title">{car.brand} {car.model}</div>
            <div style={{ fontSize:13, color:'var(--text3)', marginTop:2 }}>{car.year} · ID #{car.id}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16}/></button>
        </div>

        {/* ── Фото ── */}
        <div className="car-photo-frame">
          {car.photo ? (
            <img src={car.photo} alt={`${car.brand} ${car.model}`} className="car-photo-img"
              onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}
            />
          ) : null}
          <div className="car-photo-placeholder" style={{ display: car.photo ? 'none' : 'flex' }}>
            <Image size={40} color="var(--text3)"/>
            <span>No photo</span>
          </div>
        </div>

        {/* ── Поле пути к фото ── */}
        <div className="photo-path-row">
          {editingPhoto ? (
            <>
              <input
                className="photo-path-input"
                value={photoInput}
                onChange={e => setPhotoInput(e.target.value)}
                placeholder="/photos/toyota_camry.jpg"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleSavePhoto()}
              />
              <button className="btn btn-primary btn-sm" onClick={handleSavePhoto} disabled={saving}>
                <Check size={13}/> {saving ? '…' : 'Save'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setEditingPhoto(false); setPhotoInput(car.photo||''); }}>
                <X size={13}/>
              </button>
            </>
          ) : (
            <>
              <span className="photo-path-value">{car.photo || <em style={{color:'var(--text3)'}}>No photo path set</em>}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingPhoto(true)}>
                <Pencil size={13}/> Edit photo
              </button>
            </>
          )}
        </div>

        {/* ── Характеристики ── */}
        <div className="detail-grid" style={{marginTop:16}}>
          <div className="detail-item">
            <div className="detail-label">Brand</div>
            <div className="detail-value">{car.brand}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Model</div>
            <div className="detail-value">{car.model}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Year</div>
            <div className="detail-value">{car.year || '—'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Power</div>
            <div className="detail-value">{car.power ? `${car.power} hp` : '—'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Transmission</div>
            <div className="detail-value">
              <span className={`badge ${car.transmission==='AT'?'badge-auto':'badge-manual'}`}>{car.transmission}</span>
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Condition</div>
            <div className="detail-value">
              <span className={`badge ${car.condition==='New'?'badge-new':'badge-used'}`}>{car.condition}</span>
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Mileage</div>
            <div className="detail-value">{car.condition==='New' ? '—' : `${Number(car.mileage).toLocaleString()} km`}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Price</div>
            <div className="detail-value" style={{ fontWeight:800, fontSize:20, color:'var(--green)' }}>
              {Number(car.price).toLocaleString()} ₽
            </div>
          </div>
          {car.features && (
            <div className="detail-item full">
              <div className="detail-label">Features</div>
              <div className="detail-value">{car.features}</div>
            </div>
          )}
        </div>

        <div className="form-actions" style={{ borderTop:'1px solid var(--border)', paddingTop:16, marginTop:8 }}>
          <button className="btn btn-danger" onClick={() => { onDelete(car.id); onClose(); }}>
            <Trash2 size={14}/> Delete
          </button>
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Главная страница ────────────────────────────────────────
export default function CarsPage() {
  const [cars, setCars]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('All');
  const [addModal, setAddModal]   = useState(false);
  const [detailCar, setDetailCar] = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCars({ search, condition: filter });
      setCars(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [search, filter]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!form.brand || !form.model || !form.price) return;
    setSaving(true);
    try {
      await addCar({ ...form, year:+form.year, power:+form.power, mileage:+form.mileage||0, price:+form.price });
      setAddModal(false);
      setForm(emptyForm);
      load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCar(id);
      setCars(prev => prev.filter(c => c.id !== id));
    } catch (e) { setError(e.message); }
  };

  // Когда фото обновили в карточке — синхронизируем список
  const handlePhotoUpdate = (updatedCar) => {
    setCars(prev => prev.map(c => c.id === updatedCar.id ? updatedCar : c));
    setDetailCar(updatedCar);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Cars</div>
          <div className="page-subtitle">{cars.length} listings in catalog</div>
        </div>
        <button className="btn btn-primary" onClick={() => setAddModal(true)}>
          <Plus size={15}/> Add Car
        </button>
      </div>

      {error && <div className="error-banner">{error} <button onClick={() => setError('')}>×</button></div>}

      <div className="filter-bar">
        <div className="search-wrap">
          <Search className="search-icon" size={15}/>
          <input className="search-input" placeholder="Search by brand or model…" value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        {['All','New','Used'].map(f => (
          <button key={f} className="btn btn-ghost btn-sm"
            style={filter===f ? {background:'var(--text)',color:'#fff',border:'none'} : {}}
            onClick={() => setFilter(f)}>{f}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty"><Loader size={28} className="spin"/><p>Loading…</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Brand / Model</th><th>Year</th><th>Power</th><th>Trans.</th><th>Condition</th><th>Mileage</th><th>Price</th><th></th></tr>
              </thead>
              <tbody>
                {cars.length === 0 && <tr><td colSpan={8}><div className="empty"><Car size={32}/><p>No cars found</p></div></td></tr>}
                {cars.map(car => (
                  <tr key={car.id} className="row-clickable" onClick={() => setDetailCar(car)}>
                    <td>
                      {/* Мини-превью фото в таблице */}
                      <div style={{display:'flex', alignItems:'center', gap:10}}>
                        <div className="car-thumb">
                          {car.photo
                            ? <img src={car.photo} alt="" onError={e => e.target.style.display='none'}/>
                            : <Car size={14} color="var(--text3)"/>
                          }
                        </div>
                        <span><strong>{car.brand}</strong> {car.model}</span>
                      </div>
                    </td>
                    <td>{car.year}</td>
                    <td>{car.power} hp</td>
                    <td><span className={`badge ${car.transmission==='AT'?'badge-auto':'badge-manual'}`}>{car.transmission}</span></td>
                    <td><span className={`badge ${car.condition==='New'?'badge-new':'badge-used'}`}>{car.condition}</span></td>
                    <td>{car.condition==='New' ? '—' : Number(car.mileage).toLocaleString()+' km'}</td>
                    <td><strong>{Number(car.price).toLocaleString()} ₽</strong></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); handleDelete(car.id); }}>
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

      {detailCar && (
        <CarDetailModal
          car={detailCar}
          onClose={() => setDetailCar(null)}
          onDelete={handleDelete}
          onPhotoUpdate={handlePhotoUpdate}
        />
      )}

      {addModal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setAddModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">New Car</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setAddModal(false)}><X size={16}/></button>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Brand *</label><input value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})} placeholder="Toyota"/></div>
              <div className="form-group"><label>Model *</label><input value={form.model} onChange={e=>setForm({...form,model:e.target.value})} placeholder="Camry"/></div>
              <div className="form-group"><label>Year</label><input type="number" value={form.year} onChange={e=>setForm({...form,year:e.target.value})} placeholder="2022"/></div>
              <div className="form-group"><label>Power (hp)</label><input type="number" value={form.power} onChange={e=>setForm({...form,power:e.target.value})} placeholder="150"/></div>
              <div className="form-group"><label>Transmission</label>
                <select value={form.transmission} onChange={e=>setForm({...form,transmission:e.target.value})}>
                  <option>AT</option><option>MT</option>
                </select>
              </div>
              <div className="form-group"><label>Condition</label>
                <select value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}>
                  <option>New</option><option>Used</option>
                </select>
              </div>
              {form.condition==='Used' && <div className="form-group"><label>Mileage (km)</label><input type="number" value={form.mileage} onChange={e=>setForm({...form,mileage:e.target.value})}/></div>}
              <div className="form-group"><label>Price (₽) *</label><input type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="2500000"/></div>
              <div className="form-group full"><label>Photo path</label><input value={form.photo} onChange={e=>setForm({...form,photo:e.target.value})} placeholder="/photos/toyota_camry.jpg"/></div>
              <div className="form-group full"><label>Features</label><input value={form.features} onChange={e=>setForm({...form,features:e.target.value})} placeholder="Climate control, leather seats…"/></div>
            </div>
            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>{saving?'Saving…':'Add Car'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}