import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logoMarca from '../assets/logo-abadeus.png';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 
  const [isLoading, setIsLoading] = useState(false); 
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const { login } = useAuth(); 
  const navigate = useNavigate(); 

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const userData = await login(email, password, rememberMe);
      
      if (!userData) {
        throw new Error("Dados de permissão não recebidos pelo sistema");
      }
      
      if (userData.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (userData.role === 'MERCHANT') {
        navigate('/merchant/dashboard');
      } else if (userData.role === 'CLIENT') {
        navigate('/'); 
      } else {
        navigate('/'); 
      }
      
    } catch (err) {
      // 1. Tenta pegar a mensagem do Backend
      const apiError = err.response?.data?.error || err.response?.data?.erro;
      
      // 2. Tenta pegar mensagens de erro internas do próprio React (ex: userData vazio)
      const internalError = err.message && !err.response ? err.message : null;
      
      // 3. Fallback apenas para queda de servidor
      const fallbackError = err.message === "Network Error" 
        ? "Servidor offline ou erro de conexão" 
        : "E-mail ou senha incorretos";
      
      // Mostra o erro real na tela, dando prioridade para o erro interno caso ele exista
      setError(apiError || internalError || fallbackError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        
        <div className="flex justify-center mb-6">
          <img src={logoMarca} alt="Logo" className="h-24 object-contain" />
        </div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Faça login
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Acesse sua conta no Marketplace
          </p>
        </div>

        <form onSubmit={handleLogin} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail<span className="text-red-500 ml-1">*</span>
            </label>
            <input 
              type="email" 
              placeholder="seuemail@email.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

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
                className="w-full border border-gray-300 rounded-lg pl-4 pr-11 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <button 
                type="button" 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex items-center">
            <input 
              type="checkbox" 
              id="remember" 
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)} 
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="remember" className="ml-2 text-sm text-gray-600 cursor-pointer">
              Lembre de mim
            </label>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 text-sm border border-red-100">
              <AlertCircle size={18} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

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
                Entrando...
              </span>
            ) : 'Login'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-8">
          Ainda não tem uma conta?{' '}
          <Link to="/register" className="font-bold text-blue-600 hover:underline">
            Cadastre-se
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;