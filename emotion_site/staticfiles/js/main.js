// DOM elements
const video = document.getElementById('videoElement');
const statusEl = document.getElementById('status');

// Debug logging
console.log('Debug: Script loaded');
console.log('Debug: Video element found:', video !== null);
if (video) {
    console.log('Debug: Video element properties:', {
        width: video.width,
        height: video.height,
        autoplay: video.autoplay,
        playsinline: video.hasAttribute('playsinline')
    });
}

async function initCamera() {
    try {
        console.log('Debug: Attempting to get user media');
        
        // First list all available devices
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        console.log('Debug: Available video devices:', videoDevices);

        // Request camera access with basic constraints
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });
        
        console.log('Debug: Got media stream:', stream.active);
        
        // Attach the stream to the video element
        video.srcObject = stream;
        console.log('Debug: Set video source object');
        
        // Add event listeners for video element
        video.onloadedmetadata = () => {
            console.log('Debug: Video metadata loaded');
            video.play()
                .then(() => {
                    console.log('Debug: Video playback started');
                    statusEl.textContent = '✅ Camera working!';
                })
                .catch(err => {
                    console.error('Debug: Video play error:', err);
                    statusEl.textContent = `Error playing video: ${err.message}`;
                });
        };
        
        video.onerror = (err) => {
            console.error('Debug: Video element error:', err);
            statusEl.textContent = `Video error: ${err.message}`;
        };
        
    } catch (err) {
        console.error('Debug: getUserMedia error:', err);
        if (err.name === 'NotAllowedError') {
            statusEl.textContent = '❌ Camera access denied. Please allow camera access and refresh the page.';
        } else if (err.name === 'NotFoundError') {
            statusEl.textContent = '❌ No camera found. Please connect a camera and refresh.';
        } else if (err.name === 'NotReadableError') {
            statusEl.textContent = '❌ Camera is already in use by another application.';
        } else {
            statusEl.textContent = `❌ Camera error: ${err.message}`;
        }
    }
}

// Start camera when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('Debug: DOM loaded, initializing camera');
        initCamera();
    });
} else {
    console.log('Debug: DOM already loaded, initializing camera');
    initCamera();
}