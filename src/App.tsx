import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ProfileSetup from './pages/ProfileSetup';
import AddFood from './pages/AddFood';
import AddDrink from './pages/AddDrink';
import AddActivity from './pages/AddActivity';
import History from './pages/History';

function AppRouter() {
  const profile = useLiveQuery(() => db.profile.toArray());
  const navigate = useNavigate();

  useEffect(() => {
    if (profile !== undefined && profile.length === 0) {
      if (window.location.pathname !== '/profile-setup') {
        navigate('/profile-setup');
      }
    }
  }, [profile, navigate]);

  if (profile === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-indigo-600 font-medium">Memuat MBG...</div>;
  }

  return (
    <Routes>
      <Route path="/profile-setup" element={<ProfileSetup />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-food" element={<AddFood />} />
        <Route path="/add-drink" element={<AddDrink />} />
        <Route path="/add-activity" element={<AddActivity />} />
        <Route path="/history" element={<History />} />
        <Route path="/profile" element={<ProfileSetup isEditing={true} />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}
