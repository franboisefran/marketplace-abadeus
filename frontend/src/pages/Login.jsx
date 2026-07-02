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
      // 1. Tenta pegar a mensagem bonitinha do Backend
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        
        <div className="flex justify-center mb-8">
          <img src={logoMarca} alt="Logo" className="h-24 object-contain" />
        </div>

        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">
          Faça login no Marketplace
        </h2>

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
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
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
                className="w-full border border-gray-300 rounded-lg pl-4 pr-11 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              />
              <button 
                type="button" 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors" 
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
            <div className="flex items-center gap-2 bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-600 text-white font-semibold rounded-lg py-3 hover:bg-blue-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? 'Entrando...' : 'Login'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-8">
          Ainda não tem uma conta?{' '}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Cadastre-se
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;