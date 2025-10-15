# Real-time Emotion Detection Web App

A Django-based web application that performs real-time emotion detection using your webcam. The app uses MediaPipe for face detection and HSEmotion for emotion recognition, with a WebSocket connection for efficient real-time processing.

## Features

- 🎥 Real-time webcam video streaming
- 👤 Fast face detection using MediaPipe
- 😊 Emotion recognition using HSEmotion ONNX model
- 🚀 WebSocket-based communication for low-latency
- 🎨 Clean and responsive UI with real-time visualization
- 🔄 Automatic server reconnection
- ⚡ Optimized frame processing (6 FPS)

## Tech Stack

- **Backend**:
  - Django 5.2
  - Channels (WebSocket support)
  - MediaPipe Face Detection
  - HSEmotion ONNX (emotion recognition)
  - OpenCV (image processing)
  - NumPy (array operations)

- **Frontend**:
  - HTML5 Canvas
  - JavaScript (ES6+)
  - WebSocket API
  - MediaDevices API

## Prerequisites

- Python 3.8 or higher
- Web browser with camera support (Chrome/Firefox recommended)
- Webcam or built-in camera

## Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd emotion_detection
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   source venv/bin/activate  # Linux/Mac
   ```

3. Install required packages:
   ```bash
   pip install django channels mediapipe opencv-python numpy hsemotion-onnx
   ```

## Running the Application

1. Start the Django development server:
   ```bash
   cd emotion_site
   python manage.py runserver
   ```

2. Open your web browser and navigate to:
   ```
   http://127.0.0.1:8000/
   ```

3. Allow camera access when prompted by your browser.

## Usage

1. When the app loads, it will automatically:
   - Connect to the WebSocket server
   - Request camera access
   - Start the video stream
   - Begin emotion detection

2. The interface shows:
   - Live camera feed
   - Green bounding boxes around detected faces
   - Emotion labels above each face
   - Status messages for connection/camera state

3. Error handling:
   - Clear messages for camera/permission issues
   - Automatic WebSocket reconnection
   - Browser compatibility checks

## Project Structure

```
emotion_site/
├── detector/                 # Main Django app
│   ├── static/              # Static files
│   │   ├── css/            
│   │   │   └── style.css   # UI styling
│   │   └── js/
│   │       └── main.js     # Frontend logic
│   ├── templates/
│   │   └── index.html      # Main page template
│   ├── consumers.py        # WebSocket consumer
│   ├── emotion_engine.py   # Emotion detection logic
│   ├── routing.py          # WebSocket routing
│   ├── urls.py            # URL patterns
│   └── views.py           # View functions
└── emotion_site/           # Django project settings
    ├── asgi.py            # ASGI configuration
    ├── settings.py        # Project settings
    └── urls.py            # Project URL routing
```

## Troubleshooting

- **Camera not detected**: 
  - Check if camera is properly connected
  - Ensure no other apps are using the camera
  - Try a different USB port or external webcam

- **Permission denied**:
  - Allow camera access in browser settings
  - Check OS-level camera permissions
  - Try a different browser

- **Connection issues**:
  - Check if Django server is running
  - Verify WebSocket connection in browser console
  - Try refreshing the page

## License

[Your chosen license]

## Contributing

[Your contribution guidelines]

## Acknowledgments

- HSEmotion ONNX for the emotion recognition model
- MediaPipe for fast face detection
- Django Channels team for WebSocket support