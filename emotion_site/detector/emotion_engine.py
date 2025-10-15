from deepface import DeepFace
import numpy as np
import cv2
import base64
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def initialize_model():
    """Initialize the DeepFace model."""
    try:
        logger.info("🧠 Initializing DeepFace model...")
        # Initialize model using analyze function first
        _ = DeepFace.analyze(
            img_path=np.zeros((48, 48, 3), dtype=np.uint8),
            actions=['emotion', 'facial_features'],
            enforce_detection=False,
            silent=True
        )
        logger.info("✅ DeepFace initialized successfully!")
        return True
    except Exception as e:
        logger.error(f"❌ Failed to initialize DeepFace: {str(e)}")
        return False

# Initialize at startup
initialize_model()

def analyze_emotion(image_b64):
    """Analyze emotion in a base64 encoded image."""
    try:
        # Clean up base64 string if needed
        if ',' in image_b64:
            image_b64 = image_b64.split(',')[1]
        
        # Decode base64 → image
        img_bytes = base64.b64decode(image_b64)
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        if frame is None or frame.size == 0:
            logger.error("❌ Could not decode image")
            return "Image Error"

        # Log frame info for debugging
        logger.info(f"📸 Processing frame of shape: {frame.shape}")

        # Use DeepFace analyze with face detection enforced
        try:
            result = DeepFace.analyze(
                img_path=frame,
                actions=['emotion'],
                enforce_detection=True,  # Enforce face detection
                detector_backend='opencv',
                silent=True
            )
        except ValueError as ve:
            if "Face could not be detected" in str(ve):
                logger.warning("⚠️ No face detected in frame")
                return "No Face"
            raise ve

        # Handle result format
        if isinstance(result, list):
            if not result:
                logger.warning("⚠️ No faces detected")
                return "No Face"
            result = result[0]

        if not result or 'dominant_emotion' not in result or 'emotion' not in result:
            logger.warning("⚠️ No valid emotion detected")
            return "No Face"

        # Get emotion and confidence
        emotion = result['dominant_emotion']
        emotions = result['emotion']
        confidence = emotions.get(emotion, 0)

        # Log success
        logger.info(f"😊 Detected emotion: {emotion} ({confidence:.1f}%)")
        logger.debug(f"All emotions: {emotions}")

        return (emotion, float(confidence))

    except base64.binascii.Error:
        logger.error("❌ Invalid base64 image data")
        return "Image Error"
    except ValueError as ve:
        if "Face could not be detected" in str(ve):
            logger.warning("⚠️ No face detected in frame")
            return "No Face"
        logger.error(f"❌ ValueError in analysis: {ve}")
        return "Analysis Error"
    except Exception as e:
        logger.error(f"❌ Unexpected error: {str(e)}")
        return "Model Error"