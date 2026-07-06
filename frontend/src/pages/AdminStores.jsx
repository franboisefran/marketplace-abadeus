import React, { useState, useEffect } from 'react';
import { Search, Store, X, User, MapPin, Phone, AtSign, Clock, ShoppingBag, Package } from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';
import { getImageUrl, formatPhoneNumber } from '../utils/formatters';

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

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStore, setSelectedStore] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/stores');
      setStores(response.data.stores);
    } catch (error) {
      toast.error('Erro ao buscar lojas');
    } finally {
      setIsLoading(false);
    }
  };

  const openStoreDetails = async (storeId) => {
    try {
      setIsModalOpen(true);
      setIsLoadingDetails(true);
      const response = await api.get(`/admin/stores/${storeId}`);
      setSelectedStore(response.data.store);
    } catch (error) {
      toast.error('Erro ao buscar detalhes da loja');
      setIsModalOpen(false);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const filteredStores = stores.filter(store => {
    const s = search.toLowerCase();
    return (
      (store.name && store.name.toLowerCase().includes(s)) ||
      (store.category && store.category.toLowerCase().includes(s)) ||
      (store.merchant?.name && store.merchant.name.toLowerCase().includes(s))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lojas</h1>
        <p className="text-gray-500 mt-1">Visualize todas as lojas cadastradas na plataforma</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, categoria ou lojista"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64 bg-gray-50/50">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Lojista</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Telefone</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Cadastro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredStores.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      {search ? 'Nenhuma loja encontrada' : 'Nenhuma loja cadastrada ainda'}
                    </td>
                  </tr>
                ) : (
                  filteredStores.map((store) => (
                    <tr 
                      key={store.id}
                      onClick={() => openStoreDetails(store.id)}
                      className="hover:bg-orange-50/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden shrink-0">
                            {store.logoUrl ? (
                              <img src={getImageUrl(store.logoUrl)} alt={store.name} className="w-full h-full object-cover" />
                            ) : (
                              store.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <span className="font-semibold text-gray-900">{store.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                          {categoryMap[store.category] || store.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-gray-400" />
                          {store.merchant?.name || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {store.phone ? formatPhoneNumber(store.phone) : '-'}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(store.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <Store className="text-orange-600" /> Detalhes da loja
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-6 bg-gray-50/30">
              {isLoadingDetails || !selectedStore ? (
                <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div></div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
                      <div className="flex items-start gap-4 mb-4 pb-4 border-b border-gray-50">
                        <div className="h-14 w-14 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xl font-bold shrink-0 overflow-hidden">
                          {selectedStore.logoUrl ? <img src={getImageUrl(selectedStore.logoUrl)} alt={selectedStore.name} className="w-full h-full object-cover" /> : selectedStore.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">{selectedStore.name}</h4>
                          <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-gray-100 text-gray-600 border border-gray-200 uppercase tracking-widest">
                            {categoryMap[selectedStore.category] || selectedStore.category}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3 text-sm text-gray-600">
                        {selectedStore.description && (
                          <div className="text-gray-500 italic mb-3 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: selectedStore.description }} />
                        )}
                        <div className="flex items-center gap-2">
                          <Phone size={16} /> <strong>Telefone:</strong> {selectedStore.phone ? formatPhoneNumber(selectedStore.phone) : 'N/A'}
                        </div>
                        <div className="flex items-center gap-2"><AtSign size={16} /> <strong>socialMedia:</strong> {selectedStore.socialMedia || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                      <h4 className="text-sm font-bold text-blue-900 uppercase tracking-wider mb-4 flex items-center gap-2"><User size={16} /> Lojista</h4>
                      <p className="font-bold text-gray-900 text-lg">{selectedStore.merchant?.name}</p>
                      <p className="font-medium text-gray-700">{selectedStore.merchant?.email}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStores;