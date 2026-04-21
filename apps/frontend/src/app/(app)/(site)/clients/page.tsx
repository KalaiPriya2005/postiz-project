'use client';

import React, { useCallback, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useUser } from '@gitroom/frontend/components/layout/user.context';

// ── Types ──────────────────────────────────────────────────────────────────────

interface Client {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  createdAt: string;
  userCount: number;
  channelCount: number;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

const PRESET_COLORS = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#14B8A6', // teal
  '#F97316', // orange
];

function ClientBadge({ color, name }: { color: string | null; name: string }) {
  const bg = color || '#6B7280';
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold text-white shadow-inner"
      style={{ backgroundColor: bg }}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

// ── Modal ──────────────────────────────────────────────────────────────────────

function CreateClientModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const fetch = useFetch();
  const [form, setForm] = useState({
    name: '',
    slug: '',
    adminEmail: '',
    adminPassword: '',
    color: PRESET_COLORS[0],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (key: string, value: string) => {
    setForm((f) => ({
      ...f,
      [key]: value,
      // auto-generate slug from name
      ...(key === 'name' && !f.slug
        ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
        : {}),
    }));
  };

  const handleSubmit = useCallback(async () => {
    if (!form.name || !form.slug || !form.adminEmail || !form.adminPassword) {
      setError('All fields are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/clients', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const text = await res.text();
        setError(text || 'Failed to create client.');
        return;
      }
      onCreated();
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to create client.');
    } finally {
      setLoading(false);
    }
  }, [form]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1a1d2e] border border-[#2d3158] rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#2d3158]">
          <div>
            <h2 className="text-lg font-semibold text-white">New Client Environment</h2>
            <p className="text-sm text-slate-400 mt-0.5">Create an isolated analytics workspace</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-xl leading-none">✕</button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Client Name</label>
              <input
                id="client-name"
                type="text"
                placeholder="ISI"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full bg-[#0f1120] border border-[#2d3158] rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">URL Slug</label>
              <input
                id="client-slug"
                type="text"
                placeholder="isi"
                value={form.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
                className="w-full bg-[#0f1120] border border-[#2d3158] rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Admin Email</label>
            <input
              id="client-admin-email"
              type="email"
              placeholder="admin@client.com"
              value={form.adminEmail}
              onChange={(e) => handleChange('adminEmail', e.target.value)}
              className="w-full bg-[#0f1120] border border-[#2d3158] rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Initial Password</label>
            <input
              id="client-admin-password"
              type="password"
              placeholder="Strong password"
              value={form.adminPassword}
              onChange={(e) => handleChange('adminPassword', e.target.value)}
              className="w-full bg-[#0f1120] border border-[#2d3158] rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Brand Color</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => handleChange('color', c)}
                  className={`w-7 h-7 rounded-lg transition-all border-2 ${form.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
              <input
                id="client-color-custom"
                type="color"
                value={form.color}
                onChange={(e) => handleChange('color', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer border-0 bg-transparent"
                title="Custom color"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#2d3158]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            id="create-client-submit"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating…
              </>
            ) : (
              'Create Client'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export default function ClientsPage() {
  const fetch = useFetch();
  const user = useUser();
  const [showModal, setShowModal] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);

  const loadClients = useCallback(async () => {
    const res = await fetch('/clients');
    if (!res.ok) return [];
    return res.json();
  }, []);

  const { data: clients, isLoading } = useSWR<Client[]>('clients', loadClients, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  });

  const handleSwitchToClient = useCallback(async (orgId: string) => {
    setSwitchingId(orgId);
    try {
      await fetch('/user/change-org', {
        method: 'POST',
        body: JSON.stringify({ id: orgId }),
      });
      window.location.reload();
    } finally {
      setSwitchingId(null);
    }
  }, []);

  const handleCreated = useCallback(() => {
    mutate('clients');
  }, []);

  // Only super-admins can see this page
  if (!(user as any)?.admin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold text-white">Access Denied</h2>
          <p className="text-slate-400 mt-2">Only super-admins can manage client environments.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c1a] px-6 py-8">
      <div className="max-w-6xl mx-auto">

        {/* Page Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Client Environments</h1>
            <p className="text-slate-400 mt-1 text-sm">
              Each client has isolated analytics, channels, and user accounts. No data is shared between clients.
            </p>
          </div>
          <button
            id="add-client-btn"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-blue-500/20 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Client
          </button>
        </div>

        {/* Isolation notice */}
        <div className="mb-6 flex items-start gap-3 bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3.5">
          <svg xmlns="http://www.w3.org/2000/svg" className="text-blue-400 mt-0.5 shrink-0" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p className="text-blue-300 text-sm">
            Each client operates in a <strong>completely separate environment</strong>. Analytics data, channel integrations, funnel metrics, and user accounts are never shared between clients (ISI, FASA, RM, TAM, etc.).
          </p>
        </div>

        {/* Client Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 bg-[#1a1d2e] border border-[#2d3158] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : clients && clients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
                isCurrent={(user as any)?.orgId === client.id}
                isSwitching={switchingId === client.id}
                onSwitch={() => handleSwitchToClient(client.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState onAdd={() => setShowModal(true)} />
        )}
      </div>

      {showModal && (
        <CreateClientModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

// ── Client Card ────────────────────────────────────────────────────────────────

function ClientCard({
  client,
  isCurrent,
  isSwitching,
  onSwitch,
}: {
  client: Client;
  isCurrent: boolean;
  isSwitching: boolean;
  onSwitch: () => void;
}) {
  const color = client.color || '#6B7280';

  return (
    <div
      className={`relative group bg-[#1a1d2e] border rounded-2xl p-5 transition-all hover:shadow-lg ${
        isCurrent
          ? 'border-blue-500/60 shadow-md shadow-blue-500/10'
          : 'border-[#2d3158] hover:border-[#4a5080]'
      }`}
    >
      {/* Colored accent bar */}
      <div
        className="absolute top-0 left-0 w-full h-1 rounded-t-2xl"
        style={{ backgroundColor: color }}
      />

      <div className="flex items-start gap-3 mt-1">
        <ClientBadge color={color} name={client.name} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-white text-base leading-tight truncate">{client.name}</h3>
            {isCurrent && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0">
                Active
              </span>
            )}
          </div>
          <code className="text-[11px] text-slate-500 font-mono">{client.slug}</code>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatPill label="Users" value={client.userCount} icon="👤" />
        <StatPill label="Channels" value={client.channelCount} icon="📡" />
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#2d3158]">
        <span className="text-xs text-slate-500">
          {new Date(client.createdAt).toLocaleDateString()}
        </span>
        <button
          onClick={onSwitch}
          disabled={isCurrent || isSwitching}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
            isCurrent
              ? 'bg-blue-500/10 text-blue-400 cursor-default'
              : 'bg-[#2d3158] hover:bg-[#3d4178] text-slate-300 hover:text-white active:scale-95'
          }`}
        >
          {isSwitching ? (
            <>
              <span className="w-3 h-3 border border-slate-400/30 border-t-slate-400 rounded-full animate-spin" />
              Switching…
            </>
          ) : isCurrent ? (
            <>✓ Current</>
          ) : (
            <>Switch →</>
          )}
        </button>
      </div>
    </div>
  );
}

function StatPill({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="bg-[#0f1120] rounded-lg px-3 py-2 flex items-center gap-2">
      <span className="text-sm">{icon}</span>
      <div>
        <div className="text-white font-semibold text-sm leading-tight">{value}</div>
        <div className="text-[10px] text-slate-500">{label}</div>
      </div>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#1a1d2e] border border-[#2d3158] flex items-center justify-center text-2xl mb-4 shadow-lg">
        🏢
      </div>
      <h3 className="text-white font-semibold text-lg">No clients yet</h3>
      <p className="text-slate-400 text-sm mt-1.5 max-w-sm">
        Create your first client environment to get started. Each client (ISI, FASA, RM, TAM) gets its own isolated workspace.
      </p>
      <button
        onClick={onAdd}
        className="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all"
      >
        Create First Client
      </button>
    </div>
  );
}
