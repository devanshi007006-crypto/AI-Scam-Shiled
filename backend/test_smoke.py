import httpx

endpoints = [
    ("DIRECT_BACKEND_HEALTH", "GET", "http://127.0.0.1:8001/api/health", None),
    ("VITE_PROXY_HEALTH", "GET", "http://127.0.0.1:5174/api/health", None),
    ("VITE_PROXY_STATS", "GET", "http://127.0.0.1:5174/api/stats", None),
    ("VITE_PROXY_HISTORY", "GET", "http://127.0.0.1:5174/api/history", None),
]

for name, method, url, payload in endpoints:
    try:
        r = httpx.request(method, url, json=payload, timeout=5)
        print(f"{name:22} | status={r.status_code} | ok={r.status_code == 200}")
    except Exception as e:
        print(f"{name:22} | ERROR={type(e).__name__}: {e}")

# Test /api/analyze -> save_history=True -> verify in /api/history & /api/stats -> delete test record
try:
    sample_payload = {
        "content": "URGENT: Your SBI YONO account will be BLOCKED within 24 hours! Click here to update KYC and verify your OTP: http://sbi-kyc-verify-portal.xyz/login",
        "context_type": "sms_message",
        "sender_info": "+91-9823011294",
        "save_history": True,
    }
    r_analyze = httpx.post("http://127.0.0.1:5174/api/analyze", json=sample_payload, timeout=5)
    print(f"PROXY_ANALYZE          | status={r_analyze.status_code}")
    if r_analyze.status_code == 200:
        data = r_analyze.json()
        rec_id = data["id"]
        print(f"  -> score={data['risk_score']} level={data['risk_level']} cat={data['threat_category']} flags={len(data['red_flags'])}")

        r_hist = httpx.get("http://127.0.0.1:5174/api/history", timeout=5)
        found = any(item["id"] == rec_id for item in r_hist.json())
        print(f"  -> persisted_in_history={found}")

        r_stats = httpx.get("http://127.0.0.1:5174/api/stats", timeout=5)
        print(f"  -> stats_total_analyses={r_stats.json()['total_analyses']}")

        r_del = httpx.delete(f"http://127.0.0.1:5174/api/history/{rec_id}", timeout=5)
        print(f"  -> cleanup_delete_status={r_del.status_code}")
except Exception as e:
    print(f"PROXY_ANALYZE          | ERROR={type(e).__name__}: {e}")
