import React, { useState, useEffect, useRef } from 'react';
import { Store, Save, Image as ImageIcon } from 'lucide-react';
import api from '../services/api';
import '../styles/Dashboard.css';

const MerchantStore = () => {
  const [loading, setLoading] = useState(false);
  
  const [logoFile, setLogoFile] = useState(null);
  const [previewLogo, setPreviewLogo] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [previewBanner, setPreviewBanner] = useState('');
  
  const logoInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    phone: '',
    address: '',
    category: '',
    instagram: '',
    productionTime: '',
    businessHours: '',
    existingLogoUrl: '',
    existingBannerUrl: ''
  });

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        const response = await api.get('/merchant/my-store');
        if (response.data && Object.keys(response.data).length > 0) {
          setFormData({
            name: response.data.name || '',
            description: response.data.description || '',
            phone: response.data.phone || '',
            address: response.data.address || '',
            category: response.data.category || '',
            instagram: response.data.instagram || '',
            productionTime: response.data.productionTime || '',
            businessHours: response.data.businessHours || '',
            existingLogoUrl: response.data.logoUrl || '',
            existingBannerUrl: response.data.bannerUrl || ''
          });
          
          if (response.data.logoUrl) setPreviewLogo(`http://localhost:3000${response.data.logoUrl}`);
          if (response.data.bannerUrl) setPreviewBanner(`http://localhost:3000${response.data.bannerUrl}`);
        }
      } catch (error) {
        console.error('Erro ao buscar dados da loja:', error);
      }
    };
    fetchStoreData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setPreviewLogo(URL.createObjectURL(file)); 
    }
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setPreviewBanner(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = new FormData();
    // Campos de Texto
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('category', formData.category);
    submitData.append('phone', formData.phone);
    submitData.append('address', formData.address);
    submitData.append('instagram', formData.instagram);
    submitData.append('productionTime', formData.productionTime);
    submitData.append('businessHours', formData.businessHours);
  
    submitData.append('existingLogoUrl', formData.existingLogoUrl);
    submitData.append('existingBannerUrl', formData.existingBannerUrl);
    
    if (logoFile) submitData.append('logo', logoFile);
    if (bannerFile) submitData.append('banner', bannerFile);

    try {
      await api.post('/merchant/store-setup', submitData);
      alert('Informações da loja salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar loja:', error);
      alert('Erro ao salvar as informações da loja. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: '24px', textAlign: 'left' }}>
      
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'left' }}>Configurações da Loja</h1>
        <p style={{ textAlign: 'left' }}>Gerencie a vitrine completa do seu negócio no marketplace</p>
      </div>

      <div className="app-card">
        <form onSubmit={handleSubmit}>
          
          {/* IDENTIDADE VISUAL */}
          <h3 className="app-card-header">Identidade visual</h3>
          
          {/* Banner */}
          <div style={{ marginBottom: '24px' }}>
            <label className="form-label">Foto de capa (Banner)</label>
            <div 
              style={{ 
                width: '100%', height: '160px', borderRadius: '8px', 
                backgroundColor: '#f1f5f9', display: 'flex', 
                alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', border: '1px dashed #cbd5e1',
                cursor: 'pointer', position: 'relative'
              }}
              onClick={() => bannerInputRef.current.click()}
            >
              {previewBanner ? (
                <img src={previewBanner} alt="Banner preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                  <ImageIcon size={32} style={{ margin: '0 auto', marginBottom: '8px' }} />
                  <span style={{ fontSize: '14px' }}>Clique para adicionar um banner (1200x400px)</span>
                </div>
              )}
              <input type="file" accept="image/*" ref={bannerInputRef} onChange={handleBannerChange} style={{ display: 'none' }} />
            </div>
          </div>

          {/* Logo */}
          <div style={{ display: 'flex', gap: '20px', marginBottom: '32px', alignItems: 'center' }}>
            <div 
              style={{ 
                width: '80px', height: '80px', borderRadius: '8px', 
                backgroundColor: '#f1f5f9', display: 'flex', 
                alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', border: '1px solid #e2e8f0',
                flexShrink: 0, cursor: 'pointer'
              }}
              onClick={() => logoInputRef.current.click()}
            >
              {previewLogo ? (
                <img src={previewLogo} alt="Logo preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <ImageIcon size={32} color="#94a3b8" />
              )}
              <input type="file" accept="image/*" ref={logoInputRef} onChange={handleLogoChange} style={{ display: 'none' }} />
            </div>
            <div>
              <p style={{ fontWeight: '500', marginBottom: '4px' }}>Logomarca da Loja</p>
              <p style={{ fontSize: '12px', color: '#64748b' }}>Clique no quadrado ao lado para enviar.<br/>Recomendado: 400x400px (JPG, PNG).</p>
            </div>
          </div>

          {/* DADOS PRINCIPAIS */}
          <h3 className="app-card-header">Informações do Negócio</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Nome da Loja / Marca</label>
              <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} placeholder="Ex: Cerâmica Unpeudefranboise" required />
            </div>

            <div className="form-group">
              <label className="form-label">Segmento / Categoria</label>
              <select name="category" className="form-input" value={formData.category} onChange={handleInputChange} required>
                <option value="">Selecione uma categoria...</option>
                <option value="FOOD_BEVERAGE">Alimentação & Bebidas</option>
                <option value="CRAFTS_CERAMICS">Artesanato & Cerâmica</option>
                <option value="BEAUTY_PERSONAL_CARE">Beleza & Cuidados Pessoais</option>
                <option value="HOME_DECOR">Casa & Decoração</option>
                <option value="DESIGN_DIGITAL_ARTS">Design & Artes Digitais</option>
                <option value="BOOKS_STATIONERY">Livros & Papelaria</option>
                <option value="FASHION_APPAREL">Moda & Vestuário</option>
                <option value="HEALTH_WELLNESS">Saúde, Suplementos & Bem-estar</option>
                <option value="GENERAL_SERVICES">Serviços Gerais</option>
                <option value="TECH_ELECTRONICS">Tecnologia & Eletrônicos</option>
                <option value="OTHER">Outros</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Descrição da Loja</label>
              <textarea name="description" className="form-input" rows="3" value={formData.description} onChange={handleInputChange} placeholder="Conte um pouco sobre a sua loja, história ou tipos de produtos..." required />
            </div>
          </div>

          {/* CONTATO E LOGÍSTICA */}
          <h3 className="app-card-header" style={{ marginTop: '16px' }}>Contato e Logística</h3>
          <div className="form-grid">
            
            <div className="form-group">
              <label className="form-label">Instagram</label>
              <input type="text" name="instagram" className="form-input" value={formData.instagram} onChange={handleInputChange} placeholder="Ex: @unpeudefranboise" />
            </div>

            <div className="form-group">
              <label className="form-label">Telefone / WhatsApp Comercial</label>
              <input type="text" name="phone" className="form-input" value={formData.phone} onChange={handleInputChange} placeholder="Ex: (48) 99999-9999" required />
            </div>

            <div className="form-group">
              <label className="form-label">Horário de Atendimento / Retirada</label>
              <input type="text" name="businessHours" className="form-input" value={formData.businessHours} onChange={handleInputChange} placeholder="Ex: Seg a Sex, das 09h às 18h" />
            </div>

            <div className="form-group">
              <label className="form-label">Prazo Médio de Produção / Envio</label>
              <input type="text" name="productionTime" className="form-input" value={formData.productionTime} onChange={handleInputChange} placeholder="Ex: Envio em até 3 dias úteis" />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Endereço Completo</label>
              <input type="text" name="address" className="form-input" value={formData.address} onChange={handleInputChange} placeholder="Rua, Número, Bairro, Cidade - UF" required />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
            <button type="submit" className="btn-primary" style={{ width: 'fit-content' }} disabled={loading}>
              <Save size={16} /> {loading ? 'Salvando...' : 'Salvar configurações completas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MerchantStore;