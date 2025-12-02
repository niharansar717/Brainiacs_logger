import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Department, UserRole } from '../types';
import { CheckCircle } from 'lucide-react';

const SignUp: React.FC = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState<Department>(Department.TRANSMISSION);
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== rePassword) {
      setError("Passwords do not match");
      return;
    }
    
    await signup({
      email,
      name,
      department,
      role: UserRole.MEMBER
    }, password);
    
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-racing-black flex items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        <div className="w-full max-w-lg bg-neutral-900 border-t-4 border-green-500 shadow-2xl p-8 text-center animate-fade-in">
           <div className="flex justify-center mb-6">
             <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle size={40} className="text-green-500" />
             </div>
           </div>
           <h2 className="text-2xl font-black italic uppercase mb-4">Request Transmitted</h2>
           <p className="text-gray-300 mb-6">
             Your access credentials have been sent to the Pit Wall. 
             <br/><br/>
             <span className="text-racing-red font-bold">PLEASE WAIT FOR ADMIN APPROVAL</span>
             <br/>
             You will be able to log in once your status is verified.
           </p>
           <Link 
             to="/" 
             className="inline-block bg-white text-black font-bold uppercase px-8 py-3 skew-x-[-10deg] hover:bg-gray-200 transition-colors"
           >
             <span className="block skew-x-[10deg]">Return to Login</span>
           </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-racing-black flex items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
      <div className="w-full max-w-lg bg-neutral-900 border-t-4 border-racing-red shadow-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black italic text-white tracking-tighter mb-2">
            JOIN THE <span className="text-racing-red">TEAM</span>
          </h1>
          <p className="text-gray-400 uppercase tracking-widest text-xs">Create your Brainiacs profile</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-500 text-red-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
             </div>
             <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Email ID</label>
                <input 
                  type="email" 
                  required
                  className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
             </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Department</label>
            <select 
              className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none appearance-none"
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
            >
              {Object.values(Department).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Re-Password</label>
              <input 
                type="password" 
                required
                className="w-full bg-black border border-gray-700 p-3 text-white focus:border-racing-red focus:outline-none"
                value={rePassword}
                onChange={(e) => setRePassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full mt-6 bg-white hover:bg-gray-200 text-black font-black py-3 uppercase tracking-wider skew-x-[-10deg] transition-all"
          >
            <span className="block skew-x-[10deg]">Submit Request</span>
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Already have an account? <Link to="/" className="text-white hover:text-racing-red font-bold">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;