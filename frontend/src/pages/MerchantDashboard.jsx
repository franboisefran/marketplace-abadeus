import React, { useState, useEffect } from 'react';
import { Package, ShoppingCart, Star, TrendingUp, Eye, Loader2, AlertCircle } from 'lucide-react';
import '../styles/Dashboard.css';
import api from '../services/api';

const MerchantDashboard = () => {
  const [metricsData, setMetricsData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.get('/merchant/dashboard');
      setMetricsData(response.data.metrics);
      setRecentOrders(response.data.orders);
    } catch (err) {
      console.error("Erro ao buscar dados do dashboard:", err);
      setError("Não foi possível carregar as informações do dashboard.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Função que chama a nova rota PATCH que criamos no backend
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      // Remove o '#' do ID do pedido se estiver lá
      const id = orderId.replace('#', '');
      await api.patch(`/merchant/orders/${id}`, { status: newStatus });
      fetchDashboardData(); // Recarrega a tabela após atualizar
    } catch (err) {
      alert("Erro ao atualizar status do pedido.");
    }
  };

  const metricsConfig = [
    { key: 'activeProducts', title: 'Produtos ativos', icon: Package, color: '#2563eb', bg: '#dbeafe' },
    { key: 'todayOrders', title: 'Pedidos hoje', icon: ShoppingCart, color: '#16a34a', bg: '#dcfce7' },
    { key: 'averageRating', title: 'Avaliação média', icon: Star, color: '#eab308', bg: '#fef9c3' },
    { key: 'storeVisits', title: 'Visitas na loja', icon: TrendingUp, color: '#9333ea', bg: '#f3e8ff' },
  ];

  if (isLoading) {
    return (
      <div className="home-dashboard" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin text-orange-500" size={48} />
      </div>
    );
  }

  return (
    <div className="home-dashboard">
      <div className="page-header">
        <h1>Minha Loja</h1>
        <p>Acompanhe suas vendas e produtos no Marketplace Abadeus</p>
      </div>

      <div className="stats-grid">
        {metricsConfig.map((config, index) => {
          const Icon = config.icon;
          const realValue = metricsData ? metricsData[config.key] : 0;
          return (
            <div key={index} className="stat-card">
              <div className="stat-header">
                <div className="stat-icon-wrapper" style={{ backgroundColor: config.bg, color: config.color }}>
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
                    {/* Select estilizado para trocar o status */}
                    <select 
                      value={order.status} 
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="status-badge"
                      style={{ border: 'none', cursor: 'pointer', outline: 'none', appearance: 'none' }}
                    >
                      <option value="new">Novo</option>
                      <option value="preparing">Preparando</option>
                      <option value="completed">Concluído</option>
                    </select>
                  </td>
                  <td>{order.createdAt}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="action-link" style={{ color: '#64748b' }}>
                      <Eye size={16} style={{ marginRight: '4px' }} />
                      Ver detalhes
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

export default MerchantDashboard;