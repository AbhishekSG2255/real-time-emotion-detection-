import json
import logging
import asyncio
from channels.generic.websocket import AsyncWebsocketConsumer
from .emotion_engine import analyze_emotion

logger = logging.getLogger(__name__)

class EmotionConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.accept()
        logger.info("📡 New WebSocket connection established")
        await self.send(text_data=json.dumps({
            "status": "connected",
            "message": "Connected to emotion detection service"
        }))

    async def receive(self, text_data):
        try:
            # Parse incoming JSON
            data = json.loads(text_data)
            image_b64 = data.get("image")
            
            if not image_b64:
                logger.warning("❌ No image data received")
                await self.send(text_data=json.dumps({
                    "error": "No image data received",
                    "status": "error"
                }))
                return

            # Analyze emotion
            logger.info("🔍 Processing frame for emotion analysis...")
            try:
                result = analyze_emotion(image_b64)
                
                # Handle different response types
                if isinstance(result, tuple):
                    emotion, confidence = result
                    # Valid emotion detection
                    logger.info(f"✅ Detected emotion: {emotion} ({confidence:.1f}%)")
                    await self.send(text_data=json.dumps({
                        "emotion": emotion.lower(),
                        "confidence": confidence,
                        "status": "success"
                    }))
                else:
                    # Handle error cases
                    if result == "No Face":
                        await self.send(text_data="No Face")
                        return

                    error_messages = {
                        "Model Error": "DeepFace initialization failed",
                        "Image Error": "Could not process image data",
                        "Analysis Error": "No face detected in image"
                    }
                    error_msg = error_messages.get(result, "Analysis failed")
                    logger.warning(f"⚠️ Analysis returned: {error_msg}")
                    await self.send(text_data=json.dumps({
                        "error": error_msg,
                        "status": "error",
                        "emotion": "unknown",
                        "confidence": 0
                    }))

            except Exception as analysis_error:
                logger.error(f"❌ Emotion analysis error: {str(analysis_error)}")
                await self.send(text_data=json.dumps({
                    "error": "Failed to analyze emotion",
                    "status": "error",
                    "emotion": "unknown",
                    "confidence": 0
                }))
                
        except json.JSONDecodeError as e:
            logger.error(f"❌ JSON decode error: {e}")
            await self.send(text_data=json.dumps({
                "error": "Invalid JSON data",
                "status": "error"
            }))
        except Exception as e:
            logger.error(f"❌ Unexpected error in receive: {e}")
            await self.send(text_data=json.dumps({
                "error": "Internal server error",
                "status": "error"
            }))

    async def disconnect(self, close_code):
        logger.info(f"❌ WebSocket disconnected with code: {close_code}")
        try:
            await self.send(text_data=json.dumps({
                "status": "disconnected",
                "message": "Connection closed"
            }))
        except:
            pass  # Connection might already be closed
