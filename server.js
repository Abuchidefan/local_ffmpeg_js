const express = require('express');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 8002;

app.use(bodyParser.json());

app.post('/concat', (req, res) => {
    const { input_files, output_file } = req.body;

    if (!input_files || !Array.isArray(input_files) || input_files.length < 2) {
        return res.status(400).json({ error: 'At least two input files are required.' });
    }

    if (!output_file) {
        return res.status(400).json({ error: 'Output file path is required.' });
    }

    // Validate input files exist
    for (const file of input_files) {
        if (!fs.existsSync(file)) {
            return res.status(400).json({ error: `Input file not found: ${file}` });
        }
    }

    // Create a temporary file list for ffmpeg
    const tempListPath = path.join(os.tmpdir(), `ffmpeg_concat_list_${Date.now()}.txt`);
    try {
        const fileContent = input_files.map(f => {
            // Escape single quotes for ffmpeg concat file syntax
            const safePath = f.replace(/'/g, "'\\''");
            return `file '${safePath}'`;
        }).join('\n');
        
        fs.writeFileSync(tempListPath, fileContent);
    } catch (err) {
        return res.status(500).json({ error: `Failed to create temporary list file: ${err.message}` });
    }

    console.log(`Starting concatenation...`);
    console.log(`Input files: ${input_files.join(', ')}`);
    console.log(`Output file: ${output_file}`);

    // Spawn ffmpeg process
    const ffmpeg = spawn('ffmpeg', [
        '-f', 'concat',
        '-safe', '0',
        '-i', tempListPath,
        '-c', 'copy',
        '-y', // Overwrite output file
        output_file
    ]);

    let stderr = '';

    ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
    });

    ffmpeg.on('close', (code) => {
        // Cleanup temp file
        if (fs.existsSync(tempListPath)) {
            fs.unlinkSync(tempListPath);
        }

        if (code === 0) {
            console.log('Concatenation successful.');
            res.json({
                status: 'success',
                message: 'Videos concatenated successfully',
                output_file: output_file
            });
        } else {
            console.error('ffmpeg failed with code', code);
            console.error(stderr);
            res.status(500).json({
                status: 'error',
                message: 'ffmpeg failed',
                details: stderr
            });
        }
    });

    ffmpeg.on('error', (err) => {
        // Cleanup temp file
        if (fs.existsSync(tempListPath)) {
            fs.unlinkSync(tempListPath);
        }
        
        console.error('Failed to start ffmpeg process:', err);
        res.status(500).json({
            status: 'error',
            message: 'Failed to start ffmpeg process',
            details: err.message
        });
    });
});

app.listen(PORT, () => {
    console.log(`FFmpeg concat server listening on port ${PORT}`);
});
