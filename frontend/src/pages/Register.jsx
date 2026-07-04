import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('CLIENT'); 
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(''); 
  const [success, setSuccess] = useState(''); 
  const [isLoading, setIsLoading] = useState(false); 

  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();
    setError(''); 
    setSuccess('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Digite novamente!');
      return; 
    }

    setIsLoading(true); 

    try {
      await authService.register(name, email, password, role);
      
      setSuccess('Conta criada! Redirecionando...');
      setTimeout(() => navigate('/login'), 2000);
      
    } catch (axiosError) {
      const errorMessage = axiosError.response?.data?.error || "Erro ao conectar com o servidor";
      setError(errorMessage);
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Criar uma conta
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Junte-se ao nosso marketplace hoje mesmo
          </p>
        </div>

        <form onSubmit={handleRegister} noValidate className="space-y-5">
          
          {/* Tipo de conta */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de conta<span className="text-red-500 ml-1">*</span>
            </label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition bg-white"
            >
              <option value="CLIENT">Quero comprar (cliente)</option>
              <option value="MERCHANT">Quero vender (lojista)</option>
            </select>
          </div>

          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {role === 'MERCHANT' ? 'Nome da empresa' : 'Nome completo'}
              <span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              type="text" 
              placeholder={role === 'MERCHANT' ? "Ex: Confeitaria da Fran" : "Digite seu nome"} 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          {/* E-mail */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail<span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              type="email" 
              placeholder="seuemail@exemplo.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          {/* Senha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha<span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <button 
                type="button" 
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Confirmar senha */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirme a senha<span className="text-red-500 ml-1">*</span>
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <button 
                type="button" 
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Alertas */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm border border-red-100">
              <AlertCircle size={18} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-4 p-4 bg-green-50 text-green-700 rounded-lg flex items-center gap-2 text-sm border border-green-100">
              <CheckCircle size={18} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}
          
          {/* Botão Submit */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors mt-2 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Criando conta...
              </span>
            ) : 'Cadastrar'}
          </button>
        </form>
        
        {/* Link para Login */}
        <p className="mt-8 text-center text-sm text-gray-600">
          Já tem uma conta? <Link to="/login" className="font-bold text-blue-600 hover:underline">Faça Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;