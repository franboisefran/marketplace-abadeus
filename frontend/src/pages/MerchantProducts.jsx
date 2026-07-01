import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Plus, Save, X, Edit, Trash2, Image as ImageIcon, Search, Filter } from 'lucide-react';
import api from '../services/api';
import '../styles/Dashboard.css';

const MerchantProducts = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Busca e Filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Imagem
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
        alert('Produto atualizado com sucesso!');
      } else {
        await api.post('/merchant/products', submitData);
        alert('Produto salvo com sucesso!');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      alert('Erro ao salvar o produto. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) return;
    
    try {
      await api.delete(`/merchant/products/${productId}`);
      fetchProducts();
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro ao excluir o produto. Tente novamente mais tarde!');
    }
  };

  // Lógica de filtragem no Frontend
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || product.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-content" style={{ paddingTop: '24px', textAlign: 'left' }}>
      
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'left' }}>Produtos</h1>
        <p style={{ textAlign: 'left' }}>Gerencie o catálogo de produtos da sua loja</p>
      </div>

      <div className="app-card" style={{ marginBottom: '24px' }}>
        
        {/* CABEÇALHO DO CATÁLOGO COM FILTROS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <h3 className="app-card-header" style={{ margin: 0, borderBottom: 'none', padding: 0 }}>Catálogo atual</h3>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            
            {/* Barra de Busca */}
            <div style={{ position: 'relative' }}>
              <div style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Buscar produtos..." 
                className="form-input"
                style={{ paddingLeft: '36px', width: '250px', margin: 0 }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filtro de Status */}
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
                <option value="ACTIVE">Ativos</option>
                <option value="INACTIVE">Inativos</option>
              </select>
            </div>

          </div>
        </div>
        
        {/* LISTAGEM DE PRODUTOS */}
        {products.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={48} color="#94a3b8" />
            <p>Nenhum produto cadastrado no momento</p>
            <p style={{ fontSize: '14px', color: '#64748b' }}>
              Clique no botão abaixo para começar a montar seu catálogo
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state" style={{ padding: '32px' }}>
            <Search size={40} color="#94a3b8" />
            <p>Nenhum produto encontrado.</p>
            <p style={{ fontSize: '14px', color: '#64748b' }}>
              Tente ajustar os filtros ou os termos da busca!
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="app-table">
              <thead>
                <tr>
                  <th style={{ width: '80px', textAlign: 'center' }}>FOTO</th>
                  <th style={{ width: 'auto' }}>PRODUTO</th>
                  <th style={{ width: '120px' }}>PREÇO</th>
                  <th style={{ width: '120px' }}>ESTOQUE</th>
                  <th style={{ width: '120px' }}>STATUS</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '4px', 
                        overflow: 'hidden', 
                        backgroundColor: '#f1f5f9', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '1px solid #e2e8f0'
                      }}>
                        {product.imageUrl ? (
                          <img 
                            src={`http://localhost:3000${product.imageUrl}`} 
                            alt={product.name} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                          />
                        ) : (
                          <ImageIcon size={20} color="#94a3b8" />
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{product.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '250px' }}>
                        {product.description || 'Sem descrição'}
                      </div>
                    </td>
                    <td className="text-right">
                      {product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </td>
                    <td className="text-right">{product.stock} un.</td>
                    <td>
                      <span className={`status-badge ${product.status?.toLowerCase()}`}>
                        {product.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button className="btn-icon" onClick={() => openModalForEdit(product)} title="Editar">
                          <Edit size={16} />
                        </button>
                        <button className="btn-icon btn-icon-danger" onClick={() => handleDelete(product.id)} title="Excluir">
                          <Trash2 size={16} />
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

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
        <button className="btn-primary" onClick={openModalForNew} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} /> Cadastrar novo produto
        </button>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content app-card" style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h3>{formData.id ? 'Editar Produto' : 'Novo Produto'}</h3>
              <button className="btn-icon" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-body">
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center' }}>
                <div 
                  style={{ 
                    width: '100px', height: '100px', borderRadius: '8px', 
                    backgroundColor: '#f1f5f9', display: 'flex', 
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden', border: '1px dashed #cbd5e1',
                    cursor: 'pointer', flexShrink: 0
                  }}
                  onClick={() => fileInputRef.current.click()}
                >
                  {previewImage ? (
                    <img src={previewImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                      <ImageIcon size={24} style={{ margin: '0 auto', marginBottom: '4px' }} />
                      <span style={{ fontSize: '12px' }}>Foto</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} />
                </div>
                <div>
                  <p style={{ fontWeight: '500', marginBottom: '4px' }}>Imagem do produto</p>
                  <p style={{ fontSize: '12px', color: '#64748b' }}>Clique no quadro ao lado para escolher uma foto do produto</p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group full-width">
                  <label className="form-label">Nome da peça</label>
                  <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} placeholder="Ex: Prato Raso Unpeudefranboise" required />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Descrição (opcional)</label>
                  <textarea name="description" className="form-input" rows="3" value={formData.description} onChange={handleInputChange} placeholder="Descreva as características da peça..." />
                </div>

                <div className="form-group">
                  <label className="form-label">Preço (R$)</label>
                  <input type="number" name="price" className="form-input" step="0.01" value={formData.price} onChange={handleInputChange} placeholder="0,00" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Quantidade em estoque</label>
                  <input type="number" name="stock" className="form-input" value={formData.stock} onChange={handleInputChange} placeholder="0" required />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px', fontSize: '1rem', borderRadius: '8px', backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }} 
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '12px', fontSize: '1rem', borderRadius: '8px' }}
                  disabled={loading}
                >
                  <Save size={20} /> {loading ? 'Salvando...' : 'Salvar produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MerchantProducts;