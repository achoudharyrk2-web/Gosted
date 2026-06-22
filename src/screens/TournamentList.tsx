import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, type Tournament } from '../lib/supabase';
import { Trophy, Users, Clock, Search, SlidersHorizontal, Flame, Calendar, Swords, Target, Shield } from 'lucide-react';

type MatchType = 'all' | 'solo' | 'duo' | 'squad' | 'clash_squad' | '1v1';

interface ScheduleSlot {
  time: string;
  mode: string;
  type: MatchType;
  players: number;
  prize: number;
  entry: number;
}

function generateDailySchedule(): ScheduleSlot[] {
  const slots: ScheduleSlot[] = [];
  const times = [
    '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM',
    '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
    '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
    '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM',
  ];

  // Solo matches: 8 total (every 3rd slot starting from 0)
  const soloIndices = [0, 3, 6, 9, 12, 15, 18, 21];
  // Duo matches: 6 total
  const duoIndices = [1, 5, 10, 14, 17, 22];
  // Squad matches: 10 total (remaining)
  const squadIndices = [2, 4, 7, 8, 11, 13, 16, 19, 20, 23];

  soloIndices.forEach((idx) => {
    if (times[idx]) slots.push({ time: times[idx], mode: 'Solo', type: 'solo', players: 48, prize: 100, entry: 2 });
  });
  duoIndices.forEach((idx) => {
    if (times[idx]) slots.push({ time: times[idx], mode: 'Duo', type: 'duo', players: 48, prize: 150, entry: 3 });
  });
  squadIndices.forEach((idx) => {
    if (times[idx]) slots.push({ time: times[idx], mode: 'Squad', type: 'squad', players: 48, prize: 200, entry: 5 });
  });

  // Clash Squad every hour
  const clashTimes = ['10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'];
  clashTimes.forEach((t) => {
    slots.push({ time: t, mode: 'Clash Squad', type: 'clash_squad', players: 8, prize: 50, entry: 1 });
  });

  // 1v1 every 2 hours
  const onevoneTimes = ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM'];
  onevoneTimes.forEach((t) => {
    slots.push({ time: t, mode: '1v1 One Tap', type: '1v1', players: 2, prize: 20, entry: 1 });
  });

  return slots.sort((a, b) => {
    const parseTime = (t: string) => {
      const [time, period] = t.split(' ');
      const [h, m] = time.split(':').map(Number);
      let hour = h;
      if (period === 'PM' && h !== 12) hour += 12;
      if (period === 'AM' && h === 12) hour = 0;
      return hour * 60 + m;
    };
    return parseTime(a.time) - parseTime(b.time);
  });
}

