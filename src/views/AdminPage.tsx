'use client';

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogOut,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {auth, authFetch, logOut, signInWithGoogle} from '../lib/firebase';
import {ActionButton, LinkButton} from '../components/Button';
import {SratoLogo} from '../components/SratoLogo';

type InquiryStatus = 'new' | 'in_review' | 'contacted' | 'won' | 'archived';

interface AdminInquiry {
  id: number;
  referenceId: string;
  fullName: string;
  businessName: string;
  email: string;
  country: string;
  phone: string;
  service: string;
  budget: string;
  description: string;
  status: InquiryStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: {value: InquiryStatus; label: string}[] = [
  {value: 'new', label: 'New'},
  {value: 'in_review', label: 'In Review'},
  {value: 'contacted', label: 'Contacted'},
  {value: 'won', label: 'Won'},
  {value: 'archived', label: 'Archived'},
];

const STATUS_BADGE_CLASSES: Record<InquiryStatus, string> = {
  new: 'bg-[#D9232E]/12 text-[#A61720] border-[#D9232E]/25',
  in_review: 'bg-[#F4B938]/25 text-[#5F4100] border-[#F4B938]/50',
  contacted: 'bg-[#0E1324]/10 text-[#0E1324] border-[#0E1324]/20',
  won: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  archived: 'bg-slate-100 text-slate-600 border-slate-200',
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AdminPage() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'member' | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [draftStatuses, setDraftStatuses] = useState<Record<number, InquiryStatus>>({});
  const [draftNotes, setDraftNotes] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [rowFeedback, setRowFeedback] = useState<Record<number, string>>({});

  const [clientsInput, setClientsInput] = useState('12');
  const [revenueInput, setRevenueInput] = useState('2.5');
  const [savingStats, setSavingStats] = useState(false);
  const [statsFeedback, setStatsFeedback] = useState<{type: 'ok' | 'err'; text: string} | null>(
    null,
  );

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [meRes, statsRes] = await Promise.all([
        authFetch('/api/admin/me'),
        fetch('/api/stats'),
      ]);

      if (!meRes.ok) {
        const body = (await meRes.json().catch(() => ({}))) as {error?: string};
        throw new Error(body.error || 'Could not verify your account.');
      }

      const mePayload = (await meRes.json()) as {
        user: {uid: string; email: string; role: 'admin' | 'member'};
      };
      setUserRole(mePayload.user.role);

      if (statsRes.ok) {
        const statsPayload = (await statsRes.json()) as {
          clientsCount: number;
          revenueLakhs: string;
        };
        setClientsInput(String(statsPayload.clientsCount));
        setRevenueInput(String(statsPayload.revenueLakhs));
      }

      if (mePayload.user.role !== 'admin') {
        setInquiries([]);
        return;
      }

      const listRes = await authFetch('/api/admin/inquiries');
      if (!listRes.ok) {
        const body = (await listRes.json().catch(() => ({}))) as {error?: string};
        throw new Error(body.error || 'Could not load project inquiries.');
      }
      const listPayload = (await listRes.json()) as {inquiries: AdminInquiry[]};
      setInquiries(listPayload.inquiries);

      const nextStatuses: Record<number, InquiryStatus> = {};
      const nextNotes: Record<number, string> = {};
      for (const item of listPayload.inquiries) {
        nextStatuses[item.id] = item.status;
        nextNotes[item.id] = item.notes;
      }
      setDraftStatuses(nextStatuses);
      setDraftNotes(nextNotes);
    } catch (error) {
      setDataError(
        error instanceof Error ? error.message : 'Unable to load admin workspace right now.',
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void loadAdminData();
      } else {
        setUserRole(null);
        setInquiries([]);
        setDataError('');
      }
    });
    return () => unsubscribe();
  }, [loadAdminData]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or could not complete. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await logOut();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveStats = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatsFeedback(null);

    const parsedCount = Number(clientsInput);
    if (!Number.isInteger(parsedCount) || parsedCount < 0) {
      setStatsFeedback({type: 'err', text: 'Enter a whole number for clients.'});
      return;
    }
    const cleanRevenue = revenueInput.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(cleanRevenue)) {
      setStatsFeedback({type: 'err', text: 'Enter a valid number (for example 2.5).'});
      return;
    }

    setSavingStats(true);
    try {
      const res = await authFetch('/api/admin/stats', {
        method: 'PATCH',
        body: JSON.stringify({
          clientsCount: parsedCount,
          revenueLakhs: cleanRevenue,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        stats?: {clientsCount: number; revenueLakhs: string};
      };
      if (!res.ok || !body.stats) {
        throw new Error(body.error || 'Could not update homepage numbers.');
      }
      setClientsInput(String(body.stats.clientsCount));
      setRevenueInput(String(body.stats.revenueLakhs));
      setStatsFeedback({
        type: 'ok',
        text: 'Saved. Your homepage track record is updated.',
      });
    } catch (error) {
      setStatsFeedback({
        type: 'err',
        text: error instanceof Error ? error.message : 'Update failed. Please try again.',
      });
    } finally {
      setSavingStats(false);
    }
  };

  const handleSaveInquiry = async (id: number) => {
    setSavingId(id);
    setRowFeedback((prev) => ({...prev, [id]: ''}));
    try {
      const res = await authFetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: draftStatuses[id],
          notes: draftNotes[id] ?? '',
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        inquiry?: AdminInquiry;
      };
      if (!res.ok || !body.inquiry) {
        throw new Error(body.error || 'Could not save changes.');
      }
      setInquiries((prev) => prev.map((row) => (row.id === id ? body.inquiry! : row)));
      setRowFeedback((prev) => ({...prev, [id]: 'Saved'}));
      window.setTimeout(() => {
        setRowFeedback((prev) => ({...prev, [id]: ''}));
      }, 2200);
    } catch (error) {
      setRowFeedback((prev) => ({
        ...prev,
        [id]: error instanceof Error ? error.message : 'Save failed',
      }));
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    setDeletingId(id);
    try {
      const res = await authFetch(`/api/admin/inquiries/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {error?: string};
        throw new Error(body.error || 'Could not delete inquiry.');
      }
      setInquiries((prev) => prev.filter((row) => row.id !== id));
      setConfirmDeleteId(null);
      if (expandedId === id) setExpandedId(null);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Could not delete inquiry.');
    } finally {
      setDeletingId(null);
    }
  };

  const counts = useMemo(() => {
    const result: Record<'all' | InquiryStatus, number> = {
      all: inquiries.length,
      new: 0,
      in_review: 0,
      contacted: 0,
      won: 0,
      archived: 0,
    };
    for (const item of inquiries) {
      result[item.status] += 1;
    }
    return result;
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((row) => row.status === statusFilter);
  }, [inquiries, statusFilter]);

  return (
    <div className="bg-[#FEF4E4] min-h-[75vh]">
      <section className="border-b border-[#0E1324]/10 py-12 md:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#D9232E]">
              <ShieldCheck className="w-4 h-4" />
              Admin Workspace
            </div>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#0E1324]">
              Inquiries &amp; Track Record
            </h1>
          </div>

          {firebaseUser && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13.5px] text-[#555C6E]">{firebaseUser.email}</span>
              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSignOut}
                disabled={authBusy}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </ActionButton>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10">
          {!authReady ? (
            <div className="bg-white border border-[#0E1324]/10 rounded-[8px] p-12 text-center text-[#555C6E]">
              Checking sign-in state...
            </div>
          ) : !firebaseUser ? (
            <div className="max-w-lg mx-auto bg-white border border-[#0E1324]/10 rounded-[10px] p-8 md:p-10 text-center space-y-6 shadow-[0_12px_36px_rgba(14,19,36,0.05)]">
              <div className="flex justify-center">
                <SratoLogo variant="symbol" tone="light" waveFlag className="w-16 h-20" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-[24px] font-medium text-[#0E1324]">
                  Sign in to manage Sratome
                </h2>
                <p className="text-[15px] leading-relaxed text-[#555C6E]">
                  Use your authorized Google account to review incoming project briefs and update
                  the live track record on the homepage.
                </p>
              </div>
              {authError && (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 rounded-[8px] p-3.5 text-[13.5px] text-red-800"
                >
                  {authError}
                </div>
              )}
              <ActionButton
                type="button"
                variant="primary"
                size="lg"
                onClick={handleSignIn}
                disabled={authBusy}
                className="w-full"
              >
                {authBusy ? 'Signing in...' : 'Sign in with Google'}
              </ActionButton>
            </div>
          ) : loadingData ? (
            <div className="bg-white border border-[#0E1324]/10 rounded-[8px] p-12 text-center text-[#555C6E]">
              Loading workspace...
            </div>
          ) : userRole === 'member' ? (
            <div className="max-w-lg mx-auto bg-white border border-[#0E1324]/10 rounded-[10px] p-8 md:p-10 text-center space-y-5">
              <AlertCircle className="w-8 h-8 text-[#D9232E] mx-auto" />
              <h2 className="font-display text-[22px] font-medium text-[#0E1324]">
                Admin access required
              </h2>
              <p className="text-[15px] text-[#555C6E] leading-relaxed">
                You are signed in as <span className="font-medium text-[#0E1324]">{firebaseUser.email}</span>,
                which does not have admin permission for this workspace.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <ActionButton type="button" variant="secondary" size="sm" onClick={handleSignOut}>
                  Switch Account
                </ActionButton>
                <LinkButton to="/" variant="dark" size="sm">
                  Back to Home
                </LinkButton>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              {dataError && (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 rounded-[8px] p-4 flex items-start gap-3 text-[14px] text-red-900"
                >
                  <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  <p>{dataError}</p>
                </div>
              )}

              {/* Homepage Track Record Editor */}
              <div className="bg-white border border-[#0E1324]/10 rounded-[8px] p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
                  <div>
                    <p className="font-display text-[12px] font-semibold text-[#D9232E] mb-1">
                      Live Homepage Metrics
                    </p>
                    <h2 className="font-display text-[22px] font-medium text-[#0E1324]">
                      Update clients &amp; revenue
                    </h2>
                  </div>
                  <LinkButton to="/" variant="secondary" size="sm">
                    Preview Homepage
                  </LinkButton>
                </div>

                <form
                  onSubmit={handleSaveStats}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                >
                  <div className="md:col-span-4">
                    <label
                      htmlFor="clientsCount"
                      className="block text-[13px] font-medium text-[#0E1324] mb-1.5"
                    >
                      Clients worked with
                    </label>
                    <input
                      id="clientsCount"
                      type="number"
                      min={0}
                      step={1}
                      value={clientsInput}
                      onChange={(e) => setClientsInput(e.target.value)}
                      className="w-full bg-[#FFF9F0] border border-[#0E1324]/10 px-4 py-2.5 text-[15px] text-[#0E1324] rounded-[8px] focus:border-[#D9232E] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label
                      htmlFor="revenueLakhs"
                      className="block text-[13px] font-medium text-[#0E1324] mb-1.5"
                    >
                      Total revenue till now (in ₹ Lakhs)
                    </label>
                    <input
                      id="revenueLakhs"
                      type="text"
                      inputMode="decimal"
                      value={revenueInput}
                      onChange={(e) => setRevenueInput(e.target.value)}
                      placeholder="2.5"
                      className="w-full bg-[#FFF9F0] border border-[#0E1324]/10 px-4 py-2.5 text-[15px] text-[#0E1324] rounded-[8px] focus:border-[#D9232E] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <ActionButton
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={savingStats}
                      className="w-full"
                    >
                      <Save className="w-4 h-4" />
                      {savingStats ? 'Saving...' : 'Save Metrics'}
                    </ActionButton>
                  </div>
                </form>

                {statsFeedback && (
                  <p
                    role="status"
                    className={`mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium ${
                      statsFeedback.type === 'ok' ? 'text-emerald-800' : 'text-red-700'
                    }`}
                  >
                    {statsFeedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    {statsFeedback.text}
                  </p>
                )}
              </div>

              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {(
                  [
                    ['all', 'Total'],
                    ['new', 'New'],
                    ['in_review', 'In Review'],
                    ['contacted', 'Contacted'],
                    ['won', 'Won'],
                    ['archived', 'Archived'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`text-left rounded-[8px] border p-4 transition-colors cursor-pointer ${
                      statusFilter === key
                        ? 'bg-[#0E1324] border-[#0E1324] text-white'
                        : 'bg-white border-[#0E1324]/10 text-[#0E1324] hover:border-[#0E1324]/40'
                    }`}
                  >
                    <p
                      className={`text-[12px] font-medium ${
                        statusFilter === key ? 'text-[#F4B938]' : 'text-[#555C6E]'
                      }`}
                    >
                      {label}
                    </p>
                    <p className="font-display text-[26px] font-medium tabular-nums mt-1">
                      {counts[key]}
                    </p>
                  </button>
                ))}
              </div>

              {/* Inquiries Inbox */}
              <div className="bg-white border border-[#0E1324]/10 rounded-[8px] overflow-hidden">
                <div className="p-6 border-b border-[#0E1324]/10 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[21px] font-medium text-[#0E1324]">
                      Project Inquiries
                    </h2>
                    <p className="text-[13.5px] text-[#555C6E]">
                      Showing {filteredInquiries.length} of {inquiries.length} saved briefs
                    </p>
                  </div>
                  <ActionButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void loadAdminData()}
                    disabled={loadingData}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </ActionButton>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="font-display text-[18px] font-semibold text-[#0E1324]">
                      No inquiries in this view yet
                    </p>
                    <p className="text-[14px] text-[#555C6E]">
                      New submissions from the Contact page will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#0E1324]/10">
                    {filteredInquiries.map((item) => {
                      const isExpanded = expandedId === item.id;
                      return (
                        <div key={item.id} className="p-6 space-y-4">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="font-display text-[17px] font-medium text-[#0E1324]">
                                  {item.businessName}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 text-[11.5px] font-semibold border rounded-[3px] ${
                                    STATUS_BADGE_CLASSES[item.status]
                                  }`}
                                >
                                  {STATUS_OPTIONS.find((s) => s.value === item.status)?.label}
                                </span>
                                <span className="text-[12px] font-medium text-[#555C6E] tabular-nums">
                                  {item.referenceId}
                                </span>
                              </div>
                              <p className="text-[14px] text-[#555C6E]">
                                {item.fullName} · {item.email} · {item.country}
                              </p>
                              <p className="text-[13px] text-[#0E1324]/80">
                                {item.service} · Budget: {item.budget} · {formatDate(item.createdAt)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium border border-[#0E1324]/10 bg-[#FFF9F0] rounded-[8px] text-[#0E1324] hover:border-[#0E1324] transition-colors cursor-pointer"
                              >
                                {isExpanded ? 'Hide Details' : 'Manage'}
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="pt-4 border-t border-[#0E1324]/10/70 grid grid-cols-1 lg:grid-cols-12 gap-6">
                              <div className="lg:col-span-7 space-y-3">
                                <p className="text-[12px] font-semibold text-[#555C6E]">
                                  Project Brief
                                </p>
                                <p className="text-[14.5px] leading-relaxed text-[#0E1324] whitespace-pre-line bg-[#FFF9F0] border border-[#0E1324]/10 rounded-[8px] p-4">
                                  {item.description}
                                </p>
                                {item.phone && (
                                  <p className="text-[13.5px] text-[#555C6E]">
                                    Phone: <span className="text-[#0E1324]">{item.phone}</span>
                                  </p>
                                )}
                              </div>

                              <div className="lg:col-span-5 space-y-4">
                                <div>
                                  <label
                                    htmlFor={`status-${item.id}`}
                                    className="block text-[12px] font-semibold text-[#555C6E] mb-1.5"
                                  >
                                    Status
                                  </label>
                                  <select
                                    id={`status-${item.id}`}
                                    value={draftStatuses[item.id] ?? item.status}
                                    onChange={(e) =>
                                      setDraftStatuses((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.value as InquiryStatus,
                                      }))
                                    }
                                    className="w-full bg-white border border-[#0E1324]/10 px-3 py-2 text-[14px] text-[#0E1324] rounded-[8px] focus:border-[#D9232E] focus:outline-none"
                                  >
                                    {STATUS_OPTIONS.map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label
                                    htmlFor={`notes-${item.id}`}
                                    className="block text-[12px] font-semibold text-[#555C6E] mb-1.5"
                                  >
                                    Internal Notes
                                  </label>
                                  <textarea
                                    id={`notes-${item.id}`}
                                    rows={3}
                                    value={draftNotes[item.id] ?? ''}
                                    onChange={(e) =>
                                      setDraftNotes((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Follow-up notes, call summary, next action..."
                                    className="w-full bg-white border border-[#0E1324]/10 px-3 py-2 text-[14px] text-[#0E1324] rounded-[8px] focus:border-[#D9232E] focus:outline-none resize-y"
                                  />
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                  <div className="flex items-center gap-3">
                                    <ActionButton
                                      type="button"
                                      variant="dark"
                                      size="sm"
                                      onClick={() => void handleSaveInquiry(item.id)}
                                      disabled={savingId === item.id}
                                    >
                                      <Save className="w-4 h-4" />
                                      {savingId === item.id ? 'Saving...' : 'Save'}
                                    </ActionButton>
                                    {rowFeedback[item.id] && (
                                      <span className="text-[13px] font-medium text-emerald-800">
                                        {rowFeedback[item.id]}
                                      </span>
                                    )}
                                  </div>

                                  {confirmDeleteId === item.id ? (
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteInquiry(item.id)}
                                        disabled={deletingId === item.id}
                                        className="px-3 py-1.5 text-[12.5px] font-semibold bg-[#D9232E] text-white rounded-[8px] hover:bg-[#A61720] cursor-pointer"
                                      >
                                        {deletingId === item.id ? 'Deleting...' : 'Confirm Delete'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-3 py-1.5 text-[12.5px] font-medium text-[#555C6E] hover:text-[#0E1324] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(item.id)}
                                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#555C6E] hover:text-[#D9232E] transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
