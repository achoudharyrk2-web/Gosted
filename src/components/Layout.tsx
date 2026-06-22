import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParticleBackground from './ParticleBackground';
import { Hop as Home, Trophy, User, Wallet, Bell, Shield, ChevronLeft, Swords, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/tournaments', icon: Trophy, label: 'Tournaments' },
  { path: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [walletBalance, setWalletBalance] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const isAuthPage = location.pathname === '/login' || location.pathname === '/admin-login';

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      const [walletRes, notifRes] = await Promise.all([
        supabase.from('wallets').select('balance').eq('user_id', user.id).single(),
        supabase.from('notifications').select('id', { count: 'exact' }).eq('user_id', user.id).eq('read', false),
      ]);
      if (walletRes.data) setWalletBalance(walletRes.data.balance);
      setUnreadCount(notifRes.count || 0);
    }
    fetchData();
  }, [user]);

  if (isAuthPage) {
    return (
      <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0A0A0F 0%, #0D0D14 50%, #0A0A0F 100%)' }}>
        <ParticleBackground />
        <div className="relative z-10 max-w-md mx-auto min-h-screen flex flex-col">
          <main className="flex-1">{children}</main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden pb-20" style={{ background: 'linear-gradient(180deg, #0A0A0F 0%, #0D0D14 40%, #0A0A0F 100%)' }}>
      <ParticleBackground />

      {/* Ambient glow orbs */}
      <div className="fixed top-20 -left-32 w-64 h-64 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />
      <div className="fixed bottom-32 -right-32 w-80 h-80 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.3) 0%, transparent 70%)' }} />

      <header className="sticky top-0 z-50 backdrop-blur-xl border-b border-orange-500/10" style={{ background: 'rgba(10, 10, 15, 0.85)' }}>
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          {location.pathname !== '/' ? (
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-ax-text/80 hover:text-ax-orange-light transition-colors">
              <ChevronLeft size={24} />
            </button>
          ) : (
            <div className="w-10" />
          )}

          <Link to="/" className="flex items-center gap-2 group">
            <Swords size={22} className="text-ax-orange glow-icon group-hover:scale-110 transition-transform" />
            <h1 className="text-lg font-gaming font-black tracking-widest">
              <span className="gradient-text">ARENA</span>
              <span className="text-white">X</span>
            </h1>
          </Link>

          {/* Header Icons */}
          <div className="flex items-center gap-2">
            {user && (
              <>
                <Link to="/wallet" className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-gaming font-bold text-green-400" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                  <Wallet size={14} />
                  ₹{walletBalance.toFixed(0)}
                </Link>
                <Link to="/spin" className="p-2 rounded-lg text-yellow-400 hover:text-yellow-300 transition-colors" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  <Sparkles size={18} className="animate-pulse" />
                </Link>
                <Link to="/notifications" className="relative p-2 rounded-lg text-ax-muted hover:text-ax-orange-light transition-colors">
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-gaming font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            {!user && (
              <Link to="/login" className="text-sm font-gaming font-bold text-ax-orange-light hover:text-ax-orange transition-colors tracking-wider">LOGIN</Link>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-lg mx-auto px-4 py-5 page-enter">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-xl border-t border-orange-500/10" style={{ background: 'rgba(10, 10, 15, 0.9)' }}>
        <div className="max-w-lg mx-auto px-2 h-[72px] flex items-center justify-between">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-300 flex-1 min-w-0 ${
                  active
                    ? 'text-ax-orange-light'
                    : 'text-ax-muted hover:text-ax-text'
                }`}
              >
                <div className={`relative ${active ? 'glow-icon' : ''}`}>
                  <Icon size={20} className={active ? 'drop-shadow-[0_0_8px_rgba(255,107,53,0.5)]' : ''} />
                  {active && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-ax-orange" />
                  )}
                </div>
                <span className="text-[9px] font-gaming font-bold tracking-wider uppercase truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
