import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Plus, Save, X, Edit, Trash2, Image as ImageIcon, Search, Filter } from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';

const MerchantProducts = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    stock: '',
    existingImageUrl: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/merchant/products');
      setProducts(response.data?.products || []);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      setProducts([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file)); 
    }
  };

  const openModalForNew = () => {
    setFormData({ id: null, name: '', description: '', price: '', stock: '', existingImageUrl: '' });
    setImageFile(null);
    setPreviewImage('');
    setIsModalOpen(true);
  };

  const openModalForEdit = (product) => {
    setFormData({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      existingImageUrl: product.imageUrl || ''
    });
    setImageFile(null);
    setPreviewImage(product.imageUrl ? `http://localhost:3000${product.imageUrl}` : '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', formData.price);
    submitData.append('stock', formData.stock);
    submitData.append('existingImageUrl', formData.existingImageUrl);
    
    if (imageFile) {
      submitData.append('image', imageFile);
    }

    try {
      if (formData.id) {
        await api.put(`/merchant/products/${formData.id}`, submitData);
        toast.success('Produto atualizado com sucesso!');
      } else {
        await api.post('/merchant/products', submitData);
        toast.success('Produto cadastrado com sucesso!');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      toast.error('Erro ao salvar produto. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Tem certeza?')) return;
    try {
      await api.delete(`/merchant/products/${productId}`);
      fetchProducts();
    } catch (error) {
      toast.error('Erro ao excluir produto. Tente novamente mais tarde!');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || product.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="pt-6 text-left">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
        <p className="text-gray-500">Gerencie o catálogo de produtos da sua loja</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h3 className="text-lg font-semibold text-gray-800">Catálogo atual</h3>
          
          <div className="flex gap-4 items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="pl-4 pr-8 py-2 border border-gray-300 rounded-lg outline-none cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos os status</option>
              <option value="ACTIVE">Ativos</option>
              <option value="INACTIVE">Inativos</option>
            </select>
          </div>
        </div>
        
        {products.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
            <p>Nenhum produto cadastrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 font-semibold text-gray-600">FOTO</th>
                  <th className="py-3 px-4 font-semibold text-gray-600">PRODUTO</th>
                  <th className="py-3 px-4 font-semibold text-gray-600 text-right">PREÇO</th>
                  <th className="py-3 px-4 font-semibold text-gray-600 text-right">ESTOQUE</th>
                  <th className="py-3 px-4 font-semibold text-gray-600">STATUS</th>
                  <th className="py-3 px-4 font-semibold text-gray-600 text-center">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="py-4 px-4">
                      <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden border border-gray-200 flex items-center justify-center">
                        {product.imageUrl ? (
                          <img src={`http://localhost:3000${product.imageUrl}`} className="w-full h-full object-cover" />
                        ) : <ImageIcon size={20} className="text-gray-400" />}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-medium text-gray-900">{product.name}</td>
                    <td className="py-4 px-4 text-right">R$ {product.price}</td>
                    <td className="py-4 px-4 text-right">{product.stock} un.</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${product.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {product.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => openModalForEdit(product)} className="p-2 hover:bg-gray-100 rounded-lg text-blue-600"><Edit size={16} /></button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button onClick={openModalForNew} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} /> Cadastrar novo produto
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">{formData.id ? 'Editar' : 'Novo'} Produto</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-4">
                <div onClick={() => fileInputRef.current.click()} className="w-20 h-20 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden">
                  {previewImage ? <img src={previewImage} className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-400" />}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <p className="text-sm text-gray-500">Escolha uma foto</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Nome da peça</label>
                <input name="name" className="w-full border rounded-lg p-2" value={formData.name} onChange={handleInputChange} required />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Preço</label>
                  <input type="number" name="price" className="w-full border rounded-lg p-2" value={formData.price} onChange={handleInputChange} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Estoque</label>
                  <input type="number" name="stock" className="w-full border rounded-lg p-2" value={formData.stock} onChange={handleInputChange} required />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg hover:bg-gray-50">Cancelar</button>
                <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{loading ? 'Salvando...' : 'Salvar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MerchantProducts;