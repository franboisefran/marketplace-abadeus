import React, { useState, useEffect } from 'react';
import { Plus, Package } from 'lucide-react';
import api from '../services/api';
import '../styles/Dashboard.css';

const MerchantProducts = () => {
  const [products, setProducts] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: ''
  });

  const fetchProducts = async () => {
    try {
      const response = await api.get('/merchant/products');
      setProducts(response.data);
    } catch (error) {
      console.error("erro ao carregar produtos", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/merchant/products', formData);
      setFormData({ name: '', description: '', price: '', stock: '' }); 
      fetchProducts(); 
    } catch (error) {
      console.error("erro ao cadastrar produto", error);
      alert("não foi possível cadastrar o produto")
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: '24px' }}>
      
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1>Produtos</h1>
        <p>Gerencie o catálogo da sua loja</p>
      </div>

      <div className="app-card">
        <h3 className="app-card-header">Novo produto</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          
          <div className="form-group full-width">
            <label className="form-label">Nome da peça</label>
            <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} required />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Descrição (opcional)</label>
            <textarea name="description" className="form-input" rows="2" value={formData.description} onChange={handleInputChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Preço (R$)</label>
            <input type="number" step="0.01" name="price" className="form-input" value={formData.price} onChange={handleInputChange} required />
          </div>

          <div className="form-group">
            <label className="form-label">Quantidade em estoque</label>
            <input type="number" name="stock" className="form-input" value={formData.stock} onChange={handleInputChange} required />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              <Plus size={16} /> Salvar produto
            </button>
          </div>
        </form>
      </div>

      <div className="app-card data-table-container">
        <h3 className="app-card-header" style={{ padding: '20px 20px 0 20px' }}>Catálogo atual</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Produto</th><th>Preço</th><th>Estoque</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.length > 0 ? products.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: '500' }}>{p.name}</td>
                <td>R$ {p.price.toFixed(2).replace('.', ',')}</td>
                <td>{p.stock} un</td>
                <td><span className="status-tag">{p.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}</span></td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '32px' }}>Nenhum produto cadastrado</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MerchantProducts;