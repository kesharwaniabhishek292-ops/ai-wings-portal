import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post('/api/admin/login', { username, password });
      localStorage.setItem('aiwings_jwt', res.data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#051F20] flex items-center justify-center px-4 relative z-50">
      <div className="bg-[#163832] p-8 rounded-xl border border-[#235347] w-full max-w-md shadow-2xl">
        <div className="text-center mb-8">
          <img src="/logo1.png" alt="Club Logo" className="h-16 mx-auto mb-4" />
          <h2 className="font-heading text-3xl font-bold text-[#DAF1DE]">Admin Access</h2>
          <p className="font-body text-[#8EB69B] mt-2">Sign in to manage the portal</p>
        </div>

        {error && (
          <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded mb-6 text-center font-medium shadow-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Username</label>
            <input 
              type="text" 
              className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          
          <div>
            <label className="block text-[#8EB69B] font-body text-sm font-bold mb-2">Password</label>
            <input 
              type="password" 
              className="w-full bg-[#0B2B26] border border-[#235347] rounded-lg px-4 py-3 text-[#DAF1DE] focus:outline-none focus:border-[#8EB69B] transition-colors"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#8EB69B] text-[#051F20] font-bold text-lg py-3 rounded-lg hover:bg-[#DAF1DE] transition-colors shadow-[0_0_15px_rgba(142,182,155,0.2)] hover:shadow-[#DAF1DE]/30 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Access Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
