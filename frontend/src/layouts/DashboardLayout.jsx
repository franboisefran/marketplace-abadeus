import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, ShoppingBag, Store, Users, LogOut,
  ChevronUp, ShoppingCart, Tags, Settings
} from 'lucide-react';
import { cn } from "@/lib/utils"; // Importando nossa função utilitária do Shadcn

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getNavigationGroups = () => {
    const role = user?.role || 'CLIENT';
    // ... mantendo sua lógica de navegação ...
    if (role === 'MERCHANT') {
      return [
        { title: null, items: [{ name: 'Início', icon: LayoutDashboard, path: '/merchant/dashboard' }] },
        {
          title: 'Minha loja',
          items: [
            { name: 'Produtos', icon: ShoppingBag, path: '/merchant/products' },
            { name: 'Pedidos', icon: ShoppingCart, path: '/merchant/orders' }, 
            { name: 'Perfil da loja', icon: Settings, path: '/merchant/stores' }, 
          ]
        }
      ];
    }
    // ... resto da sua lógica ...
    return [];
  };

  const navigationGroups = getNavigationGroups();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Menu Lateral */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-gray-200 font-bold text-lg text-gray-900">
          Marketplace <span className="text-orange-500 ml-1">Abadeus</span>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {navigationGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="space-y-1">
              {group.title && (
                <div className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "flex items-center gap-3 w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                      isActive 
                        ? "bg-gray-100 text-blue-600" 
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <Icon size={20} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Botão de Sair */}
        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut size={20} />
            <span>Sair do sistema</span>
          </button>
        </div>
      </aside>

      {/* Área Central */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-end px-8">
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{user?.name || 'Vendedor'}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {user?.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;