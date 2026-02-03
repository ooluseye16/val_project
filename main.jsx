import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './valentine.jsx'

// Mock window.storage for local development (Val Town compatibility)
// We use localStorage so data persists across page reloads/navigation
window.storage = {
  async get(key, options) {
    console.log(`[Storage Mock] GET ${key}`);
    const val = localStorage.getItem(key);
    return val ? { value: val } : null;
  },
  async set(key, value, options) {
    console.log(`[Storage Mock] SET ${key} = ${value}`);
    localStorage.setItem(key, value);
    return { success: true };
  }
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
