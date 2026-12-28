import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: '#131826',
              color: '#f1f5f9',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              fontSize: '13.5px',
              borderRadius: '10px',
            },
            success: {
              iconTheme: { primary: '#34d399', secondary: '#07090e' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#07090e' },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
