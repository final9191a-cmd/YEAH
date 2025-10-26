import React, { useRef, useEffect, useState } from 'react';
import { useMediaPipe } from '../hooks/useMediaPipe';
import { Resolution, DetectionResult, Gesture } from '../types';
import { InfoCard, GESTURE_EMOJI_MAP } from './InfoCard';
import { ZapIcon, SettingsIcon, CameraFlipIcon, AppLogoIcon, PauseIcon } from './icons';
import { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { ProcessingQuality } from '../App';
import { EmojiShower } from './EmojiShower';

interface CameraViewProps {
  isActive: boolean;
  onToggleActive: () => void;
  deviceId?: string;
  resolution: Resolution;
  flipHorizontal: boolean;
  showHandLandmarks: boolean;
  showFaceLandmarks: boolean;
  showConfidence: boolean;
  processingQuality: ProcessingQuality;
  availableDevices: MediaDeviceInfo[];
  onToggleCamera: () => void;
  onOpenSettings: () => void;
}

// --- Custom, Optimized Drawing Logic ---

const drawConnectDotsHands = (ctx: CanvasRenderingContext2D, landmarks: NormalizedLandmark[][], connections: [number, number][]) => {
  for (const landmark of landmarks) {
    // Draw connections (lines)
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)'; // Cyan lines for theme consistency
    ctx.lineWidth = 2;
    for (const connection of connections) {
      const start = landmark[connection[0]];
      const end = landmark[connection[1]];
      if (start && end) {
        ctx.beginPath();
        ctx.moveTo(start.x * ctx.canvas.width, start.y * ctx.canvas.height);
        ctx.lineTo(end.x * ctx.canvas.width, end.y * ctx.canvas.height);
        ctx.stroke();
      }
    }

    // Draw landmark dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'; // Bright white dots
    for (const point of landmark) {
      const x = point.x * ctx.canvas.width;
      const y = point.y * ctx.canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI); // 3px radius
      ctx.fill();
    }
  }
};

const drawVioletFaceDots = (ctx: CanvasRenderingContext2D, landmarks: NormalizedLandmark[]) => {
    if (!landmarks || landmarks.length === 0) return;

    ctx.fillStyle = 'rgba(191, 99, 255, 0.9)'; // Violet color

    for (const point of landmarks) {
        const x = point.x * ctx.canvas.width;
        const y = point.y * ctx.canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, 2 * Math.PI); 
        ctx.fill();
    }
};


