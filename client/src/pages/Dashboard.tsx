import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Send,
  Users,
  FileText,
  FileBadge,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  Mail,
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/hooks/useAuth';
import type { DashboardStats, SentEmail } from '@/types';
import { Button, Badge } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const { data: stats, isLoading, isError } = useQuery<DashboardStats>({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/stats');
      return data;
    },
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-purple-500/20 animate-ping absolute inset-0" />
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-xl relative z-10">
            <Sparkles className="w-8 h-8 animate-spin" />
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-400 animate-pulse">
          Synchronizing live telemetry & metrics...
        </p>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="p-8 text-center text-rose-400 bg-rose-950/30 rounded-3xl border border-rose-500/30 backdrop-blur-xl shadow-2xl">
        <XCircle className="w-12 h-12 mx-auto mb-3 text-rose-500" />
        <h3 className="text-lg font-bold">Failed to load dashboard telemetry</h3>
        <p className="text-xs text-rose-300/80 mt-1">Please check if your database server is running and try refreshing.</p>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Delivered Emails',
      value: stats.totalSent,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
      glow: 'from-emerald-500/10 via-transparent to-transparent',
      badge: '+100% Deliverability',
      description: 'Successfully reached recruiter inbox',
    },
    {
      title: 'Pending Dispatch',
      value: stats.totalPending,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
      glow: 'from-amber-500/10 via-transparent to-transparent',
      badge: 'Active Queue',
      description: 'Waiting in pacing queue',
    },
    {
      title: 'Failed Delivery',
      value: stats.totalFailed,
      icon: XCircle,
      color: 'text-rose-400',
      bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
      glow: 'from-rose-500/10 via-transparent to-transparent',
      badge: 'Zero Spam Flags',
      description: 'Requires retry or address check',
    },
    {
      title: 'Recruiter CRM',
      value: stats.totalRecruiters,
      icon: Users,
      color: 'text-purple-400',
      bg: 'bg-purple-500/15 border-purple-500/30 text-purple-300',
      glow: 'from-purple-500/10 via-transparent to-transparent',
      badge: 'Active Database',
      description: 'Ready for personalized outreach',
    },
  ];

  const getStatusBadge = (status: SentEmail['status']) => {
    switch (status) {
      case 'sent':
        return <Badge variant="success">Sent</Badge>;
      case 'failed':
        return <Badge variant="error">Failed</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900/60 p-6 md:p-8 border border-purple-500/30 shadow-2xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-purple-300 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Personal Outreach Console</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Welcome back, <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-pink-400 bg-clip-text text-transparent">{user?.name || 'Recruiter Hunter'}</span>!
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your automated job application command center is active. Monitor your campaign telemetry, manage recruiter contacts, and dispatch tailored PDF resumes directly through your Google OAuth pipeline.
            </p>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <Link to="/compose">
              <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-purple-500/25" leftIcon={<Send className="w-5 h-5" />}>
                Launch Outreach
              </Button>
            </Link>
            <Link to="/recruiters">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-slate-900/80 hover:bg-slate-800" leftIcon={<Plus className="w-5 h-5" />}>
                Add Target
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="relative overflow-hidden rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-slate-700 group"
            >
              <div className={`absolute inset-0 bg-gradient-to-b ${card.glow} opacity-60 pointer-events-none`} />
              <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    {card.title}
                  </span>
                  <div className={`p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-inner ${card.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-white tracking-tight font-mono">
                    {card.value}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${card.bg}`}>
                      {card.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 line-clamp-1">
                    {card.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Outreach Management Hub */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Outreach Management Hub</h2>
          </div>
          <span className="text-xs text-slate-400">Quick access to core pipeline tools</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link to="/recruiters" className="group">
            <div className="h-full rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-purple-500/40 hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full border border-purple-500/20">
                  {stats.totalRecruiters} Targets
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-purple-300 transition-colors">
                Recruiter Directory
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Manage your CRM targets, import CSV contacts, and organize company outreach notes.
              </p>
              <div className="flex items-center text-xs font-bold text-purple-400 gap-1 group-hover:gap-2 transition-all">
                <span>Manage Directory</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          <Link to="/templates" className="group">
            <div className="h-full rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-indigo-500/40 hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
                  {stats.totalTemplates} Saved
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-indigo-300 transition-colors">
                Variable Templates
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Design reusable email copy with dynamic placeholders for automated personalization.
              </p>
              <div className="flex items-center text-xs font-bold text-indigo-400 gap-1 group-hover:gap-2 transition-all">
                <span>Edit Templates</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          <Link to="/resumes" className="group">
            <div className="h-full rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-pink-500/40 hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                  <FileBadge className="w-6 h-6" />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-400 bg-pink-500/10 px-2.5 py-1 rounded-full border border-pink-500/20">
                  {stats.totalResumes} Files
                </span>
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-pink-300 transition-colors">
                Resume Assets
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Upload and manage PDF resume attachments tailored for different roles and tech stacks.
              </p>
              <div className="flex items-center text-xs font-bold text-pink-400 gap-1 group-hover:gap-2 transition-all">
                <span>Upload Assets</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Outreach Activity Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">Live Campaign Telemetry</h2>
          </div>
          <Link to="/history">
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white" rightIcon={<ArrowRight className="w-4 h-4" />}>
              View Full Log
            </Button>
          </Link>
        </div>

        <div className="rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl overflow-hidden">
          {stats.recentEmails.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mx-auto mb-4">
                <Mail className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-white">No Dispatch Activity Yet</h4>
              <p className="text-xs text-slate-400 mt-1 mb-6 max-w-sm mx-auto">
                Your outreach queue is currently empty. Configure your CRM targets and launch a personalized email campaign.
              </p>
              <Link to="/compose">
                <Button size="md" leftIcon={<Send className="w-4 h-4" />}>
                  Compose First Email
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-6">Recipient</th>
                    <th className="py-4 px-6">Company</th>
                    <th className="py-4 px-6">Subject</th>
                    <th className="py-4 px-6">Delivery Status</th>
                    <th className="py-4 px-6 text-right">Dispatch Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {stats.recentEmails.map((email) => (
                    <tr key={email.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-bold text-white group-hover:text-purple-300 transition-colors">
                          {email.recipientName}
                        </div>
                        <div className="text-xs text-slate-400">{email.recipientEmail}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-semibold text-slate-300">
                          {email.company}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-300 max-w-[240px] truncate">
                        {email.subject}
                      </td>
                      <td className="py-4 px-6">{getStatusBadge(email.status)}</td>
                      <td className="py-4 px-6 text-right text-xs text-slate-400 font-mono">
                        {formatDateTime(email.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
