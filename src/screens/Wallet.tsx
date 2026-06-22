import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Wallet } from '../lib/supabase';
import { Wallet as WalletIcon, Diamond, ArrowUpRight, ArrowDownLeft, Plus, Zap } from 'lucide-react';

export default function Wallet() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWallet() {
      if (!user) { setLoading(false); return; }
      const { data } = await supabase.from('wallets').select('*').eq('user_id', user.id).single();
      setWallet(data);
      setLoading(false);
    }
    fetchWallet();
  }, [user]);

  if (loading) {
    return (
      <div className="ax-card p-6 animate-pulse space-y-4 page-enter">
        <div className="h-8 bg-ax-border rounded w-1/3" />
        <div className="h-24 bg-ax-border rounded" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ax-card p-8 text-center text-ax-muted page-enter">
        <WalletIcon size={40} className="mx-auto mb-3 opacity-50" />
        <p>Please log in to view your wallet</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 page-enter">
      {/* Balance Card */}
      <div className="relative overflow-hidden rounded-3xl p-6" style={{
        background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.12) 0%, rgba(220, 38, 38, 0.08) 50%, rgba(10, 10, 15, 0.6) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.25)',
        boxShadow: '0 8px 40px rgba(255, 69, 0, 0.15), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}>
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.5) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full opacity-15 blur-2xl" style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.4) 0%, transparent 70%)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <WalletIcon size={18} className="text-ax-orange-light glow-icon" />
            <span className="text-xs text-ax-muted font-gaming font-bold tracking-wider uppercase">Total Balance</span>
          </div>
          <p className="text-4xl font-gaming font-black text-white tracking-wide">₹{wallet?.balance?.toFixed(2) || '0.00'}</p>
          <div className="flex items-center gap-2 mt-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
            }}>
              <Diamond size={14} className="text-blue-400" />
              <span className="text-sm font-gaming font-bold text-white">{wallet?.diamonds || 0} Diamonds</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Plus, label: 'Add Funds', desc: 'Top up balance', color: 'text-green-400', bg: 'rgba(34, 197, 94, 0.1)' },
          { icon: ArrowUpRight, label: 'Withdraw', desc: 'Cash out', color: 'text-ax-orange-light', bg: 'rgba(255, 69, 0, 0.1)' },
        ].map((action, i) => (
          <button key={i} className="ax-card ax-card-glow p-4 flex items-center gap-3 text-left group">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: action.bg }}>
              <action.icon size={18} className={`${action.color} group-hover:scale-110 transition-transform`} />
            </div>
            <div>
              <p className="text-sm font-gaming font-bold text-white tracking-wide">{action.label}</p>
              <p className="text-[11px] text-ax-muted">{action.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Transaction History */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap size={18} className="text-ax-orange-light glow-icon" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">TRANSACTION HISTORY</h3>
        </div>
        <div className="space-y-2.5">
          {[
            { icon: ArrowDownLeft, title: 'Tournament Winnings', desc: 'ArenaX Championship', amount: '+₹50.00', color: 'text-green-400', bg: 'rgba(34, 197, 94, 0.1)' },
            { icon: ArrowUpRight, title: 'Entry Fee', desc: 'Solo Rush', amount: '-₹5.00', color: 'text-red-400', bg: 'rgba(239, 68, 68, 0.1)' },
            { icon: Diamond, title: 'Diamond Purchase', desc: '100 Diamonds', amount: '+100', color: 'text-blue-400', bg: 'rgba(59, 130, 246, 0.1)' },
          ].map((tx, i) => (
            <div key={i} className="flex items-center justify-between p-3.5 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.03)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: tx.bg }}>
                  <tx.icon size={14} className={tx.color} />
                </div>
                <div>
                  <p className="text-sm text-white font-medium">{tx.title}</p>
                  <p className="text-xs text-ax-muted">{tx.desc}</p>
                </div>
              </div>
              <span className={`text-sm font-gaming font-bold ${tx.color}`}>{tx.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
