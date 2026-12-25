'use client';

import { useEffect, useState } from 'react';

type Monitor = {
  _id: string;
  name: string;
  url: string;
  method: 'GET' | 'HEAD' | 'POST';
  isActive: boolean;
  status?: 'up' | 'down' | 'pending';
  lastCheckedAt?: string;
};

export default function HomePage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Form state for adding a monitor
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function fetchMonitors() {
    try {
      setError(null);
      const res = await fetch('/api/monitors', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load monitors');
      const data = await res.json();
      setMonitors(Array.isArray(data) ? data : data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMonitors();
  }, []);
  async function handleAddMonitor(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    try {
      setSubmitting(true);
      setError(null);

      const res = await fetch('/api/monitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), url: url.trim() }),
      });

      if (!res.ok) throw new Error('Failed to create monitor');

      setName('');
      setUrl('');
      await fetchMonitors();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create monitor');
    } finally {
      setSubmitting(false);
    }
  }
    async function handleToggleActive(monitor: Monitor) {
    try {
      setError(null);
      const res = await fetch(`/api/monitors/${monitor._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !monitor.isActive }),
      });

      if (!res.ok) throw new Error('Failed to update monitor');
      await fetchMonitors();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update monitor');
    }
  }

  async function handleDeleteMonitor(id: string) {
    try {
      setError(null);
      const res = await fetch(`/api/monitors/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete monitor');
      await fetchMonitors();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete monitor');
    }
  }
  async function handleRefresh() {
  setRefreshing(true);
  try {
    await Promise.all([
      fetchMonitors(),
      new Promise((resolve) => setTimeout(resolve, 350)), // keeps spin visible briefly
    ]);
    setLastSyncedAt(new Date());
  } finally {
    setRefreshing(false);
  }
}
 return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">
            PulseBoard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real-time uptime monitoring dashboard
          </p>
        </div>
        <div className="flex items-center gap-3">
  {lastSyncedAt && (
    <span className="text-xs text-zinc-500">
      Synced {lastSyncedAt.toLocaleTimeString()}
    </span>
  )}
  <button
    onClick={handleRefresh}
    disabled={refreshing}
    className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800 disabled:opacity-60"
  >
    <svg
      className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
    {refreshing ? 'Refreshing...' : 'Refresh'}
  </button>
</div>
      </div>

      {/* Add Monitor Form */}
      <form
        onSubmit={handleAddMonitor}
        className="mb-8 flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:flex-row"
      >
        <input
          type="text"
          placeholder="Monitor name (e.g. Portfolio)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
          required
        />
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-zinc-100 px-5 py-2 text-sm font-medium text-zinc-950 transition hover:bg-white disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add Monitor'}
        </button>
      </form>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Monitor List */}
      {loading ? (
        <p className="text-sm text-zinc-400">Loading monitors...</p>
      ) : monitors.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center text-sm text-zinc-400">
          No monitors yet. Add your first URL above.
        </p>
      ) : (
        <div className="space-y-3">
          {monitors.map((monitor) => (
            <div
              key={monitor._id}
              className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition hover:border-zinc-700"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-medium text-zinc-100">
                    {monitor.name}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      monitor.status === 'up'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : monitor.status === 'down'
                          ? 'border-red-500/30 bg-red-500/10 text-red-400'
                          : 'border-zinc-700 bg-zinc-800/80 text-zinc-300'
                    }`}
                  >
                    {monitor.status ?? 'pending'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{monitor.url}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right text-xs text-zinc-400">
                  <div className={monitor.isActive ? 'text-zinc-300' : 'text-zinc-500'}>
                    {monitor.isActive ? 'Active' : 'Paused'}
                  </div>
                  <div className="text-zinc-500">
                    {monitor.lastCheckedAt
                      ? new Date(monitor.lastCheckedAt).toLocaleTimeString()
                      : 'Not checked yet'}
                  </div>
                </div>

                <button
                  onClick={() => handleToggleActive(monitor)}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
                >
                  {monitor.isActive ? 'Pause' : 'Resume'}
                </button>

                <button
                  onClick={() => handleDeleteMonitor(monitor._id)}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}