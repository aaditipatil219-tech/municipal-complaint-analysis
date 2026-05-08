const { spawn } = require('child_process');
const path = require('path');

// Configuration: set MODEL_CMD or MODEL_PATH in environment or leave empty to disable ML.
const MODEL_CMD = process.env.MODEL_CMD || null; // e.g. 'python ml/predict.py'
const MODEL_TIMEOUT = parseInt(process.env.MODEL_TIMEOUT_MS || '3000', 10);

function predictWithPython(inputObj) {
  return new Promise((resolve, reject) => {
    if (!MODEL_CMD) return reject(new Error('No MODEL_CMD configured'));

    // Split command into executable and args
    const parts = MODEL_CMD.split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    const proc = spawn(cmd, args, { cwd: path.join(__dirname, '..') });

    const payload = JSON.stringify(inputObj);
    let stdout = '';
    let stderr = '';
    let finished = false;

    const timeout = setTimeout(() => {
      if (!finished) {
        proc.kill('SIGKILL');
        finished = true;
        reject(new Error('ML model timeout'));
      }
    }, MODEL_TIMEOUT);

    proc.stdout.on('data', (data) => { stdout += data.toString(); });
    proc.stderr.on('data', (data) => { stderr += data.toString(); });

    proc.on('error', (err) => {
      clearTimeout(timeout);
      if (finished) return;
      finished = true;
      reject(err);
    });

    proc.on('close', (code) => {
      clearTimeout(timeout);
      if (finished) return;
      finished = true;
      if (code !== 0) {
        return reject(new Error(`ML process exited with code ${code}: ${stderr}`));
      }

      try {
        const out = stdout.trim();
        // Expect JSON like: { "score": 7 }
        const parsed = JSON.parse(out);
        if (typeof parsed.score === 'number') return resolve(parsed.score);
        return reject(new Error('ML output missing numeric score'));
      } catch (err) {
        return reject(new Error('Failed to parse ML output: ' + err.message + '\n' + stdout + '\n' + stderr));
      }
    });

    // write payload and close stdin
    proc.stdin.write(payload);
    proc.stdin.end();
  });
}

async function predictScore(complaint) {
  // Input shape passed to Python: { type, description, location }
  try {
    const input = {
      type: complaint.type,
      description: complaint.description,
      location: complaint.location
    };

    const score = await predictWithPython(input);
    return score;
  } catch (err) {
    // Bubble up or return null to indicate ML not available
    throw err;
  }
}

module.exports = {
  predictScore
};
