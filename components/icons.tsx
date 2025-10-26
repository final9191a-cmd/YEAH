import React, { useId } from 'react';

export const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

export const ZapIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

export const SettingsIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export const CameraFlipIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-4.991-2.695v.001M2.985 5.654v4.992m0 0h4.992m-4.993 0l3.181-3.183a8.25 8.25 0 0111.664 0l3.181 3.183" />
    </svg>
);

export const AppLogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
    const id = useId();
    const flameId = `flame-${id}`;
    const innerCircleId = `inner-circle-${id}`;
    const outerCircleId = `outer-circle-${id}`;
    const texturePatternId = `texture-pattern-${id}`;

    return (
        <svg width="96" height="96" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
            <defs>
                {/* Gradients */}
                <linearGradient id={flameId} x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#FFD42C"/>
                    <stop offset="50%" stopColor="#FF8A00"/>
                    <stop offset="100%" stopColor="#FF6B00"/>
                </linearGradient>
                <radialGradient id={innerCircleId} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="85%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1E40AF" />
                </radialGradient>
                <radialGradient id={outerCircleId} cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" stopColor="#1E3A8A" />
                    <stop offset="90%" stopColor="#1C2A4A" />
                    <stop offset="100%" stopColor="#111827" />
                </radialGradient>

                {/* A pattern of semi-transparent dots to simulate texture, avoiding filters for stability */}
                <pattern id={texturePatternId} patternUnits="userSpaceOnUse" width="6" height="6">
                    <circle cx="1" cy="1" r="1" fill="rgba(0,0,0,0.1)" />
                    <circle cx="4" cy="4" r="1" fill="rgba(255,255,255,0.05)" />
                </pattern>
            </defs>
            
            {/* Base shapes */}
            <circle cx="50" cy="50" r="50" fill={`url(#${outerCircleId})`} />
            <circle cx="50" cy="50" r="40" fill={`url(#${innerCircleId})`} />
            
            {/* Texture overlay applied to the circles */}
            <circle cx="50" cy="50" r="50" fill={`url(#${texturePatternId})`} />
            
            {/* Flame on top */}
            <g>
                <path d="M50 70 C 35 60, 68 50, 50 30 C 65 50, 38 60, 50 70 Z" fill={`url(#${flameId})`} />
                {/* Add a subtle texture to the flame as well for a unified look */}
                <path d="M50 70 C 35 60, 68 50, 50 30 C 65 50, 38 60, 50 70 Z" fill={`url(#${texturePatternId})`} style={{opacity: 0.8}} />
            </g>
        </svg>
    );
};


export const PauseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6" />
  </svg>
);

export const FlipIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 4h2a2 2 0 012 2v12a2 2 0 01-2 2h-2m-6 0v-4m0-4v-4m0 8v4m-6-8v4m0 4v4m0-8V8m6 0V4m-6 4H4a2 2 0 00-2 2v4a2 2 0 002 2h2" />
  </svg>
);

export const HandIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
    </svg>
);

export const FaceLandmarksIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} {...props}>
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        <circle cx="10" cy="10.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="14" cy="10.5" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" />
        <circle cx="12" cy="13" r="1" fill="currentColor" stroke="none" />
    </svg>
);

export const PercentIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l10-16m-5 16a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm5-11a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
    </svg>
);

export const BrainIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.871 14.736c1.244-.225 2.44-.666 3.535-1.282a4 4 0 014.288-.046c1.137.643 2.373 1.096 3.666 1.339a5.114 5.114 0 004.872-4.522c.11-.849-.21-1.68-.78-2.311a5.034 5.034 0 00-4.14-2.185c-1.313-.043-2.584.343-3.665.98a4 4 0 01-4.288-.046C7.311 5.399 6.115 4.958 4.87 4.733a5.114 5.114 0 00-4.872 4.522c-.11.849.21 1.68.78 2.311a5.034 5.034 0 004.14 2.185h.001z" />
    </svg>
);

export const ResolutionIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4h4m12 4V4h-4m-8 16v-4h4m8 0v4h-4" />
    </svg>
);