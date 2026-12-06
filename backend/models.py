from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


RiskLevel = Literal["LOW", "MODERATE", "HIGH", "CRITICAL"]


class AnalyzeRequest(BaseModel):
    content: str = Field(..., min_length=3, max_length=15000, description="Suspicious message, email, job offer, or text to analyze")
    context_type: Literal[
        "auto",
        "sms_message",
        "email",
        "job_offer",
        "shopping_promo",
        "payment_upi",
        "website_url",
        "social_support",
    ] = Field(default="auto", description="Optional user-selected content context")
    sender_info: Optional[str] = Field(default=None, max_length=300, description="Optional sender email/phone/handle")
    save_history: bool = Field(default=True, description="Whether to persist anonymized summary to local history")

    @field_validator("content")
    @classmethod
    def strip_content(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 3:
            raise ValueError("Content must be at least 3 characters long.")
        return cleaned


class UrlCheckRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2048, description="URL or domain to safely inspect")
    save_history: bool = Field(default=True, description="Whether to persist result to local history")

    @field_validator("url")
    @classmethod
    def strip_url(cls, v: str) -> str:
        cleaned = v.strip()
        if " " in cleaned:
            cleaned = cleaned.split()[0]
        if len(cleaned) < 4:
            raise ValueError("Please enter a valid URL or domain.")
        return cleaned


class EmailAnalyzeRequest(BaseModel):
    sender_email: Optional[str] = Field(default=None, max_length=300)
    sender_display_name: Optional[str] = Field(default=None, max_length=200)
    subject: Optional[str] = Field(default=None, max_length=500)
    body: str = Field(..., min_length=3, max_length=15000)
    urls: Optional[List[str]] = Field(default=None)
    save_history: bool = Field(default=True)

    @field_validator("body")
    @classmethod
    def strip_body(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 3:
            raise ValueError("Email body must be at least 3 characters long.")
        return cleaned


class RedFlag(BaseModel):
    id: str
    title: str
    category: str
    severity: Literal["low", "medium", "high", "critical"]
    evidence: str
    why_it_matters: str
    source_module: str
    score_contribution: Optional[int] = None
    recommended_action: Optional[str] = None


class UrlFinding(BaseModel):
    url: str
    normalized_url: str
    scheme: str
    domain: str
    subdomain: str
    tld: str
    uses_https: bool
    is_ip_address: bool
    is_shortener: bool
    has_suspicious_tld: bool
    has_suspicious_params: bool
    lookalike_target: Optional[str] = None
    typosquatting_distance: Optional[int] = None
    risk_score: int
    verified_findings: List[str]
    unconfirmed_indicators: List[str]
    reputation_status: str
    history_saved: bool = True
    history_save_error: Optional[str] = None


class Recommendation(BaseModel):
    priority: Literal["immediate", "important", "precaution"]
    action: str
    reason: str


class AnalysisResult(BaseModel):
    id: str
    created_at: str
    input_preview: str
    input_type: str
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: RiskLevel
    threat_category: str
    detected_patterns: List[str]
    suspicious_phrases: List[str]
    extracted_urls: List[str]
    red_flags: List[RedFlag]
    url_analyses: List[UrlFinding]
    explanation: str
    confidence_level: Literal["High", "Medium", "Moderate-Low"]
    confidence_score: int = Field(..., ge=0, le=100)
    analysis_limitations: List[str]
    recommendations: List[Recommendation]
    module_scores: Dict[str, int]
    ai_enhanced: bool = False
    ai_summary: Optional[str] = None
    engine_mode: str = "local_only"
    local_risk_score: Optional[int] = None
    gemini_analysis: Optional[Dict[str, Any]] = None
    gemini_status: Optional[str] = None
    history_saved: bool = True
    history_save_error: Optional[str] = None


class HistoryItem(BaseModel):
    id: str
    created_at: str
    input_preview: str
    input_type: str
    risk_score: int
    risk_level: RiskLevel
    threat_category: str
    red_flag_count: int
    result: Dict[str, Any]


class DashboardStats(BaseModel):
    total_analyses: int
    threats_detected: int
    safe_count: int
    average_risk_score: float
    category_distribution: List[Dict[str, Any]]
    risk_distribution: List[Dict[str, Any]]
    recent_activity: List[HistoryItem]
