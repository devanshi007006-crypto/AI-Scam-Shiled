import ipaddress
import os
import re
from typing import Dict, List, Optional, Tuple
from urllib.parse import parse_qs, urlparse
import httpx
from .phishing import ModuleResult
from .preprocessor import PreprocessedText


URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
    "rb.gy", "cutt.ly", "shorturl.at", "tiny.cc", "rebrand.ly", "s.id", "clck.ru",
}

SUSPICIOUS_TLDS = {
    "xyz", "top", "tk", "ml", "ga", "cf", "gq", "club", "work", "click", "loan",
    "win", "vip", "icu", "buzz", "cam", "cfd", "sbs", "rest",
}

KNOWN_BRAND_DOMAINS = [
    "google.com", "microsoft.com", "apple.com", "amazon.in", "amazon.com",
    "flipkart.com", "paypal.com", "sbi.co.in", "onlinesbi.sbi", "hdfcbank.com",
    "icicibank.com", "axisbank.com", "kotak.com", "paytm.com", "phonepe.com",
    "npci.org.in", "incometax.gov.in", "uidai.gov.in", "whatsapp.com", "netflix.com",
    "linkedin.com", "instagram.com", "facebook.com",
]

SUSPICIOUS_PARAM_KEYS = {"redirect", "next", "url", "target", "goto", "return", "token", "session", "otp", "auth"}


def _levenshtein(a: str, b: str) -> int:
    if len(a) < len(b):
        return _levenshtein(b, a)
    if len(b) == 0:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a):
        curr = [i + 1]
        for j, cb in enumerate(b):
            curr.append(min(prev[j + 1] + 1, curr[j] + 1, prev[j] + (ca != cb)))
        prev = curr
    return prev[-1]


def _normalize_url(raw_url: str) -> str:
    u = raw_url.strip()
    if not re.match(r"^https?://", u, re.IGNORECASE):
        return "http://" + u
    return u


def _check_virustotal_optional(url: str) -> Optional[str]:
    api_key = os.getenv("VIRUSTOTAL_API_KEY", "").strip()
    if not api_key:
        return None
    try:
        import base64
        url_id = base64.urlsafe_b64encode(url.encode()).decode().strip("=")
        resp = httpx.get(
            f"https://www.virustotal.com/api/v3/urls/{url_id}",
            headers={"x-apikey": api_key},
            timeout=4.0,
        )
        if resp.status_code == 200:
            stats = resp.json().get("data", {}).get("attributes", {}).get("last_analysis_stats", {})
            malicious = stats.get("malicious", 0)
            suspicious = stats.get("suspicious", 0)
            if malicious > 0 or suspicious > 0:
                return f"VirusTotal flagged by {malicious} malicious / {suspicious} suspicious engines."
            return "VirusTotal has no malicious flags on record."
    except Exception:
        return None
    return None


