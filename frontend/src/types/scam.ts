export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface RedFlag {
  id: string;
  title: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence: string;
  why_it_matters: string;
  source_module: string;
  score_contribution?: number;
  recommended_action?: string;
}

export interface UrlFinding {
  url: string;
  normalized_url: string;
  scheme: string;
  domain: string;
  subdomain: string;
  tld: string;
  uses_https: boolean;
  is_ip_address: boolean;
  is_shortener: boolean;
  has_suspicious_tld: boolean;
  has_suspicious_params: boolean;
  lookalike_target?: string | null;
  typosquatting_distance?: number | null;
  risk_score: number;
  verified_findings: string[];
  unconfirmed_indicators: string[];
  reputation_status: string;
  history_saved?: boolean;
  history_save_error?: string | null;
}

export interface Recommendation {
  priority: 'immediate' | 'important' | 'precaution';
  action: string;
  reason: string;
}

export interface GeminiAnalysis {
  contextual_intent: string;
  social_engineering_patterns: string[];
  simple_explanation: string;
  recommended_actions: string[];
  risk_alignment: 'lower' | 'consistent' | 'higher';
  suggested_delta: number;
  model?: string;
}

export interface AnalysisResult {
  id: string;
  created_at: string;
  input_preview: string;
  input_type: string;
  risk_score: number;
  risk_level: RiskLevel;
  threat_category: string;
  detected_patterns: string[];
  suspicious_phrases: string[];
  extracted_urls: string[];
  red_flags: RedFlag[];
  url_analyses: UrlFinding[];
  explanation: string;
  confidence_level: 'High' | 'Medium' | 'Moderate-Low';
  confidence_score: number;
  analysis_limitations: string[];
  recommendations: Recommendation[];
  module_scores: Record<string, number>;
  ai_enhanced: boolean;
  ai_summary?: string | null;
  engine_mode?: 'local_only' | 'local_plus_gemini' | string;
  local_risk_score?: number | null;
  gemini_analysis?: GeminiAnalysis | null;
  gemini_status?: string | null;
  history_saved?: boolean;
  history_save_error?: string | null;
}

export interface HistoryItem {
  id: string;
  created_at: string;
  input_preview: string;
  input_type: string;
  risk_score: number;
  risk_level: RiskLevel;
  threat_category: string;
  red_flag_count: number;
  result: AnalysisResult;
}

export interface DashboardStats {
  total_analyses: number;
  threats_detected: number;
  safe_count: number;
  average_risk_score: number;
  category_distribution: { category: string; count: number }[];
  risk_distribution: { level: RiskLevel; count: number }[];
  recent_activity: HistoryItem[];
}

export interface HealthResponse {
  status: string;
  service: string;
  ai_api_configured: boolean;
  vertex_ai_configured?: boolean;
  supabase_configured?: boolean;
  engine_mode: string;
}
