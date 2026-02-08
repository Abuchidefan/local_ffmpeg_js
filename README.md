# FFmpeg Concat Server (Node.js)

This is a Node.js server that exposes an API to concatenate local video files using `ffmpeg`.

## Prerequisites

- Node.js installed.
- `ffmpeg` installed and available in the system PATH.

## Installation

1.  Navigate to the project directory:
    ```bash
    cd /Users/aleo/Documents/TT/publish/ffmpeg_js
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```

## Usage

1.  Start the server:
    ```bash
    npm start
    ```
    The server listens on port **8002**.

2.  Send a POST request to concatenate videos:

    **Endpoint:** `POST http://localhost:8002/concat`

    **Body (JSON):**
    ```json
    {
        "input_files": [
            "/path/to/video1.mp4",
            "/path/to/video2.mp4"
        ],
        "output_file": "/path/to/output.mp4"
    }
    ```

## Notes

- This server expects the input files to exist on the same machine where the server is running.
- It uses the `ffmpeg` concat demuxer with `copy` codec for fast processing (no re-encoding).
