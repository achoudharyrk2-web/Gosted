import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, Flame } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .eq('password', password)
      .single();

    setLoading(false);

    if (data) {
      localStorage.setItem('arenax_admin', 'true');
      localStorage.setItem('arenax_admin_email', email);
      navigate('/admin');
    } else {
      setError('Invalid admin credentials');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 relative page-enter">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />

      <div className="text-center mb-10 relative z-10">
        <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-6 group" style={{
          background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.15), rgba(220, 38, 38, 0.1))',
          border: '1px solid rgba(255, 69, 0, 0.2)',
          boxShadow: '0 0 40px rgba(255, 69, 0, 0.15), inset 0 1px 0 rgba(255,255,255,0.1)',
        }}>
          <Shield size={36} className="text-ax-orange-light glow-icon" />
          <Flame size={14} className="absolute -top-1 -right-1 text-yellow-400 animate-pulse" />
        </div>
        <h1 className="text-2xl font-gaming font-black text-white tracking-widest mb-2">
          ADMIN <span className="gradient-text">ACCESS</span>
        </h1>
        <p className="text-ax-muted text-sm font-medium tracking-wide">Restricted area - Authorized personnel only</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        <div className="relative group">
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="ax-input pl-12"
            required
          />
        </div>
        <div className="relative group">
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="ax-input pl-12"
            required
          />
        </div>

        {error && (
          <div className="text-sm text-center py-3 px-4 rounded-xl font-medium bg-red-500/10 text-red-400 border border-red-500/20">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full relative group overflow-hidden"
        >
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600/30 via-red-600/20 to-orange-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
          <span className="relative ax-btn-primary py-3.5 block text-center disabled:opacity-40">
            {loading ? 'VERIFYING...' : 'ACCESS ADMIN PANEL'}
          </span>
        </button>
      </form>

      <button
        onClick={() => navigate('/')}
        className="text-center text-sm text-ax-muted mt-8 relative z-10 hover:text-ax-orange-light transition-colors font-gaming tracking-wider"
      >
        BACK TO HOME
      </button>
    </div>
  );
}
