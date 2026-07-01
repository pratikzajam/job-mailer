import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Sparkles,
  Info,
  Copy,
  Star,
} from 'lucide-react';
import api from '@/lib/axios';
import type { Template } from '@/types';
import { Card, Button, Modal, Input, Badge, Spinner } from '@/components/ui';
import { formatDate } from '@/lib/utils';

export const Templates: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  // Fetch templates
  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data } = await api.get('/templates');
      return data;
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (newTemplate: Partial<Template>) => {
      const { data } = await api.post('/templates', newTemplate);
      return data;
    },
    onSuccess: () => {
      toast.success('Template created successfully');
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create template');
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Template> }) => {
      const res = await api.patch(`/templates/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Template updated successfully');
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      closeModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update template');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/templates/${id}`);
    },
    onSuccess: () => {
      toast.success('Template deleted');
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete template');
    },
  });

  // Set Default mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/templates/${id}/set-default`);
    },
    onSuccess: () => {
      toast.success('Default template updated');
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to set default template');
    },
  });

  const openAddModal = () => {
    setEditingTemplate(null);
    setTitle('');
    setSubject('');
    setBody(
      'Hi {{name}},\n\nI hope you are having a great week! I came across the {{position}} role at {{company}} and would love to connect.\n\nWith my background in full-stack engineering and proven track record of building scalable web applications, I am confident I would make a great addition to your team at {{company}}.\n\nI have attached my resume for your review. Would you be open to a quick 15-minute chat this week?\n\nBest regards,\nPratik Zajam',
    );
    setIsModalOpen(true);
  };

  const openEditModal = (t: Template) => {
    setEditingTemplate(t);
    setTitle(t.title);
    setSubject(t.subject);
    setBody(t.body);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTemplate(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subject || !body) {
      toast.error('Please fill all fields');
      return;
    }

    const payload = { title, subject, body };
    if (editingTemplate) {
      updateMutation.mutate({ id: editingTemplate.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const insertVariable = (variable: string) => {
    setBody((prev) => `${prev} ${variable}`);
    toast.success(`Inserted ${variable}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-hi flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-accent" />
            Templates
          </h1>
          <p className="text-sm text-text-dim mt-1">
            Create reusable email templates with dynamic variables for each recruiter.
          </p>
        </div>
        <Button onClick={openAddModal} leftIcon={<Plus className="w-4 h-4" />}>
          New Template
        </Button>
      </div>

      {/* Placeholders Info Banner */}
      <Card className="p-4 bg-accent-dim border border-border-light flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-surface-raised text-accent mt-0.5 sm:mt-0 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="text-xs text-text space-y-1">
            <p className="font-semibold text-sm">Template Variables</p>
            <p>
              Include <code className="font-mono bg-surface-raised px-1.5 py-0.5 rounded font-semibold">{'{{name}}'}</code>,{' '}
              <code className="font-mono bg-surface-raised px-1.5 py-0.5 rounded font-semibold">{'{{company}}'}</code>, or{' '}
              <code className="font-mono bg-surface-raised px-1.5 py-0.5 rounded font-semibold">{'{{position}}'}</code> in your subject or body.
              They'll be replaced with each recruiter's details when sending.
            </p>
          </div>
        </div>
      </Card>

      {/* Templates Grid */}
      {isLoading ? (
        <Spinner size="xl" className="my-16" />
      ) : !templates || templates.length === 0 ? (
        <Card className="p-16 text-center text-text-dim">
          <FileText className="w-12 h-12 mx-auto text-text-dim mb-3" />
          <h3 className="font-semibold text-base text-text-hi">No templates created</h3>
          <p className="text-xs text-text-dim mt-1 max-w-sm mx-auto">
            Create your first template to start sending personalized applications.
          </p>
          <div className="mt-6 flex justify-center">
            <Button size="sm" onClick={openAddModal}>
              <Plus className="w-4 h-4 mr-1.5" /> Create First Template
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {templates.map((t) => (
            <Card key={t.id} className="flex flex-col justify-between border border-border relative overflow-hidden group">
              {t.isDefault && (
                <div className="absolute top-0 right-0 bg-accent text-bg text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" /> DEFAULT
                </div>
              )}
              <div className="space-y-3">
                <div className="pr-16">
                  <h3 className="text-lg font-bold text-text-hi">{t.title}</h3>
                  <p className="text-xs text-text-dim">Last updated: <span className="font-mono">{formatDate(t.updatedAt)}</span></p>
                </div>
                <div className="p-3 rounded-lg bg-surface-raised border border-border text-xs font-medium text-text">
                  <span className="text-text-dim uppercase tracking-wider text-[10px] block mb-0.5">Subject:</span>
                  {t.subject}
                </div>
                <div className="text-xs text-text-dim line-clamp-4 leading-relaxed font-mono bg-surface p-3 rounded-lg border border-border whitespace-pre-wrap">
                  {t.body}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <div>
                  {!t.isDefault ? (
                    <button
                      onClick={() => setDefaultMutation.mutate(t.id)}
                      disabled={setDefaultMutation.isPending}
                      className="text-xs font-semibold text-text-dim hover:text-accent flex items-center gap-1 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" /> Set as Default
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-success flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active Default
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditModal(t)}>
                    <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                  </Button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete template "${t.title}"?`)) {
                        deleteMutation.mutate(t.id);
                      }
                    }}
                    className="p-2 rounded-lg text-text-dim hover:text-error hover:bg-error/10 transition-colors"
                    title="Delete Template"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Template Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingTemplate ? 'Edit Template' : 'Create Template'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Template Name *"
            placeholder="e.g. Senior Frontend Application"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-text">
                Subject *
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setSubject((s) => `${s} {{position}}`)}
                  className="text-[10px] bg-accent-dim text-accent px-2 py-0.5 rounded border border-border-light font-mono font-semibold hover:bg-accent-hover transition-colors"
                >
                  + {'{{position}}'}
                </button>
                <button
                  type="button"
                  onClick={() => setSubject((s) => `${s} {{company}}`)}
                  className="text-[10px] bg-accent-dim text-accent px-2 py-0.5 rounded border border-border-light font-mono font-semibold hover:bg-accent-hover transition-colors"
                >
                  + {'{{company}}'}
                </button>
              </div>
            </div>
            <input
              type="text"
              placeholder="e.g. Application for {{position}} at {{company}} - Pratik Zajam"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-text-hi placeholder-text-dim focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-text">
                Body *
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-text-dim">Insert:</span>
                <button
                  type="button"
                  onClick={() => insertVariable('{{name}}')}
                  className="text-[10px] bg-accent-dim text-accent px-2 py-0.5 rounded border border-border-light font-mono font-semibold hover:bg-accent-hover transition-colors"
                >
                  {'{{name}}'}
                </button>
                <button
                  type="button"
                  onClick={() => insertVariable('{{company}}')}
                  className="text-[10px] bg-accent-dim text-accent px-2 py-0.5 rounded border border-border-light font-mono font-semibold hover:bg-accent-hover transition-colors"
                >
                  {'{{company}}'}
                </button>
                <button
                  type="button"
                  onClick={() => insertVariable('{{position}}')}
                  className="text-[10px] bg-accent-dim text-accent px-2 py-0.5 rounded border border-border-light font-mono font-semibold hover:bg-accent-hover transition-colors"
                >
                  {'{{position}}'}
                </button>
              </div>
            </div>
            <textarea
              rows={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text-hi placeholder-text-dim font-mono leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              placeholder="Write your email body here..."
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-border">
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingTemplate ? 'Save Changes' : 'Create Template'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
