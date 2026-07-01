import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Settings as SettingsIcon,
  Save,
  Clock,
  User,
  FileText,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import api from '@/lib/axios';
import type { Settings as SettingsType, Template, Resume } from '@/types';
import { Card, Button, Input, Spinner } from '@/components/ui';

export const Settings: React.FC = () => {
  const queryClient = useQueryClient();
  const [senderName, setSenderName] = useState('');
  const [emailDelay, setEmailDelay] = useState<number>(7);
  const [defaultTemplateId, setDefaultTemplateId] = useState('');
  const [defaultResumeId, setDefaultResumeId] = useState('');

  // Fetch settings
  const { data: settings, isLoading } = useQuery<SettingsType>({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get('/settings');
      return data;
    },
  });

  // Fetch templates for dropdown
  const { data: templates } = useQuery<Template[]>({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data } = await api.get('/templates');
      return data;
    },
  });

  // Fetch resumes for dropdown
  const { data: resumes } = useQuery<Resume[]>({
    queryKey: ['resumes'],
    queryFn: async () => {
      const { data } = await api.get('/resumes');
      return data;
    },
  });

  useEffect(() => {
    if (settings) {
      setSenderName(settings.senderName || '');
      setEmailDelay(settings.emailDelay || 7);
      setDefaultTemplateId(settings.defaultTemplateId || '');
      setDefaultResumeId(settings.defaultResumeId || '');
    }
  }, [settings]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<SettingsType>) => {
      const res = await api.patch('/settings', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Settings updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update settings');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      senderName: senderName || undefined,
      emailDelay: Number(emailDelay),
      defaultTemplateId: defaultTemplateId || undefined,
      defaultResumeId: defaultResumeId || undefined,
    });
  };

  if (isLoading) {
    return <Spinner size="xl" className="my-20" />;
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900/60 p-6 md:p-8 border border-purple-500/30 shadow-2xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-xs font-bold text-purple-300 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>System & Dispatch Configuration</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <SettingsIcon className="w-8 h-8 text-purple-400" />
              Application Settings
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Configure default email pacing, sender display name overrides, and preferred template/resume attachments for your automated job applications.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sender Identity */}
        <Card className="p-6 bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl rounded-3xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Sender Identity</h2>
              <p className="text-xs text-slate-400">Customize how your name appears in recruiter inboxes</p>
            </div>
          </div>

          <Input
            label="Sender Display Name (Optional)"
            placeholder="e.g. Pratik Zajam | Senior Full-Stack Engineer"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            helperText="If left blank, your Google profile name will be used automatically."
          />
        </Card>

        {/* Pacing & Rate Limits */}
        <Card className="p-6 bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl rounded-3xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Dispatch Pacing & Safety</h2>
              <p className="text-xs text-slate-400">Control time interval between automated outgoing emails</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm font-bold text-slate-200 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
              <span>Default Delay Between Emails:</span>
              <span className="text-purple-400 font-extrabold text-base">{emailDelay} seconds</span>
            </div>
            <input
              type="range"
              min="3"
              max="60"
              value={emailDelay}
              onChange={(e) => setEmailDelay(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[11px] font-semibold text-slate-400 px-1">
              <span>Fast (3s min)</span>
              <span className="text-purple-300">Recommended (7s - 15s)</span>
              <span>Cautious (60s max)</span>
            </div>
            <p className="text-xs text-slate-400 pt-1 leading-relaxed">
              Pacing prevents Google security algorithms from flagging your personal Gmail account as automated spam when emailing multiple recruiters.
            </p>
          </div>
        </Card>

        {/* Default Selections */}
        <Card className="p-6 bg-[#0e1222]/95 border border-slate-800/80 shadow-xl backdrop-blur-xl rounded-3xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Default Template & Resume</h2>
              <p className="text-xs text-slate-400">Pre-select these items whenever you open the Compose screen</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-200">
                Default Email Template
              </label>
              <select
                value={defaultTemplateId}
                onChange={(e) => setDefaultTemplateId(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all cursor-pointer"
              >
                <option value="">-- No Default Template --</option>
                {templates?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-200">
                Default Resume Attachment
              </label>
              <select
                value={defaultResumeId}
                onChange={(e) => setDefaultResumeId(e.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all cursor-pointer"
              >
                <option value="">-- No Default Resume --</option>
                {resumes?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.originalName})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Security Notice */}
        <div className="p-5 rounded-3xl bg-purple-950/20 border border-purple-500/20 flex items-start gap-4 text-xs text-slate-300">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="leading-relaxed">
            <span className="font-bold text-white text-sm block mb-1">Privacy & Security Guarantee</span>
            All OAuth tokens and recruiter contact lists are encrypted and stored locally in your PostgreSQL database at <code className="bg-slate-900 px-1.5 py-0.5 rounded text-purple-300 border border-slate-800">localhost:5432</code>.
            JobMailer interacts solely with official Google Gmail API servers via OAuth 2.0.
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg" isLoading={updateMutation.isPending} leftIcon={<Save className="w-5 h-5" />} className="px-8 shadow-xl shadow-purple-500/20">
            Save All Settings
          </Button>
        </div>
      </form>
    </div>
  );
};
