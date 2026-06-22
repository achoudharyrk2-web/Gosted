import { useEffect, useState } from 'react';
import { supabase, type Tournament } from '../lib/supabase';
import {
  Shield, Plus, Trophy, Users, DollarSign, Calendar, Gamepad2, LogOut,
  BarChart3, Eye, KeyRound, CheckCircle, XCircle, MessageSquare,
  ChevronDown, ChevronUp, Search, Filter
} from 'lucide-react';

interface Booking {
  id: string;
  user_id: string;
  tournament_id: string;
  seats_booked: number;
  player_usernames: string[];
  free_fire_ids: string[];
  entry_fee_paid: number;
  booking_id: string;
  status: string;
  created_at: string;
  tournaments?: { title: string; game_mode: string };
  profiles?: { display_name: string; username: string };
}

interface Complaint {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  profiles?: { display_name: string; username: string };
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'create' | 'bookings' | 'tournaments' | 'complaints'>('dashboard');
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState({ totalTournaments: 0, totalPlayers: 0, totalRevenue: 0 });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState<string | null>(null);
  const [roomForm, setRoomForm] = useState({ roomId: '', roomPassword: '' });
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({
    title: '', game_mode: 'Solo', entry_fee: '', prize_pool: '', max_players: '', start_time: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  async function fetchAllData() {
    const [tRes, bRes, cRes] = await Promise.all([
      supabase.from('tournaments').select('*').order('created_at', { ascending: false }),
      supabase.from('bookings').select('*, tournaments(title, game_mode), profiles(display_name, username)').order('created_at', { ascending: false }),
      supabase.from('complaints').select('*, profiles(display_name, username)').order('created_at', { ascending: false }),
    ]);

    const tData = tRes.data || [];
    setTournaments(tData);
    setBookings(bRes.data || []);
    setComplaints(cRes.data || []);

    const totalPlayers = tData.reduce((sum, t) => sum + (t.registered_players || 0), 0);
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.entry_fee_paid || 0), 0);
    setStats({
      totalTournaments: tData.length,
      totalPlayers,
      totalRevenue,
    });
  }

  const handleLogout = () => {
    localStorage.removeItem('arenax_admin');
    localStorage.removeItem('arenax_admin_email');
    window.location.href = '/';
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { error } = await supabase.from('tournaments').insert({
      title: form.title,
      game_mode: form.game_mode,
      entry_fee: Number(form.entry_fee),
      prize_pool: Number(form.prize_pool),
      max_players: Number(form.max_players),
      start_time: form.start_time,
      status: 'upcoming',
      registered_players: 0,
    });

    setLoading(false);
    if (error) {
      setMessage('Error: ' + error.message);
    } else {
      setMessage('Tournament created successfully!');
      setForm({ title: '', game_mode: 'Solo', entry_fee: '', prize_pool: '', max_players: '', start_time: '' });
      fetchAllData();
    }
  };

  const updateTournamentStatus = async (id: string, status: string) => {
    await supabase.from('tournaments').update({ status }).eq('id', id);
    fetchAllData();
  };

  const addRoomDetails = async (tournamentId: string) => {
    if (!roomForm.roomId) return;
    await supabase.from('tournaments').update({
      room_id: roomForm.roomId,
      room_password: roomForm.roomPassword,
    }).eq('id', tournamentId);
    setRoomForm({ roomId: '', roomPassword: '' });
    setSelectedTournament(null);
    fetchAllData();
    setMessage('Room details updated!');
    setTimeout(() => setMessage(''), 2000);
  };

  const resolveComplaint = async (id: string) => {
    await supabase.from('complaints').update({ status: 'resolved' }).eq('id', id);
    fetchAllData();
  };

