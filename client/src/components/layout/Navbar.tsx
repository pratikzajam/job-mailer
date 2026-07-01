import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, Mail, Sparkles, Menu } from 'lucide-react';
import { Button } from '@/components/ui';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenMobileMenu }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-[#0f111d]/90 backdrop-blur-xl px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 md:hidden focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-indigo-600 to-pink-500 shadow-lg shadow-purple-500/25 text-white">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                JobMailer
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30 shadow-sm shadow-purple-500/10">
                <Sparkles className="w-2.5 h-2.5 text-purple-400" /> PRO
              </span>
            </div>
          </div>
        </div>
      </div>

      {user && (
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 shadow-sm shadow-emerald-500/5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Gmail API Active</span>
          </div>

          <div className="hidden sm:flex items-center gap-3 bg-slate-900/80 border border-slate-800 rounded-full py-1.5 px-3 shadow-inner">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full object-cover border border-purple-500/40 shadow" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
            <div className="flex flex-col text-left overflow-hidden">
              <span className="text-xs font-bold text-slate-200 leading-tight truncate">
                {user.name}
              </span>
              <span className="text-[10px] text-slate-400 leading-tight truncate">
                {user.email}
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl"
            leftIcon={<LogOut className="w-4 h-4" />}
          >
            <span className="hidden md:inline">Sign out</span>
            <span className="md:hidden">Logout</span>
          </Button>
        </div>
      )}
    </header>
  );
};
