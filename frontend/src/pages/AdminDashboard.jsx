import React, { useState, useEffect } from 'react';
import { Users, Store, ShoppingBag, Package } from 'lucide-react';
import api from '../services/api';

const categoryMap = {
  'FOOD_BEVERAGE': 'Alimentos e Bebidas',
  'CRAFTS_CERAMICS': 'Artes e Artesanato',
  'BEAUTY_PERSONAL_CARE': 'Beleza e Cuidados Pessoais',
  'HOME_DECOR': 'Casa e Decoração',
  'DESIGN_DIGITAL_ARTS': 'Design e Artes Digitais',
  'BOOKS_STATIONERY': 'Livros e Papelaria',
  'FASHION_APPAREL': 'Moda e Vestuário',
  'HEALTH_WELLNESS': 'Saúde e Bem-estar',
  'GENERAL_SERVICES': 'Serviços Gerais',
  'TECH_ELECTRONICS': 'Tecnologia e Eletrônicos',
  'OTHER': 'Outros'
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentStores, setRecentStores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data.stats);
      setRecentStores(response.data.recentStores);
    } catch (error) {
      console.error('Erro ao buscar dados do dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = stats ? [
    { title: 'Usuários', value: stats.totalUsers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Lojas', value: stats.totalStores, icon: Store, color: 'text-green-600', bg: 'bg-green-50' },
    { title: 'Produtos', value: stats.totalProducts, icon: ShoppingBag, color: 'text-orange-600', bg: 'bg-orange-50' },
    { title: 'Pedidos', value: stats.totalOrders, icon: Package, color: 'text-purple-600', bg: 'bg-purple-50' },
  ] : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dados gerais</h1>
        <p className="text-gray-500 mt-1">Acompanhe os números gerais do Marketplace Abadeus</p>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela de lojas recentes */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Lojas recentes</h2>
          <p className="text-sm text-gray-500 mt-0.5">Últimas lojas cadastradas na plataforma</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Nome</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Categoria</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Lojista</th>
                <th className="text-left px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Data</th>
              </tr>
            </thead>
            <tbody>
              {recentStores.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-5 py-8 text-center text-gray-400">
                    Nenhuma loja cadastrada ainda
                  </td>
                </tr>
              ) : (
                recentStores.map((store) => (
                  <tr key={store.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{store.name}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">
                      {categoryMap[store.category] || store.category}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{store.merchant?.name || '-'}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">
                      {new Date(store.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;