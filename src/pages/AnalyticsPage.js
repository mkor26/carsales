import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Car, Loader } from 'lucide-react';
import { getCars, getBuyers, queryNewCars, queryLowMileage, queryMostExpensive, queryBudgetRatio } from '../api';

export default function AnalyticsPage() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getCars(), getBuyers(), queryNewCars(), queryLowMileage(), queryMostExpensive(), queryBudgetRatio()])
      .then(([cars, buyers, newCars, lowMileage, mostExpensive, budgetRatio]) => {
        setData({ cars, buyers, newCars, lowMileage, mostExpensive, budgetRatio });
      }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="empty" style={{paddingTop:80}}><Loader size={32} className="spin"/><p>Loading data…</p></div>;

  const { cars, buyers, newCars, lowMileage, mostExpensive, budgetRatio } = data;

  const byBrand = {};
  cars.forEach(c => { byBrand[c.brand] = (byBrand[c.brand]||0) + 1; });
  const brandEntries = Object.entries(byBrand).sort((a,b) => b[1]-a[1]);
  const maxCount = brandEntries[0]?.[1] || 1;

  const ratio = budgetRatio.total_car_value > 0
    ? ((budgetRatio.total_buyer_budget / budgetRatio.total_car_value) * 100).toFixed(1)
    : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">Reports and database queries</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">Total Cars</div><div className="stat-value">{cars.length}</div></div>
        <div className="stat-card"><div className="stat-label">New Cars</div><div className="stat-value" style={{color:'#16a34a'}}>{newCars.length}</div></div>
        <div className="stat-card"><div className="stat-label">Low Mileage (&lt;30k)</div><div className="stat-value" style={{color:'#2563eb'}}>{lowMileage.length}</div></div>
        <div className="stat-card"><div className="stat-label">Buyers</div><div className="stat-value">{buyers.length}</div></div>
      </div>

      <div className="analytics-grid">

        <div className="card" style={{padding:20}}>
  <div style={{fontWeight:700,marginBottom:14,display:'flex',alignItems:'center',gap:8}}><TrendingUp size={16}/> Самый дорогой автомобиль</div>
  {mostExpensive ? (
    <div style={{display: 'flex', gap: 20, alignItems: 'center'}}>
      {/* Левая часть - информация */}
      <div style={{flex: 1}}>
        <div style={{fontSize:22,fontWeight:800,marginBottom:4}}>{mostExpensive.brand} {mostExpensive.model}</div>
        <div style={{color:'var(--text3)',fontSize:13,marginBottom:12}}>{mostExpensive.year} · {mostExpensive.power} л.с. · {mostExpensive.transmission}</div>
        <div style={{fontSize:28,fontWeight:800,color:'#16a34a'}}>{Number(mostExpensive.price).toLocaleString()} ₽</div>
      </div>
      
      <div style={{
        width: 170,
        height: 170,
        borderRadius: 12,
        background: 'var(--surface2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        flexShrink: 0
      }}>
        {mostExpensive.photo ? (
          <img 
            src={mostExpensive.photo} 
            alt={`${mostExpensive.brand} ${mostExpensive.model}`}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
            onError={e => e.target.style.display = 'none'}
          />
        ) : (
          <Car size={32} color="var(--text3)" />
        )}
      </div>
    </div>
  ) : <div className="empty" style={{padding:'20px 0'}}>Нет данных</div>}
</div>

        <div className="card" style={{padding:20}}>
          <div style={{fontWeight:700,marginBottom:14,display:'flex',alignItems:'center',gap:8}}><DollarSign size={16}/> Budget Ratio</div>
          <div style={{marginBottom:8}}>
            <div style={{fontSize:12,color:'var(--text3)',marginBottom:4}}>Total buyer budget</div>
            <div style={{fontWeight:800,fontSize:20}}>{Number(budgetRatio.total_buyer_budget).toLocaleString()} ₽</div>
          </div>
          <div style={{marginBottom:14}}>
            <div style={{fontSize:12,color:'var(--text3)',marginBottom:4}}>Total catalog value</div>
            <div style={{fontWeight:800,fontSize:20}}>{Number(budgetRatio.total_car_value).toLocaleString()} ₽</div>
          </div>
          <div style={{background:'var(--surface2)',borderRadius:8,padding:'10px 14px'}}>
            <span style={{fontWeight:700,fontSize:15}}>Coverage: {ratio}%</span>
            <div style={{fontSize:12,color:'var(--text3)',marginTop:2}}>
              {+ratio >= 100 ? 'Buyer budgets cover the entire catalog' : 'Buyer budgets are below catalog value'}
            </div>
            
          </div>
        </div>

        <div className="card" style={{padding:20}}>
          <div style={{fontWeight:700,marginBottom:14,display:'flex',alignItems:'center',gap:8}}><Car size={16}/> Cars by Brand</div>
          <div className="bar-chart">
            {brandEntries.map(([brand, count]) => (
              <div className="bar-row" key={brand}>
                <div className="bar-label">{brand}</div>
                <div className="bar-track"><div className="bar-fill" style={{width:`${(count/maxCount)*100}%`}}/></div>
                <div className="bar-val">{count} pcs</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{padding:20}}>
          <div style={{fontWeight:700,marginBottom:14,display:'flex',alignItems:'center',gap:8}}><Car size={16}/> Used Cars with Mileage &lt; 30,000 km</div>
          {lowMileage.length === 0 ? (
            <div style={{color:'var(--text3)',fontSize:13}}>No such cars</div>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              {lowMileage.map(c => (
                <div key={c.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                  <div>
                    <strong>{c.brand} {c.model}</strong>
                    <span style={{color:'var(--text3)',fontSize:12,marginLeft:8}}>{c.year}</span>
                  </div>
                  <span style={{color:'#2563eb',fontWeight:700,fontSize:13}}>{Number(c.mileage).toLocaleString()} km</span>
                </div>
              ))}
            </div>
          )}

          <div style={{borderTop:'1px solid var(--border)',paddingTop:14,marginTop:16}}>
            <div style={{fontWeight:700,marginBottom:10}}>New Cars in Catalog</div>
            {newCars.length === 0 ? <div style={{color:'var(--text3)',fontSize:13}}>None</div> : (
              <div style={{display:'flex',flexDirection:'column',gap:6}}>
                {newCars.map(c => (
                  <div key={c.id} style={{display:'flex',justifyContent:'space-between',fontSize:13.5}}>
                    <span><strong>{c.brand} {c.model}</strong> ({c.year})</span>
                    <span style={{color:'#16a34a',fontWeight:600}}>{Number(c.price).toLocaleString()} ₽</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
