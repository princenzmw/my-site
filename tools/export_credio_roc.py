"""Export Credio's held-out test-set ROC curve and threshold table for the homepage panel.

Re-scores the shipped champion model (models/model.joblib) on the exact stratified
60/20/20 test split used in the Credio repository (seed 42), checks the result against
models/metrics.json, and writes src/lib/credio-roc.json.

Run (from my-site/):
    uv run --with scikit-learn==1.8.0 --with pandas==3.0.2 --with numpy==2.4.4 \
        --with joblib python tools/export_credio_roc.py \
        --repo ../credit-risk-scorecard --data path/to/cs-training.csv
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parent.parent / "src" / "lib" / "credio-roc.json"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", required=True, type=Path)
    parser.add_argument("--data", required=True, type=Path)
    args = parser.parse_args()

    repo = args.repo.resolve()
    sys.path.insert(0, str(repo))
    import joblib
    from sklearn.metrics import roc_auc_score, roc_curve

    from creditrisk.data import load_raw, split_data, xy

    metrics = json.loads((repo / "models" / "metrics.json").read_text())
    model = joblib.load(repo / "models" / "model.joblib")

    _, _, test = split_data(load_raw(args.data))
    x_test, y_test = xy(test)
    p = model.predict_proba(x_test)[:, 1]
    y = y_test.to_numpy()

    auc = roc_auc_score(y, p)
    if abs(auc - metrics["test"]["roc_auc"]) > 1e-6:
        raise SystemExit(f"Test AUC {auc:.6f} does not match metrics.json {metrics['test']['roc_auc']:.6f}")

    def confusion(t: float) -> dict[str, int]:
        pred = p >= t
        return {
            "tp": int(((pred == 1) & (y == 1)).sum()),
            "fp": int(((pred == 1) & (y == 0)).sum()),
            "fn": int(((pred == 0) & (y == 1)).sum()),
            "tn": int(((pred == 0) & (y == 0)).sum()),
        }

    shipped = metrics["confusion_test"]
    check = confusion(metrics["threshold"])
    for k in ("tp", "fp", "fn", "tn"):
        if check[k] != shipped[k]:
            raise SystemExit(f"Confusion mismatch at shipped threshold: {check} vs {shipped}")

    # Threshold table: 0.02 to 0.80 in 0.01 steps (what the slider reads).
    thresholds = [round(t, 2) for t in np.arange(0.02, 0.805, 0.01)]
    table = [{"t": t, **confusion(t)} for t in thresholds]

    # Curve: downsample sklearn's ROC to about 80 vertices for an SVG path.
    fpr, tpr, _ = roc_curve(y, p)
    idx = np.unique(np.concatenate([
        np.searchsorted(fpr, np.linspace(0, 1, 60)),
        np.searchsorted(tpr, np.linspace(0, 1, 30)),
    ]).clip(0, len(fpr) - 1))
    curve = [[round(float(fpr[i]), 4), round(float(tpr[i]), 4)] for i in idx]
    if curve[0] != [0.0, 0.0]:
        curve.insert(0, [0.0, 0.0])
    if curve[-1] != [1.0, 1.0]:
        curve.append([1.0, 1.0])

    out = {
        "source": "princenzmw/credit-risk-scorecard models/model.joblib, stratified test split (seed 42)",
        "n": int(len(y)),
        "positives": int(y.sum()),
        "rocAuc": round(float(auc), 4),
        "prAuc": round(float(metrics["test"]["pr_auc"]), 4),
        "shippedThreshold": metrics["threshold"],
        "costRatio": metrics["assumptions"]["cost_fn"],
        "curve": curve,
        "table": table,
    }
    OUT.write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print(f"AUC {auc:.4f} verified; {len(curve)} curve points, {len(table)} thresholds -> {OUT}")


if __name__ == "__main__":
    main()
