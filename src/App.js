import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Car, Users, Store, BarChart2, Search } from 'lucide-react';
import CarsPage from './pages/CarsPage';
import BuyersPage from './pages/BuyersPage';
import StoresPage from './pages/StoresPage';
import AnalyticsPage from './pages/AnalyticsPage';
import MatchPage from './pages/MatchPage';
import './App.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <span>AutoSales</span>
          </div>
          <nav className="sidebar-nav">
            <NavLink to="/" end className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Car size={18}/> <span>Cars</span>
            </NavLink>
            <NavLink to="/buyers" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Users size={18}/> <span>Buyers</span>
            </NavLink>
            <NavLink to="/stores" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Store size={18}/> <span>Stores</span>
            </NavLink>
            <NavLink to="/match" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <Search size={18}/> <span>Match</span>
            </NavLink>
            <NavLink to="/analytics" className={({isActive}) => isActive ? 'nav-item active' : 'nav-item'}>
              <BarChart2 size={18}/> <span>Analytics</span>
            </NavLink>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<CarsPage/>}/>
            <Route path="/buyers"    element={<BuyersPage/>}/>
            <Route path="/stores"    element={<StoresPage/>}/>
            <Route path="/match"     element={<MatchPage/>}/>
            <Route path="/analytics" element={<AnalyticsPage/>}/>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
