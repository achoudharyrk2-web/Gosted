import { useEffect, useState } from 'react';
import { supabase, type LeaderboardEntry } from '../lib/supabase';
import { Trophy, Medal, Crown, TrendingUp, Flame } from 'lucide-react';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('leaderboard')
        .select('*')
        .order('points', { ascending: false })
        .limit(50);
      setEntries(data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown size={20} className="text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />;
    if (rank === 2) return <Medal size={20} className="text-gray-300 drop-shadow-[0_0_6px_rgba(209,213,219,0.4)]" />;
    if (rank === 3) return <Medal size={20} className="text-amber-600 drop-shadow-[0_0_6px_rgba(217,119,6,0.4)]" />;
    return <span className="text-xs font-gaming font-bold text-ax-muted w-5 text-center">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/8 border-yellow-500/25';
    if (rank === 2) return 'bg-gray-400/8 border-gray-400/25';
    if (rank === 3) return 'bg-amber-700/8 border-amber-700/25';
    return 'bg-ax-card border-ax-border';
  };

  return (
    <div className="space-y-5 page-enter">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 text-center" style={{
        background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.12) 0%, rgba(220, 38, 38, 0.08) 50%, rgba(10, 10, 15, 0.6) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.2)',
        boxShadow: '0 8px 40px rgba(255, 69, 0, 0.1)',
      }}>
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />
        <Trophy size={36} className="text-ax-orange-light mx-auto mb-2 glow-icon" />
        <h2 className="text-xl font-gaming font-black text-white tracking-wide">GLOBAL LEADERBOARD</h2>
        <p className="text-sm text-ax-muted mt-1 font-medium">Top Free Fire warriors ranked by points</p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="ax-card p-3 animate-pulse flex items-center gap-3">
              <div className="h-5 w-5 bg-ax-border rounded" />
              <div className="h-8 w-8 bg-ax-border rounded-full" />
              <div className="h-4 bg-ax-border rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="ax-card p-8 text-center text-ax-muted">
          <TrendingUp size={40} className="mx-auto mb-3 opacity-50" />
          <p>No leaderboard data yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-300 hover:border-ax-orange/30 ${getRankBg(entry.rank)}`}
              style={entry.rank <= 3 ? {
                boxShadow: `0 4px 20px ${entry.rank === 1 ? 'rgba(250,204,21,0.1)' : entry.rank === 2 ? 'rgba(209,213,219,0.08)' : 'rgba(217,119,6,0.08)'}`,
              } : {}}
            >
              <div className="shrink-0 w-7 flex justify-center">
                {getRankIcon(entry.rank)}
              </div>
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{
                background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.1), rgba(220, 38, 38, 0.08))',
                border: '1px solid rgba(255, 69, 0, 0.15)',
              }}>
                <span className="text-xs font-gaming font-bold text-ax-orange-light">{entry.username.slice(0, 2).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-gaming font-bold text-white truncate">{entry.username}</p>
                <p className="text-[11px] text-ax-muted">{entry.wins} wins / {entry.matches} matches</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-gaming font-black text-ax-orange-light">{entry.points}</p>
                <p className="text-[10px] text-ax-muted font-gaming">PTS</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
