import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { RotateCcw, Coins, Clock, Sparkles, Trophy } from 'lucide-react';

const PRIZES = [
  { label: '₹5', value: 5, color: '#22C55E', type: 'cash' },
  { label: 'Try Again', value: 0, color: '#6B7280', type: 'retry' },
  { label: '₹10', value: 10, color: '#3B82F6', type: 'cash' },
  { label: 'Bonus Coins', value: 0, color: '#F59E0B', type: 'coins' },
  { label: '₹20', value: 20, color: '#8B5CF6', type: 'cash' },
  { label: 'Try Again', value: 0, color: '#6B7280', type: 'retry' },
  { label: '₹50', value: 50, color: '#EC4899', type: 'cash' },
  { label: '₹100', value: 100, color: '#FF4500', type: 'cash' },
];

const SEGMENT_ANGLE = 360 / PRIZES.length;

export default function SpinWin() {
  const { user } = useAuth();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<{ label: string; value: number; type: string } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [canSpin, setCanSpin] = useState(true);
  const [nextSpinTime, setNextSpinTime] = useState<string>('');
  const [totalWinnings, setTotalWinnings] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function checkSpinStatus() {
      if (!user) return;
      const { data } = await supabase.from('daily_spins').select('*').eq('user_id', user.id).single();
      if (data) {
        setTotalWinnings(data.total_winnings);
        const lastDate = data.last_spin_date ? new Date(data.last_spin_date) : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (lastDate) {
          lastDate.setHours(0, 0, 0, 0);
          if (lastDate.getTime() >= today.getTime()) {
            setCanSpin(false);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const diff = tomorrow.getTime() - Date.now();
            setNextSpinTime(formatTime(diff));
          }
        }
      }
    }
    checkSpinStatus();
  }, [user]);

  useEffect(() => {
    if (!canSpin && nextSpinTime) {
      const interval = setInterval(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const diff = tomorrow.getTime() - Date.now();
        if (diff <= 0) {
          setCanSpin(true);
          setNextSpinTime('');
          clearInterval(interval);
        } else {
          setNextSpinTime(formatTime(diff));
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [canSpin, nextSpinTime]);

  function formatTime(ms: number) {
    const hours = Math.floor(ms / 3600000);
    const mins = Math.floor((ms % 3600000) / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${hours}h ${mins}m ${secs}s`;
  }

  const handleSpin = useCallback(async () => {
    if (spinning || !canSpin || !user) return;
    setSpinning(true);
    setShowResult(false);

    const winningIndex = Math.floor(Math.random() * PRIZES.length);
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const targetRotation = rotation + extraSpins * 360 + (360 - winningIndex * SEGMENT_ANGLE - SEGMENT_ANGLE / 2);

    setRotation(targetRotation);

    setTimeout(async () => {
      setSpinning(false);
      const prize = PRIZES[winningIndex];
      setResult(prize);
      setShowResult(true);

      if (prize.value > 0) {
        setTotalWinnings((prev) => prev + prize.value);
        await supabase.from('daily_spins').upsert({
          user_id: user.id,
          last_spin_date: new Date().toISOString().split('T')[0],
          spins_used_today: 1,
          total_winnings: totalWinnings + prize.value,
        }, { onConflict: 'user_id' });

        // Add to wallet
        const { data: wallet } = await supabase.from('wallets').select('balance').eq('user_id', user.id).single();
        if (wallet) {
          await supabase.from('wallets').update({ balance: wallet.balance + prize.value }).eq('user_id', user.id);
        }
      } else {
        await supabase.from('daily_spins').upsert({
          user_id: user.id,
          last_spin_date: new Date().toISOString().split('T')[0],
          spins_used_today: 1,
          total_winnings: totalWinnings,
        }, { onConflict: 'user_id' });
      }

      setCanSpin(false);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      setNextSpinTime(formatTime(tomorrow.getTime() - Date.now()));
    }, 4000);
  }, [spinning, canSpin, user, rotation, totalWinnings]);

  return (
    <div className="space-y-5 page-enter">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-5 text-center" style={{
        background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.15) 0%, rgba(220, 38, 38, 0.1) 50%, rgba(10, 10, 15, 0.8) 100%)',
        border: '1px solid rgba(255, 69, 0, 0.2)',
      }}>
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,69,0,0.4) 0%, transparent 70%)' }} />
        <Sparkles size={28} className="text-yellow-400 mx-auto mb-2 glow-icon" />
        <h2 className="text-xl font-gaming font-black text-white tracking-wide">DAILY SPIN & WIN</h2>
        <p className="text-sm text-ax-muted mt-1 font-medium">Spin the wheel to win cash prizes!</p>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <Coins size={14} className="text-yellow-400" />
          <span className="text-sm font-gaming font-bold text-yellow-400">Total Won: ₹{totalWinnings}</span>
        </div>
      </div>

      {/* Wheel */}
      <div className="flex flex-col items-center">
        <div className="relative w-72 h-72">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
            <div className="w-0 h-0" style={{
              borderLeft: '12px solid transparent',
              borderRight: '12px solid transparent',
              borderTop: '20px solid #FF4500',
              filter: 'drop-shadow(0 0 6px rgba(255,69,0,0.5))',
            }} />
          </div>

          {/* Wheel */}
          <div
            ref={wheelRef}
            className="w-full h-full rounded-full relative overflow-hidden"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
              boxShadow: '0 0 40px rgba(255, 69, 0, 0.2), inset 0 0 60px rgba(0,0,0,0.3)',
              border: '3px solid rgba(255, 69, 0, 0.3)',
            }}
          >
            {PRIZES.map((prize, i) => (
              <div
                key={i}
                className="absolute w-full h-full"
                style={{
                  transform: `rotate(${i * SEGMENT_ANGLE}deg)`,
                  clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos((SEGMENT_ANGLE - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((SEGMENT_ANGLE - 90) * Math.PI / 180)}%)`,
                }}
              >
                <div
                  className="w-full h-full"
                  style={{
                    background: prize.color,
                    opacity: 0.85,
                  }}
                />
              </div>
            ))}
            {/* Labels */}
            {PRIZES.map((prize, i) => {
              const angle = (i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2) * Math.PI / 180;
              const x = 50 + 32 * Math.cos(angle - Math.PI / 2);
              const y = 50 + 32 * Math.sin(angle - Math.PI / 2);
              return (
                <div
                  key={`label-${i}`}
                  className="absolute font-gaming font-bold text-white text-[10px] tracking-wider"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                    textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                  }}
                >
                  {prize.label}
                </div>
              );
            })}
            {/* Center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center z-10" style={{
              background: 'linear-gradient(135deg, #FF4500, #DC2626)',
              boxShadow: '0 0 20px rgba(255, 69, 0, 0.4)',
              border: '2px solid rgba(255,255,255,0.1)',
            }}>
              <Trophy size={24} className="text-white" />
            </div>
          </div>
        </div>

        {/* Spin Button */}
        <button
          onClick={handleSpin}
          disabled={spinning || !canSpin || !user}
          className="mt-8 relative group overflow-hidden w-48"
        >
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-600/30 via-orange-600/20 to-yellow-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
          <span className="relative py-4 block text-center font-gaming font-black text-sm tracking-widest uppercase text-white rounded-xl disabled:opacity-40" style={{
            background: canSpin
              ? 'linear-gradient(135deg, #F59E0B, #FF4500)'
              : 'linear-gradient(135deg, #374151, #1F2937)',
            boxShadow: canSpin ? '0 4px 20px rgba(245, 158, 11, 0.4), 0 0 40px rgba(255, 69, 0, 0.1)' : 'none',
          }}>
            {spinning ? (
              <span className="flex items-center justify-center gap-2">
                <RotateCcw size={18} className="animate-spin" /> SPINNING...
              </span>
            ) : !user ? (
              'LOGIN TO SPIN'
            ) : canSpin ? (
              <span className="flex items-center justify-center gap-2">
                <Sparkles size={18} /> SPIN NOW
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Clock size={18} /> COME BACK TOMORROW
              </span>
            )}
          </span>
        </button>

        {!canSpin && nextSpinTime && (
          <p className="text-xs text-ax-muted mt-3 font-gaming">
            Next free spin in: <span className="text-ax-orange-light">{nextSpinTime}</span>
          </p>
        )}
      </div>

      {/* Result Modal */}
      {showResult && result && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="ax-card ax-card-glow p-8 w-full max-w-sm text-center">
            {result.type === 'retry' ? (
              <>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(107, 114, 128, 0.1)', border: '1px solid rgba(107, 114, 128, 0.2)' }}>
                  <RotateCcw size={32} className="text-gray-400" />
                </div>
                <h3 className="text-xl font-gaming font-black text-white mb-2">Try Again!</h3>
                <p className="text-sm text-ax-muted">Better luck next time!</p>
              </>
            ) : result.type === 'coins' ? (
              <>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                  <Coins size={32} className="text-yellow-400" />
                </div>
                <h3 className="text-xl font-gaming font-black text-white mb-2">Bonus Coins!</h3>
                <p className="text-sm text-ax-muted">Added to your account</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                  <Coins size={32} className="text-green-400" />
                </div>
                <h3 className="text-xl font-gaming font-black text-white mb-2">You Won!</h3>
                <p className="text-3xl font-gaming font-black text-ax-orange-light mb-2">{result.label}</p>
                <p className="text-sm text-ax-muted">Added to your wallet automatically</p>
              </>
            )}
            <button
              onClick={() => setShowResult(false)}
              className="mt-6 w-full ax-btn-primary py-3"
            >
              AWESOME!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
