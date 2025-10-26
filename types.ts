import { FaceLandmarker, HandLandmarker } from "@mediapipe/tasks-vision";

export type AgeGroup = 'CHILD (1-12)' | 'TEEN (13-17)' | 'ADULT (18-60)' | 'ELDERLY (60+)' | 'UNKNOWN';
export type Gesture = 
    'THUMBS UP' | 
    'THUMBS DOWN' | 
    'POINTING' | 
    'PEACE' |
    'STOP' |
    'FIST' |
    'OK' | 
    'I LOVE YOU' |
    'HELLO' |
    'THANK YOU' |
    'BIG THUMBS UP' |
    'NO GESTURE' | 
    'UNKNOWN';
export type FaceShape = 'OVAL' | 'ROUND' | 'SQUARE' | 'HEART' | 'LONG' | 'UNKNOWN';

export interface DetectionResult {
    age: {
        label: AgeGroup;
        confidence: number;
    };
    faceShape: {
        label: FaceShape;
        confidence: number;
    };
    gesture: {
        label: Gesture;
        confidence: number;
    };
    handCount: number;
    faceCount: number;
}

export interface Resolution {
  width: number;
  height: number;
  label: string;
}