export default function TournamentList() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [filter, setFilter] = useState<MatchType>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'db' | 'schedule'>('schedule');
  const schedule = generateDailySchedule();

  useEffect(() => {
    async function fetchData() {
      let query = supabase.from('tournaments').select('*').order('start_time', { ascending: true });
      if (filter !== 'all' && filter !== 'clash_squad' && filter !== '1v1') {
        query = query.eq('game_mode', filter.charAt(0).toUpperCase() + filter.slice(1));
      }
      const { data } = await query;
      setTournaments(data || []);
      setLoading(false);
    }
    fetchData();
  }, [filter]);

  const filtered = tournaments.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.game_mode.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSchedule = filter === 'all' ? schedule : schedule.filter((s) => s.type === filter);

  const filters: { key: MatchType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'solo', label: 'Solo' },
    { key: 'duo', label: 'Duo' },
    { key: 'squad', label: 'Squad' },
    { key: 'clash_squad', label: 'Clash Squad' },
    { key: '1v1', label: '1v1' },
  ];

  const getModeIcon = (mode: string) => {
    if (mode.includes('1v1')) return <Target size={14} className="text-red-400" />;
    if (mode.includes('Clash')) return <Shield size={14} className="text-blue-400" />;
    if (mode === 'Solo') return <Swords size={14} className="text-ax-orange-light" />;
    if (mode === 'Duo') return <Users size={14} className="text-purple-400" />;
    return <Users size={14} className="text-green-400" />;
  };

  return (
    <div className="space-y-5 page-enter">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-5" style={{
        background: 'linear-gradient(135deg, rgba(139, 0, 0, 0.2) 0%, rgba(255, 69, 0, 0.15) 50%, rgba(10, 10, 15, 0.8) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.2)',
      }}>
        <div className="absolute inset-0 opacity-15" style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }} />
        <div className="relative z-10">
          <h2 className="text-xl font-gaming font-black text-white tracking-wide">TOURNAMENT SCHEDULE</h2>
          <p className="text-sm text-ax-muted mt-1 font-medium">Daily matches from 10:00 AM to 10:00 PM</p>
        </div>
      </div>

      {/* Tab Switch */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('schedule')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-gaming font-bold tracking-wider uppercase transition-all ${
            activeTab === 'schedule'
              ? 'text-white'
              : 'bg-ax-card border border-ax-border text-ax-muted'
          }`}
          style={activeTab === 'schedule' ? {
            background: 'linear-gradient(135deg, #FF4500, #DC2626)',
            boxShadow: '0 4px 16px rgba(255, 69, 0, 0.3)',
          } : {}}
        >
          <Calendar size={14} className="inline mr-1.5 -mt-0.5" />
          Daily Schedule
        </button>
        <button
          onClick={() => setActiveTab('db')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-gaming font-bold tracking-wider uppercase transition-all ${
            activeTab === 'db'
              ? 'text-white'
              : 'bg-ax-card border border-ax-border text-ax-muted'
          }`}
          style={activeTab === 'db' ? {
            background: 'linear-gradient(135deg, #FF4500, #DC2626)',
            boxShadow: '0 4px 16px rgba(255, 69, 0, 0.3)',
          } : {}}
        >
          <Trophy size={14} className="inline mr-1.5 -mt-0.5" />
          All Tournaments
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 group">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ax-orange/60 group-focus-within:text-ax-orange-light transition-colors" />
          <input
            type="text"
            placeholder="Search matches..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ax-input pl-11 text-sm"
          />
        </div>
        <button className="p-3 ax-card ax-card-glow hover:border-ax-orange/40 transition-colors">
          <SlidersHorizontal size={16} className="text-ax-muted" />
        </button>
      </div>

      {/* Mode Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-xl text-[11px] font-gaming font-bold whitespace-nowrap tracking-wider uppercase transition-all duration-300 ${
              filter === f.key
                ? 'text-white'
                : 'bg-ax-card border border-ax-border text-ax-muted hover:text-ax-text'
            }`}
            style={filter === f.key ? {
              background: 'linear-gradient(135deg, #FF4500, #DC2626)',
              boxShadow: '0 4px 16px rgba(255, 69, 0, 0.3)',
            } : {}}
          >
            {f.label}
          </button>
        ))}
      </div>

      {activeTab === 'schedule' ? (
        <div className="space-y-2">
          {filteredSchedule.length === 0 ? (
            <div className="ax-card p-8 text-center text-ax-muted">
              <Calendar size={40} className="mx-auto mb-3 opacity-50" />
              <p>No matches found for this filter</p>
            </div>
          ) : (
            filteredSchedule.map((slot, i) => (
              <div key={i} className="ax-card ax-card-glow p-4 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{
                      background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.1), rgba(220, 38, 38, 0.08))',
                      border: '1px solid rgba(255, 69, 0, 0.15)',
                    }}>
                      {getModeIcon(slot.mode)}
                    </div>
                    <div>
                      <h4 className="font-gaming font-bold text-white text-sm tracking-wide">{slot.mode}</h4>
                      <p className="text-[11px] text-ax-muted flex items-center gap-1 mt-0.5">
                        <Clock size={11} /> {slot.time}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-gaming font-bold text-ax-orange-light">₹{slot.prize}</p>
                    <p className="text-[10px] text-ax-muted">{slot.players} players</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="ax-card p-4 animate-pulse">
                  <div className="h-4 bg-ax-border rounded w-3/4 mb-2" />
                  <div className="h-3 bg-ax-border rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="ax-card p-8 text-center text-ax-muted">
              <Trophy size={40} className="mx-auto mb-3 opacity-50" />
              <p>No tournaments found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((t) => (
                <Link
                  key={t.id}
                  to={`/tournament/${t.id}`}
                  className="ax-card ax-card-glow p-4 block group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-gaming font-bold text-white text-sm tracking-wide group-hover:text-ax-orange-light transition-colors">{t.title}</h4>
                      <p className="text-xs text-ax-muted mt-1 font-medium">{t.game_mode}</p>
                    </div>
                    <span className={`text-[10px] font-gaming font-bold px-2.5 py-1 rounded-full ml-2 tracking-wider uppercase ${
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
        </>
      )}
    </div>
  );
}
