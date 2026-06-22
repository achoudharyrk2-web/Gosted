import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, type Tournament } from '../lib/supabase';
import { Trophy, Users, Clock, ChevronRight, Flame, Zap, Crown, Calendar, Swords } from 'lucide-react';

export default function Home() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('tournaments')
        .select('*')
        .order('start_time', { ascending: true })
        .limit(3);
      setTournaments(data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-6 page-enter">
      {/* Hero Banner with FF character */}
      <div className="relative overflow-hidden rounded-3xl p-6 group" style={{
        background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.2) 0%, rgba(220, 38, 38, 0.15) 40%, rgba(10, 10, 15, 0.9) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.25)',
      }}>
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maskImage: 'linear-gradient(to right, transparent 0%, black 40%, black 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 40%, black 60%, transparent 100%)',
        }} />
        <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full opacity-30 blur-3xl group-hover:opacity-50 transition-opacity duration-700" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.5) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full opacity-20 blur-2xl" style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.4) 0%, transparent 70%)' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="relative">
              <Flame size={20} className="text-ax-orange-light glow-icon" />
              <span className="absolute inset-0 animate-ping opacity-30">
                <Flame size={20} className="text-ax-orange-light" />
              </span>
            </div>
            <span className="text-ax-orange-light/80 text-xs font-gaming font-bold tracking-widest uppercase">Free Fire Tournament</span>
          </div>

          <h2 className="text-2xl font-gaming font-black text-white mb-1 tracking-wide">
            ARENA<span className="gradient-text">X</span> CHAMPIONSHIP
          </h2>
          <p className="text-ax-muted text-sm mb-5 font-medium">Battle in style. Win like a legend.</p>

          <Link
            to="/tournaments"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-gaming font-bold text-sm tracking-wider uppercase text-white"
            style={{
              background: 'linear-gradient(135deg, #FF4500, #DC2626)',
              boxShadow: '0 4px 20px rgba(255, 69, 0, 0.4), 0 0 40px rgba(255, 69, 0, 0.1), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            Join Now
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
          <Swords size={140} className="text-ax-orange" />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Trophy, label: 'Active', value: '24', color: 'text-ax-orange-light' },
          { icon: Zap, label: 'Live Now', value: '3', color: 'text-green-400' },
          { icon: Crown, label: 'Prize Pool', value: '₹5K', color: 'text-yellow-400' },
        ].map((stat, i) => (
          <div key={i} className="ax-card ax-card-glow p-4 text-center group">
            <stat.icon size={20} className={`${stat.color} mx-auto mb-1.5 group-hover:scale-110 transition-transform`} />
            <p className="text-lg font-gaming font-bold text-white">{stat.value}</p>
            <p className="text-[10px] text-ax-muted uppercase tracking-wider font-gaming">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Daily Schedule Banner */}
      <Link to="/tournaments" className="block relative overflow-hidden rounded-3xl p-5 group" style={{
        background: 'linear-gradient(135deg, rgba(139, 0, 0, 0.2) 0%, rgba(255, 69, 0, 0.15) 50%, rgba(10, 10, 15, 0.8) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.2)',
      }}>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }} />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{
            background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.2), rgba(220, 38, 38, 0.15))',
            border: '1px solid rgba(255, 69, 0, 0.25)',
          }}>
            <Calendar size={24} className="text-ax-orange-light" />
          </div>
          <div>
            <h3 className="font-gaming font-bold text-white text-sm tracking-wide">DAILY SCHEDULE</h3>
            <p className="text-xs text-ax-muted mt-0.5">24 Classic + 12 Clash Squad + 6 1v1 matches</p>
            <p className="text-[10px] text-ax-orange-light font-gaming mt-1">10:00 AM - 10:00 PM</p>
          </div>
          <ChevronRight size={20} className="text-ax-muted ml-auto group-hover:text-ax-orange-light transition-colors group-hover:translate-x-1" />
        </div>
      </Link>

      {/* Upcoming Tournaments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-gaming font-bold text-white tracking-wide">UPCOMING MATCHES</h3>
          <Link to="/tournaments" className="text-xs font-gaming font-bold text-ax-orange-light hover:text-ax-orange transition-colors tracking-wider">VIEW ALL</Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ax-card p-4 animate-pulse">
                <div className="h-4 bg-ax-border rounded w-3/4 mb-2" />
                <div className="h-3 bg-ax-border rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : tournaments.length === 0 ? (
          <div className="ax-card p-6 text-center text-ax-muted">
            <Trophy size={32} className="mx-auto mb-2 opacity-50" />
            <p>No tournaments available yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tournaments.map((t) => (
              <Link
                key={t.id}
                to={`/tournament/${t.id}`}
                className="ax-card ax-card-glow p-4 block group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-gaming font-bold text-white text-sm tracking-wide group-hover:text-ax-orange-light transition-colors">{t.title}</h4>
                    <p className="text-xs text-ax-muted mt-1 font-medium">{t.game_mode}</p>
                  </div>
                  <span className={`text-[10px] font-gaming font-bold px-2.5 py-1 rounded-full tracking-wider uppercase ${
                    t.status === 'live' ? 'bg-green-500/15 text-green-400 status-live' :
                    t.status === 'upcoming' ? 'bg-ax-orange/15 text-ax-orange-light' :
                    'bg-white/5 text-ax-muted'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-3 text-[11px] text-ax-muted">
                  <span className="flex items-center gap-1.5">
                    <Users size={13} className="text-ax-orange/60" /> {t.registered_players}/{t.max_players}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-ax-orange/60" /> {new Date(t.start_time).toLocaleDateString()}
                  </span>
                  <span className="font-gaming font-bold text-ax-orange-light">{t.entry_fee > 0 ? `₹${t.entry_fee}` : 'FREE'}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/leaderboard" className="ax-card ax-card-glow p-5 group">
          <Trophy size={24} className="text-ax-orange-light mb-2 group-hover:scale-110 transition-transform glow-icon" />
          <h4 className="font-gaming font-bold text-white text-sm tracking-wide">LEADERBOARD</h4>
          <p className="text-[11px] text-ax-muted mt-1">Top warriors ranked</p>
        </Link>
        <Link to="/wallet" className="ax-card ax-card-glow p-5 group">
          <Flame size={24} className="text-ax-orange-light mb-2 group-hover:scale-110 transition-transform glow-icon" />
          <h4 className="font-gaming font-bold text-white text-sm tracking-wide">MY WALLET</h4>
          <p className="text-[11px] text-ax-muted mt-1">Balance & diamonds</p>
        </Link>
      </div>
    </div>
  );
}
