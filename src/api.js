const BASE = 'http://localhost:4000/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Ошибка ${res.status}`);
  }
  // DELETE возвращает { ok: true }, остальные — JSON
  return res.json();
}

// ── Автомобили ──────────────────────────────────────────────
export const getCars    = (params = {}) => request('/cars?' + new URLSearchParams(params));
export const addCar     = (data)        => request('/cars', { method: 'POST', body: JSON.stringify(data) });
export const deleteCar  = (id)          => request(`/cars/${id}`, { method: 'DELETE' });
export const updateCarPhoto = (id, photo) => request(`/cars/${id}/photo`, { method: 'PATCH', body: JSON.stringify({ photo }) });

// ── Покупатели ──────────────────────────────────────────────
export const getBuyers   = (params = {}) => request('/buyers?' + new URLSearchParams(params));
export const addBuyer    = (data)         => request('/buyers', { method: 'POST', body: JSON.stringify(data) });
export const deleteBuyer = (id)           => request(`/buyers/${id}`, { method: 'DELETE' });

// ── Магазины ────────────────────────────────────────────────
export const getStores = () => request('/stores');

// ── Подбор ──────────────────────────────────────────────────
export const matchCarsForBuyer  = (buyerId)       => request(`/match/cars-for-buyer/${buyerId}`);
export const matchBuyersForCar  = (params = {})   => request('/match/buyers-for-car?' + new URLSearchParams(params));

// ── Аналитика ───────────────────────────────────────────────
export const queryNewCars      = ()      => request('/queries/new-cars');
export const queryLowMileage   = ()      => request('/queries/low-mileage');
export const queryMostExpensive= ()      => request('/queries/most-expensive');
export const queryBudgetRatio  = ()      => request('/queries/budget-ratio');
export const queryBuyersByModel= (model) => request('/queries/buyers-by-model?' + new URLSearchParams({ model }));