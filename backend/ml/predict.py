#!/usr/bin/env python3
"""
Template prediction script for the backend ML bridge.

Expected behavior:
- Read a single JSON object from stdin, e.g. {"type": "Pothole", "description": "...", "location": "..."}
- Load a trained model (you supply the trained model file and loading code below)
- Print a JSON object to stdout with a numeric "score" field, e.g. {"score": 7}

Customize this script to load your model (pickle, torch, tensorflow, sklearn, etc.).
Example below shows a dummy rule that maps types to scores.
"""
import sys
import json


def load_model():
    # TODO: replace with real model loading, e.g.:
    # import joblib
    # return joblib.load('ml/my_trained_model.pkl')
    return None


def predict_with_model(model, data):
    # TODO: call your model here. For now, use a simple rule-based mapping.
    type_scores = {
        'Water Leakage': 4,
        'Sewage Problem': 4,
        'Pothole': 3,
        'Streetlight Issue': 2,
        'Road Damage': 3,
        'Garbage Overflow': 2,
        'Other': 1
    }
    t = data.get('type') or 'Other'
    score = type_scores.get(t, 1)

    desc = (data.get('description') or '').lower()
    urgent_keywords = ['urgent', 'accident', 'severe', 'dangerous', 'critical', 'emergency', 'immediate']
    if any(k in desc for k in urgent_keywords):
        score += 2

    # Cap score
    score = max(0, min(15, score))
    return score


def main():
    try:
        raw = sys.stdin.read()
        obj = json.loads(raw)
    except Exception as e:
        print(json.dumps({"error": "failed to read input", "detail": str(e)}))
        sys.exit(1)

    model = load_model()
    try:
        score = predict_with_model(model, obj)
        print(json.dumps({"score": int(score)}))
        sys.exit(0)
    except Exception as e:
        print(json.dumps({"error": "prediction failed", "detail": str(e)}))
        sys.exit(2)


if __name__ == '__main__':
    main()
