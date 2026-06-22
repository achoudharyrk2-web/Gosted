import { ReactNode } from 'react';

interface FireButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}

export default function FireButton({ children, onClick, disabled, className = '', type = 'button' }: FireButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`relative group overflow-hidden ${className}`}
    >
      {/* Fire glow layers */}
      <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-600/30 via-red-600/20 to-orange-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
      <span className="absolute -inset-1 rounded-xl bg-gradient-to-r from-orange-500/20 via-red-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-lg" />

      {/* Button content */}
      <span className="relative ax-btn-primary block">
        {children}
      </span>

      {/* Fire particles */}
      <span className="absolute bottom-0 left-1/4 w-1 h-1 bg-orange-400 rounded-full opacity-0 group-hover:opacity-100 animate-bounce" style={{ animationDelay: '0s', animationDuration: '0.6s' }} />
      <span className="absolute bottom-0 left-1/2 w-0.5 h-0.5 bg-red-400 rounded-full opacity-0 group-hover:opacity-100 animate-bounce" style={{ animationDelay: '0.1s', animationDuration: '0.7s' }} />
      <span className="absolute bottom-0 left-3/4 w-1 h-1 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 animate-bounce" style={{ animationDelay: '0.2s', animationDuration: '0.5s' }} />
    </button>
  );
}
