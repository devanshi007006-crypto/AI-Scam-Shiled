import React from 'react';
import { Eye, Trash2 } from 'lucide-react';
import type { HistoryItem } from '../../types/scam';
import RiskBadge from './RiskBadge';

interface HistoryTableProps {
  items: HistoryItem[];
  selectedId?: string | null;
  deletingId?: string | null;
  onSelect: (item: HistoryItem) => void;
  onRequestDelete: (item: HistoryItem) => void;
}

export default function HistoryTable({
  items,
  selectedId,
  deletingId,
  onSelect,
  onRequestDelete,
}: HistoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#303030] bg-[#111111]">
      <table className="w-full min-w-[700px] text-left text-xs">
        <thead className="border-b border-[#303030] bg-[#181818] text-[11px] uppercase tracking-wider text-[#AEB4BE]">
          <tr>
            <th className="px-4 py-3 font-semibold">Date & Time</th>
            <th className="px-4 py-3 font-semibold">Type</th>
            <th className="px-4 py-3 font-semibold">Threat Category</th>
            <th className="px-4 py-3 font-semibold">Preview</th>
            <th className="px-4 py-3 font-semibold">Risk</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#303030]">
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <tr
                key={item.id}
                className={`transition ${isSelected ? 'bg-[#222222]' : 'hover:bg-[#181818]/80'}`}
              >
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#AEB4BE]">
                  {new Date(item.created_at).toLocaleString()}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[#C0C0C0] capitalize">
                  {item.input_type.replace('_', ' ')}
                </td>
                <td className="px-4 py-3 font-semibold text-[#F5F5F5]">{item.threat_category}</td>
                <td className="max-w-[240px] truncate px-4 py-3 text-[#AEB4BE]">
                  {item.input_preview}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <RiskBadge level={item.risk_level} score={item.risk_score} showIcon={false} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => onSelect(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-2.5 py-1.5 text-xs font-medium text-[#F5F5F5] transition hover:border-[#AEB4BE]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#C0C0C0]" />
                      {isSelected ? 'Hide' : 'View'}
                    </button>
                    <button
                      onClick={() => onRequestDelete(item)}
                      disabled={deletingId === item.id}
                      className="inline-flex items-center rounded-lg border border-[#E32636]/40 bg-[#B51225]/15 p-1.5 text-[#E32636] transition hover:bg-[#E32636]/25 disabled:opacity-50"
                      title="Delete record"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