export const CameraView: React.FC<CameraViewProps> = ({ 
    isActive,
    onToggleActive,
    deviceId, 
    resolution, 
    flipHorizontal, 
    showHandLandmarks,
    showFaceLandmarks,
    showConfidence,
    processingQuality,
    availableDevices,
    onToggleCamera,
    onOpenSettings 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);
  const lastPredictionTime = useRef(0);

  const { vision, results, loading, error, handLandmarker } = useMediaPipe();
  
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [lastRecognizedGesture, setLastRecognizedGesture] = useState<{label: string, key: number} | null>(null);


  // Effect to handle camera stream setup
  useEffect(() => {
    if (!deviceId) return;

    const videoElement = videoRef.current;
    if (!videoElement) return;

    let isCancelled = false;
    const stopStream = () => {
        if (videoElement.srcObject) {
            const stream = videoElement.srcObject as MediaStream;
            stream.getTracks().forEach((track) => track.stop());
            videoElement.srcObject = null;
        }
    };
    
    const setupCamera = async () => {
        stopStream();
        try {
            const constraints: MediaStreamConstraints = {
                video: {
                    deviceId: { exact: deviceId },
                    width: { ideal: resolution.width },
                    height: { ideal: resolution.height },
                },
            };
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (isCancelled) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            videoElement.srcObject = stream;
            videoElement.onloadedmetadata = () => {
                videoElement.play().catch((e) => console.warn("Video play was prevented:", e));
            };
        } catch (err) {
            if (!isCancelled) console.error("Error accessing camera:", err);
        }
    };

    setupCamera();

    return () => {
        isCancelled = true;
        stopStream();
    };
  }, [deviceId, resolution]);

  // Effect to set up prediction loop
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!vision || !videoElement || !isActive) {
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
            animationFrameId.current = null;
        }
        return;
    }

    const qualityIntervals = {
      'Fast': 100,      // ~10 FPS
      'Balanced': 40,   // ~25 FPS
      'Detailed': 20,   // ~50 FPS
    };
    const PREDICTION_INTERVAL = qualityIntervals[processingQuality];

    const predict = async () => {
        if (videoElement.readyState < 2) { // HAVE_CURRENT_DATA
            animationFrameId.current = requestAnimationFrame(predict);
            return;
        }

        const now = performance.now();
        if (now - lastPredictionTime.current > PREDICTION_INTERVAL) {
            lastPredictionTime.current = now;
            await vision.detect(videoElement);
        }

        animationFrameId.current = requestAnimationFrame(predict);
    };
    
    if (!animationFrameId.current) {
        animationFrameId.current = requestAnimationFrame(predict);
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = null;
      }
    };
  }, [vision, processingQuality, isActive]);

  // Effect to draw results on canvas and update info cards
  useEffect(() => {
    if (results) {
        setDetectionResult(results.processed);

        const currentGesture = results.processed.gesture;
        if (currentGesture.label !== 'UNKNOWN' && 
            currentGesture.label !== 'NO GESTURE' &&
            currentGesture.confidence > 0.85) {
            // Trigger animation only when the gesture changes
            if (lastRecognizedGesture?.label !== currentGesture.label) {
                setLastRecognizedGesture({ label: currentGesture.label, key: Date.now() });
            }
        }
    }

    const canvasElement = canvasRef.current;
    const canvasCtx = canvasElement?.getContext('2d');
    const videoElement = videoRef.current;

    if (!canvasCtx || !canvasElement || !videoElement) return;

    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    
    if (flipHorizontal) {
      canvasCtx.scale(-1, 1);
      canvasCtx.translate(-canvasElement.width, 0);
    }
    
    // Draw the video frame first
    if (videoElement.readyState >= 2) {
        canvasCtx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
    }

    // Draw the landmark overlays
    if (results?.detections) {
        if (showHandLandmarks && results.detections.handLandmarks) {
            drawConnectDotsHands(canvasCtx, results.detections.handLandmarks, handLandmarker.HAND_CONNECTIONS);
        }
        if (showFaceLandmarks && results.detections.faceLandmarks && results.detections.faceLandmarks[0]) {
            drawVioletFaceDots(canvasCtx, results.detections.faceLandmarks[0]);
        }
    }

    canvasCtx.restore();
  }, [results, flipHorizontal, handLandmarker, showHandLandmarks, showFaceLandmarks, lastRecognizedGesture]);

  const emojiForShower = lastRecognizedGesture ? GESTURE_EMOJI_MAP[lastRecognizedGesture.label as Gesture] ?? null : null;

  return (
    <div className="relative w-full h-full bg-black">
      <EmojiShower emoji={emojiForShower} keyTrigger={String(lastRecognizedGesture?.key)} />
      <video ref={videoRef} className="hidden" />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full object-cover" />

      {/* Gradient overlays for better UI contrast */}
      <div className="absolute top-0 left-0 w-full h-1/5 bg-gradient-to-b from-black/60 to-transparent z-5 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-2/5 bg-gradient-to-t from-black/80 to-transparent z-5 pointer-events-none" />

      {/* Top Right Controls */}
      {availableDevices.length > 1 && (
        <div className="absolute top-6 right-6 z-10">
          <button
            onClick={onToggleCamera}
            className="p-3 rounded-full bg-gray-900/60 backdrop-blur-md hover:bg-gray-800/80 transition-colors shadow-lg border border-indigo-500/20"
            aria-label="Switch camera"
          >
            <CameraFlipIcon className="text-white w-6 h-6"/>
          </button>
        </div>
      )}

      {loading && !isActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
            <ZapIcon className="w-16 h-16 text-cyan-400 animate-pulse mb-4" />
            <p className="text-white text-lg font-semibold">Initializing AI models...</p>
            <p className="text-gray-400 mt-2">This may take a moment.</p>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/80 z-20">
            <p className="text-white text-lg">{error}</p>
        </div>
      )}

      {isActive && !loading && !error && (
        <div className="absolute bottom-6 inset-x-4 z-30 flex flex-col gap-3 pointer-events-none">
          <div className="flex gap-3 pointer-events-auto w-full">
             <InfoCard 
                title="Gesture" 
                value={detectionResult?.gesture.label || '...'}
                confidence={detectionResult?.gesture.confidence}
                showConfidence={showConfidence}
              />
              <InfoCard 
                title="Face Analysis" 
                value={!detectionResult ? '...' : detectionResult.faceCount > 0 ? detectionResult.age.label : 'NO FACE'}
                secondaryValue={!detectionResult || detectionResult.faceCount === 0 || detectionResult.faceShape.label === 'UNKNOWN' ? undefined : detectionResult.faceShape.label}
                confidence={!detectionResult || detectionResult.faceCount === 0 ? undefined : detectionResult.age.confidence}
                showConfidence={showConfidence}
              />
          </div>
          <div 
            className="bg-gray-900/60 backdrop-blur-md rounded-3xl shadow-lg shadow-indigo-500/30 px-4 py-2 text-white pointer-events-auto flex items-center justify-between w-full border border-indigo-500/20"
          >
            <div className="w-28 text-left">
                <h3 className="text-xs font-normal text-gray-400 uppercase tracking-wider">Hands Detected</h3>
                <p className="text-xl font-semibold truncate mt-1">{detectionResult?.handCount.toString() || '0'}</p>
            </div>
            <button
                onClick={onToggleActive}
                className="w-16 h-16 flex items-center justify-center rounded-full bg-gray-900/60 backdrop-blur-md hover:bg-gray-800/80 transition-all duration-300 shadow-lg shadow-indigo-500/30 border border-indigo-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-indigo-500"
                aria-label="Pause detection"
              >
                <PauseIcon className="w-7 h-7 text-white" />
              </button>
            <div className="w-28 flex justify-end">
              <button
                onClick={onOpenSettings}
                className="p-3 rounded-full bg-gray-800/80 hover:bg-gray-700/80 transition-colors"
                aria-label="Open settings"
              >
                <SettingsIcon className="w-6 h-6"/>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};