import AdminPanel from './components/admin/AdminPanel.jsx';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');

export default function App() {
  return (
    <AdminPanel
      onNavigateHome={() => {
        window.location.href = SITE_URL;
      }}
    />
  );
}
