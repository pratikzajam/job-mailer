import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  History as HistoryIcon,
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Building2,
  Mail,
  Filter,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import api from '@/lib/axios';
import type { SentEmail, PaginatedResponse } from '@/types';
import { Card, Button, Modal, Badge, Spinner } from '@/components/ui';
import { formatDateTime } from '@/lib/utils';

export const History: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal state for viewing details
  const [selectedEmail, setSelectedEmail] = useState<SentEmail | null>(null);

  // Fetch history
  const { data, isLoading } = useQuery<PaginatedResponse<SentEmail>>({
    queryKey: ['history', page, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
      });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const { data } = await api.get(`/emails/history?${params.toString()}`);
      return data;
    },
    refetchInterval: 15000,
  });

  // Retry mutation
  const retryMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post(`/emails/retry/${id}`);
      return data;
    },
    onSuccess: () => {
      toast.success('Retried email dispatch!');
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Retry failed');
    },
  });

  const getStatusBadge = (status: SentEmail['status']) => {
    switch (status) {
      case 'sent':
        return (
          <Badge variant="success" className="gap-1 font-semibold px-3 py-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Sent
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="error" className="gap-1 font-semibold px-3 py-1">
            <XCircle className="w-3.5 h-3.5 text-rose-400" /> Failed
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="warning" className="gap-1 font-semibold px-3 py-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Pending
          </Badge>
        );
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900/60 p-6 md:p-8 border border-purple-500/30 shadow-2xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-purple-300 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Outreach Telemetry Log</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <HistoryIcon className="w-8 h-8 text-purple-400" />
              Outbox & Sent History
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Track every job application dispatched through your Google OAuth pipeline. Review email copy, diagnose delivery errors, and instantly retry failed messages.
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="p-5 bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl rounded-3xl flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by recipient name, email, company, or subject line..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl border border-slate-700 bg-slate-950/90 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all"
          />
        </div>
        <div className="w-full sm:w-60 relative">
          <Filter className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl border border-slate-700 bg-slate-950/90 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="sent">Sent Successfully</option>
            <option value="failed">Failed Delivery</option>
            <option value="pending">Pending Queue</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <div className="rounded-3xl bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl overflow-hidden">
        {isLoading ? (
          <Spinner size="xl" className="my-20" />
        ) : !data || data.data.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mx-auto mb-4">
              <HistoryIcon className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg text-white">No email records found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
              You haven't dispatched any applications matching your current search or status filters yet.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 bg-slate-900/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-4 px-6">Recipient / Company</th>
                    <th className="py-4 px-6">Subject Line</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Sent Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {data.data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="py-4 px-6">
                        <div className="font-bold text-white group-hover:text-purple-300 transition-colors flex items-center gap-1.5 text-base">
                          {item.recipientName}
                        </div>
                        <div className="text-xs text-slate-300 flex items-center gap-1.5 mt-1 font-mono">
                          <Mail className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          {item.recipientEmail}
                        </div>
                        <div className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mt-1">
                          <Building2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          {item.company}
                        </div>
                      </td>
                      <td className="py-4 px-6 max-w-sm">
                        <p className="font-semibold text-slate-200 truncate text-sm">{item.subject}</p>
                        {item.errorMessage && (
                          <p className="text-xs text-rose-400 flex items-center gap-1.5 mt-1.5 font-medium bg-rose-950/40 px-2.5 py-1 rounded-lg border border-rose-500/20 inline-flex max-w-full">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                            <span className="truncate">{item.errorMessage}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-6">{getStatusBadge(item.status)}</td>
                      <td className="py-4 px-6 text-xs text-slate-300 font-mono">
                        {item.sentAt ? formatDateTime(item.sentAt) : formatDateTime(item.createdAt)}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedEmail(item)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                          className="bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-700"
                        >
                          View
                        </Button>
                        {item.status === 'failed' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => retryMutation.mutate(item.id)}
                            isLoading={retryMutation.isPending}
                            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                          >
                            Retry
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.lastPage > 1 && (
              <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium">
                  Showing page <span className="text-white font-bold">{data.page}</span> of <span className="text-white font-bold">{data.lastPage}</span> ({data.total} total records)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page >= data.lastPage}
                    onClick={() => setPage((p) => Math.min(data.lastPage, p + 1))}
                    className="bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* View Email Modal */}
      <Modal
        isOpen={!!selectedEmail}
        onClose={() => setSelectedEmail(null)}
        title="Email Dispatch Details"
        maxWidth="2xl"
      >
        {selectedEmail && (
          <div className="space-y-6 text-sm">
            {/* Header Info */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recipient</span>
                <p className="font-bold text-white mt-1 text-base">{selectedEmail.recipientName}</p>
                <p className="text-xs text-purple-300 font-mono mt-0.5">{selectedEmail.recipientEmail}</p>
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Company</span>
                <p className="font-bold text-white mt-1 text-base flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-purple-400" />
                  {selectedEmail.company}
                </p>
                <div className="mt-1">{getStatusBadge(selectedEmail.status)}</div>
              </div>
            </div>

            {/* Error Message */}
            {selectedEmail.errorMessage && (
              <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
                <span className="font-bold block mb-1 flex items-center gap-1.5 text-rose-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Dispatch Error Diagnostics
                </span>
                {selectedEmail.errorMessage}
              </div>
            )}

            {/* Subject */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subject Line</span>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 font-semibold text-white">
                {selectedEmail.subject}
              </div>
            </div>

            {/* Body Preview */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Message Body Preview</span>
              <div
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 max-h-80 overflow-y-auto prose prose-invert max-w-none text-slate-300 leading-relaxed font-sans"
                dangerouslySetInnerHTML={{ __html: selectedEmail.body }}
              />
            </div>

            {/* Timestamps */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-800/80 text-xs text-slate-400 font-mono">
              <span>Created: {formatDateTime(selectedEmail.createdAt)}</span>
              {selectedEmail.sentAt && <span>Sent: {formatDateTime(selectedEmail.sentAt)}</span>}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-2">
              {selectedEmail.status === 'failed' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    retryMutation.mutate(selectedEmail.id);
                    setSelectedEmail(null);
                  }}
                  leftIcon={<RefreshCw className="w-4 h-4" />}
                >
                  Retry Dispatch
                </Button>
              )}
              <Button variant="outline" onClick={() => setSelectedEmail(null)} className="bg-slate-900/80 border-slate-700">
                Close Window
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
