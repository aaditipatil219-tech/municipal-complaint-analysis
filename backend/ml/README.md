How to integrate a trained ML model into the backend
===============================================

This folder contains a small prediction script (`predict.py`) that the Node.js backend can call via the `utils/mlBridge.js` bridge.

Overview
- `utils/mlBridge.js` - Node-side bridge that calls an external command (configured via the `MODEL_CMD` env var) and expects JSON-in/JSON-out communication.
- `ml/predict.py` - A Python template that reads JSON from stdin and writes JSON to stdout with the shape {"score": <number>}.

Integration steps
1. Place your trained model file in this `backend/ml/` directory (or any path you prefer).
2. Edit `ml/predict.py` to load your model (pickle, joblib, torch.load, tf.saved_model, etc.) in `load_model()` and perform inference in `predict_with_model()`.
3. Ensure the Python environment has required packages installed (scikit-learn, torch, tensorflow, etc.). You can create a `requirements.txt` in this folder.
4. Configure the backend to call the script by setting an environment variable in `backend/.env` or in your process manager:

   MODEL_CMD=python ml/predict.py

   Optionally set a timeout for model calls (milliseconds):
   MODEL_TIMEOUT_MS=3000

5. Restart the backend. The priority engine will try to call your model when dataset-based scoring is used. If the bridge is not configured or errors occur, the engine will fall back to the existing rule/dataset logic.

Security & performance notes
- Keep model files and dependencies isolated (a virtualenv or conda env) and don't run untrusted models.
- Prediction calls spawn a new process per request. For high throughput, consider running a long-lived model server (Flask/FastAPI/gunicorn or a lightweight gRPC/uvicorn server) and call it over HTTP — update `mlBridge.js` to call that HTTP endpoint instead.
- Cache repeated predictions when possible.

Example: run locally
1. Install Python deps and ensure `python` is on PATH.
2. Set env vars and start the backend:

   In PowerShell:
   $env:MODEL_CMD='python ml/predict.py'
   $env:MODEL_TIMEOUT_MS='3000'
   $env:PORT=5001; npm start

You should now see the priority engine attempt to call the ML bridge when computing dataset-based priorities.