  const filteredBookings = bookings.filter((b) =>
    (b.booking_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     b.tournaments?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     b.profiles?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const tabs = [
    { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { key: 'create', label: 'Create', icon: Plus },
    { key: 'tournaments', label: 'Tournaments', icon: Trophy },
    { key: 'bookings', label: 'Bookings', icon: Users },
    { key: 'complaints', label: 'Complaints', icon: MessageSquare },
  ];

  return (
    <div className="space-y-5 page-enter">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-5" style={{
        background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.12) 0%, rgba(220, 38, 38, 0.08) 50%, rgba(10, 10, 15, 0.6) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.2)',
        boxShadow: '0 8px 40px rgba(255, 69, 0, 0.1)',
      }}>
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.5) 0%, transparent 70%)' }} />
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            <Shield size={24} className="text-ax-orange-light glow-icon" />
            <div>
              <h2 className="text-lg font-gaming font-black text-white tracking-wide">ADMIN PANEL</h2>
              <p className="text-sm text-ax-muted font-medium">Manage tournaments & players</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-xl text-ax-muted hover:text-red-400 transition-colors"
            style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)' }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2.5 rounded-xl text-[11px] font-gaming font-bold whitespace-nowrap tracking-wider uppercase transition-all ${
              activeTab === tab.key ? 'text-white' : 'bg-ax-card border border-ax-border text-ax-muted'
            }`}
            style={activeTab === tab.key ? {
              background: 'linear-gradient(135deg, #FF4500, #DC2626)',
              boxShadow: '0 4px 16px rgba(255, 69, 0, 0.3)',
            } : {}}
          >
            <tab.icon size={14} className="inline mr-1.5 -mt-0.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {message && (
        <div className={`text-sm text-center py-3 px-4 rounded-xl font-medium ${
          message.includes('Error') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'
        }`}>
          {message}
        </div>
      )}

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Trophy, label: 'Tournaments', value: stats.totalTournaments, color: 'text-ax-orange-light' },
              { icon: Users, label: 'Players', value: stats.totalPlayers, color: 'text-blue-400' },
              { icon: DollarSign, label: 'Revenue', value: `₹${stats.totalRevenue}`, color: 'text-green-400' },
            ].map((stat, i) => (
              <div key={i} className="ax-card ax-card-glow p-4 text-center">
                <stat.icon size={20} className={`${stat.color} mx-auto mb-1.5`} />
                <p className="text-lg font-gaming font-black text-white">{stat.value}</p>
                <p className="text-[10px] text-ax-muted uppercase tracking-wider font-gaming">{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="ax-card ax-card-glow p-5">
            <h3 className="font-gaming font-bold text-white text-sm tracking-wide mb-3">RECENT BOOKINGS</h3>
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-sm text-white">{b.tournaments?.title}</p>
                  <p className="text-xs text-ax-muted">{b.profiles?.display_name || b.profiles?.username}</p>
                </div>
                <span className="text-xs font-gaming font-bold text-ax-orange-light">₹{b.entry_fee_paid}</span>
              </div>
            ))}
          </div>
          <div className="ax-card ax-card-glow p-5">
            <h3 className="font-gaming font-bold text-white text-sm tracking-wide mb-3">OPEN COMPLAINTS</h3>
            {complaints.filter((c) => c.status === 'open').length === 0 ? (
              <p className="text-sm text-ax-muted">No open complaints</p>
            ) : (
              complaints.filter((c) => c.status === 'open').slice(0, 3).map((c) => (
                <div key={c.id} className="py-2 border-b border-white/5 last:border-0">
                  <p className="text-sm text-white">{c.subject}</p>
                  <p className="text-xs text-ax-muted">{c.profiles?.display_name || c.profiles?.username}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Create Tournament */}
      {activeTab === 'create' && (
        <div className="ax-card ax-card-glow p-5">
          <div className="flex items-center gap-2 mb-5">
            <Plus size={18} className="text-ax-orange-light glow-icon" />
            <h3 className="font-gaming font-bold text-white text-sm tracking-wide">CREATE TOURNAMENT</h3>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Tournament Name</label>
              <div className="relative group">
                <Trophy size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="ax-input pl-11 text-sm" placeholder="e.g. ArenaX Championship" />
              </div>
            </div>
            <div>
              <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Game Mode</label>
              <div className="relative group">
                <Gamepad2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors pointer-events-none z-10" />
                <select value={form.game_mode} onChange={(e) => setForm({ ...form, game_mode: e.target.value })} className="ax-input pl-11 text-sm appearance-none">
                  <option>Solo</option><option>Duo</option><option>Squad</option><option>Clash Squad</option><option>1v1 One Tap</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Entry Fee (₹)</label>
                <div className="relative group">
                  <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
                  <input type="number" required min="0" value={form.entry_fee} onChange={(e) => setForm({ ...form, entry_fee: e.target.value })} className="ax-input pl-11 text-sm" placeholder="0" />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Prize Pool (₹)</label>
                <div className="relative group">
                  <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
                  <input type="number" required min="0" value={form.prize_pool} onChange={(e) => setForm({ ...form, prize_pool: e.target.value })} className="ax-input pl-11 text-sm" placeholder="100" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Max Players</label>
                <div className="relative group">
                  <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
                  <input type="number" required min="2" value={form.max_players} onChange={(e) => setForm({ ...form, max_players: e.target.value })} className="ax-input pl-11 text-sm" placeholder="48" />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-1.5 block">Start Time</label>
                <div className="relative group">
                  <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
                  <input type="datetime-local" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="ax-input pl-11 text-sm" />
                </div>
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full relative group overflow-hidden">
              <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600/30 via-red-600/20 to-orange-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
              <span className="relative ax-btn-primary py-3.5 block text-center disabled:opacity-40">{loading ? 'CREATING...' : 'CREATE TOURNAMENT'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Tournaments List */}
      {activeTab === 'tournaments' && (
        <div className="space-y-3">
          {tournaments.map((t) => (
            <div key={t.id} className="ax-card ax-card-glow p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-gaming font-bold text-white text-sm">{t.title}</h4>
                  <p className="text-xs text-ax-muted">{t.game_mode} • {t.registered_players}/{t.max_players} players</p>
                </div>
                <span className={`text-[10px] font-gaming font-bold px-2 py-1 rounded-full ${
                  t.status === 'live' ? 'bg-green-500/15 text-green-400' :
                  t.status === 'upcoming' ? 'bg-ax-orange/15 text-ax-orange-light' :
                  'bg-white/5 text-ax-muted'
                }`}>{t.status}</span>
              </div>
              <div className="flex gap-2 mb-3">
                <button onClick={() => updateTournamentStatus(t.id, 'live')} className="px-3 py-1.5 rounded-lg text-[10px] font-gaming font-bold text-green-400" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <CheckCircle size={12} className="inline mr-1" /> LIVE
                </button>
                <button onClick={() => updateTournamentStatus(t.id, 'completed')} className="px-3 py-1.5 rounded-lg text-[10px] font-gaming font-bold text-ax-muted" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <XCircle size={12} className="inline mr-1" /> END
                </button>
                <button onClick={() => setSelectedTournament(selectedTournament === t.id ? null : t.id)} className="px-3 py-1.5 rounded-lg text-[10px] font-gaming font-bold text-ax-orange-light" style={{ background: 'rgba(255,69,0,0.1)', border: '1px solid rgba(255,69,0,0.2)' }}>
                  <KeyRound size={12} className="inline mr-1" /> ROOM
                </button>
              </div>
              {selectedTournament === t.id && (
                <div className="space-y-2 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <input type="text" placeholder="Room ID" value={roomForm.roomId} onChange={(e) => setRoomForm({ ...roomForm, roomId: e.target.value })} className="ax-input text-sm" />
                  <input type="text" placeholder="Room Password (optional)" value={roomForm.roomPassword} onChange={(e) => setRoomForm({ ...roomForm, roomPassword: e.target.value })} className="ax-input text-sm" />
                  <button onClick={() => addRoomDetails(t.id)} className="w-full ax-btn-primary py-2 text-xs">SAVE ROOM DETAILS</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="relative group">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60" />
            <input type="text" placeholder="Search bookings..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="ax-input pl-11 text-sm" />
          </div>
          <div className="space-y-3">
            {filteredBookings.map((b) => (
              <div key={b.id} className="ax-card ax-card-glow p-4">
                <button onClick={() => setExpandedBooking(expandedBooking === b.id ? null : b.id)} className="w-full flex items-center justify-between">
                  <div className="text-left">
                    <h4 className="font-gaming font-bold text-white text-sm">{b.tournaments?.title}</h4>
                    <p className="text-xs text-ax-muted">{b.profiles?.display_name || b.profiles?.username} • {b.booking_id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-gaming font-bold text-ax-orange-light">₹{b.entry_fee_paid}</span>
                    {expandedBooking === b.id ? <ChevronUp size={16} className="text-ax-muted" /> : <ChevronDown size={16} className="text-ax-muted" />}
                  </div>
                </button>
                {expandedBooking === b.id && (
                  <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
                    <p className="text-xs text-ax-muted">Seats: {b.seats_booked}</p>
                    <p className="text-xs text-ax-muted">Usernames: {b.player_usernames?.join(', ') || 'N/A'}</p>
                    <p className="text-xs text-ax-muted">Free Fire IDs: {b.free_fire_ids?.join(', ') || 'N/A'}</p>
                    <p className="text-xs text-ax-muted">Booked: {new Date(b.created_at).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complaints */}
      {activeTab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="ax-card ax-card-glow p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-gaming font-bold text-white text-sm">{c.subject}</h4>
                  <p className="text-xs text-ax-muted">{c.profiles?.display_name || c.profiles?.username}</p>
                </div>
                <span className={`text-[10px] font-gaming font-bold px-2 py-1 rounded-full ${
                  c.status === 'open' ? 'bg-ax-orange/15 text-ax-orange-light' : 'bg-green-500/15 text-green-400'
                }`}>{c.status}</span>
              </div>
              <p className="text-sm text-ax-muted/80 mb-3">{c.message}</p>
              {c.status === 'open' && (
                <button onClick={() => resolveComplaint(c.id)} className="px-4 py-2 rounded-lg text-xs font-gaming font-bold text-green-400" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)' }}>
                  <CheckCircle size={12} className="inline mr-1" /> MARK RESOLVED
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
