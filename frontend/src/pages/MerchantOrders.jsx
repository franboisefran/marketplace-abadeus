import React, { useState, useEffect } from 'react';
import { Package, Eye, Search, Filter, Clock, CheckCircle, Truck, XCircle, X } from 'lucide-react';
import api from '../services/api';
import '../styles/Dashboard.css';

const MerchantOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  
  // Novos estados para o Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/merchant/orders');
      setOrders(response.data?.orders || []);
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/merchant/orders/${orderId}/status`, { status: newStatus });
      fetchOrders(); 
      // Se o modal estiver aberto e o status for alterado, atualiza o modal também
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar o pedido.');
    }
  };

  // Função para abrir o modal
  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toString().includes(searchTerm) || 
                          order.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING': return <span className="status-badge" style={{ backgroundColor: '#fef08a', color: '#854d0e' }}><Clock size={12} style={{ display: 'inline', marginRight: '4px' }}/> Pendente</span>;
      case 'PAID': return <span className="status-badge" style={{ backgroundColor: '#bbf7d0', color: '#166534' }}><CheckCircle size={12} style={{ display: 'inline', marginRight: '4px' }}/> Pago</span>;
      case 'SHIPPED': return <span className="status-badge" style={{ backgroundColor: '#bfdbfe', color: '#1e3a8a' }}><Truck size={12} style={{ display: 'inline', marginRight: '4px' }}/> Enviado</span>;
      case 'CANCELED': return <span className="status-badge" style={{ backgroundColor: '#fecaca', color: '#991b1b' }}><XCircle size={12} style={{ display: 'inline', marginRight: '4px' }}/> Cancelado</span>;
      default: return <span className="status-badge">{status}</span>;
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: '24px', textAlign: 'left' }}>
      
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'left' }}>Pedidos</h1>
        <p style={{ textAlign: 'left' }}>Acompanhe e gerencie as vendas da sua loja</p>
      </div>

      <div className="app-card" style={{ marginBottom: '24px' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <h3 className="app-card-header" style={{ margin: 0, borderBottom: 'none', padding: 0 }}>Histórico de Pedidos</h3>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Buscar por ID ou Cliente..." 
                className="form-input"
                style={{ paddingLeft: '36px', width: '250px', margin: 0 }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Filter size={18} />
              </div>
              <select 
                className="form-input" 
                style={{ paddingLeft: '36px', margin: 0, cursor: 'pointer' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">Todos os status</option>
                <option value="PENDING">Pendentes</option>
                <option value="PAID">Pagos</option>
                <option value="SHIPPED">Enviados</option>
                <option value="CANCELED">Cancelados</option>
              </select>
            </div>
          </div>
        </div>
        
        {orders.length === 0 && !loading ? (
          <div className="empty-state">
            <Package size={48} color="#94a3b8" />
            <p>Nenhum pedido recebido ainda.</p>
            <p style={{ fontSize: '14px', color: '#64748b' }}>
              Quando os clientes comprarem seus produtos, eles aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="app-table">
              <thead>
                <tr>
                  <th style={{ width: '80px', textAlign: 'center' }}>ID</th>
                  <th style={{ width: 'auto' }}>CLIENTE</th>
                  <th style={{ width: '120px' }}>DATA</th>
                  <th style={{ width: '120px', textAlign: 'right' }}>TOTAL</th>
                  <th style={{ width: '150px' }}>STATUS</th>
                  <th style={{ width: '150px', textAlign: 'center' }}>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#475569' }}>
                      #{order.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{order.customerName}</div>
                    </td>
                    <td>
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="text-right" style={{ fontWeight: '600' }}>
                      {order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </td>
                    <td>
                      {getStatusBadge(order.status)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <select 
                          className="form-input" 
                          style={{ padding: '4px 8px', fontSize: '12px', width: '110px', margin: 0 }}
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          <option value="PENDING">Pendente</option>
                          <option value="PAID">Pago</option>
                          <option value="SHIPPED">Enviado</option>
                          <option value="CANCELED">Cancelado</option>
                        </select>
                        {/* Botão agora aciona a função do modal */}
                        <button className="btn-icon" title="Ver Detalhes do Pedido" onClick={() => openOrderDetails(order)}>
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE DETALHES DO PEDIDO */}
      {isModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content app-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0 }}>Pedido #{selectedOrder.id}</h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  Realizado em {new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}
                </span>
              </div>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              {/* Info do Cliente */}
              <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#475569', textTransform: 'uppercase' }}>Dados do Cliente</h4>
                <p style={{ margin: '0 0 4px 0', fontWeight: '500' }}>{selectedOrder.customerName}</p>
                <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>{selectedOrder.customerEmail}</p>
              </div>

              {/* Lista de Produtos */}
              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#475569', textTransform: 'uppercase' }}>Itens Comprados</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  selectedOrder.items.map((item, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '4px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                           {item.imageUrl ? (
                             <img src={`http://localhost:3000${item.imageUrl}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                           ) : (
                             <Package size={20} color="#94a3b8" style={{ margin: '10px' }} />
                           )}
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: '500', fontSize: '14px' }}>{item.name}</p>
                          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Qtd: {item.quantity} x {item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                        </div>
                      </div>
                      <div style={{ fontWeight: '600' }}>
                        {(item.quantity * item.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '14px', color: '#64748b' }}>Nenhum item encontrado.</p>
                )}
              </div>

              {/* Totalizador */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '2px solid #e2e8f0' }}>
                <span style={{ fontWeight: '500', color: '#64748b' }}>Total da Loja:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a' }}>
                  {selectedOrder.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MerchantOrders;