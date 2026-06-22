import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, type Notification } from '../lib/supabase';
import { Bell, Trophy, Wallet, Info, CheckCircle2, Zap } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!user) { setLoading(false); return; }
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setNotifications(data || []);
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'tournament': return <Trophy size={18} className="text-ax-orange-light" />;
      case 'wallet': return <Wallet size={18} className="text-green-400" />;
      default: return <Info size={18} className="text-blue-400" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'tournament': return 'rgba(255, 69, 0, 0.1)';
      case 'wallet': return 'rgba(34, 197, 94, 0.1)';
      default: return 'rgba(59, 130, 246, 0.1)';
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 page-enter">
        {[1, 2, 3].map((i) => (
          <div key={i} className="ax-card p-4 animate-pulse">
            <div className="h-4 bg-ax-border rounded w-3/4 mb-2" />
            <div className="h-3 bg-ax-border rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ax-card p-8 text-center text-ax-muted page-enter">
        <Bell size={40} className="mx-auto mb-3 opacity-50" />
        <p>Please log in to view notifications</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-ax-orange-light glow-icon" />
          <h2 className="text-base font-gaming font-bold text-white tracking-wide">NOTIFICATIONS</h2>
        </div>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={async () => {
              if (!user) return;
              await supabase.from('notifications').update({ read: true }).eq('user_id', user.id);
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            }}
            className="text-[11px] font-gaming font-bold text-ax-orange-light hover:text-ax-orange transition-colors tracking-wider"
          >
            MARK ALL READ
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="ax-card p-8 text-center text-ax-muted">
          <Bell size={40} className="mx-auto mb-3 opacity-50" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => markRead(n.id)}
              className={`w-full text-left ax-card ax-card-glow p-4 transition-all duration-300 ${
                !n.read ? 'border-l-[3px] border-l-ax-orange' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ background: getIconBg(n.type) }}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-gaming font-bold text-white">{n.title}</h4>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-ax-orange animate-pulse shrink-0" />}
                  </div>
                  <p className="text-sm text-ax-muted mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-ax-muted/50 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                </div>
                {n.read && <CheckCircle2 size={16} className="text-ax-muted/30 shrink-0 mt-1" />}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
