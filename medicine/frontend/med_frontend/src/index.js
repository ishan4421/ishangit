import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter, Route, Routes, Link, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RegisterUserPage from "./pages/RegisterUserPage";
import RegisterShopkeeperPage from "./pages/RegisterShopkeeperPage";
import reportWebVitals from './reportWebVitals';

const nav = {
  root: {
    height: 56,
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  inner: {
    width: "100%",
    maxWidth: 1100,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  brand: { fontWeight: 900, color: "#dc2626", textDecoration: "none", fontSize: 16 },
  links: { display: "flex", gap: 14, flexWrap: "wrap" },
  link: { color: "#111827", textDecoration: "none", fontWeight: 800, fontSize: 13 },
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <div style={nav.root}>
        <div style={nav.inner}>
          <Link to="/" style={nav.brand}>MedFind</Link>
          <div style={nav.links}>
            <Link to="/" style={nav.link}>Home</Link>
            <Link to="/register/user" style={nav.link}>User Registration</Link>
            <Link to="/register/shopkeeper" style={nav.link}>Shopkeeper Registration</Link>
          </div>
        </div>
      </div>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register/user" element={<RegisterUserPage />} />
        <Route path="/register/shopkeeper" element={<RegisterShopkeeperPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
