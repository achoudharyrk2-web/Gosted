import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { User, Trophy, Target, Gamepad2, Medal, CreditCard as Edit3, Swords, ChevronRight, Settings, Shield, Wallet, Plus, ArrowDownLeft, ArrowUpRight, Crown, Percent, CalendarDays, Hash, Star, LogOut, X, TriangleAlert as AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface ProfileData {
  id: string;
  username: string;
  display_name: string | null;
  free_fire_id: string | null;
  game_level: number;
  matches_played: number;
  wins: number;
  kd_ratio: number | null;
  win_rate: number;
  total_earnings: number;
  avatar_url: string | null;
  member_since: string;
  rank: string | null;
}

interface Booking {
  id: string;
  tournament_id: string;
  seats_booked: number;
  player_usernames: string[];
  free_fire_ids: string[];
  entry_fee_paid: number;
  booking_id: string;
  status: string;
  created_at: string;
  tournaments: {
    title: string;
    game_mode: string;
    start_time: string;
    status: string;
    room_id: string | null;
    room_password: string | null;
  } | null;
}

interface WalletData {
  balance: number;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string;
  created_at: string;
}

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState({ display_name: '', free_fire_id: '', game_level: 1 });
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchData() {
      if (!user) { setLoading(false); return; }
      const [profileRes, bookingsRes, walletRes, txRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('bookings').select('*, tournaments(title, game_mode, start_time, status, room_id, room_password)').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('wallets').select('*').eq('user_id', user.id).single(),
        supabase.from('wallet_transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
      ]);

      const p = profileRes.data;
      if (p) {
        setProfile(p);
        setEditForm({
          display_name: p.display_name || '',
          free_fire_id: p.free_fire_id || '',
          game_level: p.game_level || 1,
        });
      }
      setBookings(bookingsRes.data || []);
      setWallet(walletRes.data || null);
      setTransactions(txRes.data || []);
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user || !profile) return;
    await supabase.from('profiles').update({
      display_name: editForm.display_name,
      free_fire_id: editForm.free_fire_id,
      game_level: editForm.game_level,
    }).eq('id', user.id);
    setProfile({ ...profile, ...editForm });
    setShowEditModal(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !user) return;
    const file = e.target.files[0];
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);
    if (uploadError) return;

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
    setProfile((prev) => prev ? { ...prev, avatar_url: publicUrl } : prev);
  };

  const handleLogout = async () => {
    await signOut();
    setShowLogoutConfirm(false);
    navigate('/');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-500/15 text-green-400';
      case 'upcoming': return 'bg-ax-orange/15 text-ax-orange-light';
      case 'completed': return 'bg-white/5 text-ax-muted';
      default: return 'bg-white/5 text-ax-muted';
    }
  };

  if (loading) {
    return (
      <div className="ax-card p-6 animate-pulse space-y-4 page-enter">
        <div className="h-20 bg-ax-border rounded-full w-20 mx-auto" />
        <div className="h-5 bg-ax-border rounded w-1/2 mx-auto" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ax-card p-8 text-center text-ax-muted page-enter">
        <User size={40} className="mx-auto mb-3 opacity-50" />
        <p>Please log in to view your profile</p>
      </div>
    );
  }

  const winRate = profile ? Math.round(profile.win_rate) : 0;
  const memberDate = profile?.member_since ? new Date(profile.member_since).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'New';

  return (
    <div className="space-y-5 page-enter">
      {/* Profile Header Card */}
      <div className="ax-card ax-card-glow p-6 text-center relative overflow-hidden">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />

        <div className="flex items-center justify-between mb-4">
          <div className="w-8" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">MY PROFILE</h3>
          <button onClick={() => setShowEditModal(true)} className="p-2 rounded-xl text-ax-muted hover:text-ax-orange-light transition-colors" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <Settings size={18} />
          </button>
        </div>

        {/* Avatar */}
        <div className="relative inline-block mb-4">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto relative overflow-hidden cursor-pointer group"
            style={{
              background: profile?.avatar_url ? 'transparent' : 'linear-gradient(135deg, rgba(255, 69, 0, 0.15), rgba(220, 38, 38, 0.1))',
              border: '2px solid rgba(255, 69, 0, 0.3)',
              boxShadow: '0 0 30px rgba(255, 69, 0, 0.15)',
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={40} className="text-ax-orange-light glow-icon" />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Edit3 size={20} className="text-white" />
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 p-2 rounded-full text-white"
            style={{ background: 'linear-gradient(135deg, #FF4500, #DC2626)', boxShadow: '0 2px 12px rgba(255, 69, 0, 0.4)' }}
          >
            <Edit3 size={12} />
          </button>
        </div>

        {/* Name & Rank */}
        <div className="relative z-10">
          <h2 className="text-lg font-gaming font-black text-white tracking-wide">
            {profile?.display_name || profile?.username || 'Player'}
          </h2>
          <p className="text-sm text-ax-muted font-medium">@{profile?.username}</p>
          {profile?.rank && (
            <div className="inline-flex items-center gap-1.5 mt-3 px-4 py-1.5 rounded-full font-gaming font-bold text-xs tracking-wider" style={{
              background: 'rgba(255, 69, 0, 0.1)', border: '1px solid rgba(255, 69, 0, 0.2)', color: '#FF6B35',
            }}>
              <Medal size={14} /> {profile.rank}
            </div>
          )}
        </div>

        {/* Quick Info Row */}
        <div className="flex items-center justify-center gap-4 mt-4 flex-wrap">
          {profile?.free_fire_id && (
            <div className="flex items-center gap-1.5 text-xs text-ax-muted">
              <Hash size={12} className="text-ax-orange-light" />
              <span>FF ID: {profile.free_fire_id}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-ax-muted">
            <Star size={12} className="text-ax-orange-light" />
            <span>Level {profile?.game_level || 1}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ax-muted">
            <CalendarDays size={12} className="text-ax-orange-light" />
            <span>Since {memberDate}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: Gamepad2, label: 'Matches', value: profile?.matches_played || 0 },
          { icon: Trophy, label: 'Wins', value: profile?.wins || 0 },
          { icon: Percent, label: 'Win %', value: `${winRate}%` },
          { icon: Crown, label: 'Earnings', value: `₹${profile?.total_earnings || 0}` },
        ].map((stat, i) => (
          <div key={i} className="ax-card ax-card-glow p-3 text-center group">
            <stat.icon size={18} className="text-ax-orange-light mx-auto mb-1 group-hover:scale-110 transition-transform glow-icon" />
            <p className="text-base font-gaming font-black text-white">{stat.value}</p>
            <p className="text-[9px] text-ax-muted uppercase tracking-wider font-gaming">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* K/D & Win Rate Bars */}
      <div className="ax-card ax-card-glow p-5">
        <h3 className="font-gaming font-bold text-white text-sm tracking-wide mb-4">PLAYER STATS</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ax-muted">K/D Ratio</span>
            <span className="text-sm font-gaming font-bold text-white">{profile?.kd_ratio?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="w-full rounded-full h-1.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div className="h-full rounded-full" style={{ width: `${Math.min((profile?.kd_ratio || 0) / 5 * 100, 100)}%`, background: 'linear-gradient(90deg, #FF4500, #DC2626)' }} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-ax-muted">Win Rate</span>
            <span className="text-sm font-gaming font-bold text-white">{winRate}%</span>
          </div>
          <div className="w-full rounded-full h-1.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div className="h-full rounded-full" style={{ width: `${Math.min(winRate, 100)}%`, background: 'linear-gradient(90deg, #22C55E, #16A34A)' }} />
          </div>
        </div>
      </div>

      {/* My Wallet Section */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center gap-2 mb-4">
          <Wallet size={18} className="text-ax-orange-light glow-icon" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">MY WALLET</h3>
        </div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[11px] text-ax-muted font-gaming uppercase tracking-wider">Current Balance</p>
            <p className="text-3xl font-gaming font-black text-white">₹{wallet?.balance?.toFixed(2) || '0.00'}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/wallet" className="px-4 py-2 rounded-xl font-gaming font-bold text-[10px] tracking-wider text-center text-white" style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)', boxShadow: '0 4px 16px rgba(34, 197, 94, 0.3)' }}>
              <Plus size={12} className="inline mr-1" /> ADD
            </Link>
            <Link to="/wallet" className="px-4 py-2 rounded-xl font-gaming font-bold text-[10px] tracking-wider text-center text-white" style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)' }}>
              <ArrowDownLeft size={12} className="inline mr-1" /> WITHDRAW
            </Link>
          </div>
        </div>
        {transactions.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] text-ax-muted font-gaming uppercase tracking-wider">Recent Transactions</p>
            {transactions.slice(0, 3).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.03)' }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: tx.type === 'credit' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)' }}>
                    {tx.type === 'credit' ? <ArrowDownLeft size={12} className="text-green-400" /> : <ArrowUpRight size={12} className="text-red-400" />}
                  </div>
                  <p className="text-xs text-white font-medium">{tx.description}</p>
                </div>
                <span className={`text-xs font-gaming font-bold ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                  {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Matches Section */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center gap-2 mb-4">
          <Swords size={18} className="text-ax-orange-light glow-icon" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">MY MATCHES</h3>
        </div>
        {bookings.length === 0 ? (
          <div className="text-center py-6 text-ax-muted">
            <Gamepad2 size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">No matches joined yet</p>
            <p className="text-xs text-ax-muted/60 mt-1">Book a slot in upcoming tournaments</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((match) => (
              <div key={match.id} className="p-3.5 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.03)' }}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-gaming font-bold text-white">{match.tournaments?.title || 'Tournament'}</h4>
                    <p className="text-xs text-ax-muted">{match.tournaments?.game_mode} • {match.tournaments?.start_time ? new Date(match.tournaments.start_time).toLocaleDateString() : 'TBD'}</p>
                  </div>
                  <span className={`text-[10px] font-gaming font-bold px-2 py-0.5 rounded-full ${getStatusBadge(match.tournaments?.status || 'upcoming')}`}>
                    {match.tournaments?.status || 'upcoming'}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-2 text-[11px] text-ax-muted">
                  <span>Entry: ₹{match.entry_fee_paid}</span>
                  <span>Seats: {match.seats_booked}</span>
                  <span className="font-gaming font-bold text-ax-orange-light">{match.booking_id}</span>
                </div>
                {match.tournaments?.room_id ? (
                  <div className="mt-2 p-2 rounded-lg" style={{ background: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                    <p className="text-xs text-green-400 font-gaming font-bold">Room ID: {match.tournaments.room_id}</p>
                    {match.tournaments.room_password && <p className="text-xs text-green-400/80">Password: {match.tournaments.room_password}</p>}
                  </div>
                ) : (
                  <p className="text-[11px] text-ax-muted/60 mt-2 italic">Room details will be revealed 5 mins before match</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Access */}
      <Link
        to="/admin-login"
        className="ax-card ax-card-glow p-4 flex items-center justify-between group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
            background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.1), rgba(220, 38, 38, 0.08))',
            border: '1px solid rgba(255, 69, 0, 0.15)',
          }}>
            <Shield size={18} className="text-ax-orange-light" />
          </div>
          <div>
            <h4 className="font-gaming font-bold text-white text-sm tracking-wide">ADMIN ACCESS</h4>
            <p className="text-xs text-ax-muted">Restricted area - Authorized only</p>
          </div>
        </div>
        <ChevronRight size={18} className="text-ax-muted group-hover:text-ax-orange-light transition-colors" />
      </Link>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="ax-card ax-card-glow p-6 w-full max-w-sm relative">
            <button onClick={() => setShowEditModal(false)} className="absolute top-3 right-3 text-ax-muted hover:text-white">
              <X size={18} />
            </button>
            <h3 className="text-lg font-gaming font-black text-white mb-4">EDIT PROFILE</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Display Name</label>
                <input type="text" value={editForm.display_name} onChange={(e) => setEditForm({ ...editForm, display_name: e.target.value })} className="ax-input text-sm" />
              </div>
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Free Fire ID</label>
                <input type="text" value={editForm.free_fire_id} onChange={(e) => setEditForm({ ...editForm, free_fire_id: e.target.value })} className="ax-input text-sm" />
              </div>
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Game Level</label>
                <input type="number" min={1} max={100} value={editForm.game_level} onChange={(e) => setEditForm({ ...editForm, game_level: Number(e.target.value) })} className="ax-input text-sm" />
              </div>
              <button onClick={handleSaveProfile} className="w-full ax-btn-primary py-3">SAVE CHANGES</button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="ax-card ax-card-glow p-6 w-full max-w-sm relative">
            <button onClick={() => setShowLogoutConfirm(false)} className="absolute top-3 right-3 text-ax-muted hover:text-white">
              <X size={18} />
            </button>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                <AlertTriangle size={24} className="text-red-400" />
              </div>
              <h3 className="text-lg font-gaming font-black text-white mb-2">Logout?</h3>
              <p className="text-sm text-ax-muted mb-6">Are you sure you want to logout?</p>
              <div className="flex gap-3">
                <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 ax-btn-outline py-3 text-xs">CANCEL</button>
                <button onClick={handleLogout} className="flex-1 py-3 text-center text-xs font-gaming font-bold text-white rounded-xl" style={{ background: 'linear-gradient(135deg, #DC2626, #991B1B)' }}>
                  YES, LOGOUT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
