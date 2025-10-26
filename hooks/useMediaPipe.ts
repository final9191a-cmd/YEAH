import { useState, useEffect, useRef, useCallback } from 'react';
import { DetectionResult, AgeGroup, Gesture, FaceShape } from '../types';
import * as vision from '@mediapipe/tasks-vision';

// Helper function to calculate distance between two 2D points
const dist = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
};

// Assuming global `FaceLandmarker` etc. are available from the script tag
const { FaceLandmarker, HandLandmarker, FilesetResolver } = vision;

interface MediaPipeDetections {
    handLandmarks: vision.NormalizedLandmark[][];
    faceLandmarks: vision.NormalizedLandmark[][];
    handedness: vision.Category[][];
}

interface MediaPipeResults {
    detections: MediaPipeDetections;
    processed: DetectionResult;
}

type HandAnalysisData = {
    fingersExtended: boolean[];
    points: { x: number; y: number; z?: number }[];
    rotatedPoints: { x: number; y: number }[];
    palmSize: number;
};


// Wrapper class for the vision task
class VisionTask {
    private faceLandmarker: vision.FaceLandmarker | null = null;
    private handLandmarker: vision.HandLandmarker | null = null;
    private onResults: (results: MediaPipeResults) => void;
    private gestureQueue = new Array(5).fill({ label: 'UNKNOWN', confidence: 0 });

    constructor(onResultsCallback: (results: MediaPipeResults) => void) {
        this.onResults = onResultsCallback;
    }

