import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase, type Tournament } from '../lib/supabase';
import {
  Trophy, Users, Clock, DollarSign, Gamepad2, Calendar, Flame, Target, Shield, AlertTriangle, Ban, MessageSquare, Smartphone, ChevronRight, Minus, Plus, CheckCircle, X
} from 'lucide-react';

const TOURNAMENT_RULES = [
  { icon: Shield, text: 'Minimum game level 60 required to join' },
  { icon: Ban, text: 'No hacking or cheating allowed' },
  { icon: Smartphone, text: 'Players must join using registered Free Fire ID (No UID)' },
  { icon: Clock, text: 'Room will be created 5 minutes before match time' },
  { icon: AlertTriangle, text: 'Players not joining within 5 minutes will be disqualified' },
  { icon: Trophy, text: 'Screenshots must be submitted within 10 minutes after match' },
  { icon: Target, text: 'Rank points will be counted for prize distribution' },
  { icon: Clock, text: 'Match starts 10 minutes after room creation' },
  { icon: Ban, text: 'Player disqualified if they invite non-requested friends' },
  { icon: DollarSign, text: 'No refund after joining' },
  { icon: MessageSquare, text: 'If you didn\'t join, contact us - legitimate concerns get refund' },
  { icon: Ban, text: 'No trolling allowed' },
  { icon: Shield, text: 'Respect all players' },
  { icon: Ban, text: 'Players using abusive language will be banned' },
  { icon: Ban, text: 'No teaming with others in Solo/Duo/Squad modes' },
  { icon: Ban, text: 'No use of any glitch' },
  { icon: MessageSquare, text: 'All issues resolved on official Telegram channel' },
];

