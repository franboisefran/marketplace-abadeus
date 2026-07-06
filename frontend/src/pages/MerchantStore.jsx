import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { Save, Image as ImageIcon, Camera, X, Check, ZoomIn, Bold, Italic, Underline as UnderlineIcon, List, ListOrdered } from 'lucide-react';
import { toast } from 'sonner';
import Cropper from 'react-easy-crop';
import api from '../services/api';
import { formatPhoneNumber, stripHtml, formatTaxId } from '../utils/formatters';

// --- IMPORTAÇÕES DO TIPTAP ---
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';

// --- COMPONENTE DO EDITOR DE TEXTO ---
const RichTextEditor = ({ value, onChange, placeholder }) => {
  const editor = useEditor({
    extensions: [
      StarterKit, 
      Underline,
      Placeholder.configure({
        placeholder: placeholder,
        emptyEditorClass: 'is-editor-empty',
      })
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'focus:outline-none min-h-[150px] p-4 text-gray-700 bg-white [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ml-5 [&_ol]:ml-5 [&_strong]:font-bold [&_em]:italic [&_u]:underline',
      },
    },
  });

  useEffect(() => {
    if (editor && value && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-shadow bg-gray-50 flex flex-col">
      <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-100/80 p-2">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`p-2 rounded-lg transition-colors ${editor.isActive('bold') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Negrito">
          <Bold size={18} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-2 rounded-lg transition-colors ${editor.isActive('italic') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Itálico">
          <Italic size={18} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-2 rounded-lg transition-colors ${editor.isActive('underline') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Sublinhado">
          <UnderlineIcon size={18} />
        </button>
        <div className="w-px bg-gray-300 mx-1 my-1"></div>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-2 rounded-lg transition-colors ${editor.isActive('bulletList') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Lista com marcadores">
          <List size={18} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-2 rounded-lg transition-colors ${editor.isActive('orderedList') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Lista numerada">
          <ListOrdered size={18} />
        </button>
      </div>
      <div className="flex-1 cursor-text" onClick={() => editor.commands.focus()}>
        <EditorContent editor={editor} />
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .is-editor-empty:first-child::before {
          color: #9ca3af;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
      `}} />
    </div>
  );
};

// --- FUNÇÕES AUXILIARES DE IMAGEM ---
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return null;

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  
  ctx.drawImage(
    image,
    pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
    0, 0, pixelCrop.width, pixelCrop.height
  );

  
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'cropped_image.jpg', { type: 'image/jpeg' });
      const previewUrl = URL.createObjectURL(blob);
      resolve({ file, previewUrl });
    }, 'image/jpeg');
  });
};

const readFile = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), false);
    reader.readAsDataURL(file);
  });
};
// ------------------------------------------------------

const MerchantStore = () => {

  const { user } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  
  const [logoFile, setLogoFile] = useState(null);
  const [previewLogo, setPreviewLogo] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [previewBanner, setPreviewBanner] = useState('');
  
  const logoInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const [cropState, setCropState] = useState({ isOpen: false, type: null, imageSrc: null });
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [formData, setFormData] = useState({
    name: user?.name || '', description: '', phone: '', address: '',
    category: '', socialMedia: '', productionTime: '',
    businessHours: '', taxId: '', existingLogoUrl: '', existingBannerUrl: ''
  });

  // Limpeza de memória dos previews gerados por cortes
  useEffect(() => {
    return () => {
      if (previewLogo && previewLogo.startsWith('blob:')) URL.revokeObjectURL(previewLogo);
      if (previewBanner && previewBanner.startsWith('blob:')) URL.revokeObjectURL(previewBanner);
    };
  }, [previewLogo, previewBanner]);

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        const response = await api.get('/merchant/my-store');
        if (response.data) {
          setFormData({
            name: response.data.name || user?.name || '',
            description: response.data.description || '',
            phone: formatPhoneNumber(response.data.phone),
            address: response.data.address || '',
            category: response.data.category || '',
            socialMedia: response.data.socialMedia || '',
            productionTime: response.data.productionTime || '',
            businessHours: response.data.businessHours || '',
            taxId: formatTaxId(response.data.taxId || ''),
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
      value = formatPhoneNumber(value);
    }
    if (e.target.name === 'taxId') {
      value = formatTaxId(value);
    }
    setFormData({ ...formData, [e.target.name]: value });
  };

  const onFileSelect = async (e, type) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const imageDataUrl = await readFile(file);
      setCropState({ isOpen: true, type, imageSrc: imageDataUrl });
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
    e.target.value = null; 
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const confirmCrop = async () => {
    try {
      const { file, previewUrl } = await getCroppedImg(cropState.imageSrc, croppedAreaPixels);
      
      if (cropState.type === 'logo') {
        if (previewLogo && previewLogo.startsWith('blob:')) URL.revokeObjectURL(previewLogo);
        setLogoFile(file);
        setPreviewLogo(previewUrl);
      } else {
        if (previewBanner && previewBanner.startsWith('blob:')) URL.revokeObjectURL(previewBanner);
        setBannerFile(file);
        setPreviewBanner(previewUrl);
      }
      
      setCropState({ isOpen: false, type: null, imageSrc: null });
    } catch (e) {
      toast.error("Erro ao cortar a imagem. Tente novamente!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validação correta para o Tiptap
    if (!stripHtml(formData.description)) {
      toast.error('Por favor, preencha o campo de descrição da loja');
      return;
    }

    setLoading(true);
    const submitData = new FormData();
    const cleanData = { 
        ...formData, 
        phone: formData.phone.replace(/\D/g, ''),
        socialMedia: formData.socialMedia.includes('socialMedia.com') 
            ? formData.socialMedia 
            : formData.socialMedia ? `https://socialMedia.com/${formData.socialMedia.replace('@', '')}` : ''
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
    <div className="pt-4 pb-12 text-left space-y-8 max-w-7xl mx-auto relative">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Perfil da loja de {user?.name || 'Lojista'}
        </h1>
        <p className="text-gray-500 mt-1">Personalize a vitrine da sua marca e encante seus clientes</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        
        {/* Banner Area (Top of card) */}
        <div className="relative">
          <div 
            className="w-full h-48 sm:h-72 bg-gray-100 border-b border-gray-200 flex items-center justify-center cursor-pointer overflow-hidden group transition-all"
            onClick={() => bannerInputRef.current.click()}
          >
            {previewBanner ? (
              <>
                <img src={previewBanner} className="w-full h-full object-cover group-hover:opacity-90 transition-opacity" alt="Banner da loja" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                  <span className="bg-white text-gray-900 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg">
                    <Camera size={18} /> Alterar capa
                  </span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-gray-400 group-hover:text-blue-500 transition-colors">
                <ImageIcon size={48} className="mb-3 opacity-50 group-hover:opacity-100" />
                <span className="text-sm font-bold">Adicionar imagem de capa</span>
                <span className="text-xs mt-1 opacity-70">Formato ideal: retangular</span>
              </div>
            )}
            <input type="file" className="hidden" ref={bannerInputRef} onChange={(e) => onFileSelect(e, 'banner')} accept="image/*" />
          </div>

          {/* Logo Area */}
          <div className="absolute -bottom-12 left-8">
            <div 
              className="w-24 h-24 sm:w-32 sm:h-32 bg-white rounded-2xl shadow-lg border-4 border-white flex items-center justify-center cursor-pointer overflow-hidden group hover:border-blue-50 transition-all z-10 relative" 
              onClick={() => logoInputRef.current.click()}
            >
              {previewLogo ? (
                <>
                  <img src={previewLogo} className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" alt="Logo da loja" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <Camera size={24} className="text-white" />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center bg-gray-50 w-full h-full text-gray-400 group-hover:text-blue-500 transition-colors">
                  <ImageIcon size={28} className="mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Logo</span>
                </div>
              )}
              <input type="file" className="hidden" ref={logoInputRef} onChange={(e) => onFileSelect(e, 'logo')} accept="image/*" />
            </div>
          </div>
        </div>

        <div className="p-8 pt-20 space-y-10">
          {/* Informações principais */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-5 border-b border-gray-100 pb-3">Informações principais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Nome da loja<span className="text-red-500 ml-1">*</span></label>
                <input 
                  name="name" 
                  maxLength={100} 
                  required 
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  placeholder={`Ex: Loja de ${user?.name || 'Artesanato'}`} 
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-1">Sobre a loja</label>
                <RichTextEditor 
                  value={formData.description} 
                  onChange={(val) => setFormData({ ...formData, description: val })} 
                  placeholder="Conte a história da sua marca, o que você produz"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Segmento<span className="text-red-500 ml-1">*</span></label>
                <select name="category" required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white cursor-pointer" value={formData.category} onChange={handleInputChange}>
                  <option value="">Selecione uma categoria</option>
                  <option value="FOOD_BEVERAGE">Alimentos e Bebidas</option>
                  <option value="CRAFTS_CERAMICS">Artes e Artesanato</option>
                  <option value="BEAUTY_PERSONAL_CARE">Beleza e Cuidados Pessoais</option>
                  <option value="HOME_DECOR">Casa e Decoração</option>
                  <option value="DESIGN_DIGITAL_ARTS">Design e Artes Digitais</option>
                  <option value="BOOKS_STATIONERY">Livros e Papelaria</option>
                  <option value="FASHION_APPAREL">Moda e Vestuário</option>
                  <option value="HEALTH_WELLNESS">Saúde e Bem-estar</option>
                  <option value="GENERAL_SERVICES">Serviços Gerais</option>
                  <option value="TECH_ELECTRONICS">Tecnologia e Eletrônicos</option>
                  <option value="OTHER">Outros</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Contato<span className="text-red-500 ml-1">*</span></label>
                <input type="tel" name="phone" required pattern="\(\d{2}\) \d{5}-\d{4}" title="(XX) XXXXX-XXXX" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.phone} onChange={handleInputChange} placeholder="(48) 99999-9999" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Link da rede social</label>
                <input type="url" name="socialMedia" className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.socialMedia} onChange={handleInputChange} placeholder="Ex: https://socialMedia.com/usuario" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Endereço completo<span className="text-red-500 ml-1">*</span></label>
                <input type="text" name="address" maxLength={200} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.address} onChange={handleInputChange} placeholder="Rua, número, bairro, cidade - UF" />
              </div>
            </div>
          </div>

          {/* Operacional */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-5 border-b border-gray-100 pb-3">Detalhes operacionais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Prazo de produção padrão</label>
                <input type="text" name="productionTime" maxLength={50} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.productionTime} onChange={handleInputChange} placeholder="Ex: 5 a 7 dias úteis" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Horário de atendimento</label>
                <input type="text" name="businessHours" maxLength={100} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.businessHours} onChange={handleInputChange} placeholder="Ex: seg a sex, das 09h às 18h" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">CPF/CNPJ<span className="text-red-500 ml-1">*</span></label>
                <input type="text" name="taxId" maxLength={18} required className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white" value={formData.taxId} onChange={handleInputChange} placeholder="000.000.000-00" />
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé fixo */}
        <div className="bg-gray-50 p-6 border-t border-gray-200 flex justify-end">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-blue-700 flex items-center gap-2 shadow-md transition-all disabled:opacity-70 disabled:cursor-not-allowed">
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Salvando alterações...
              </>
            ) : (
              <>
                <Save size={20} /> Salvar configurações
              </>
            )}
          </button>
        </div>
      </form>

      {/* MODAL DO CROPPER */}
      {cropState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-gray-900/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <div className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl shadow-2xl flex flex-col h-[80vh] max-h-[700px] animate-in zoom-in duration-200">
            
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-xl text-gray-900">
                Ajustar {cropState.type === 'logo' ? 'Logo' : 'Capa'}
              </h3>
              <button type="button" onClick={() => setCropState({ isOpen: false, type: null, imageSrc: null })} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="relative flex-1 bg-gray-100">
              <Cropper
                image={cropState.imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={cropState.type === 'logo' ? 1 : 16 / 5}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>

            <div className="p-6 bg-white space-y-6">
              <div className="flex items-center gap-4">
                <ZoomIn className="text-gray-400" size={24} />
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  aria-label="Zoom"
                  onChange={(e) => setZoom(e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setCropState({ isOpen: false, type: null, imageSrc: null })} className="px-6 py-3 font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                  Cancelar
                </button>
                <button type="button" onClick={confirmCrop} className="px-8 py-3 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md flex items-center gap-2 transition-all">
                  <Check size={20} />
                  Aplicar recorte
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default MerchantStore;