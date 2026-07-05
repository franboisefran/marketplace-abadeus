import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, ShoppingBag, Store, Users, LogOut,
  ChevronUp, ShoppingCart, Tags, Settings, MessageSquare
} from 'lucide-react';
import { cn } from "@/lib/utils"; 

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getNavigationGroups = () => {
    const role = user?.role || 'CLIENT';
    
    // Mantenha o resto da sua lógica de grupos aqui
    if (role === 'MERCHANT') {
      return [
        { title: null, items: [{ name: 'Início', icon: LayoutDashboard, path: '/merchant/dashboard' }] },
        {
          title: 'Minha loja',
          items: [
            { name: 'Produtos', icon: ShoppingBag, path: '/merchant/products' },
            { name: 'Pedidos', icon: ShoppingCart, path: '/merchant/orders' }, 
            { name: 'Perfil da loja', icon: Settings, path: '/merchant/stores' }, 
            { name: 'Mensagens', icon: MessageSquare, path: '/merchant/chat' }, 
          ]
        }
      ];
    }
    if (role === 'ADMIN') {
      return [
        { title: null, items: [{ name: 'Início', icon: LayoutDashboard, path: '/admin/dashboard' }] },
        {
          title: 'Gerenciar',
          items: [
            { name: 'Clientes', icon: Users, path: '/admin/clients' },
            { name: 'Lojas', icon: Store, path: '/admin/stores' },
            { name: 'Pedidos', icon: ShoppingBag, path: '/admin/orders' },
          ]
        }
      ];
    }
    return [];
  };

  const navigationGroups = getNavigationGroups();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
      {/* Logo / Título */}
      <div className="h-16 flex items-center px-6 border-b border-gray-100 font-extrabold text-xl text-gray-900 tracking-tight">
        Marketplace <span className="text-orange-500 ml-1.5">Abadeus</span>
      </div>

      {/* Navegação */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6 mt-2">
        {navigationGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="space-y-1.5">
            {group.title && (
              <div className="px-3 text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center justify-between">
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
                    "flex items-center gap-3 w-full px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200",
                    isActive 
                      ? "bg-blue-50 text-blue-600 shadow-sm" 
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-blue-600" : "text-gray-500"} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Botão de Sair */}
      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-semibold text-red-600 rounded-xl hover:bg-red-50 hover:shadow-sm transition-all duration-200"
        >
          <LogOut size={20} strokeWidth={2.5} />
          <span>Sair do sistema</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;