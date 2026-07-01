import React, { useState, useEffect, useRef } from 'react';
import { Save, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const MerchantStore = () => {
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [previewLogo, setPreviewLogo] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [previewBanner, setPreviewBanner] = useState('');
  
  const logoInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '', description: '', phone: '', address: '',
    category: '', instagram: '', productionTime: '',
    businessHours: '', existingLogoUrl: '', existingBannerUrl: ''
  });

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        const response = await api.get('/merchant/my-store');
        if (response.data) {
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
        toast.error('Erro ao carregar dados da loja. Tente novamente mais tarde!');
      }
    };
    fetchStoreData();
  }, []);

  const handleInputChange = (e) => {
    let value = e.target.value;
    
    if (e.target.name === 'phone') {
      value = value.replace(/\D/g, '').slice(0, 11);
      if (value.length > 2) {
        value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
      } else if (value.length > 0) {
        value = `(${value}`;
      }
    }

    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const submitData = new FormData();
    const cleanData = { 
        ...formData, 
        phone: formData.phone.replace(/\D/g, ''),
        instagram: formData.instagram.includes('instagram.com') 
            ? formData.instagram 
            : formData.instagram ? `https://instagram.com/${formData.instagram.replace('@', '')}` : ''
    };
    Object.entries(cleanData).forEach(([key, value]) => submitData.append(key, value));
    
    if (logoFile) submitData.append('logo', logoFile);
    if (bannerFile) submitData.append('banner', bannerFile);

    try {
      await api.post('/merchant/store-setup', submitData);
      toast.success('Configurações salvas com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar configurações. Tente novamente mais tarde!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-6 pb-32 text-left">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configurações da loja</h1>
        <p className="text-gray-500">Gerencie a vitrine completa do seu negócio</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-8">
        
        {/* Identidade Visual */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Identidade visual</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Foto de capa (banner)</label>
              <div 
                className="w-full h-40 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-400"
                onClick={() => bannerInputRef.current.click()}
              >
                {previewBanner ? <img src={previewBanner} className="w-full h-full object-cover" /> : <div className="text-gray-400 text-sm">Clique para adicionar banner</div>}
                <input type="file" className="hidden" ref={bannerInputRef} onChange={(e) => {setBannerFile(e.target.files[0]); setPreviewBanner(URL.createObjectURL(e.target.files[0]))}} />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden hover:border-blue-400" onClick={() => logoInputRef.current.click()}>
                {previewLogo ? <img src={previewLogo} className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-400" />}
                <input type="file" className="hidden" ref={logoInputRef} onChange={(e) => {setLogoFile(e.target.files[0]); setPreviewLogo(URL.createObjectURL(e.target.files[0]))}} />
              </div>
              <div>
                <p className="font-medium">Logomarca</p>
                <p className="text-xs text-gray-500">Recomendado: 400px</p>
              </div>
            </div>
          </div>
        </div>

        {/* Informações */}
        <div className="border-t pt-8">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Informações do negócio</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome da loja</label>
              <input name="name" maxLength={100} required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.name} onChange={handleInputChange} placeholder="Ex: Padaria do Zé" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Segmento</label>
              <select name="category" required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.category} onChange={handleInputChange}>
                <option value="">Selecione uma categoria</option>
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
              <input type="tel" name="phone" required pattern="\(\d{2}\) \d{5}-\d{4}" title="(XX) XXXXX-XXXX" className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.phone} onChange={handleInputChange} placeholder="(48) 99999-9999" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
              <input type="url" name="instagram" className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.instagram} onChange={handleInputChange} placeholder="Ex: https://instagram.com/seunome" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prazo de produção</label>
              <input type="text" name="productionTime" maxLength={50} required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.productionTime} onChange={handleInputChange} placeholder="Ex: 5 dias úteis" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Horário de atendimento</label>
              <input type="text" name="businessHours" maxLength={100} required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.businessHours} onChange={handleInputChange} placeholder="Ex: seg a sex, das 09h às 18h" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
              <textarea name="description" rows="3" minLength={10} required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.description} onChange={handleInputChange} placeholder="Conte um pouco sobre sua loja" />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Endereço completo</label>
              <input type="text" name="address" maxLength={200} required className="w-full border border-gray-300 rounded-lg p-2 outline-none focus:ring-2 focus:ring-blue-500" value={formData.address} onChange={handleInputChange} placeholder="Rua, número, bairro, cidade - UF" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <Save size={18} /> {loading ? 'Salvando...' : 'Salvar configurações'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MerchantStore;