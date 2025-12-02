import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, User as UserIcon } from 'lucide-react';

const SignIn: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const result = await login(email, password);
    if (result.success) {
      navigate(isAdminLogin ? '/admin' : '/dashboard');
    } else {
      setError(result.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-racing-black flex items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
      <div className="w-full max-w-md bg-neutral-900 border-t-4 border-racing-red shadow-2xl p-8 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-racing-red/10 transform rotate-45 translate-x-16 -translate-y-16"></div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-black italic text-white tracking-tighter mb-2">
            BRAINIACS<span className="text-racing-red">RACING</span>
          </h1>
          <p className="text-gray-400 uppercase tracking-widest text-sm">Team Portal Access</p>
        </div>

        {/* Toggle Admin/User */}
        <div className="flex mb-6 bg-black p-1 rounded">
          <button 
            type="button"
            className={`flex-1 py-2 flex items-center justify-center space-x-2 font-bold uppercase text-sm transition-all ${!isAdminLogin ? 'bg-racing-red text-white skew-x-[-10deg]' : 'text-gray-500 hover:text-white'}`}
            onClick={() => setIsAdminLogin(false)}
          >
            <span className={!isAdminLogin ? 'skew-x-[10deg]' : ''}><UserIcon size={16} className="inline mr-1"/> Crew</span>
          </button>
          <button 
             type="button"
             className={`flex-1 py-2 flex items-center justify-center space-x-2 font-bold uppercase text-sm transition-all ${isAdminLogin ? 'bg-racing-red text-white skew-x-[-10deg]' : 'text-gray-500 hover:text-white'}`}
             onClick={() => setIsAdminLogin(true)}
          >
            <span className={isAdminLogin ? 'skew-x-[10deg]' : ''}><ShieldCheck size={16} className="inline mr-1"/> Admin</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-500 text-red-200 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Email ID</label>
            <input 
              type="email" 
              required
              className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none transition-colors"
              placeholder="name@brainiacs.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
             <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Password</label>
             <input 
              type="password" 
              required
              className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none transition-colors"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-between items-center text-xs">
            <label className="flex items-center text-gray-400">
              <input type="checkbox" className="mr-2 accent-racing-red" /> Remember Me
            </label>
            <a href="#" className="text-racing-red hover:text-white transition-colors">Forgot Password?</a>
          </div>

          <button 
            type="submit" 
            className="w-full bg-racing-red hover:bg-red-700 text-white font-bold py-3 uppercase tracking-wider skew-x-[-10deg] transition-all transform active:scale-95"
          >
            <span className="block skew-x-[10deg]">Sign In</span>
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Not part of the team? <Link to="/signup" className="text-white hover:text-racing-red font-bold">Sign Up</Link>
        </div>
      </div>
    </div>
  );
};

export default SignIn;