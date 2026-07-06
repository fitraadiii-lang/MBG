import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, LineChart, UserCircle } from 'lucide-react';

export default function Layout() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Beranda', icon: Home },
    { path: '/history', label: 'Riwayat', icon: LineChart },
    { path: '/profile', label: 'Profil', icon: UserCircle },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <main className="flex-1 pb-20 max-w-md mx-auto w-full bg-white shadow-xl relative overflow-x-hidden">
        <Outlet />
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="max-w-md mx-auto flex justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-3 px-4 ${isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Icon size={24} className={isActive ? 'animate-pulse' : ''} />
                <span className="text-xs mt-1 font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
