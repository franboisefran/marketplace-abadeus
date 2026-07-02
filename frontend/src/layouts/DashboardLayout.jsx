import React from 'react';
import { useAuth } from '../hooks/useAuth';
import DashboardSidebar from '../components/DashboardSidebar';

const DashboardLayout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* Menu Lateral componentizado */}
      <DashboardSidebar />

      {/* Área Central */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Topbar / Cabeçalho Superior */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-8 shadow-sm z-0">
          <div className="flex items-center gap-4 cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-colors">
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900 leading-tight">{user?.name || 'Vendedor'}</p>
              <p className="text-xs font-medium text-gray-500">{user?.email}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-extrabold text-lg shadow-sm border border-blue-200">
              {user?.name?.charAt(0).toUpperCase() || 'V'}
            </div>
          </div>
        </header>

        {/* Conteúdo Principal (Onde as telas renderizam) */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          {children}
        </main>
        
      </div>
    </div>
  );
};

export default DashboardLayout;