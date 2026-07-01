import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Store, 
  Users, 
  LogOut,
  ChevronUp,
  ShoppingCart,
  Tags,
  Settings
} from 'lucide-react';
import '../styles/Dashboard.css';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getHomePath = () => {
    if (user?.role === 'ADMIN') return '/admin/dashboard';
    if (user?.role === 'MERCHANT') return '/merchant/dashboard';
    return '/dashboard';
  };

  const getNavigationGroups = () => {
    const role = user?.role || 'CLIENT';

    if (role === 'ADMIN') {
      return [
        {
          title: null,
          items: [{ name: 'Início', icon: LayoutDashboard, path: '/admin/dashboard' }]
        },
        {
          title: 'Comunidade',
          items: [
            { name: 'Categorias', icon: Tags, path: '/admin/categories' },
            { name: 'Usuários', icon: Users, path: '/admin/users' },
          ]
        }
      ];
    }

    if (role === 'MERCHANT') {
      return [
        {
          title: null,
          items: [{ name: 'Início', icon: LayoutDashboard, path: '/merchant/dashboard' }]
        },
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

    return [
      {
        title: null,
        items: [{ name: 'Início', icon: LayoutDashboard, path: '/dashboard' }]
      },
      {
        title: 'Explorar',
        items: [
          { name: 'Lojas', icon: Store, path: '/stores' },
        ]
      },
      {
        title: 'Compras',
        items: [
          { name: 'Meus pedidos', icon: ShoppingBag, path: '/orders' },
        ]
      }
    ];
  };

  const navigationGroups = getNavigationGroups();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      {/* Menu Lateral */}
      <aside className="sidebar">
        <div className="sidebar-header">
          Marketplace <span className="text-orange">&nbsp;Abadeus</span>
        </div>

        <nav className="sidebar-nav">
          {navigationGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="nav-group">
              
              {/* Título do Grupo */}
              {group.title && (
                <div className="nav-group-header">
                  <span className="nav-group-title">{group.title}</span>
                  <ChevronUp size={16} className="nav-group-chevron" />
                </div>
              )}

              {/* Itens do Grupo */}
              <div className="nav-group-items">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  
                  return (
                    <button
                      key={item.name}
                      onClick={() => navigate(item.path)}
                      className={`nav-item ${isActive ? 'active' : ''}`}
                    >
                      <div className="nav-item-content">
                        <Icon size={20} />
                        <span>{item.name}</span>
                      </div>
                      
                      {/* Badge Numérica */}
                      {item.badge && (
                        <span className="nav-badge">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Botão de Sair fixo embaixo */}
        <div className="sidebar-nav" style={{ borderTop: '1px solid #e2e8f0', flex: 'none' }}>
          <button onClick={handleLogout} className="nav-item" style={{ color: '#ef4444' }}>
            <div className="nav-item-content">
              <LogOut size={20} style={{ color: '#ef4444' }} />
              <span>Sair do sistema</span>
            </div>
          </button>
        </div>
      </aside>

      {/* Área Central */}
      <div className="main-content">
        <header className="topbar">
          <div className="user-profile">
            <div className="user-info">
              <p className="user-name">{user?.name || 'Administrador'}</p>
              <p className="user-email">{user?.email || 'admin@abadeus.com'}</p>
            </div>
            <div className="avatar">
              {user?.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;