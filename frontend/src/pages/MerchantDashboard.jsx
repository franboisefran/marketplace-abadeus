import React, { useState, useEffect } from 'react';
import { Package, ShoppingCart, Star, TrendingUp, Eye, Loader2, AlertCircle } from 'lucide-react';
import '../styles/AdminDashboard.css';
// import api from '../services/api'; // <-- Descomente e ajuste o caminho da sua instância do Axios

const SellerDashboard = () => {
  const [metricsData, setMetricsData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        const mockApiResponse = await new Promise(resolve => setTimeout(() => resolve({
          data: {
            metrics: {
              activeProducts: 42,
              todayOrders: 15,
              averageRating: 4.9,
              storeVisits: 328
            },
            orders: [
              { id: '#1042', customerName: 'João Silva', totalAmount: 'R$ 45,00', status: 'new', createdAt: 'Hoje, 14:30' },
              { id: '#1041', customerName: 'Maria Oliveira', totalAmount: 'R$ 120,50', status: 'preparing', createdAt: 'Hoje, 11:15' },
              { id: '#1040', customerName: 'Carlos Souza', totalAmount: 'R$ 18,90', status: 'completed', createdAt: 'Ontem, 18:45' },
            ]
          }
        }), 800));

        setMetricsData(mockApiResponse.data.metrics);
        setRecentOrders(mockApiResponse.data.orders);
        setError(null);
      } catch (err) {
        console.error("Erro ao buscar dados do dashboard:", err);
        setError("Não foi possível carregar as informações do dashboard.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const metricsConfig = [
    { key: 'activeProducts', title: 'Produtos ativos', icon: Package, color: '#2563eb', bg: '#dbeafe' },
    { key: 'todayOrders', title: 'Pedidos hoje', icon: ShoppingCart, color: '#16a34a', bg: '#dcfce7' },
    { key: 'averageRating', title: 'Avaliação média', icon: Star, color: '#eab308', bg: '#fef9c3' },
    { key: 'storeVisits', title: 'Visitas na loja', icon: TrendingUp, color: '#9333ea', bg: '#f3e8ff' },
  ];

  const getStatusLabel = (statusKey) => {
    const labels = { new: 'Novo', preparing: 'Preparando', completed: 'Concluído' };
    return labels[statusKey] || statusKey;
  };

  const getStatusStyle = (statusKey) => {
    switch (statusKey) {
      case 'completed': return 'status-badge status-active';
      case 'new': return 'status-badge status-analysis';
      case 'preparing': return 'status-badge'; 
      default: return 'status-badge';
    }
  };

  if (isLoading) {
    return (
      <div className="home-dashboard" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin text-orange-500" size={48} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-dashboard">
        <div style={{ padding: '24px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'center', color: '#991b1b' }}>
          <AlertCircle size={24} />
          <p style={{ margin: 0, fontWeight: 500 }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-dashboard">
      
      <div className="page-header">
        <h1>Minha Loja</h1>
        <p>Acompanhe suas vendas e produtos no Marketplace Abadeus.</p>
      </div>

      <div className="stats-grid">
        {metricsConfig.map((config, index) => {
          const Icon = config.icon;

          const realValue = metricsData ? metricsData[config.key] : 0;
          
          return (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <div 
                  className="stat-icon-wrapper" 
                  style={{ backgroundColor: config.bg, color: config.color }}
                >
                  <Icon size={24} />
                </div>
              </div>
              <div className="stat-info">
                <p>{config.title}</p>
                <h3>{realValue}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: '#0f172a', marginRight: 'auto', paddingLeft: '8px' }}>
            Últimos Pedidos
          </h3>
          <div className="table-search">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color: '#94a3b8' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <input type="text" placeholder="Buscar pedido..." />
          </div>
        </div>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Cliente</th>
              <th>Valor total</th>
              <th>Status</th>
              <th>Data</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{order.id}</td>
                  <td>{order.customerName}</td>
                  <td style={{ fontWeight: 500 }}>{order.totalAmount}</td>
                  <td>
                    <span 
                      className={getStatusStyle(order.status)}
                      style={order.status === 'preparing' ? { backgroundColor: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' } : {}}
                    >
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td>{order.createdAt}</td>
                  <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button className="action-link" style={{ color: '#64748b' }}>
                      <Eye size={16} style={{ marginRight: '4px' }} />
                      Ver Detalhes
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                  Nenhum pedido encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default SellerDashboard;