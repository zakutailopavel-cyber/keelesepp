// Entry of the separate „KeeleSepp · Räägi” page (raagi.html → /raagi, docs/RAAGI_APP.md): no CRM shell, no menus,
// its own manifest (installable on the phone), the same Firebase project and accounts.
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import RaagiApp from './RaagiApp.jsx';
import './raagi.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <RaagiApp />
    </BrowserRouter>
  </React.StrictMode>,
);
