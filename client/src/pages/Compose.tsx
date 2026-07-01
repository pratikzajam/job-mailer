import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Send,
  Users,
  FileText,
  FileBadge,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Search,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import api from '@/lib/axios';
import type {
  Recruiter,
  Template,
  Resume,
  Settings,
  PaginatedResponse,
  EmailPreview,
  SendEmailResult,
} from '@/types';
import { Card, Button, Modal, Input, Badge, Spinner } from '@/components/ui';

export const Compose: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Selection states
  const [selectedRecruiterIds, setSelectedRecruiterIds] = useState<string[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [delay, setDelay] = useState<number>(7);
  const [useCustomCopy, setCustomCopy] = useState<boolean>(false);
  const [customSubject, setCustomSubject] = useState<string>('');
  const [customBody, setCustomBody] = useState<string>('');

  // Search filter for recruiters
  const [recruiterSearch, setRecruiterSearch] = useState('');

  // Modal states
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previews, setPreviews] = useState<EmailPreview[]>([]);
  const [isSendingModalOpen, setIsSendingModalOpen] = useState(false);
  const [sendResult, setSendResult] = useState<SendEmailResult | null>(null);

  // Fetch all recruiters (up to 100 for composing)
  const { data: recruitersData, isLoading: isLoadingRecruiters } = useQuery<
    PaginatedResponse<Recruiter>
  >({
    queryKey: ['allRecruitersForCompose', recruiterSearch],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '100', page: '1' });
      if (recruiterSearch) params.append('search', recruiterSearch);
      const { data } = await api.get(`/recruiters?${params.toString()}`);
      return data;
    },
  });

  // Fetch templates
  const { data: templates } = useQuery<Template[]>({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data } = await api.get('/templates');
      return data;
    },
  });

  // Fetch resumes
  const { data: resumes } = useQuery<Resume[]>({
    queryKey: ['resumes'],
    queryFn: async () => {
      const { data } = await api.get('/resumes');
      return data;
    },
  });

  // Fetch settings to set initial defaults
  const { data: settings } = useQuery<Settings>({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get('/settings');
      return data;
    },
  });

  // Apply default settings when loaded
  useEffect(() => {
    if (settings) {
      if (settings.defaultTemplateId && !selectedTemplateId) {
        setSelectedTemplateId(settings.defaultTemplateId);
      }
      if (settings.defaultResumeId && !selectedResumeId) {
        setSelectedResumeId(settings.defaultResumeId);
      }
      if (settings.emailDelay) {
        setDelay(settings.emailDelay);
      }
    }
  }, [settings]);

  // Preview mutation
  const previewMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        recruiterIds: selectedRecruiterIds,
        templateId: selectedTemplateId || undefined,
        customSubject: useCustomCopy ? customSubject : undefined,
      };
      const { data } = await api.post('/emails/preview', payload);
      return data as EmailPreview[];
    },
    onSuccess: (data) => {
      setPreviews(data);
      setIsPreviewModalOpen(true);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to generate preview');
    },
  });

  // Send mutation
  const sendMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        recruiterIds: selectedRecruiterIds,
        templateId: !useCustomCopy ? selectedTemplateId : undefined,
        resumeId: selectedResumeId || undefined,
        customSubject: useCustomCopy ? customSubject : undefined,
        customBody: useCustomCopy ? customBody : undefined,
        delay,
      };
      const { data } = await api.post('/emails/send', payload);
      return data as SendEmailResult;
    },
    onMutate: () => {
      setIsPreviewModalOpen(false);
      setSendResult(null);
      setIsSendingModalOpen(true);
    },
    onSuccess: (res) => {
      setSendResult(res);
      toast.success(`Sent ${res.sent} application(s) successfully!`);
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
    onError: (err: any) => {
      setIsSendingModalOpen(false);
      toast.error(err.response?.data?.message || 'Failed to send applications');
    },
  });

  const handleSelectAll = () => {
    if (!recruitersData) return;
    if (selectedRecruiterIds.length === recruitersData.data.length) {
      setSelectedRecruiterIds([]);
    } else {
      setSelectedRecruiterIds(recruitersData.data.map((r) => r.id));
    }
  };

  const toggleRecruiter = (id: string) => {
    setSelectedRecruiterIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handlePreview = () => {
    if (selectedRecruiterIds.length === 0) {
      toast.error('Please select at least one recruiter');
      return;
    }
    if (!useCustomCopy && !selectedTemplateId) {
      toast.error('Please select a template or switch to custom copy');
      return;
    }
    if (useCustomCopy && (!customSubject || !customBody)) {
      toast.error('Please enter both subject and body for custom copy');
      return;
    }
    previewMutation.mutate();
  };

  const handleSend = () => {
    sendMutation.mutate();
  };

  const selectedTemplateObj = templates?.find((t) => t.id === selectedTemplateId);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl font-bold text-text-hi flex items-center gap-2.5">
          <Send className="w-7 h-7 text-accent" />
          Compose
        </h1>
        <p className="text-sm text-text-dim mt-1">
          Select recipients, choose a template and resume, then review and send.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recruiter Selection (Span 2) */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5 border border-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-bold text-text-hi">
                  1. Select Recipients
                </h2>
                <Badge variant="default" size="sm">
                  {selectedRecruiterIds.length} selected
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs font-semibold text-accent hover:underline px-2 py-1"
                >
                  {recruitersData && selectedRecruiterIds.length === recruitersData.data.length
                    ? 'Deselect All'
                    : 'Select All'}
                </button>
              </div>
            </div>

            {/* Search filter inside recruiter box */}
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" />
              <input
                type="text"
                placeholder="Search recruiters by name, company, or position..."
                value={recruiterSearch}
                onChange={(e) => setRecruiterSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-border bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </div>

            {/* Recruiter List / Table */}
            {isLoadingRecruiters ? (
              <Spinner size="lg" className="my-12" />
            ) : !recruitersData || recruitersData.data.length === 0 ? (
              <div className="p-8 text-center text-text-dim border rounded-xl border-dashed border-border">
                <p className="text-sm font-medium">No recruiters found</p>
                <p className="text-xs text-text-dim mt-1">Add contacts in the Recruiters page first.</p>
              </div>
            ) : (
              <div className="max-h-[450px] overflow-y-auto border border-border rounded-xl divide-y divide-border">
                {recruitersData.data.map((r) => {
                  const isSelected = selectedRecruiterIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      onClick={() => toggleRecruiter(r.id)}
                      className={`flex items-center justify-between p-3.5 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-accent-dim'
                          : 'hover:bg-surface-raised'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // Handled by div click
                          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text-hi truncate">
                            {r.name} <span className="text-xs font-normal text-text-dim">&bull; {r.email}</span>
                          </p>
                          <p className="text-xs text-accent font-medium truncate mt-0.5">
                            {r.company} <span className="text-text-dim">({r.position})</span>
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-accent shrink-0 ml-2" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Copy & Settings (Span 1) */}
        <div className="space-y-6">
          {/* Step 2: Email Template & Copy */}
          <Card className="p-5 border border-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-bold text-text-hi">2. Email Copy</h2>
              </div>
              <button
                type="button"
                onClick={() => setCustomCopy(!useCustomCopy)}
                className="text-xs font-semibold text-accent hover:underline"
              >
                {useCustomCopy ? 'Use Saved Template' : 'Write Custom Copy'}
              </button>
            </div>

            {!useCustomCopy ? (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-text">
                  Select Template *
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text-hi focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <option value="">-- Choose a Template --</option>
                  {templates?.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} {t.isDefault ? '(Default)' : ''}
                    </option>
                  ))}
                </select>

                {selectedTemplateObj && (
                  <div className="p-3 rounded-lg bg-surface-raised border border-border text-xs space-y-1">
                    <p className="font-semibold text-text">Subject Preview:</p>
                    <p className="text-text-dim font-mono text-[11px]">
                      {selectedTemplateObj.subject}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 animate-fade-in">
                <Input
                  label="Custom Subject *"
                  placeholder="e.g. Application for {{position}} at {{company}}"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                />
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-text">
                    Custom Body *
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Hi {{name}}, I came across the {{position}} role at {{company}}..."
                    value={customBody}
                    onChange={(e) => setCustomBody(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text-hi font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                </div>
              </div>
            )}
          </Card>

          {/* Step 3: Resume Attachment */}
          <Card className="p-5 border border-border space-y-4">
            <div className="flex items-center gap-2">
              <FileBadge className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-bold text-text-hi">3. Resume</h2>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-text">
                Attach Resume (Optional)
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-text-hi focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="">-- No Attachment --</option>
                {resumes?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.originalName}) {r.isDefault ? '★' : ''}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          {/* Step 4: Send Controls */}
          <Card className="p-5 border border-border space-y-4 bg-surface-raised">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-warning" />
              <h2 className="text-lg font-bold text-text-hi">4. Send</h2>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-text">Delay Between Emails:</span>
                <span className="text-accent font-bold font-mono">{delay}s</span>
              </div>
              <input
                type="range"
                min="3"
                max="60"
                value={delay}
                onChange={(e) => setDelay(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
              <p className="text-[11px] text-text-dim">
                Pacing prevents rate-limits and simulates natural sending.
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <Button
                variant="outline"
                size="lg"
                onClick={handlePreview}
                isLoading={previewMutation.isPending}
                leftIcon={<Eye className="w-4 h-4" />}
                className="w-full font-semibold"
              >
                Preview ({selectedRecruiterIds.length})
              </Button>

              <Button
                size="lg"
                onClick={handleSend}
                disabled={selectedRecruiterIds.length === 0}
                leftIcon={<Send className="w-4 h-4" />}
                className="w-full font-bold py-3.5"
              >
                Send {selectedRecruiterIds.length > 0 ? `${selectedRecruiterIds.length} Emails` : 'Emails'} Now
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Live Preview Modal */}
      <Modal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        title={`Preview (${previews.length} Recipient${previews.length > 1 ? 's' : ''})`}
        maxWidth="4xl"
      >
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-accent-dim border border-border-light flex items-center justify-between text-xs text-text">
            <span className="flex items-center gap-1.5 font-semibold">
              <Sparkles className="w-4 h-4 text-accent" />
              All variables ({'{name}'}, {'{company}'}, {'{position}'}) have been substituted below.
            </span>
            <Button size="sm" onClick={handleSend} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Send All
            </Button>
          </div>

          <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-1">
            {previews.map((p, idx) => (
              <Card key={idx} className="p-4 border border-border bg-surface space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div>
                    <span className="text-xs font-bold text-text-hi">To:</span>{' '}
                    <span className="text-xs font-semibold text-accent">
                      {p.recipientName} ({p.recipientEmail})
                    </span>
                  </div>
                  <Badge variant="neutral" size="sm">
                    {p.company}
                  </Badge>
                </div>
                <div>
                  <span className="text-xs font-bold text-text-hi">Subject:</span>{' '}
                  <span className="text-xs text-text font-semibold">{p.subject}</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-raised border border-border text-xs font-mono text-text whitespace-pre-wrap leading-relaxed">
                  {p.body}
                </div>
              </Card>
            ))}
          </div>

          <div className="pt-2 flex justify-end gap-3 border-t border-border">
            <Button variant="outline" onClick={() => setIsPreviewModalOpen(false)}>
              Back to Editing
            </Button>
            <Button onClick={handleSend} leftIcon={<Send className="w-4 h-4" />}>
              Send {previews.length} Email{previews.length > 1 ? 's' : ''} Now
            </Button>
          </div>
        </div>
      </Modal>

      {/* Sending Progress / Result Modal */}
      <Modal
        isOpen={isSendingModalOpen}
        onClose={() => {
          if (sendResult) {
            setIsSendingModalOpen(false);
            navigate('/history');
          }
        }}
        title="Sending"
      >
        <div className="py-6 text-center space-y-6">
          {!sendResult ? (
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-14 h-14 animate-spin text-accent" />
              <div>
                <h3 className="text-lg font-bold text-text-hi">
                  Sending {selectedRecruiterIds.length} Email(s)...
                </h3>
                <p className="text-xs text-text-dim mt-1 max-w-sm mx-auto">
                  Please do not close this tab. Pacing each email by <span className="font-mono">{delay}s</span> through your Gmail account.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto border border-success/20">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-text-hi">
                  Done! 🎉
                </h3>
                <p className="text-xs text-text-dim mt-1">
                  All emails have been processed.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-center">
                  <p className="text-2xl font-bold text-success font-mono">{sendResult.sent}</p>
                  <p className="text-[11px] text-success font-semibold">Sent</p>
                </div>
                <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-center">
                  <p className="text-2xl font-bold text-error font-mono">{sendResult.failed}</p>
                  <p className="text-[11px] text-error font-semibold">Failed</p>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <Button onClick={() => navigate('/history')} rightIcon={<ArrowRight className="w-4 h-4" />}>
                  View History
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
