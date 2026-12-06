import React, { useMemo, useState } from 'react';
import { History, Search, ArrowUpDown } from 'lucide-react';
import { api } from '../api/client';
import type { HistoryItem } from '../types/scam';
import RiskReport from './RiskReport';
import HistoryTable from './ui/HistoryTable';
import ConfirmationDialog from './ui/ConfirmationDialog';
import { EmptyState, ErrorState } from './ui/StatusStates';

interface HistoryViewProps {
  items: HistoryItem[];
  onRefresh: () => Promise<void>;
  selectedItem: HistoryItem | null;
  onSelectItem: (item: HistoryItem | null) => void;
}

export default function HistoryView({
  items,
  onRefresh,
  selectedItem,
  onSelectItem,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<HistoryItem | null>(null);
  const [error, setError] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    (items || []).forEach((i) => set.add(i.threat_category));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const list = (items || []).filter((item) => {
      const matchesLevel = filterLevel === 'ALL' || item.risk_level === filterLevel;
      const matchesCat = filterCategory === 'ALL' || item.threat_category === filterCategory;
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        item.input_preview.toLowerCase().includes(q) ||
        item.threat_category.toLowerCase().includes(q);
      return matchesLevel && matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.created_at).getTime();
      const tb = new Date(b.created_at).getTime();
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [items, filterLevel, filterCategory, query, sortOrder]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setDeletingId(id);
    setPendingDelete(null);
    setError('');
    try {
      await api.deleteHistoryItem(id);
      if (selectedItem?.id === id) {
        onSelectItem(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete record.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
              <History className="h-5 w-5 text-[#E32636]" />
              Analysis History
            </h2>
            <p className="mt-1 text-xs text-[#AEB4BE]">
              Search, filter, sort, reopen full explainable reports, or delete records from SQLite storage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#777777]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search history..."
                className="rounded-lg border border-[#AEB4BE]/40 bg-[#222222] py-2 pl-8 pr-3 text-xs text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#E32636] focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#E32636] focus:outline-none"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MODERATE">Moderate</option>
              <option value="LOW">Low</option>
            </select>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3 py-2 text-xs font-medium text-[#F5F5F5] transition hover:border-[#AEB4BE]"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#C0C0C0]" />
              {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        <div className="mt-4">
          <ErrorState message={error} />
        </div>

        <div className="mt-4">
          {filtered.length > 0 ? (
            <HistoryTable
              items={filtered}
              selectedId={selectedItem?.id}
              deletingId={deletingId}
              onSelect={(item) => onSelectItem(selectedItem?.id === item.id ? null : item)}
              onRequestDelete={setPendingDelete}
            />
          ) : (
            <EmptyState
              title="No matching analysis records"
              description="Run a scan in Scam Analyzer, Email Analyzer, or Website Checker to populate your history."
            />
          )}
        </div>
      </div>

      {selectedItem?.result && <RiskReport result={selectedItem.result} />}

      <ConfirmationDialog
        open={Boolean(pendingDelete)}
        title="Delete Analysis Record"
        message={`Are you sure you want to permanently remove "${pendingDelete?.threat_category || ''}" from your local analysis history?`}
        confirmLabel="Delete Record"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
