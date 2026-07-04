import React, { useState, useEffect } from 'react';
import { Search, X, User, MapPin, Package, Calendar, Phone, Mail } from 'lucide-react';
import api from '../services/api';

const AdminClients = () => {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal state
  const [selectedClient, setSelectedClient] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/clients');
      setClients(response.data.clients);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openClientDetails = async (clientId) => {
    try {
      setIsModalOpen(true);
      setIsLoadingDetails(true);
      const response = await api.get(`/admin/clients/${clientId}`);
      setSelectedClient(response.data.client);
    } catch (error) {
      console.error('Erro ao buscar detalhes do cliente:', error);
      setIsModalOpen(false);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
      PAID: 'bg-green-50 text-green-700 border-green-200',
      SHIPPED: 'bg-blue-50 text-blue-700 border-blue-200',
      CANCELED: 'bg-gray-50 text-gray-700 border-gray-200',
    };
    const labels = {
      PENDING: 'Pendente',
      PAID: 'Pago',
      SHIPPED: 'Enviado',
      CANCELED: 'Cancelado',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[status] || styles.CANCELED}`}>
        {labels[status] || status}
      </span>
    );
  };

  const filteredClients = clients.filter(client => {
    const s = search.toLowerCase();
    return (
      (client.name && client.name.toLowerCase().includes(s)) ||
      (client.email && client.email.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <p className="text-gray-500 mt-1">Gerencie os clientes cadastrados na plataforma.</p>
      </div>

      {/* Barra de pesquisa & Tabela */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64 bg-gray-50/50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">E-mail</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Telefone</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Pedidos</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cadastro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      {search ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr 
                      key={client.id} 
                      onClick={() => openClientDetails(client.id)}
                      className="hover:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden shrink-0">
                            {client.avatarUrl ? (
                              <img src={`http://localhost:3000${client.avatarUrl}`} alt={client.name} className="w-full h-full object-cover" />
                            ) : (
                              client.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-semibold text-gray-900">{client.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{client.email}</td>
                      <td className="px-6 py-4 text-gray-600">{client.phone || '-'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                          {client._count?.orders || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(client.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500 bg-gray-50 rounded-b-2xl">
          {filteredClients.length} cliente(s) encontrado(s)
        </div>
      </div>

      {/* Modal de Detalhes do Cliente */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white">
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <User className="text-blue-600" />
                Detalhes do Cliente
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 space-y-8 bg-gray-50/30">
              {isLoadingDetails || !selectedClient ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {/* Info Box */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-6 items-start">
                    <div className="h-16 w-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold shadow-sm shrink-0 overflow-hidden">
                      {selectedClient.avatarUrl ? (
                        <img src={`http://localhost:3000${selectedClient.avatarUrl}`} alt={selectedClient.name} className="w-full h-full object-cover" />
                      ) : (
                        selectedClient.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-2 flex-1">
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">{selectedClient.name}</h4>
                        <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 uppercase tracking-widest mt-1">
                          CLIENTE
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-600 pt-2 border-t border-gray-50">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-gray-400" />
                          {selectedClient.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone size={14} className="text-gray-400" />
                          {selectedClient.phone || 'Não informado'}
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-gray-400" />
                          Cadastrado em {new Date(selectedClient.createdAt).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Endereços */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <MapPin size={16} className="text-gray-500" />
                      Endereços de Entrega
                    </h4>
                    {selectedClient.addresses && selectedClient.addresses.length > 0 ? (
                      <div className="grid gap-3">
                        {selectedClient.addresses.map(addr => (
                          <div key={addr.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm text-sm text-gray-700">
                            <p className="font-semibold text-gray-900 mb-1">{addr.street}, {addr.number}</p>
                            <p>{addr.neighborhood} - {addr.city}/{addr.state}</p>
                            <p className="text-gray-500 mt-1">CEP: {addr.zipCode}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-sm text-gray-500">
                        Nenhum endereço cadastrado.
                      </div>
                    )}
                  </div>

                  {/* Pedidos */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Package size={16} className="text-gray-500" />
                      Histórico de Pedidos
                    </h4>
                    {selectedClient.orders && selectedClient.orders.length > 0 ? (
                      <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                              <th className="px-4 py-3 font-bold text-gray-500">ID</th>
                              <th className="px-4 py-3 font-bold text-gray-500">Data</th>
                              <th className="px-4 py-3 font-bold text-gray-500">Itens</th>
                              <th className="px-4 py-3 font-bold text-gray-500">Total</th>
                              <th className="px-4 py-3 font-bold text-gray-500">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {selectedClient.orders.map(order => (
                              <tr key={order.id} className="hover:bg-gray-50/50">
                                <td className="px-4 py-3 font-semibold text-gray-900">#{order.id}</td>
                                <td className="px-4 py-3 text-gray-600">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</td>
                                <td className="px-4 py-3 text-gray-500">
                                  {order.items?.length || 0} item(ns)
                                </td>
                                <td className="px-4 py-3 font-semibold text-gray-900">
                                  {Number(order.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </td>
                                <td className="px-4 py-3">
                                  {getStatusBadge(order.status)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500 flex flex-col items-center">
                        <Package className="text-gray-300 mb-2" size={32} />
                        Este cliente ainda não fez nenhum pedido.
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClients;
