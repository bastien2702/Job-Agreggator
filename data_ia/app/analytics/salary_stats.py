from __future__ import annotations
import re


def _parse_salary(salary_str: str) -> tuple:
    if not salary_str:
        return None, None
    numbers = re.findall(r'\d+(?:\s?\d+)*', salary_str.replace(' ', '').replace('\xa0', ''))
    values = [float(n.replace(' ', '')) for n in numbers if float(n.replace(' ', '')) > 1000]
    if len(values) >= 2:
        return values[0], values[1]
    if len(values) == 1:
        return values[0], values[0]
    return None, None


def get_salary_stats(offers: list) -> dict:
    pairs = [_parse_salary(o.get("salary", "")) for o in offers]
    pairs = [(mn, mx) for mn, mx in pairs if mn is not None]

    if not pairs:
        return {"salary_min": None, "salary_max": None, "salary_mean": None, "salary_median": None, "count": 0}

    mins = [mn for mn, _ in pairs]
    maxs = [mx for _, mx in pairs]
    sorted_mins = sorted(mins)
    n = len(sorted_mins)
    median = sorted_mins[n // 2] if n % 2 else (sorted_mins[n // 2 - 1] + sorted_mins[n // 2]) / 2

    return {
        "salary_min": min(mins),
        "salary_max": max(maxs),
        "salary_mean": round(sum(mins) / n, 0),
        "salary_median": median,
        "count": n,
    }
