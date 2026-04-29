const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());

const LOG_PATH = path.join(__dirname, '../ml/training_log.txt');
const ERR_PATH = path.join(__dirname, '../ml/training_error.txt');

app.get('/api/stats', (req, res) => {
    try {
        const logContent = fs.readFileSync(LOG_PATH, 'utf8');
        const errContent = fs.readFileSync(ERR_PATH, 'utf8');
        
        // Basic parsing
        const steps = logContent.match(/STEP \d: .*/g) || [];
        const epochs = logContent.match(/Epoch \d\/\d/g) || [];
        
        const lastErrLines = errContent.split('\n');
        const lastErr = lastErrLines[lastErrLines.length - 2] || '';
        
        // tqdm parsing: Training:  10%|█         | 12/125 [01:23<10:34, 5.61s/it, loss=0.695]
        const match = lastErr.match(/(\d+)%\|.*\| (\d+\/\d+) \[(.*)<(.*), (.*)s\/it, loss=(.*)\]/);
        
        const stats = {
            step: steps[steps.length - 1] || 'Initializing...',
            epoch: epochs[epochs.length - 1] || 'Epoch 1/?',
            progress: match ? parseInt(match[1]) : 0,
            batch: match ? match[2] : '0/0',
            elapsed: match ? match[3] : '00:00',
            eta: match ? match[4] : '--:--',
            speed: match ? match[5] : '0',
            loss: match ? parseFloat(match[6]) : 0,
            rawLog: logContent.split('\n').slice(-10).join('\n')
        };
        
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Stats server running on http://localhost:${PORT}`);
});
