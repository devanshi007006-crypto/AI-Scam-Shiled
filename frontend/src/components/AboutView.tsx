import React from 'react';
import { Info, Shield, Cpu, Lock, Layers, Target } from 'lucide-react';

const MODULES = [
  '1. Text Preprocessing & Unicode Normalization',
  '2. Phishing & Credential Harvesting Detection',
  '3. Social Engineering & Psychological Manipulation',
  '4. URL Risk, Shortener & Typosquatting Analysis',
  '5. Fake Job, Lottery & Investment Offer Detection',
  '6. Weighted Multi-Vector Risk Scoring Engine',
  '7. Explainable Evidence & Confidence Generator',
  '8. Threat-Specific Safety Recommendation Engine',
];

export default function AboutView() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#303030] bg-[#181818] p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#F5F5F5]">
          <Info className="h-5 w-5 text-[#E32636]" />
          About AI Scam Shield
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#AEB4BE]">
          <strong className="text-[#F5F5F5]">AI Scam Shield</strong> — <em>Detect. Understand. Stay Protected.</em>{' '}
          is an explainable AI-powered cybersecurity platform built to help everyday users identify phishing,
          UPI fraud, fake job offers, social engineering, and malicious websites—while clearly explaining{' '}
          <em>why</em> content is suspicious and what actions to take.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#303030] bg-[#111111] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <Target className="h-4 w-4 text-[#E32636]" />
              Problem Statement & Objectives
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">
              Digital scams rely on psychological pressure, impersonation, and deceptive links rather than pure
              malware. Simple binary "safe/unsafe" labels leave users confused. AI Scam Shield bridges this gap
              with transparent, evidence-backed risk scoring (0–100) and actionable guidance.
            </p>
          </div>

          <div className="rounded-xl border border-[#303030] bg-[#111111] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <Cpu className="h-4 w-4 text-[#C0C0C0]" />
              Technology Stack
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">
              <strong className="text-[#F5F5F5]">Frontend:</strong> React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React.
              <br />
              <strong className="text-[#F5F5F5]">Backend:</strong> Python FastAPI, Pydantic, SQLite, HTTPX, plus optional Gemini/OpenAI API enhancement with full local fallback.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-[#303030] bg-[#111111] p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
              <Layers className="h-4 w-4 text-[#E32636]" />
              8-Module Detection Architecture
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#AEB4BE]">
              {MODULES.map((m) => (
                <li key={m} className="rounded-lg bg-[#181818] px-3 py-2 ring-1 ring-[#303030]">
                  {m}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-[#303030] bg-[#111111] p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
                <Lock className="h-4 w-4 text-[#C0C0C0]" />
                Privacy & Zero-Execution Guarantee
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">
                Submitted text is sanitized to strip HTML/scripts and is never executed. Suspicious URLs are
                evaluated using static structural parsing, Levenshtein typosquatting distance, and optional
                reputation APIs—AI Scam Shield never visits or renders suspicious websites.
              </p>
            </div>

            <div className="rounded-xl border border-[#E32636]/40 bg-[#111111] p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F5F5F5]">
                <Shield className="h-4 w-4 text-[#E32636]" />
                Emergency Reporting (India)
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#AEB4BE]">
                If you have suffered financial cyber fraud, immediately call{' '}
                <strong className="text-[#F5F5F5]">1930</strong> (National Cyber Crime Helpline) or file a
                complaint at <strong className="text-[#E32636]">https://cybercrime.gov.in</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