def analyze_single_url(raw_url: str) -> Dict:
    """
    4. URL Risk Analysis Module (Single URL)
    Safely parses URL structure without ever opening or executing the target page.
    Clearly separates verified structural findings from unconfirmed indicators.
    """
    had_explicit_scheme = bool(re.match(r"^https?://", raw_url.strip(), re.IGNORECASE))
    normalized = _normalize_url(raw_url)
    parsed = urlparse(normalized)
    scheme = parsed.scheme.lower()
    netloc = parsed.netloc.lower()
    host = netloc.split(":")[0]
    if "@" in host:
        host = host.split("@")[-1]

    uses_https = had_explicit_scheme and scheme == "https"
    is_ip = False
    try:
        ipaddress.ip_address(host.strip("[]"))
        is_ip = True
    except ValueError:
        is_ip = False

    parts = [p for p in host.split(".") if p]
    tld = parts[-1] if len(parts) >= 2 and not is_ip else ""
    base_domain = ".".join(parts[-2:]) if len(parts) >= 2 and not is_ip else host
    # Handle common 2-part ccTLDs like .co.in, .gov.in
    if len(parts) >= 3 and parts[-2] in {"co", "gov", "org", "ac", "net"} and len(parts[-1]) == 2:
        base_domain = ".".join(parts[-3:])
        subdomain = ".".join(parts[:-3])
    else:
        subdomain = ".".join(parts[:-2]) if len(parts) > 2 else ""

    is_shortener = host in URL_SHORTENERS or base_domain in URL_SHORTENERS
    has_suspicious_tld = tld in SUSPICIOUS_TLDS

    query_params = parse_qs(parsed.query)
    suspicious_params = [k for k in query_params.keys() if k.lower() in SUSPICIOUS_PARAM_KEYS]
    has_suspicious_params = len(suspicious_params) > 0

    verified: List[str] = []
    unconfirmed: List[str] = []
    score = 0

    # 1. HTTPS check
    if not had_explicit_scheme:
        unconfirmed.append("URL scheme (HTTP vs HTTPS) was not specified in the input.")
        score += 6
    elif not uses_https:
        verified.append("URL uses unencrypted HTTP instead of HTTPS.")
        score += 18
    else:
        verified.append("URL uses HTTPS scheme (note: HTTPS alone does not guarantee legitimacy).")

    # 2. IP-based URL
    if is_ip:
        verified.append(f"URL points directly to a raw IP address ({host}) instead of a registered domain.")
        score += 34

    # 3. @ credential trick
    if "@" in netloc:
        verified.append("URL contains '@' symbol in authority section, a classic trick to obscure the real destination host.")
        score += 30

    # 4. Shortener
    if is_shortener:
        verified.append(f"Domain '{host}' is a known URL shortener.")
        unconfirmed.append("Final redirect destination cannot be confirmed without following the link (blocked for safety).")
        score += 24

    # 5. Suspicious TLD
    if has_suspicious_tld:
        verified.append(f"Uses high-risk or frequently abused top-level domain (.{tld}).")
        score += 16

    # 6. Excessive subdomains or brand in subdomain
    if subdomain:
        sub_parts = subdomain.split(".")
        if len(sub_parts) >= 2:
            verified.append(f"Deeply nested subdomains detected ({subdomain}).")
            score += 12
        for brand_dom in KNOWN_BRAND_DOMAINS:
            brand_name = brand_dom.split(".")[0]
            if brand_name in subdomain and brand_name not in base_domain:
                verified.append(f"Brand keyword '{brand_name}' appears in subdomain while actual domain is '{base_domain}'.")
                score += 28
                break

    # 7. Typosquatting / lookalike check
    lookalike_target: Optional[str] = None
    typo_dist: Optional[int] = None
    if not is_ip and base_domain:
        for known in KNOWN_BRAND_DOMAINS:
            if base_domain == known:
                break
            known_label = known.split(".")[0]
            curr_label = base_domain.split(".")[0]
            # Normalize common character substitutions (0->o, 1->l, rn->m)
            norm_curr = curr_label.replace("0", "o").replace("1", "l").replace("rn", "m")
            dist = _levenshtein(curr_label, known_label)
            norm_dist = _levenshtein(norm_curr, known_label)
            best_dist = min(dist, norm_dist)
            if 0 < best_dist <= 2 and len(known_label) >= 4:
                lookalike_target = known
                typo_dist = best_dist
                verified.append(f"Domain '{base_domain}' closely resembles '{known}' (possible typosquatting).")
                score += 35
                break
            elif known_label in curr_label and base_domain != known:
                lookalike_target = known
                typo_dist = 0
                verified.append(f"Domain '{base_domain}' embeds brand name '{known_label}' (lookalike domain pattern).")
                score += 26
                break

    # 8. Suspicious parameters or long obfuscated path
    if has_suspicious_params:
        verified.append(f"Contains sensitive/redirect query parameters: {', '.join(suspicious_params)}.")
        score += 14
    if len(normalized) > 110:
        verified.append(f"Unusually long URL ({len(normalized)} characters), often used to hide the real domain.")
        score += 8

    # 9. Optional reputation API
    vt_result = _check_virustotal_optional(normalized)
    if vt_result:
        reputation_status = vt_result
        if "malicious" in vt_result and not vt_result.startswith("VirusTotal has no"):
            score += 35
            verified.append(vt_result)
        else:
            verified.append(vt_result)
    else:
        reputation_status = "External reputation API not configured; assessed via static structural & typosquatting analysis."
        unconfirmed.append("Live domain age, SSL certificate issuer, and external blocklist status were not queried.")

    return {
        "url": raw_url,
        "normalized_url": normalized,
        "scheme": scheme,
        "domain": base_domain or host,
        "subdomain": subdomain,
        "tld": tld,
        "uses_https": uses_https,
        "is_ip_address": is_ip,
        "is_shortener": is_shortener,
        "has_suspicious_tld": has_suspicious_tld,
        "has_suspicious_params": has_suspicious_params,
        "lookalike_target": lookalike_target,
        "typosquatting_distance": typo_dist,
        "risk_score": min(score, 100),
        "verified_findings": verified,
        "unconfirmed_indicators": unconfirmed,
        "reputation_status": reputation_status,
    }


def analyze_urls_in_text(prep: PreprocessedText) -> Tuple[ModuleResult, List[Dict]]:
    """
    Runs URL Risk Analysis across all extracted URLs in a message.
    """
    if not prep.urls:
        return ModuleResult(score=0), []

    url_reports: List[Dict] = []
    signals: List[Dict] = []
    phrases: List[str] = []
    patterns: List[str] = []
    max_url_score = 0

    for idx, url in enumerate(prep.urls[:5]):
        report = analyze_single_url(url)
        url_reports.append(report)
        max_url_score = max(max_url_score, report["risk_score"])

        if report["risk_score"] >= 20:
            phrases.append(url)
            if report["is_shortener"]:
                patterns.append("Shortened URL Obfuscation")
            if report["lookalike_target"]:
                patterns.append("Lookalike / Typosquatting Domain")
            if report["is_ip_address"]:
                patterns.append("Raw IP Address URL")
            if not report["uses_https"] and report["scheme"] == "http":
                patterns.append("Insecure HTTP Link")

            severity = "critical" if report["risk_score"] >= 60 else "high" if report["risk_score"] >= 35 else "medium"
            signals.append(
                {
                    "id": f"url_{idx}",
                    "title": f"Suspicious Link Detected ({report['domain']})",
                    "category": "Malicious / Suspicious URL",
                    "severity": severity,
                    "evidence": url,
                    "why_it_matters": " ".join(report["verified_findings"][:2]) or "URL exhibits structural risk indicators.",
                    "source_module": "URL Risk Analysis Module",
                }
            )

    return (
        ModuleResult(
            score=max_url_score,
            signals=signals,
            phrases=list(dict.fromkeys(phrases)),
            patterns=list(dict.fromkeys(patterns)),
        ),
        url_reports,
    )
