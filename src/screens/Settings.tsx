import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  User, Lock, Bell, LogOut, MessageCircle, ChevronRight, Shield, X, AlertTriangle
} from 'lucide-react';

export default function Settings() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleLogout = async () => {
    await signOut();
    setShowLogoutConfirm(false);
    navigate('/');
  };

  const settingsItems = [
    { icon: User, label: 'Edit Profile', action: () => navigate('/profile'), showArrow: true },
    { icon: Lock, label: 'Change Password', action: () => {}, showArrow: true },
    { icon: Bell, label: 'Notifications', action: null, toggle: true, value: notifications, onToggle: () => setNotifications(!notifications) },
    { icon: MessageCircle, label: 'Contact Support', action: () => {}, showArrow: true },
    { icon: Shield, label: 'Privacy Policy', action: () => {}, showArrow: true },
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
        <h2 className="text-xl font-gaming font-black text-white tracking-wide relative z-10">SETTINGS</h2>
        <p className="text-sm text-ax-muted mt-1 font-medium relative z-10">Manage your account preferences</p>
      </div>

      {/* Settings List */}
      <div className="ax-card ax-card-glow p-2 space-y-1">
        {settingsItems.map((item, i) => (
          <button
            key={i}
            onClick={item.action || undefined}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl hover:bg-white/5 transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{
              background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.1), rgba(220, 38, 38, 0.08))',
              border: '1px solid rgba(255, 69, 0, 0.15)',
            }}>
              <item.icon size={16} className="text-ax-orange-light" />
            </div>
            <span className="flex-1 text-sm text-white font-medium">{item.label}</span>
            {item.toggle ? (
              <button
                onClick={(e) => { e.stopPropagation(); item.onToggle?.(); }}
                className={`w-11 h-6 rounded-full transition-colors relative ${notifications ? 'bg-ax-orange' : 'bg-ax-border'}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${notifications ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            ) : item.showArrow ? (
              <ChevronRight size={16} className="text-ax-muted" />
            ) : null}
          </button>
        ))}
      </div>

      {/* App Version */}
      <div className="text-center">
        <p className="text-[11px] text-ax-muted/60 font-gaming tracking-wider">ArenaX v1.0.0</p>
      </div>

      {/* Logout Button */}
      {user && (
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full relative group overflow-hidden"
        >
          <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-600/20 via-red-600/10 to-red-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
          <span className="relative flex items-center justify-center gap-2 py-3.5 rounded-xl font-gaming font-bold text-sm tracking-wider text-red-400" style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
          }}>
            <LogOut size={18} />
            LOGOUT
          </span>
        </button>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="ax-card ax-card-glow p-6 w-full max-w-sm relative">
            <button onClick={() => setShowLogoutConfirm(false)} className="absolute top-3 right-3 text-ax-muted hover:text-white">
              <X size={18} />
            </button>
            <div className="text-center">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
              }}>
                <AlertTriangle size={24} className="text-red-400" />
              </div>
              <h3 className="text-lg font-gaming font-bold text-white mb-2">Logout?</h3>
              <p className="text-sm text-ax-muted mb-6">Are you sure you want to logout?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 ax-btn-outline py-3 text-xs"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 relative group overflow-hidden"
                >
                  <span className="relative py-3 block text-center text-xs font-gaming font-bold text-white rounded-xl" style={{
                    background: 'linear-gradient(135deg, #DC2626, #991B1B)',
                  }}>
                    YES, LOGOUT
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
