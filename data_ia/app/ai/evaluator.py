"""
evaluator.py
------------
Évalue la précision et le rappel du skill extractor
sur un dataset annoté manuellement.

Usage :
    python -m app.ai.evaluator
"""

from app.ai.skill_extractor import extract_skills

# ── Dataset de test annoté manuellement ──────────────────────────────────
TEST_CASES: list[dict] = [
    {
        "text": "Nous recherchons un développeur Python avec expérience en FastAPI et PostgreSQL.",
        "expected": ["Python", "FastAPI", "PostgreSQL"],
    },
    {
        "text": "Stack : React, TypeScript, Docker, déploiement sur AWS.",
        "expected": ["React", "TypeScript", "Docker", "AWS"],
    },
    {
        "text": "Maîtrise de scikit-learn et Pandas indispensable. Connaissance de Spark appréciée.",
        "expected": ["scikit-learn", "Pandas", "Spark"],
    },
]


def evaluate() -> dict:
    """
    Calcule precision, recall et F1 sur le dataset de test.

    Returns:
        dict: métriques d'évaluation
    """
    total_tp = total_fp = total_fn = 0

    for case in TEST_CASES:
        predicted = set(extract_skills(case["text"]))
        expected  = set(case["expected"])

        tp = len(predicted & expected)
        fp = len(predicted - expected)
        fn = len(expected - predicted)

        total_tp += tp
        total_fp += fp
        total_fn += fn

        print(f"\nTexte   : {case['text'][:60]}...")
        print(f"Attendu : {sorted(expected)}")
        print(f"Prédit  : {sorted(predicted)}")
        print(f"TP={tp} FP={fp} FN={fn}")

    precision = total_tp / (total_tp + total_fp) if (total_tp + total_fp) > 0 else 0
    recall    = total_tp / (total_tp + total_fn) if (total_tp + total_fn) > 0 else 0
    f1        = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0

    metrics = {
        "precision": round(precision, 3),
        "recall":    round(recall, 3),
        "f1":        round(f1, 3),
    }
    print(f"\n── Résultats ──────────────────────")
    print(f"Precision : {metrics['precision']}")
    print(f"Recall    : {metrics['recall']}")
    print(f"F1        : {metrics['f1']}")
    return metrics


if __name__ == "__main__":
    evaluate()
