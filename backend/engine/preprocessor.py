import html
import re
import unicodedata
from dataclasses import dataclass, field
from typing import List


URL_REGEX = re.compile(
    r"(?:https?://|www\.)[^\s<>\"'\)\]]+|(?:[a-zA-Z0-9-]+\.)+(?:com|in|org|net|co|io|xyz|top|tk|ml|ga|cf|gq|info|biz|club|online|site|live|me|ly|cc|ru|cn)(?:/[^\s<>\"'\)\]]*)?",
    re.IGNORECASE,
)
EMAIL_REGEX = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_REGEX = re.compile(r"(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,5}")
UPI_REGEX = re.compile(r"\b[a-zA-Z0-9._-]{2,64}@(?:okicici|oksbi|okaxis|okhdfcbank|ybl|paytm|ibl|axl|upi|apl|fbl)\b", re.IGNORECASE)
CURRENCY_REGEX = re.compile(r"(?:₹|\$|€|£|rs\.?|inr|usd)\s?[\d,]+(?:\.\d{1,2})?", re.IGNORECASE)


@dataclass
class PreprocessedText:
    raw_text: str
    sanitized_text: str
    normalized_text: str
    lowercase_text: str
    urls: List[str] = field(default_factory=list)
    emails: List[str] = field(default_factory=list)
    phones: List[str] = field(default_factory=list)
    upi_ids: List[str] = field(default_factory=list)
    amounts: List[str] = field(default_factory=list)
    word_count: int = 0
    exclamation_count: int = 0
    caps_ratio: float = 0.0
    has_obfuscated_unicode: bool = False


def preprocess_text(raw_text: str) -> PreprocessedText:
    """
    1. Text Preprocessing Module
    Sanitizes HTML/script artifacts without executing anything, normalizes Unicode
    (detecting homoglyph/obfuscated characters), and extracts URLs, emails, phones,
    UPI handles, and currency amounts.
    """
    # Strip HTML tags safely and unescape entities
    no_tags = re.sub(r"<[^>]+>", " ", raw_text)
    sanitized = html.unescape(no_tags)
    sanitized = re.sub(r"\s+", " ", sanitized).strip()

    # Check for suspicious non-ASCII homoglyphs or zero-width characters
    has_zero_width = bool(re.search(r"[\u200b-\u200f\u202a-\u202e\ufeff]", raw_text))
    normalized = unicodedata.normalize("NFKC", sanitized)
    normalized = re.sub(r"[\u200b-\u200f\u202a-\u202e\ufeff]", "", normalized)

    # Detect mixed-script obfuscation (e.g. Cyrillic lookalikes inside Latin words)
    has_cyrillic = bool(re.search(r"[\u0400-\u04FF]", normalized))
    has_latin = bool(re.search(r"[A-Za-z]", normalized))
    has_obfuscated_unicode = has_zero_width or (has_cyrillic and has_latin)

    lowercase_text = normalized.lower()

    # Extract entities
    raw_urls = URL_REGEX.findall(normalized)
    urls: List[str] = []
    for u in raw_urls:
        cleaned_u = u.rstrip(".,;:!?\"'")
        if cleaned_u and cleaned_u not in urls:
            urls.append(cleaned_u)

    emails = list(dict.fromkeys(EMAIL_REGEX.findall(normalized)))
    upi_ids = list(dict.fromkeys(UPI_REGEX.findall(normalized)))
    # Filter out UPI IDs from emails list so they aren't double-counted
    emails = [e for e in emails if e not in upi_ids]

    phones = list(dict.fromkeys(p.strip() for p in PHONE_REGEX.findall(normalized) if len(re.sub(r"\D", "", p)) >= 10))
    amounts = list(dict.fromkeys(CURRENCY_REGEX.findall(normalized)))

    alpha_chars = [c for c in normalized if c.isalpha()]
    upper_chars = [c for c in alpha_chars if c.isupper()]
    caps_ratio = round(len(upper_chars) / len(alpha_chars), 2) if alpha_chars else 0.0

    return PreprocessedText(
        raw_text=raw_text,
        sanitized_text=sanitized,
        normalized_text=normalized,
        lowercase_text=lowercase_text,
        urls=urls,
        emails=emails,
        phones=phones,
        upi_ids=upi_ids,
        amounts=amounts,
        word_count=len(normalized.split()),
        exclamation_count=normalized.count("!"),
        caps_ratio=caps_ratio,
        has_obfuscated_unicode=has_obfuscated_unicode,
    )
