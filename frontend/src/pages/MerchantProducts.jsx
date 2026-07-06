import React, { useState, useEffect, useRef, useContext } from 'react';
import { ShoppingBag, Plus, Save, X, Edit, Trash2, Image as ImageIcon, Search, Bold, Italic, Underline as UnderlineIcon, List, ListOrdered, Check, ZoomIn } from 'lucide-react';
import api from '../services/api';
import { toast } from 'sonner';
import { formatPrice, stripHtml } from '../utils/formatters';
import Cropper from 'react-easy-crop';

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

  if (!editor) return null;

  return (
    <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-shadow bg-gray-50 flex flex-col">
      <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-100/80 p-2">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 rounded-lg transition-colors ${editor.isActive('bold') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Negrito">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 rounded-lg transition-colors ${editor.isActive('italic') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Itálico">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} className={`p-1.5 rounded-lg transition-colors ${editor.isActive('underline') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Sublinhado">
          <UnderlineIcon size={16} />
        </button>
        <div className="w-px bg-gray-300 mx-1 my-1"></div>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-1.5 rounded-lg transition-colors ${editor.isActive('bulletList') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Lista com marcadores">
          <List size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-1.5 rounded-lg transition-colors ${editor.isActive('orderedList') ? 'bg-blue-200 text-blue-800' : 'hover:bg-gray-200 text-gray-700'}`} title="Lista numerada">
          <ListOrdered size={16} />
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

// ------------------------------------------------------

// --- FUNÇÕES AUXILIARES DE IMAGEM (CROPPER) ---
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
      const file = new File([blob], 'cropped_product_image.jpg', { type: 'image/jpeg' });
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

const MerchantProducts = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const fileInputRef = useRef(null);

  // Estados do Cropper
  const [cropState, setCropState] = useState({ isOpen: false, imageSrc: null });
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [formData, setFormData] = useState({
    id: null,
    name: '',
    description: '',
    price: '',
    stock: '',
    existingImageUrl: '',
    allowsOffers: false,
    discountPrice: ''
  });

  // Limpeza de memória do previewImage
  useEffect(() => {
    return () => {
      if (previewImage && previewImage.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  // Debounce para os filtros no backend
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, statusFilter]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/merchant/products', {
        params: {
          search: searchTerm || undefined,
          status: statusFilter === 'ALL' ? undefined : statusFilter
        }
      });
      setProducts(response.data?.products || []);
    } catch (error) {
      if (error.response?.status !== 401) {
        toast.error('Erro ao carregar produtos. Tente novamente mais tarde!');
      }
      setProducts([]);
    }
  };

  const handleInputChange = (e) => {
    let { name, value } = e.target;

    if (name === 'price') {
      value = formatPrice(value);
    } 
    else if (name === 'stock') {
      value = value.replace(/\D/g, ''); 
    }

    setFormData({ ...formData, [name]: value });
  };

  // Função adaptada para ler o arquivo e abrir o Cropper
  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const imageDataUrl = await readFile(file);
      setCropState({ isOpen: true, imageSrc: imageDataUrl });
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
    e.target.value = null; // Reseta o input para permitir selecionar a mesma imagem novamente
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const confirmCrop = async () => {
    try {
      const { file, previewUrl } = await getCroppedImg(cropState.imageSrc, croppedAreaPixels);
      
      if (previewImage && previewImage.startsWith('blob:')) {
        URL.revokeObjectURL(previewImage);
      }
      
      setImageFile(file);
      setPreviewImage(previewUrl);
      setCropState({ isOpen: false, imageSrc: null });
    } catch (e) {
      toast.error("Erro ao cortar a imagem. Tente novamente!");
    }
  };

  const handlePriceChange = (e) => {
    const rawValue = e.target?.value || "";
    const stringValue = String(rawValue);
    let value = stringValue.replace(/\D/g, "");

    if (value === "") {
      setFormData({ ...formData, [e.target.name]: "" });
      return;
    }

    const floatValue = parseFloat(value) / 100;
    const formattedValue = floatValue.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    setFormData({ ...formData, [e.target.name]: formattedValue });
  };

  const openModalForNew = () => {
    setFormData({ id: null, name: '', description: '', price: '', stock: '', allowsOffers: false, discountPrice: '', existingImageUrl: '' });
    setImageFile(null);
    setPreviewImage('');
    setIsModalOpen(true);
  };

  const openModalForEdit = (product) => {
    let formattedPrice = '';
    if (product.price !== null && product.price !== undefined) {
      formattedPrice = Number(product.price).toFixed(2).replace('.', ',').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
    }

    let formattedDiscountPrice = '';
    if (product.discountPrice !== null && product.discountPrice !== undefined) {
      formattedDiscountPrice = Number(product.discountPrice).toFixed(2).replace('.', ',').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
    }

    setFormData({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: formattedPrice,
      stock: product.stock !== null ? String(product.stock) : '',
      existingImageUrl: product.imageUrl || '',
      allowsOffers: product.allowsOffers || false,
      discountPrice: formattedDiscountPrice
    });
    setImageFile(null);
    setPreviewImage(product.imageUrl ? `http://localhost:3000${product.imageUrl}` : '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!stripHtml(formData.description)) {
      toast.error('Por favor, preencha a descrição do produto!');
      return;
    }

    setLoading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    
    const apiPrice = formData.price ? formData.price.replace(/\./g, '').replace(',', '.') : '';
    submitData.append('price', apiPrice);
    
    submitData.append('stock', formData.stock);
    submitData.append('existingImageUrl', formData.existingImageUrl);
    submitData.append('allowsOffers', formData.allowsOffers);

    const apiDiscountPrice = formData.discountPrice ? formData.discountPrice.replace(/\./g, '').replace(',', '.') : '';
    submitData.append('discountPrice', apiDiscountPrice);
    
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
      toast.error('Erro ao salvar produto. Tente novamente!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) return;
    try {
      await api.delete(`/merchant/products/${productId}`);
      toast.success('Produto excluído!');
      fetchProducts();
    } catch (error) {
      toast.error('Erro ao excluir produto. Tente novamente!');
    }
  };

  return (
    <div className="pt-4 pb-12 text-left space-y-8 max-w-7xl mx-auto">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Produtos</h1>
        <p className="text-gray-500 mt-1">Gerencie o catálogo de produtos da sua loja</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        {/* Barra de Filtros e Busca */}
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-lg font-bold text-gray-900">Catálogo atual</h3>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Buscar produto" 
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-shadow text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select 
              className="px-4 py-2.5 border border-gray-300 rounded-xl outline-none cursor-pointer text-sm focus:ring-2 focus:ring-blue-500 transition-shadow bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Todos os status</option>
              <option value="ACTIVE">Ativos</option>
              <option value="INACTIVE">Inativos</option>
            </select>
          </div>
        </div>
        
        {/* Tabela ou Empty State */}
        {products.length === 0 ? (
          <div className="p-16 text-center text-gray-500 flex flex-col items-center justify-center bg-gray-50/50">
            <ShoppingBag size={56} className="mb-4 text-gray-300" />
            <p className="text-lg font-medium text-gray-600">Nenhum produto cadastrado</p>
            <p className="text-sm text-gray-400 mt-1">Clique no botão abaixo para adicionar sua primeira peça ao catálogo</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 pl-6">FOTO</th>
                  <th className="p-4">PRODUTO</th>
                  <th className="p-4 text-right">PREÇO</th>
                  <th className="p-4 text-right">ESTOQUE</th>
                  <th className="p-4 text-center">STATUS</th>
                  <th className="p-4 text-center pr-6">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden border border-gray-200 flex items-center justify-center">
                        {product.imageUrl ? (
                          <img src={`http://localhost:3000${product.imageUrl}`} className="w-full h-full object-cover" alt={product.name} />
                        ) : <ImageIcon size={20} className="text-gray-400" />}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-gray-900">{product.name}</td>
                    <td className="p-4 text-right font-medium">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(product.price))}
                    </td>
                    <td className="p-4 text-right text-gray-600">{product.stock} un.</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${product.status === 'ACTIVE' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                        {product.status === 'ACTIVE' ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex gap-2 justify-center">
                        <button onClick={() => openModalForEdit(product)} className="p-2 bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 shadow-sm rounded-lg text-blue-600 transition-all" title="Editar">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 bg-white border border-gray-200 hover:border-red-300 hover:bg-red-50 shadow-sm rounded-lg text-red-600 transition-all" title="Excluir">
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

      <div className="flex justify-start">
        <button onClick={openModalForNew} className="flex items-center gap-2 bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors shadow-md">
          <Plus size={20} /> Cadastrar novo produto
        </button>
      </div>

      {/* MODAL DE CADASTRO/EDIÇÃO */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 relative animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
              <h3 className="text-2xl font-extrabold text-gray-900">{formData.id ? 'Editar' : 'Novo'} produto</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="flex flex-col md:flex-row gap-6">
                {/* Coluna 1: Imagem */}
                <div className="w-full md:w-5/12">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Foto da peça</label>
                  <div 
                    onClick={() => fileInputRef.current.click()} 
                    className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl p-4 h-56 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer overflow-hidden relative bg-gray-50 transition-colors group"
                  >
                    {previewImage ? (
                      <img src={previewImage} className="absolute inset-0 w-full h-full object-cover group-hover:opacity-75 transition-opacity" alt="Preview" />
                    ) : (
                      <>
                        <ImageIcon className="text-gray-400 mb-3 group-hover:text-blue-500 transition-colors" size={40} />
                        <span className="text-sm font-medium text-gray-500 group-hover:text-blue-600 transition-colors">Escolha uma foto</span>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                  </div>
                </div>

                {/* Coluna 2: Informações */}
                <div className="w-full md:w-7/12 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Nome da peça<span className="text-red-500 ml-1">*</span></label>
                    <input 
                      name="name" 
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      maxLength={100}
                      required 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Preço<span className="text-red-500 ml-1">*</span></label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">R$</span>
                        <input 
                          type="text" 
                          name="price"
                          className="w-full border border-gray-300 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-blue-500 outline-none" 
                          value={formData.price || ""} 
                          onChange={handlePriceChange}
                          placeholder="0,00"
                          required 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Preço promocional</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">R$</span>
                        <input 
                          type="text" 
                          name="discountPrice"
                          value={formData.discountPrice || ""}
                          onChange={handlePriceChange}
                          placeholder="0,00" 
                          className="w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white font-medium" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* ESTOQUE */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Estoque<span className="text-red-500 ml-1">*</span></label>
                    <input 
                      type="number" 
                      name="stock"
                      min="1"
                      max="1000"
                      step="1"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow bg-gray-50 focus:bg-white" 
                      value={formData.stock} 
                      onChange={handleInputChange}
                      required 
                    />
                    <p className="text-[11px] text-gray-500 mt-1 leading-tight">
                      Limite máximo: 1000 unidades
                    </p>
                  </div>

                  {/* CHECKBOX */}
                  <div className="flex items-center gap-2 pt-2">
                    <input 
                      type="checkbox" 
                      id="allowsOffers"
                      name="allowsOffers" 
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" 
                      checked={formData.allowsOffers || false} 
                      onChange={(e) => setFormData({ ...formData, allowsOffers: e.target.checked })} 
                    />
                    <label htmlFor="allowsOffers" className="text-sm font-semibold text-gray-700 cursor-pointer select-none">
                      Permitir ofertas de preço neste produto
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-bold text-gray-700 mb-1">Descrição<span className="text-red-500 ml-1">*</span></label>
                <RichTextEditor 
                  value={formData.description} 
                  onChange={(val) => setFormData({ ...formData, description: val })} 
                  placeholder="Descreva os detalhes e características do seu produto"
                />
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-gray-100 justify-end">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-semibold border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit" disabled={loading} className="px-6 py-3 font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md">
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Salvar produto
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DO CROPPER */}
      {cropState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-gray-900/90 backdrop-blur-sm flex flex-col items-center justify-center p-4">
          <div className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl shadow-2xl flex flex-col h-[80vh] max-h-[700px] animate-in zoom-in duration-200">
            
            <div className="flex justify-between items-center p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-xl text-gray-900">Ajustar foto do produto</h3>
              <button type="button" onClick={() => setCropState({ isOpen: false, imageSrc: null })} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="relative flex-1 bg-gray-100">
              <Cropper
                image={cropState.imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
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
                <button type="button" onClick={() => setCropState({ isOpen: false, imageSrc: null })} className="px-6 py-3 font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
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

export default MerchantProducts;