export default function TournamentDetail() {
  const { id } = useParams<{ id: string }>();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookForm, setShowBookForm] = useState(false);
  const [seats, setSeats] = useState(1);
  const [usernames, setUsernames] = useState<string[]>(['']);
  const [ffIds, setFfIds] = useState<string[]>(['']);
  const [booking, setBooking] = useState(false);
  const [bookingResult, setBookingResult] = useState<{ bookingId: string; success: boolean } | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      const { data } = await supabase.from('tournaments').select('*').eq('id', id).single();
      setTournament(data);
      setLoading(false);
    }
    fetchData();
  }, [id]);

  const maxSeats = tournament?.game_mode === 'Solo' ? 1 : tournament?.game_mode === 'Duo' ? 2 : 4;
  const spotsLeft = tournament ? tournament.max_players - tournament.registered_players : 0;
  const isFull = spotsLeft <= 0;

  const handleSeatChange = (delta: number) => {
    const newSeats = Math.max(1, Math.min(maxSeats, seats + delta));
    setSeats(newSeats);
    const newUsernames = [...usernames];
    const newFfIds = [...ffIds];
    while (newUsernames.length < newSeats) { newUsernames.push(''); newFfIds.push(''); }
    setUsernames(newUsernames.slice(0, newSeats));
    setFfIds(newFfIds.slice(0, newSeats));
  };

  const handleUsernameChange = (idx: number, val: string) => {
    const next = [...usernames]; next[idx] = val; setUsernames(next);
  };

  const handleFfIdChange = (idx: number, val: string) => {
    const next = [...ffIds]; next[idx] = val; setFfIds(next);
  };

  const generateBookingId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'AX-';
    for (let i = 0; i < 8; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  };

  const handleBook = async () => {
    if (!tournament) return;
    setBooking(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { setBooking(false); return; }

    const bookingId = generateBookingId();

    await supabase.from('bookings').insert({
      user_id: userData.user.id,
      tournament_id: tournament.id,
      seats_booked: seats,
      player_usernames: usernames.filter(Boolean),
      free_fire_ids: ffIds.filter(Boolean),
      entry_fee_paid: tournament.entry_fee * seats,
      booking_id: bookingId,
      status: 'confirmed',
    });

    await supabase.from('tournaments').update({
      registered_players: tournament.registered_players + seats,
    }).eq('id', tournament.id);

    setTournament({ ...tournament, registered_players: tournament.registered_players + seats });
    setBookingResult({ bookingId, success: true });
    setBooking(false);
    setShowBookForm(false);
  };

  if (loading) {
    return (
      <div className="ax-card p-6 animate-pulse space-y-4 page-enter">
        <div className="h-6 bg-ax-border rounded w-2/3" />
        <div className="h-4 bg-ax-border rounded w-1/2" />
        <div className="h-32 bg-ax-border rounded" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="ax-card p-8 text-center text-ax-muted page-enter">
        <Trophy size={40} className="mx-auto mb-3 opacity-50" />
        <p>Tournament not found</p>
      </div>
    );
  }

  const fillPercent = (tournament.registered_players / tournament.max_players) * 100;

  return (
    <div className="space-y-5 page-enter">
      {/* Header Card */}
      <div className="ax-card ax-card-glow p-5 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.5) 0%, transparent 70%)' }} />

        <div className="flex items-start justify-between mb-4 relative z-10">
          <div>
            <h2 className="text-xl font-gaming font-black text-white tracking-wide">{tournament.title}</h2>
            <p className="text-sm text-ax-muted mt-1.5 flex items-center gap-1.5 font-medium">
              <Gamepad2 size={14} className="text-ax-orange/60" /> {tournament.game_mode}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`text-[10px] font-gaming font-bold px-3 py-1.5 rounded-full tracking-wider uppercase ${
              tournament.status === 'live' ? 'bg-green-500/15 text-green-400 status-live' :
              tournament.status === 'upcoming' ? 'bg-ax-orange/15 text-ax-orange-light' :
              'bg-white/5 text-ax-muted'
            }`}>
              {tournament.status}
            </span>
            {isFull && (
              <span className="text-[10px] font-gaming font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-400">HOUSEFULL</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 relative z-10">
          <div className="rounded-xl p-3.5" style={{ background: 'rgba(255, 69, 0, 0.08)', border: '1px solid rgba(255, 69, 0, 0.15)' }}>
            <div className="flex items-center gap-1.5 text-ax-orange-light/70 text-[10px] font-gaming font-bold uppercase tracking-wider mb-1">
              <DollarSign size={12} /> Prize Pool
            </div>
            <p className="text-xl font-gaming font-black text-ax-orange-light">₹{tournament.prize_pool}</p>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div className="flex items-center gap-1.5 text-ax-muted text-[10px] font-gaming font-bold uppercase tracking-wider mb-1">
              <DollarSign size={12} /> Entry Fee
            </div>
            <p className="text-xl font-gaming font-black text-white">{tournament.entry_fee > 0 ? `₹${tournament.entry_fee}` : 'FREE'}</p>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div className="flex items-center gap-1.5 text-ax-muted text-[10px] font-gaming font-bold uppercase tracking-wider mb-1">
              <Users size={12} /> Players
            </div>
            <p className="text-xl font-gaming font-black text-white">{tournament.registered_players}/{tournament.max_players}</p>
          </div>
          <div className="rounded-xl p-3.5" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div className="flex items-center gap-1.5 text-ax-muted text-[10px] font-gaming font-bold uppercase tracking-wider mb-1">
              <Calendar size={12} /> Start
            </div>
            <p className="text-sm font-gaming font-bold text-white">{new Date(tournament.start_time).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Available Slots */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target size={18} className="text-ax-orange-light glow-icon" />
            <h3 className="font-gaming font-bold text-white text-sm tracking-wide">AVAILABLE SLOTS</h3>
          </div>
          <span className={`text-[10px] font-gaming font-bold tracking-wider uppercase ${spotsLeft <= 5 ? 'text-red-400' : 'text-ax-orange-light'}`}>
            {spotsLeft} remaining
          </span>
        </div>
        <div className="w-full rounded-full h-2.5 mb-1 overflow-hidden" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
          <div className="h-full rounded-full transition-all duration-700 relative" style={{ width: `${fillPercent}%`, background: 'linear-gradient(90deg, #FF4500, #FF6B35, #DC2626)', boxShadow: '0 0 10px rgba(255, 69, 0, 0.5)' }}>
            <div className="absolute inset-0 shimmer" />
          </div>
        </div>
        <p className="text-[11px] text-ax-muted/60">{tournament.registered_players} of {tournament.max_players} slots filled</p>
      </div>

      {/* Rules */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={18} className="text-ax-orange-light glow-icon" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">TOURNAMENT RULES</h3>
        </div>
        <ul className="space-y-2.5">
          {TOURNAMENT_RULES.map((rule, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-ax-muted/80">
              <span className="mt-0.5 shrink-0"><rule.icon size={14} className="text-ax-orange-light/60" /></span>
              <span>{rule.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Booking Section */}
      <div className="ax-card ax-card-glow p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target size={18} className="text-ax-orange-light glow-icon" />
          <h3 className="font-gaming font-bold text-white text-sm tracking-wide">BOOK YOUR SLOT</h3>
        </div>

        {!showBookForm ? (
          <button
            onClick={() => setShowBookForm(true)}
            disabled={isFull || tournament.status === 'completed'}
            className="w-full relative group overflow-hidden"
          >
            <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600/30 via-red-600/20 to-orange-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
            <span className="relative ax-btn-primary py-3.5 block text-center disabled:opacity-40">
              {isFull ? 'HOUSEFULL' : tournament.status === 'completed' ? 'MATCH ENDED' : 'BOOK SLOT'}
            </span>
          </button>
        ) : (
          <div className="space-y-4">
            {/* Seats */}
            <div>
              <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider mb-2 block">
                How many seats? (1-{maxSeats} for {tournament.game_mode})
              </label>
              <div className="flex items-center gap-3">
                <button onClick={() => handleSeatChange(-1)} className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'rgba(255,69,0,0.2)', border: '1px solid rgba(255,69,0,0.3)' }}>
                  <Minus size={16} />
                </button>
                <span className="text-2xl font-gaming font-black text-white w-8 text-center">{seats}</span>
                <button onClick={() => handleSeatChange(1)} className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: 'rgba(255,69,0,0.2)', border: '1px solid rgba(255,69,0,0.3)' }}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Player Usernames */}
            <div className="space-y-2">
              <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider block">
                Free Fire username of all players
              </label>
              {Array.from({ length: seats }).map((_, idx) => (
                <input key={`u-${idx}`} type="text" placeholder={`Player ${idx + 1} username`} value={usernames[idx] || ''} onChange={(e) => handleUsernameChange(idx, e.target.value)} className="ax-input text-sm" required />
              ))}
            </div>

            {/* Free Fire IDs */}
            <div className="space-y-2">
              <label className="text-[11px] text-ax-muted font-gaming font-bold uppercase tracking-wider block">
                Free Fire ID of each player
              </label>
              {Array.from({ length: seats }).map((_, idx) => (
                <input key={`f-${idx}`} type="text" placeholder={`Player ${idx + 1} Free Fire ID`} value={ffIds[idx] || ''} onChange={(e) => handleFfIdChange(idx, e.target.value)} className="ax-input text-sm" required />
              ))}
            </div>

            {/* Total */}
            <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255, 69, 0, 0.08)', border: '1px solid rgba(255, 69, 0, 0.15)' }}>
              <span className="text-sm text-ax-muted font-medium">Total Entry Fee</span>
              <span className="text-lg font-gaming font-black text-ax-orange-light">₹{tournament.entry_fee * seats}</span>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowBookForm(false)} className="flex-1 ax-btn-outline py-3 text-center text-xs">CANCEL</button>
              <button
                onClick={handleBook}
                disabled={booking || usernames.some((u) => !u.trim()) || ffIds.some((f) => !f.trim())}
                className="flex-1 relative group overflow-hidden"
              >
                <span className="relative ax-btn-primary py-3 block text-center disabled:opacity-40 text-xs">
                  {booking ? 'PROCESSING...' : 'CONFIRM & PAY'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Confirmation Modal */}
      {bookingResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="ax-card ax-card-glow p-6 w-full max-w-sm text-center relative">
            <button onClick={() => setBookingResult(null)} className="absolute top-3 right-3 text-ax-muted hover:text-white"><X size={18} /></button>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
              <CheckCircle size={32} className="text-green-400" />
            </div>
            <h3 className="text-xl font-gaming font-black text-white mb-2">BOOKED!</h3>
            <p className="text-sm text-ax-muted mb-4">Your slot has been confirmed</p>
            <div className="p-3 rounded-xl mb-4" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <p className="text-[11px] text-ax-muted">Booking ID</p>
              <p className="text-lg font-gaming font-bold text-ax-orange-light">{bookingResult.bookingId}</p>
            </div>
            <p className="text-xs text-ax-muted/60">Show this in My Matches for room details</p>
          </div>
        </div>
      )}
    </div>
  );
}
