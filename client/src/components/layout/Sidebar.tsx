import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  FileBadge,
  Send,
  History,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const navItems = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Recruiters', to: '/recruiters', icon: Users },
    { name: 'Templates', to: '/templates', icon: FileText },
    { name: 'Resumes', to: '/resumes', icon: FileBadge },
    { name: 'Compose Email', to: '/compose', icon: Send, highlight: true },
    { name: 'Sent History', to: '/history', icon: History },
    { name: 'Settings', to: '/settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full w-full bg-[#0f111d]/95 backdrop-blur-xl border-r border-slate-800/80 py-6 px-4">
      {/* Mobile Header */}
      <div className="flex items-center justify-between px-3 mb-6 md:hidden">
        <span className="text-lg font-bold text-slate-100">Navigation</span>
        <button
          onClick={onCloseMobile}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-1.5 flex-1">
        <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
          Main Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 group relative',
                  isActive
                    ? item.highlight
                      ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 text-white shadow-lg shadow-purple-500/30 font-bold border border-purple-400/30'
                      : 'bg-gradient-to-r from-purple-900/60 to-indigo-900/60 text-purple-200 font-bold border border-purple-500/30 shadow-md shadow-purple-900/20'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent font-medium',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      'w-5 h-5 transition-transform duration-200 group-hover:scale-110 shrink-0',
                      isActive ? 'text-current' : 'text-slate-400 group-hover:text-slate-300',
                    )}
                  />
                  <span>{item.name}</span>
                  {item.highlight && !isActive && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-pink-500 animate-pulse shadow-sm shadow-pink-500" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-800/80">
        <div className="rounded-xl bg-gradient-to-br from-purple-900/30 via-indigo-900/20 to-slate-900/40 p-4 border border-purple-500/20 shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs font-bold text-slate-200">Personal Gmail Sender</p>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Automating outreach directly through official OAuth API.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 min-w-[16rem] max-w-[16rem] shrink-0 h-[calc(100vh-4rem)] sticky top-16 z-20 overflow-y-auto bg-[#0f111d] border-r border-slate-800/80 scrollbar-thin scrollbar-thumb-slate-700/40 scrollbar-track-transparent">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[80vw] h-full z-10 overflow-y-auto bg-[#0f111d] shadow-2xl animate-slide-in-left">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
