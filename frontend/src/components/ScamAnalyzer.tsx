import React, { useState } from 'react';
import { api } from '../api/client';
import { TEST_SAMPLES } from '../data/samples';
import type { AnalysisResult } from '../types/scam';
import RiskReport from './RiskReport';
import AnalysisInput, { type SampleCase } from './ui/AnalysisInput';
import { LoadingState } from './ui/StatusStates';

const CONTEXT_OPTIONS = [
  { value: 'auto', label: 'Automatic Detection' },
  { value: 'sms_message', label: 'Phishing (SMS / WhatsApp)' },
  { value: 'payment_upi', label: 'Financial Fraud (UPI / Banking)' },
  { value: 'job_offer', label: 'Fake Job Offer' },
  { value: 'shopping_promo', label: 'Fake Offer / Promotion' },
  { value: 'social_support', label: 'Social Engineering / Impersonation' },
  { value: 'email', label: 'Email Communication' },
];

interface ScamAnalyzerProps {
  activeResult: AnalysisResult | null;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
  onResult: (res: AnalysisResult) => void;
}

export default function ScamAnalyzer({
  activeResult,
  isAuthenticated = true,
  onRequireAuth,
  onResult,
}: ScamAnalyzerProps) {
  const [content, setContent] = useState('');
  const [contextType, setContextType] = useState('auto');
  const [senderInfo, setSenderInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (content.trim().length < 3) {
      setError('Please enter at least 3 characters to analyze.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.analyze({
        content,
        context_type: contextType,
        sender_info: senderInfo.trim() || null,
        save_history: true,
      });
      onResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze content.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = (sample: SampleCase) => {
    setContent(sample.content);
    setContextType(sample.context_type);
    setSenderInfo(sample.sender_info || '');
    setError('');
  };

  return (
    <div className="space-y-6">
      <AnalysisInput
        title="AI Scam Analyzer"
        description="Paste SMS, WhatsApp messages, social media DMs, fake job offers, or promotional text for multi-layer explainable detection."
        content={content}
        onChangeContent={setContent}
        contextType={contextType}
        onChangeContext={setContextType}
        contextOptions={CONTEXT_OPTIONS}
        senderInfo={senderInfo}
        onChangeSender={setSenderInfo}
        samples={TEST_SAMPLES}
        onLoadSample={handleLoadSample}
        onSubmit={handleAnalyze}
        onClear={() => {
          setContent('');
          setSenderInfo('');
          setError('');
        }}
        loading={loading}
        error={error}
      />

      {loading ? <LoadingState /> : activeResult && <RiskReport result={activeResult} />}
    </div>
  );
}
