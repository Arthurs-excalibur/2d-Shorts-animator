#!/usr/bin/env python3
"""
Combine per-dimension scores (0-10) into a weighted diagnostic fit score.

Why a script: the arithmetic (weights, renormalizing when a dimension can't be
assessed, the hook gate, the fix-priority ordering) should be identical every time,
not re-derived by hand.

The weights are a DESIGN DECISION informed by rank-ordering the evidence, not a
fitted model. See references/scoring-rubric.md. The output is a diagnostic, not a
probability of virality.

Usage
  python compute_score.py --json '{"hook": 6, "promise_payoff": 8, "pacing": 5,
        "length_density": 7, "ending": 4, "emotion": 6, "share_trigger": null}'
  python compute_score.py --scores scores.json [--format json|text]

Use null (or omit a key) for a dimension that cannot be assessed from the inputs.
Optionally add "evidence": {"hook": "OBSERVED", "pacing": "MEASURED", ...}.
"""
import argparse
import json
import sys

WEIGHTS = {
    "hook": 25,
    "promise_payoff": 15,
    "pacing": 20,
    "length_density": 10,
    "ending": 10,
    "emotion": 10,
    "share_trigger": 10,
}
LABELS = {
    "hook": "Hook",
    "promise_payoff": "Promise-payoff alignment",
    "pacing": "Pacing & attention resets",
    "length_density": "Length fit & density",
    "ending": "Ending & completion",
    "emotion": "Emotional arousal",
    "share_trigger": "Share trigger / send-ability",
}
RETENTION = ["hook", "promise_payoff", "pacing", "length_density", "ending"]
SHARING = ["emotion", "share_trigger"]
GATE_DIM, GATE_BELOW = "hook", 5.0

BANDS = [  # (minimum overall, label)
    (85, "Strong fit"),
    (70, "Solid"),
    (50, "Needs work"),
    (0, "Rebuild"),
]
BAND_ORDER = [b[1] for b in BANDS]  # best to worst


def band_for(score):
    for floor, label in BANDS:
        if score >= floor:
            return label
    return "Rebuild"


def compute(payload):
    scores = {k: payload.get(k) for k in WEIGHTS}
    evidence = payload.get("evidence", {}) or {}

    for k, v in scores.items():
        if v is None:
            continue
        if not isinstance(v, (int, float)) or isinstance(v, bool) or not (0 <= v <= 10):
            sys.exit(f"Invalid score for '{k}': {v!r}. Use a number from 0 to 10, or null.")
    unknown = [k for k in payload if k not in WEIGHTS and k != "evidence"]
    if unknown:
        sys.exit(f"Unknown keys: {unknown}. Valid: {list(WEIGHTS)} plus 'evidence'.")

    assessed = {k: v for k, v in scores.items() if v is not None}
    if not assessed:
        sys.exit("No dimensions were assessed. Nothing to score.")

    assessed_weight = sum(WEIGHTS[k] for k in assessed)
    total = sum(WEIGHTS[k] * assessed[k] / 10 for k in assessed) / assessed_weight * 100
    total = round(total, 1)
    coverage = round(assessed_weight / sum(WEIGHTS.values()) * 100)

    label = band_for(total)
    gated = False
    hook = scores.get(GATE_DIM)
    if hook is not None and hook < GATE_BELOW and BAND_ORDER.index(label) < BAND_ORDER.index("Needs work"):
        label, gated = "Needs work", True

    # Fix priority: weighted points lost, biggest first.
    breakdown = []
    for k in WEIGHTS:
        v = scores[k]
        lost = None if v is None else round(WEIGHTS[k] * (10 - v) / 10, 1)
        breakdown.append({
            "dimension": k,
            "label": LABELS[k],
            "weight": WEIGHTS[k],
            "score": v,
            "points_lost": lost,
            "evidence_mode": evidence.get(k, "NOT ASSESSABLE" if v is None else "UNSPECIFIED"),
        })
    priority = [b["dimension"] for b in sorted(
        (b for b in breakdown if b["points_lost"] is not None),
        key=lambda b: (-b["points_lost"], list(WEIGHTS).index(b["dimension"])),
    )]

    def sub(group):
        g = {k: assessed[k] for k in group if k in assessed}
        w = sum(WEIGHTS[k] for k in g)
        return None if not w else round(sum(WEIGHTS[k] * g[k] / 10 for k in g) / w * 100, 1)

    warnings = []
    if coverage < 60:
        warnings.append(f"Low coverage ({coverage}%): the score rests on less than 60% of the rubric. Treat it as partial.")
    if gated:
        warnings.append("Hook gate applied: Hook is below 5, so the label is capped at 'Needs work' whatever the total.")
    if hook is None:
        warnings.append("Hook could not be assessed, so the hook gate was not applied.")
    if any(b["evidence_mode"] == "UNSPECIFIED" for b in breakdown if b["score"] is not None):
        warnings.append("Some scores have no evidence mode. Label each as MEASURED, OBSERVED, or REPORTED.")

    return {
        "overall_score": total,
        "label": label,
        "hook_gate_applied": gated,
        "coverage_percent": coverage,
        "retention_subscore": sub(RETENTION),
        "sharing_subscore": sub(SHARING),
        "fix_priority": priority,
        "breakdown": breakdown,
        "warnings": warnings,
        "reminder": "Diagnostic fit score, not a probability of virality. Weights are a design choice, not a fitted model.",
    }


def as_text(r):
    lines = [
        f"Overall: {r['overall_score']}/100 - {r['label']}   (coverage {r['coverage_percent']}%)",
        "Retention subscore: {}   Sharing subscore: {}".format(
            "n/a" if r["retention_subscore"] is None else r["retention_subscore"],
            "n/a" if r["sharing_subscore"] is None else r["sharing_subscore"],
        ),
        "",
        f"{'Dimension':<30}{'Weight':>7}{'Score':>7}{'Lost':>7}  Evidence",
    ]
    for b in r["breakdown"]:
        s = "n/a" if b["score"] is None else f"{b['score']:g}"
        l = "n/a" if b["points_lost"] is None else f"{b['points_lost']:g}"
        lines.append(f"{b['label']:<30}{b['weight']:>7}{s:>7}{l:>7}  {b['evidence_mode']}")
    lines += ["", "Fix order: " + " > ".join(LABELS[k] for k in r["fix_priority"])]
    for w in r["warnings"]:
        lines.append(f"WARNING: {w}")
    lines.append(r["reminder"])
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--json", help="Scores as a JSON string")
    ap.add_argument("--scores", help="Path to a JSON file of scores")
    ap.add_argument("--format", choices=["json", "text"], default="text")
    args = ap.parse_args()

    if args.json:
        payload = json.loads(args.json)
    elif args.scores:
        with open(args.scores) as fh:
            payload = json.load(fh)
    else:
        ap.error("Provide --json or --scores")

    result = compute(payload)
    print(json.dumps(result, indent=2) if args.format == "json" else as_text(result))


if __name__ == "__main__":
    main()