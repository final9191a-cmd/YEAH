
// This file is a simplified stand-in for the official @mediapipe/drawing_utils
// to keep the project self-contained and match the style of the Python example.
// For production, using the official library is recommended.

// A DrawingUtils instance is created in CameraView, so we don't export a class here,
// but rather functions that operate on its context.

interface Landmark {
    x: number;
    y: number;
    z?: number;
}

interface DrawingSpec {
    color?: string;
    lineWidth?: number;
    radius?: number;
}

// Assumes the DrawingUtils class from the vision_bundle is available on the window
declare const DrawingUtils: any;

export function drawConnectors(
    drawingUtils: any,
    landmarks: Landmark[],
    connections: [number, number][],
    spec: DrawingSpec
) {
    if (!drawingUtils || !landmarks || !connections) return;
    drawingUtils.drawConnectors(landmarks, connections, spec);
}

export function drawLandmarks(
    drawingUtils: any,
    landmarks: Landmark[],
    spec: DrawingSpec
) {
    if (!drawingUtils || !landmarks) return;
    drawingUtils.drawLandmarks(landmarks, spec);
}
