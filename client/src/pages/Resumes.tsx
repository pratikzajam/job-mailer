import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FileBadge,
  Upload,
  Download,
  Trash2,
  CheckCircle2,
  FileText,
  Star,
  AlertCircle,
} from 'lucide-react';
import api from '@/lib/axios';
import type { Resume } from '@/types';
import { Card, Button, Modal, Input, Spinner } from '@/components/ui';
import { formatDate, formatFileSize } from '@/lib/utils';

export const Resumes: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [resumeName, setResumeName] = useState('');

  // Fetch resumes
  const { data: resumes, isLoading } = useQuery<Resume[]>({
    queryKey: ['resumes'],
    queryFn: async () => {
      const { data } = await api.get('/resumes');
      return data;
    },
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async ({ file, name }: { file: File; name: string }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', name);
      const { data } = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      toast.success('Resume uploaded successfully');
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsModalOpen(false);
      setFile(null);
      setResumeName('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to upload resume');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/resumes/${id}`);
    },
    onSuccess: () => {
      toast.success('Resume deleted');
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete resume');
    },
  });

  // Set Default mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/resumes/${id}/set-default`);
    },
    onSuccess: () => {
      toast.success('Default resume updated');
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to set default resume');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a PDF file');
      return;
    }
    uploadMutation.mutate({
      file,
      name: resumeName || file.name.replace(/\.[^/.]+$/, ''),
    });
  };

  const handleDownload = (r: Resume) => {
    window.open(`/api/resumes/${r.id}/download`, '_blank');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-5 rounded-[28px] border border-slate-800/80 bg-[#101427]/90 p-6 shadow-2xl shadow-purple-500/5 backdrop-blur-xl">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/15 px-3 py-1.5 text-sm font-semibold text-purple-200 border border-purple-500/20 shadow-inner">
              <FileBadge className="w-4 h-4 text-pink-300" />
              Resume Vault
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
              Upload polished resumes for your campaign
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Manage PDF versions in a secure resume vault and choose defaults for every outreach batch.
            </p>
          </div>

          <Button onClick={() => setIsModalOpen(true)} leftIcon={<Upload className="w-4 h-4" />} size="lg" className="whitespace-nowrap">
            Upload Resume PDF
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <Card
        className="p-6 border-slate-700/80 bg-[#111426]/90"
        glow
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500/20 to-purple-500/10 text-pink-300 shadow-inner">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold tracking-wide text-white">PDF Attachment Best Practices</p>
            <p className="text-sm leading-6 text-slate-400">
              Upload only PDF files up to 10 MB. Keep filenames clean and professional so recruiters see a polished attachment name.
            </p>
            <p className="text-xs text-slate-500">
              Example: <span className="text-slate-300">Pratik_Zajam_Resume_2026.pdf</span>
            </p>
          </div>
        </div>
      </Card>

      {/* Resumes Grid */}
      {isLoading ? (
        <Spinner size="xl" className="my-16" />
      ) : !resumes || resumes.length === 0 ? (
        <Card className="p-16 text-center text-gray-500 dark:text-gray-400">
          <FileBadge className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-700 mb-3" />
          <h3 className="font-semibold text-base text-gray-800 dark:text-gray-200">No resumes uploaded</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
            Your resume vault is empty. Upload your first PDF resume to attach to job applications.
          </p>
          <div className="mt-6 flex justify-center">
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Upload className="w-4 h-4 mr-1.5" /> Upload Resume
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {resumes.map((r) => (
            <Card key={r.id} className="flex flex-col justify-between relative overflow-hidden group" hoverEffect>
              {r.isDefault && (
                <div className="absolute top-4 right-4 rounded-full bg-gradient-to-l from-pink-500 to-purple-500 px-3 py-1 text-[11px] font-semibold text-white shadow-lg shadow-pink-500/20 flex items-center gap-1">
                  <Star className="w-3 h-3" /> Default
                </div>
              )}
              <div className="space-y-5">
                <div className="flex items-start gap-4 pr-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500/10 to-purple-500/10 text-pink-300 border border-pink-500/15 shadow-inner shrink-0">
                    <FileText className="w-7 h-7" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-white truncate" title={r.name}>
                      {r.name}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500 mt-2 truncate" title={r.originalName}>
                      {r.originalName}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-400">
                      <span className="rounded-full bg-slate-800/70 px-2.5 py-1">{formatFileSize(r.fileSize)}</span>
                      <span className="rounded-full bg-slate-800/70 px-2.5 py-1">{formatDate(r.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {!r.isDefault ? (
                    <button
                      onClick={() => setDefaultMutation.mutate(r.id)}
                      disabled={setDefaultMutation.isPending}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-700 px-3 py-2 text-[11px] font-semibold text-slate-200 hover:border-pink-500 hover:text-pink-300 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" /> Set as Default
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active Default
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleDownload(r)} title="Download PDF">
                    <Download className="w-3.5 h-3.5 mr-1" /> PDF
                  </Button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete resume "${r.name}"?`)) {
                        deleteMutation.mutate(r.id);
                      }
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 text-slate-400 transition-colors hover:border-red-500 hover:text-red-400 hover:bg-red-500/10"
                    title="Delete Resume"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Upload PDF Resume">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Resume Version Name (Optional)"
            placeholder="e.g. Fullstack Engineer Resume 2026"
            value={resumeName}
            onChange={(e) => setResumeName(e.target.value)}
            helperText="If left blank, the original filename will be used."
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-200">
              Select PDF File *
            </label>
            <div className="border-2 border-dashed border-slate-700 hover:border-pink-500 rounded-3xl p-8 text-center transition-all duration-200 bg-slate-950/80">
              <Upload className="w-10 h-10 mx-auto text-pink-400 mb-3" />
              <p className="text-sm font-semibold text-white">
                {file ? file.name : 'Click to choose or drag a PDF file here'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {file ? formatFileSize(file.size) : 'PDF only, up to 10 MB'}
              </p>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-5 block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-pink-500/10 file:text-pink-300 hover:file:bg-pink-500/20 mx-auto max-w-xs cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-800">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={uploadMutation.isPending} disabled={!file}>
              Upload Resume
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
