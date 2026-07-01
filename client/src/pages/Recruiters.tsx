import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Users,
  Plus,
  Upload,
  Search,
  Edit2,
  Trash2,
  Building2,
  Briefcase,
  Mail,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import api from '@/lib/axios';
import type { Recruiter, PaginatedResponse, CsvImportResult } from '@/types';
import { Card, Button, Modal, Input, Spinner } from '@/components/ui';

export const Recruiters: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [page, setPage] = useState(1);

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingRecruiter, setEditingRecruiter] = useState<Recruiter | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvResult, setCsvResult] = useState<CsvImportResult | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPosition, setFormPosition] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Fetch recruiters
  const { data, isLoading } = useQuery<PaginatedResponse<Recruiter>>({
    queryKey: ['recruiters', page, search, companyFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
      });
      if (search) params.append('search', search);
      if (companyFilter) params.append('company', companyFilter);

      const { data } = await api.get(`/recruiters?${params.toString()}`);
      return data;
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (newRecruiter: Partial<Recruiter>) => {
      const { data } = await api.post('/recruiters', newRecruiter);
      return data;
    },
    onSuccess: () => {
      toast.success('Recruiter added successfully');
      queryClient.invalidateQueries({ queryKey: ['recruiters'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      closeFormModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to add recruiter');
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Recruiter> }) => {
      const res = await api.patch(`/recruiters/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Recruiter updated successfully');
      queryClient.invalidateQueries({ queryKey: ['recruiters'] });
      closeFormModal();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update recruiter');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/recruiters/${id}`);
    },
    onSuccess: () => {
      toast.success('Recruiter removed');
      queryClient.invalidateQueries({ queryKey: ['recruiters'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to delete recruiter');
    },
  });

  // CSV Import mutation
  const csvMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/recruiters/import-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data as CsvImportResult;
    },
    onSuccess: (res) => {
      setCsvResult(res);
      if (res.imported > 0) {
        toast.success(`Successfully imported ${res.imported} recruiters`);
        queryClient.invalidateQueries({ queryKey: ['recruiters'] });
        queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      } else {
        toast.error('No recruiters imported');
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'CSV Import failed');
    },
  });

  const openAddModal = () => {
    setEditingRecruiter(null);
    setFormName('');
    setFormCompany('');
    setFormEmail('');
    setFormPosition('');
    setFormNotes('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (r: Recruiter) => {
    setEditingRecruiter(r);
    setFormName(r.name);
    setFormCompany(r.company);
    setFormEmail(r.email);
    setFormPosition(r.position);
    setFormNotes(r.notes || '');
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingRecruiter(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCompany || !formEmail || !formPosition) {
      toast.error('Please fill all required fields');
      return;
    }

    const payload = {
      name: formName,
      company: formCompany,
      email: formEmail,
      position: formPosition,
      notes: formNotes || undefined,
    };

    if (editingRecruiter) {
      updateMutation.mutate({ id: editingRecruiter.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleCsvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) {
      toast.error('Please select a CSV file first');
      return;
    }
    csvMutation.mutate(csvFile);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-hi flex items-center gap-2.5">
            <Users className="w-7 h-7 text-accent" />
            Recruiters
          </h1>
          <p className="text-sm text-text-dim mt-1">
            Manage your contacts or import lists via CSV.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setCsvFile(null);
              setCsvResult(null);
              setIsCsvModalOpen(true);
            }}
            leftIcon={<Upload className="w-4 h-4" />}
          >
            Import CSV
          </Button>
          <Button onClick={openAddModal} leftIcon={<Plus className="w-4 h-4" />}>
            Add Recruiter
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="p-4 bg-surface border border-border flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-dim" />
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Filter by company..."
            value={companyFilter}
            onChange={(e) => {
              setCompanyFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-border bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      </Card>

      {/* Recruiters Table */}
      <Card className="p-0 overflow-hidden border border-border">
        {isLoading ? (
          <Spinner size="xl" className="my-16" />
        ) : !data || data.data.length === 0 ? (
          <div className="p-16 text-center text-text-dim">
            <Users className="w-12 h-12 mx-auto text-text-dim mb-3" />
            <h3 className="font-semibold text-base text-text-hi">No recruiters found</h3>
            <p className="text-xs text-text-dim mt-1 max-w-sm mx-auto">
              Add individual recruiters or import your contact list from a CSV file.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button size="sm" onClick={openAddModal}>
                <Plus className="w-4 h-4 mr-1.5" /> Add First Recruiter
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-raised text-[11px] font-semibold text-text-dim uppercase tracking-wider">
                    <th className="py-3.5 px-6">Name / Email</th>
                    <th className="py-3.5 px-6">Company</th>
                    <th className="py-3.5 px-6">Position</th>
                    <th className="py-3.5 px-6">Notes</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {data.data.map((r) => (
                    <tr key={r.id} className="hover:bg-surface-raised transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-text-hi">{r.name}</div>
                        <div className="text-xs text-text-dim flex items-center gap-1 mt-0.5 font-normal">
                          <Mail className="w-3 h-3 text-accent" />
                          {r.email}
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="inline-flex items-center gap-1 font-medium text-accent">
                          <Building2 className="w-3.5 h-3.5" />
                          {r.company}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-text">
                        <span className="inline-flex items-center gap-1 text-xs">
                          <Briefcase className="w-3.5 h-3.5 text-text-dim" />
                          {r.position}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-xs text-text-dim max-w-xs truncate">
                        {r.notes || '-'}
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(r)}
                          className="p-1.5 rounded-md text-text-dim hover:text-accent hover:bg-accent-dim transition-colors"
                          title="Edit Recruiter"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${r.name}?`)) {
                              deleteMutation.mutate(r.id);
                            }
                          }}
                          className="p-1.5 rounded-md text-text-dim hover:text-error hover:bg-error/10 transition-colors"
                          title="Delete Recruiter"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.lastPage > 1 && (
              <div className="p-4 border-t border-border flex items-center justify-between text-xs text-text-dim">
                <span>
                  Showing page {data.page} of {data.lastPage} ({data.total} total contacts)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page >= data.lastPage}
                    onClick={() => setPage((p) => Math.min(data.lastPage, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Add / Edit Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={closeFormModal}
        title={editingRecruiter ? 'Edit Recruiter' : 'Add New Recruiter'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Input
            label="Full Name *"
            placeholder="e.g. Jane Doe"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Company *"
              placeholder="e.g. Google"
              value={formCompany}
              onChange={(e) => setFormCompany(e.target.value)}
              required
            />
            <Input
              label="Position / Title *"
              placeholder="e.g. Technical Recruiter"
              value={formPosition}
              onChange={(e) => setFormPosition(e.target.value)}
              required
            />
          </div>
          <Input
            label="Email Address *"
            type="email"
            placeholder="e.g. jane.doe@google.com"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-text">
              Notes (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Met at Tech Crunch Disrupt 2026, interested in Senior Frontend roles."
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-text-hi placeholder-text-dim focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-border">
            <Button type="button" variant="outline" onClick={closeFormModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {editingRecruiter ? 'Save Changes' : 'Add Recruiter'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal isOpen={isCsvModalOpen} onClose={() => setIsCsvModalOpen(false)} title="Import Recruiters from CSV">
        <form onSubmit={handleCsvSubmit} className="space-y-6">
          <div className="p-4 rounded-xl bg-accent-dim border border-border-light text-xs text-text space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-accent shrink-0" />
              CSV Format Guidelines:
            </p>
            <p>Your CSV file must include headers matching: <code>Name</code>, <code>Company</code>, <code>Email</code>, <code>Position</code>.</p>
          </div>

          <div className="border-2 border-dashed border-border-light hover:border-accent rounded-xl p-8 text-center transition-colors">
            <Upload className="w-10 h-10 mx-auto text-text-dim mb-3" />
            <p className="text-sm font-medium text-text">
              {csvFile ? csvFile.name : 'Select or drag your CSV file here'}
            </p>
            <p className="text-xs text-text-dim mt-1">
              {csvFile ? `${(csvFile.size / 1024).toFixed(1)} KB` : 'Only .csv files supported'}
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="mt-4 block w-full text-xs text-text-dim file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-accent-dim file:text-accent hover:file:bg-accent-hover mx-auto max-w-xs cursor-pointer"
            />
          </div>

          {csvResult && (
            <div className="p-4 rounded-xl bg-surface-raised border border-border space-y-2 text-xs">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5 text-success">
                  <CheckCircle className="w-4 h-4" /> Imported: {csvResult.imported}
                </span>
                <span className="text-error">Skipped: {csvResult.skipped}</span>
              </div>
              {csvResult.errors.length > 0 && (
                <div className="max-h-32 overflow-y-auto space-y-1 pt-2 border-t border-border text-error">
                  {csvResult.errors.map((err, idx) => (
                    <div key={idx}>&bull; {err}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="pt-2 flex justify-end gap-3 border-t border-border">
            <Button type="button" variant="outline" onClick={() => setIsCsvModalOpen(false)}>
              Close
            </Button>
            <Button type="submit" isLoading={csvMutation.isPending} disabled={!csvFile}>
              Start Import
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
