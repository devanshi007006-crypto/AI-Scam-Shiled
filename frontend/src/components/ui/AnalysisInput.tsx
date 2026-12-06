import React from 'react';
import { Loader2, Trash2, Beaker, ScanSearch } from 'lucide-react';
import { ErrorState } from './StatusStates';

export interface SampleCase {
  id: string;
  label: string;
  tag: string;
  context_type: string;
  sender_info?: string;
  content: string;
}

interface AnalysisInputProps {
  title: string;
  description: string;
  content: string;
  onChangeContent: (val: string) => void;
  contextType: string;
  onChangeContext: (val: string) => void;
  contextOptions: { value: string; label: string }[];
  senderInfo: string;
  onChangeSender: (val: string) => void;
  samples: SampleCase[];
  onLoadSample: (sample: SampleCase) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClear: () => void;
  loading: boolean;
  error: string;
  submitLabel?: string;
}

export default function AnalysisInput({
  title,
  description,
  content,
  onChangeContent,
  contextType,
  onChangeContext,
  contextOptions,
  senderInfo,
  onChangeSender,
  samples,
  onLoadSample,
  onSubmit,
  onClear,
  loading,
  error,
  submitLabel = 'Analyze for Scams',
}: AnalysisInputProps) {
  return (
    <div className="rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-xl">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
          <ScanSearch className="h-5 w-5 text-[#E32636]" />
          {title}
        </h2>
        <p className="mt-1 text-xs text-[#AEB4BE]">{description}</p>
      </div>

      {samples.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C0C0C0]">
            <Beaker className="h-3.5 w-3.5 text-[#E32636]" />
            <span>Sample Test Cases:</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onLoadSample(sample)}
                className="rounded-lg border border-[#303030] bg-[#222222] px-2.5 py-1.5 text-left text-xs transition hover:border-[#E32636]/60 hover:bg-[#111111]"
              >
                <span className="font-medium text-[#F5F5F5]">{sample.label}</span>
                <span className="ml-1.5 text-[10px] text-[#777777]">({sample.tag})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#AEB4BE]">Analysis Category</label>
            <select
              value={contextType}
              onChange={(e) => onChangeContext(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
            >
              {contextOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#AEB4BE]">
              Sender Email / Phone / Handle <span className="text-[#777777]">(Optional)</span>
            </label>
            <input
              type="text"
              value={senderInfo}
              onChange={(e) => onChangeSender(e.target.value)}
              placeholder="e.g. security@paypa1-support.top or +91-98..."
              className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-[#AEB4BE]">
              Suspicious Message, Offer, or Communication
            </label>
            <span className="font-mono text-[11px] text-[#777777]">{content.length} / 15000 chars</span>
          </div>
          <textarea
            rows={5}
            maxLength={15000}
            value={content}
            onChange={(e) => onChangeContent(e.target.value)}
            placeholder="Paste SMS, WhatsApp message, social media DM, job offer, or promotional text..."
            className="mt-1.5 w-full rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#777777] focus:border-[#E32636] focus:outline-none focus:ring-1 focus:ring-[#E32636]"
          />
        </div>

        <ErrorState message={error} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-3.5 py-2 text-xs font-medium text-[#C0C0C0] transition hover:border-[#AEB4BE] hover:text-[#F5F5F5]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>

          <button
            type="submit"
            disabled={loading || content.trim().length < 3}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E32636] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#E32636]/20 transition hover:bg-[#B51225] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" />
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
