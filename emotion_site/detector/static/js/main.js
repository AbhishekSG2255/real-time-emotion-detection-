document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const video = document.getElementById('videoElement');
    const canvas = document.getElementById('canvas');
    const emotionLabel = document.getElementById('emotion-label');
    const emotionIcon = document.getElementById('emotion-icon');
    const progressFill = document.getElementById('progress-fill');
    const progressOverlay = document.getElementById('overlay');
    const progressText = document.getElementById('progress-text');
    const statusBox = document.getElementById('status');
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');

    // Check if elements exist
    if (!video || !canvas || !emotionLabel || !emotionIcon || !progressFill || 
        !progressOverlay || !progressText || !statusBox || !startBtn || !stopBtn) {
        console.error('Required DOM elements not found');
        return;
    }

    let socket = null;
    let stream = null;
    let frameInterval = null;

    // Emotion to emoji map with expanded emotions
    const emojiMap = {
        happy: "😄",
        sad: "😢",
        angry: "😠",
        surprise: "😲",
        neutral: "😐",
        fear: "😨",
        disgust: "🤢",
        contempt: "😒",
        calm: "😌"
    };

    // WebSocket connection handler
    function connectSocket() {
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${window.location.host}/ws/emotion/`;
            
            socket = new WebSocket(wsUrl);

            socket.onopen = function() {
                console.log("✅ WebSocket connected");
                statusBox.innerText = "Connected to emotion detection service";
            };

            socket.onmessage = function(event) {
                try {
                    const response = event.data;
                    console.log('Received WebSocket message:', response);
                    hideProgress();

                    if (response === "No Face") {
                        emotionIcon.textContent = "👀";
                        emotionLabel.textContent = "No face detected";
                        statusBox.innerText = "⚠️ No face detected";
                        return;
                    }

                    const data = JSON.parse(response);

                    if (data.status === 'connected') {
                        statusBox.innerText = '✅ Connected to emotion detection service';
                        return;
                    }

                    if (data === "No Face") {
                        emotionIcon.textContent = "👀";
                        emotionLabel.textContent = "No face detected";
                        statusBox.innerText = "⚠️ No face detected";
                        hideProgress();
                        return;
                    }

                    if (data.error) {
                        console.error('Server error:', data.error);
                        statusBox.innerText = '❌ ' + data.error;
                        emotionLabel.textContent = 'Error';
                        emotionIcon.textContent = '⚠️';
                        hideProgress();
                        return;
                    }

                    if (data.emotion) {
                        showEmotion(data.emotion, data.confidence);
                        statusBox.innerText = '✅ Emotion detected';
                        hideProgress();
                    }
                } catch (e) {
                    console.error('Error parsing WebSocket message:', e);
                    statusBox.innerText = '❌ Error processing server response';
                    emotionLabel.textContent = 'Error';
                    emotionIcon.textContent = '⚠️';
                }
            };

                socket.onclose = function() {
                statusBox.innerText = "🔄 Connection lost. Reconnecting...";
                setTimeout(connectSocket, 3000);
            };

            socket.onerror = function(error) {
                console.error("WebSocket error:", error);
                statusBox.innerText = "Connection error. Please try again.";
            };
        } catch (e) {
            console.error('Error connecting to WebSocket:', e);
            statusBox.innerText = 'Failed to connect to emotion detection service';
        }
    }

    // Camera handling functions
    async function startCamera() {
        try {
            if (stream) {
                stopCamera(); // Clean up any existing stream
            }

            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: "user"
                }
            });

            video.srcObject = stream;
            await video.play();
            
            startBtn.disabled = true;
            stopBtn.disabled = false;
            statusBox.innerText = "Camera started successfully";
            
            // Start capturing frames
            frameInterval = setInterval(captureFrame, 200);  // 5 FPS
            connectSocket();
        } catch (err) {
            statusBox.innerText = "Camera access denied";
            console.error("Camera error:", err);
            startBtn.disabled = false;
            stopBtn.disabled = true;
        }
    }

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        }
        if (frameInterval) {
            clearInterval(frameInterval);
            frameInterval = null;
        }
        if (socket) {
            socket.close();
            socket = null;
        }

        startBtn.disabled = false;
        stopBtn.disabled = true;
        statusBox.innerText = "Camera stopped";
        emotionLabel.textContent = "Analyzing...";
        emotionIcon.textContent = "🙂";
        hideProgress();
    }

    // Frame capture and processing
    function captureFrame() {
        if (!socket || socket.readyState !== WebSocket.OPEN || !stream) {
            console.log("Skipping frame - socket or stream not ready");
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error('Could not get canvas context');
            statusBox.innerText = 'Camera error: Could not get canvas context';
            return;
        }

        try {
            // Capture frame at original resolution
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Convert to JPEG at 80% quality
            const imageData = canvas.toDataURL('image/jpeg', 0.8);

            if (!imageData.startsWith('data:image/jpeg;base64,')) {
                throw new Error('Invalid image format');
            }

            showProgress();
            socket.send(JSON.stringify({ 
                image: imageData 
            }));

            // Debug log
            console.log("Frame captured and sent");
        } catch (error) {
            console.error('Error capturing frame:', error);
            statusBox.innerText = 'Error capturing video frame: ' + error.message;
        }
    }

    // UI update functions
    function showProgress() {
        progressOverlay.style.display = 'block';
        progressFill.style.width = '0%';
        progressText.textContent = 'Analyzing emotion...';
        
        let width = 0;
        const interval = setInterval(() => {
            width += 5;
            if (width >= 100) {
                clearInterval(interval);
            }
            progressFill.style.width = `${width}%`;
        }, 50);
    }

    function hideProgress() {
        progressOverlay.style.display = 'none';
    }

    function showEmotion(emotion, confidence = null) {
        const emoji = emojiMap[emotion.toLowerCase()] || "🙂";
        emotionIcon.textContent = emoji;
        
        const displayText = confidence 
            ? `${emotion} (${confidence.toFixed(1)}%)`
            : emotion;
            
        emotionLabel.textContent = displayText;
        emotionIcon.classList.add("emotion-update");
        
        setTimeout(() => emotionIcon.classList.remove("emotion-update"), 300);

        // Show confidence bar
        const confidenceFill = document.getElementById('confidence-fill');
        if (confidenceFill && confidence !== null) {
            confidenceFill.style.width = `${confidence}%`;
        }
    }

    // Event listeners
    startBtn.addEventListener('click', startCamera);
    stopBtn.addEventListener('click', stopCamera);

    // Clean up on page unload
    window.addEventListener('beforeunload', stopCamera);
});
