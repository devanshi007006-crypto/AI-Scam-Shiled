import json
import os
import sqlite3
from contextlib import contextmanager
from typing import Any, Dict, List, Optional

DB_PATH = os.getenv("SQLITE_DB_PATH", os.path.join(os.path.dirname(__file__), "scam_shield.db"))


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analysis_history (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                input_preview TEXT NOT NULL,
                input_type TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                risk_level TEXT NOT NULL,
                threat_category TEXT NOT NULL,
                red_flag_count INTEGER NOT NULL,
                result_json TEXT NOT NULL
            )
            """
        )
        conn.commit()


@contextmanager
def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()


def save_analysis(record: Dict[str, Any]) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO analysis_history
            (id, created_at, input_preview, input_type, risk_score, risk_level, threat_category, red_flag_count, result_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                record["id"],
                record["created_at"],
                record["input_preview"],
                record["input_type"],
                record["risk_score"],
                record["risk_level"],
                record["threat_category"],
                len(record.get("red_flags", [])),
                json.dumps(record),
            ),
        )
        conn.commit()


def list_history(limit: int = 100) -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, created_at, input_preview, input_type, risk_score, risk_level, threat_category, red_flag_count, result_json
            FROM analysis_history
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    items: List[Dict[str, Any]] = []
    for row in rows:
        items.append(
            {
                "id": row["id"],
                "created_at": row["created_at"],
                "input_preview": row["input_preview"],
                "input_type": row["input_type"],
                "risk_score": row["risk_score"],
                "risk_level": row["risk_level"],
                "threat_category": row["threat_category"],
                "red_flag_count": row["red_flag_count"],
                "result": json.loads(row["result_json"]),
            }
        )
    return items


def get_history_item(item_id: str) -> Optional[Dict[str, Any]]:
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, created_at, input_preview, input_type, risk_score, risk_level, threat_category, red_flag_count, result_json
            FROM analysis_history
            WHERE id = ?
            """,
            (item_id,),
        ).fetchone()

    if not row:
        return None
    return {
        "id": row["id"],
        "created_at": row["created_at"],
        "input_preview": row["input_preview"],
        "input_type": row["input_type"],
        "risk_score": row["risk_score"],
        "risk_level": row["risk_level"],
        "threat_category": row["threat_category"],
        "red_flag_count": row["red_flag_count"],
        "result": json.loads(row["result_json"]),
    }


def delete_history_item(item_id: str) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM analysis_history WHERE id = ?", (item_id,))
        conn.commit()
        return cur.rowcount > 0


def get_dashboard_stats() -> Dict[str, Any]:
    items = list_history(limit=500)
    total = len(items)
    if total == 0:
        return {
            "total_analyses": 0,
            "threats_detected": 0,
            "safe_count": 0,
            "average_risk_score": 0.0,
            "category_distribution": [],
            "risk_distribution": [
                {"level": "LOW", "count": 0},
                {"level": "MODERATE", "count": 0},
                {"level": "HIGH", "count": 0},
                {"level": "CRITICAL", "count": 0},
            ],
            "recent_activity": [],
        }

    threats = sum(1 for i in items if i["risk_level"] in ("HIGH", "CRITICAL", "MODERATE"))
    safe_count = sum(1 for i in items if i["risk_level"] == "LOW")
    avg_score = round(sum(i["risk_score"] for i in items) / total, 1)

    cat_counts: Dict[str, int] = {}
    risk_counts = {"LOW": 0, "MODERATE": 0, "HIGH": 0, "CRITICAL": 0}
    for item in items:
        cat = item["threat_category"]
        cat_counts[cat] = cat_counts.get(cat, 0) + 1
        lvl = item["risk_level"]
        if lvl in risk_counts:
            risk_counts[lvl] += 1

    category_distribution = [
        {"category": k, "count": v}
        for k, v in sorted(cat_counts.items(), key=lambda x: x[1], reverse=True)[:6]
    ]
    risk_distribution = [{"level": k, "count": v} for k, v in risk_counts.items()]

    return {
        "total_analyses": total,
        "threats_detected": threats,
        "safe_count": safe_count,
        "average_risk_score": avg_score,
        "category_distribution": category_distribution,
        "risk_distribution": risk_distribution,
        "recent_activity": items[:5],
    }
