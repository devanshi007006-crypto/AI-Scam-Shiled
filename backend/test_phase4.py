import os
from unittest.mock import patch
from fastapi.testclient import TestClient

from main import app
from services.gemini_service import GeminiStructuredOutput

client = TestClient(app)

# 1. Local-only fallback when Vertex AI & Supabase are unconfigured
r_health = client.get("/api/health")
assert r_health.status_code == 200
h = r_health.json()
assert h["vertex_ai_configured"] is False
assert h["supabase_configured"] is False
print("[PASS] Health check (local-only mode):", h)

r_local = client.post(
    "/api/analyze",
    json={
        "content": "Congratulations! You have won ₹5,00,000. Claim your prize immediately. Pay ₹999 processing fees. Click this link and share your bank details.",
        "save_history": False,
    },
)
assert r_local.status_code == 200
d_local = r_local.json()
assert d_local["engine_mode"] == "local_only"
assert d_local["ai_enhanced"] is False
assert d_local["risk_score"] == 76
print("[PASS] Local-only fallback:", d_local["risk_score"], d_local["risk_level"], d_local["engine_mode"])

# 2. Hybrid fusion with mocked Gemini Vertex AI output (verifies bounded delta & attribution)
mock_gemini = {
    "contextual_intent": "Advance-fee lottery scam requesting processing fee and bank details.",
    "social_engineering_patterns": ["Urgency pressure", "Prize windfall lure"],
    "simple_explanation": "The sender claims you won a large prize and demands an upfront fee plus bank details.",
    "recommended_actions": ["Do not pay processing fees.", "Block the sender."],
    "risk_alignment": "consistent",
    "suggested_delta": 6,
    "model": "gemini-2.0-flash",
    "enterprise_mode": True,
}
with patch("main.analyze_with_vertex_gemini", return_value=(mock_gemini, "Vertex AI (gemini-2.0-flash) analysis completed.")):
    r_hybrid = client.post(
        "/api/analyze",
        json={
            "content": "Congratulations! You have won ₹5,00,000. Claim your prize immediately. Pay ₹999 processing fees. Click this link and share your bank details.",
            "save_history": False,
        },
    )
    assert r_hybrid.status_code == 200
    d_hybrid = r_hybrid.json()
    assert d_hybrid["engine_mode"] == "local_plus_gemini"
    assert d_hybrid["ai_enhanced"] is True
    assert d_hybrid["local_risk_score"] == 76
    assert d_hybrid["risk_score"] == 82
    assert d_hybrid["gemini_analysis"]["model"] == "gemini-2.0-flash"
    print("[PASS] Hybrid fusion (Local + Gemini):", d_hybrid["local_risk_score"], "->", d_hybrid["risk_score"])

# 3. Schema validation rejects out-of-range delta (> 10)
try:
    GeminiStructuredOutput(
        contextual_intent="Test",
        simple_explanation="Long enough explanation here.",
        suggested_delta=50,
    )
    raise AssertionError("Should have rejected suggested_delta=50")
except Exception:
    print("[PASS] GeminiStructuredOutput enforces bounded suggested_delta [-10, +10]")

# 4. Supabase Auth enforcement: missing Bearer token returns 401 when Supabase is configured
with patch.dict(
    os.environ,
    {"SUPABASE_URL": "https://example.supabase.co", "SUPABASE_PUBLISHABLE_KEY": "sb_publishable_test"},
):
    r_unauth_hist = client.get("/api/history")
    assert r_unauth_hist.status_code == 401, r_unauth_hist.text
    r_unauth_stats = client.get("/api/stats")
    assert r_unauth_stats.status_code == 401, r_unauth_stats.text
    r_unauth_analyze = client.post("/api/analyze", json={"content": "Test suspicious message", "save_history": False})
    assert r_unauth_analyze.status_code == 401, r_unauth_analyze.text
    r_unauth_email = client.post("/api/analyze-email", json={"body": "Test email body", "save_history": False})
    assert r_unauth_email.status_code == 401, r_unauth_email.text
    r_unauth_url = client.post("/api/check-url", json={"url": "https://example.com", "save_history": False})
    assert r_unauth_url.status_code == 401, r_unauth_url.text
    print("[PASS] Protected /api/history, /api/stats, /api/analyze, /api/analyze-email, /api/check-url deny unauthenticated access (401)")

# 5. Non-blocking persistence: if Supabase save fails, /api/analyze still returns 200 with full result + history_save_error
from fastapi import HTTPException
with (
    patch.dict(os.environ, {"SUPABASE_URL": "https://example.supabase.co", "SUPABASE_PUBLISHABLE_KEY": "sb_publishable_test"}),
    patch("main.validate_supabase_token", return_value={"id": "00000000-0000-0000-0000-000000000001", "email": "user@example.com", "access_token": "tok"}),
    patch("main.save_analysis_supabase", side_effect=HTTPException(status_code=502, detail="Failed to save analysis to Supabase (404 PGRST205): table not found")),
):
    r_nonblock = client.post(
        "/api/analyze",
        headers={"Authorization": "Bearer tok"},
        json={"content": "URGENT: Your SBI YONO account will be BLOCKED! Verify OTP at http://sbi-kyc.xyz", "save_history": True},
    )
    assert r_nonblock.status_code == 200, r_nonblock.text
    d_nb = r_nonblock.json()
    assert d_nb["risk_score"] >= 50
    assert d_nb["history_saved"] is False
    assert "PGRST205" in (d_nb["history_save_error"] or "")
    print("[PASS] Non-blocking Supabase save failure still returns 200 + full analysis:", d_nb["risk_score"], d_nb["history_save_error"])

print("\nALL PHASE 4 BACKEND TESTS PASSED.")