    public async initialize(faceModel: string, handModel: string) {
        const vision = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
        this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: faceModel, delegate: 'GPU' },
            outputFaceLandmarks: true,
            runningMode: 'VIDEO',
            numFaces: 1,
        });
        this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: handModel, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numHands: 2,
        });
    }

    public async detect(video: HTMLVideoElement) {
        if (!this.faceLandmarker || !this.handLandmarker) return;

        const startTimeMs = performance.now();
        const faceResults = this.faceLandmarker.detectForVideo(video, startTimeMs);
        const handResults = this.handLandmarker.detectForVideo(video, startTimeMs);

        const detections: MediaPipeDetections = {
            faceLandmarks: faceResults.faceLandmarks,
            handLandmarks: handResults.landmarks,
            handedness: handResults.handedness,
        };

        const processed = this.processDetections(detections, video.videoWidth, video.videoHeight);
        
        this.onResults({ detections, processed });
    }

    private processDetections(detections: MediaPipeDetections, width: number, height: number): DetectionResult {
        const faceLandmarks = detections.faceLandmarks.length > 0 ? detections.faceLandmarks[0] : null;
        const age = this.estimateAge(faceLandmarks, width, height);
        const faceShape = this.estimateFaceShape(faceLandmarks);
        const gesture = this.detectGesture(detections.handLandmarks);
        return {
            age,
            faceShape,
            gesture,
            handCount: detections.handLandmarks.length,
            faceCount: detections.faceLandmarks.length,
        };
    }
    
    private estimateFaceShape(faceLandmarks: vision.NormalizedLandmark[] | null): { label: FaceShape; confidence: number } {
        if (!faceLandmarks || faceLandmarks.length < 468) return { label: 'UNKNOWN', confidence: 0.0 };
    
        const p = (idx: number) => faceLandmarks[idx];
        
        const requiredLandmarks = [10, 152, 63, 293, 234, 454, 148, 377];
        if (requiredLandmarks.some(idx => !p(idx))) {
            return { label: 'UNKNOWN', confidence: 0.0 };
        }
    
        const foreheadTop = p(10);
        const chinBottom = p(152);
        const leftForehead = p(63);
        const rightForehead = p(293);
        const leftCheekbone = p(234);
        const rightCheekbone = p(454);
        const leftJaw = p(148);
        const rightJaw = p(377);
        
        const faceLength = Math.abs(foreheadTop.y - chinBottom.y);
        const foreheadWidth = Math.abs(leftForehead.x - rightForehead.x);
        const cheekboneWidth = Math.abs(leftCheekbone.x - rightCheekbone.x);
        const jawWidth = Math.abs(leftJaw.x - rightJaw.x);
    
        if (cheekboneWidth === 0 || jawWidth === 0 || faceLength === 0) return { label: 'UNKNOWN', confidence: 0.0 };
    
        const lengthToCheekWidthRatio = faceLength / cheekboneWidth;
        const cheekToJawRatio = cheekboneWidth / jawWidth;
        const foreheadToCheekRatio = foreheadWidth / cheekboneWidth;
    
        if (lengthToCheekWidthRatio > 1.5) return { label: 'LONG', confidence: 0.90 };
        if (foreheadToCheekRatio > 1.0 && cheekToJawRatio > 1.2) return { label: 'HEART', confidence: 0.92 };
        if (Math.abs(foreheadWidth - jawWidth) / cheekboneWidth < 0.08 && lengthToCheekWidthRatio < 1.3) return { label: 'SQUARE', confidence: 0.88 };
        if (lengthToCheekWidthRatio < 1.3 && cheekboneWidth > foreheadWidth && cheekboneWidth > jawWidth) return { label: 'ROUND', confidence: 0.86 };
        if (lengthToCheekWidthRatio > 1.3 && foreheadToCheekRatio < 1.0 && cheekboneWidth > jawWidth) return { label: 'OVAL', confidence: 0.90 };
        
        return { label: 'OVAL', confidence: 0.7 }; // Fallback
    }

    private estimateAge(faceLandmarks: vision.NormalizedLandmark[] | null, w: number, h: number): { label: AgeGroup; confidence: number } {
        if (!faceLandmarks) return { label: 'UNKNOWN', confidence: 0.0 };

        const diag = Math.hypot(w, h);
        const lm = faceLandmarks;
        const safePoint = (idx: number) => lm[idx] ? { x: lm[idx].x * w, y: lm[idx].y * h } : null;

        const leftJaw = safePoint(172) || safePoint(234);
        const rightJaw = safePoint(397) || safePoint(454);
        const noseTip = safePoint(1);
        const chin = safePoint(152);
        
        if (!leftJaw || !rightJaw || !noseTip || !chin) return { label: 'ADULT (18-60)', confidence: 0.6 };

        const faceWidth = dist(leftJaw, rightJaw) / diag;
        const faceHeight = dist(noseTip, chin) / diag;
        
        if (faceWidth < 0.14 && faceHeight < 0.12) return { label: 'CHILD (1-12)', confidence: 0.92 };
        if (faceWidth < 0.16 && faceHeight < 0.14) return { label: 'TEEN (13-17)', confidence: 0.88 };
        if (faceWidth < 0.19 && faceHeight < 0.17) return { label: 'ADULT (18-60)', confidence: 0.85 };
        if (faceWidth >= 0.19 || faceHeight >= 0.17) return { label: 'ELDERLY (60+)', confidence: 0.82 };
        
        return { label: 'ADULT (18-60)', confidence: 0.7 };
    }

    // --- START: New Gesture Recognition Engine ---

    private analyzeHand(landmarks: vision.NormalizedLandmark[]): HandAnalysisData | null {
        if (landmarks.length < 21) return null;

        const points = landmarks.map(lm => ({ x: lm.x, y: lm.y, z: lm.z }));
        const wrist = points[0];
        
        const indexMcp = points[5];
        const middleMcp = points[9];
        const ringMcp = points[13];
        const pinkyMcp = points[17];

        if(!wrist || !indexMcp || !middleMcp || !ringMcp || !pinkyMcp) return null;

        const palmCenterX = (indexMcp.x + middleMcp.x + ringMcp.x + pinkyMcp.x) / 4;
        const palmCenterY = (indexMcp.y + middleMcp.y + ringMcp.y + pinkyMcp.y) / 4;
        const palmCenter = { x: palmCenterX, y: palmCenterY };
        
        const angleRad = Math.atan2(palmCenter.y - wrist.y, palmCenter.x - wrist.x);
        const rotation = -(angleRad + Math.PI / 2);

        const rotate = (point: {x: number, y: number}) => {
            const dx = point.x - wrist.x;
            const dy = point.y - wrist.y;
            return {
                x: dx * Math.cos(rotation) - dy * Math.sin(rotation),
                y: dx * Math.sin(rotation) + dy * Math.cos(rotation),
            };
        };
        const rotatedPoints = points.map(rotate);
        
        const isExtended = (tipIdx: number, pipIdx: number, mcpIdx: number) => {
            return rotatedPoints[tipIdx].y < rotatedPoints[pipIdx].y && rotatedPoints[pipIdx].y < rotatedPoints[mcpIdx].y;
        };
        
        const indexExtended = isExtended(8, 6, 5);
        const middleExtended = isExtended(12, 10, 9);
        const ringExtended = isExtended(16, 14, 13);
        const pinkyExtended = isExtended(20, 18, 17);

        // A simple check for thumb extension based on its distance from the index finger knuckle.
        // A thumb is considered extended if it's not tucked in close to the palm.
        const thumbTip = points[4];
        const thumbPip = points[3];
        const thumbMcp = points[2];
        
        // Check if thumb is generally pointing away from the palm.
        // Compare distance from tip to MCP vs PIP to MCP.
        const thumbExtended = dist(thumbTip, wrist) > dist(thumbPip, wrist) && dist(thumbPip, wrist) > dist(thumbMcp, wrist);

        const palmSize = dist(points[5], points[17]);

        return { 
            fingersExtended: [thumbExtended, indexExtended, middleExtended, ringExtended, pinkyExtended], 
            points: points,
            rotatedPoints: rotatedPoints,
            palmSize: palmSize
        };
    }
    
    private recognizeSingleHandGesture(handData: HandAnalysisData): { label: Gesture, confidence: number } {
        const { fingersExtended, points } = handData;
        const [thumb, index, middle, ring, pinky] = fingersExtended;
        const { palmSize } = handData;

        const thumbIndexTipDist = dist(points[4], points[8]);
        if (thumbIndexTipDist < palmSize * 0.25 && middle && ring && pinky && !index) {
            return { label: "OK", confidence: 0.93 };
        }

        if (thumb && index && pinky && !middle && !ring) {
            return { label: "I LOVE YOU", confidence: 0.96 };
        }

        if (thumb && pinky && !index && !middle && !ring) {
            return { label: "HELLO", confidence: 0.91 };
        }
        
        if (index && middle && !ring && !pinky) {
            return { label: "PEACE", confidence: 0.94 };
        }

        if (index && middle && ring && pinky) {
            if (dist(points[4], points[5]) < palmSize * 0.3) {
                return { label: 'THANK YOU', confidence: 0.92 };
            } else {
                return { label: "STOP", confidence: 0.95 };
            }
        }

        if (index && !middle && !ring && !pinky) {
            return { label: "POINTING", confidence: 0.92 };
        }
        
        if (thumb && !index && !middle && !ring && !pinky) {
            // This is a much simpler and more robust approach for thumbs up/down.
            // It checks the absolute vertical orientation of the thumb on the screen.
            // Previous methods failed because the hand's reference frame flipped with the gesture.
            const thumbMcp = points[2];
            const thumbTip = points[4];
            
            const thumbVector = {
                x: thumbTip.x - thumbMcp.x,
                y: thumbTip.y - thumbMcp.y,
            };

            // Check if the gesture is predominantly vertical to avoid ambiguity with sideways thumbs.
            if (Math.abs(thumbVector.y) > Math.abs(thumbVector.x)) {
                // In screen coordinates, a smaller Y is higher (top of screen).
                if (thumbVector.y < 0) {
                    return { label: "THUMBS UP", confidence: 0.98 };
                } else {
                    return { label: "THUMBS DOWN", confidence: 0.98 };
                }
            }
        }
        
        const extendedFingers = fingersExtended.slice(1).filter(Boolean).length;
        if (extendedFingers === 0) {
            return { label: "FIST", confidence: 0.9 };
        }
        
        return { label: "UNKNOWN", confidence: 0.0 };
    }

    private recognizeTwoHandGesture(hand1: HandAnalysisData, hand2: HandAnalysisData): { label: Gesture, confidence: number } {
        const gesture1 = this.recognizeSingleHandGesture(hand1);
        const gesture2 = this.recognizeSingleHandGesture(hand2);

        if (gesture1.label === 'THUMBS UP' && gesture2.label === 'THUMBS UP') {
            const wristDist = dist(hand1.points[0], hand2.points[0]);
            if (wristDist < hand1.palmSize * 1.5 || wristDist < hand2.palmSize * 1.5) {
                return { label: 'BIG THUMBS UP', confidence: 0.98 };
            }
        }
        
        return { label: 'UNKNOWN', confidence: 0.0 };
    }

    private getSmoothedGesture(): { label: Gesture, confidence: number } {
        const lastThree = this.gestureQueue.slice(-3);
        const firstLabel = lastThree[0]?.label;
        if (lastThree.length === 3 && lastThree.every(g => g.label === firstLabel && firstLabel !== 'UNKNOWN')) {
            const avgConfidence = lastThree.reduce((acc, g) => acc + g.confidence, 0) / 3;
            return { label: firstLabel, confidence: avgConfidence };
        }
        return this.gestureQueue[this.gestureQueue.length - 1];
    }
    
    private detectGesture(handLandmarks: vision.NormalizedLandmark[][]): { label: Gesture; confidence: number } {
        if (!handLandmarks || handLandmarks.length === 0) {
            this.gestureQueue.push({ label: 'NO GESTURE', confidence: 1.0 });
            this.gestureQueue.shift();
            return this.getSmoothedGesture();
        }
        
        const handAnalyses = handLandmarks.map((landmarks) => 
            this.analyzeHand(landmarks)
        ).filter((a): a is HandAnalysisData => a !== null);

        let bestGesture: { label: Gesture, confidence: number } = { label: 'UNKNOWN', confidence: 0 };

        if (handAnalyses.length === 2) {
            bestGesture = this.recognizeTwoHandGesture(handAnalyses[0], handAnalyses[1]);
        }
        
        if (bestGesture.label === 'UNKNOWN' && handAnalyses.length > 0) {
            const singleHandGestures = handAnalyses.map((data) => this.recognizeSingleHandGesture(data));
            bestGesture = singleHandGestures.sort((a, b) => b.confidence - a.confidence)[0] || bestGesture;
        }

        this.gestureQueue.push(bestGesture);
        this.gestureQueue.shift();

        return this.getSmoothedGesture();
    }
    // --- END: New Gesture Recognition Engine ---
}


export const useMediaPipe = () => {
  const [vision, setVision] = useState<VisionTask | null>(null);
  const [results, setResults] = useState<MediaPipeResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onResultsCallback = useCallback((res: MediaPipeResults) => {
    setResults(res);
  }, []);
  
  const visionRef = useRef(new VisionTask(onResultsCallback));

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        setError(null);
        await visionRef.current.initialize(
           'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
           'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
        );
        setVision(visionRef.current);
      } catch (e) {
        console.error(e);
        setError("Failed to initialize MediaPipe models.");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [onResultsCallback]);

  return { 
    vision, 
    results, 
    loading, 
    error,
    // It's useful to expose these for drawing utils
    handLandmarker: HandLandmarker,
    faceLandmarker: FaceLandmarker
  };
};