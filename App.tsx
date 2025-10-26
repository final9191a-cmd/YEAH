import React, { useState, useEffect, useCallback } from 'react';
import { CameraView } from './components/CameraView';
import { PermissionRequest } from './components/PermissionRequest';
import { SettingsPanel } from './components/SettingsPanel';
import { Resolution } from './types';
import { AppLogoIcon, FaceLandmarksIcon, HandIcon } from './components/icons';

export type ProcessingQuality = 'Fast' | 'Balanced' | 'Detailed';

const App: React.FC = () => {
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAppActive, setIsAppActive] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);


  // --- Settings State ---
  // Camera
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>(undefined);
  const [resolution, setResolution] = useState<Resolution>({ width: 1280, height: 720, label: '720p' });
  
  // Display & Overlays
  const [flipHorizontal, setFlipHorizontal] = useState(true);
  const [showHandLandmarks, setShowHandLandmarks] = useState(true);
  const [showFaceLandmarks, setShowFaceLandmarks] = useState(true);
  const [showConfidence, setShowConfidence] = useState(true);

  // AI & Processing
  const [processingQuality, setProcessingQuality] = useState<ProcessingQuality>('Balanced');

  // --- Typing animation state ---
  const [typedLine1, setTypedLine1] = useState('');
  const [typedLine2, setTypedLine2] = useState('');
  const fullLine1 = "The Future of";
  const fullLine2 = "Interaction.";


  // Determine if the selected camera is the rear camera.
  // The front camera feed should be mirrored (flipped) to act like a real mirror.
  // The rear camera should show the world as it is (not flipped).
  const selectedDevice = availableDevices.find(device => device.deviceId === selectedDeviceId);
  const isRearCamera = selectedDevice ? /back|rear/i.test(selectedDevice.label) : false;
  
  // The "flipHorizontal" setting from the UI applies to the front camera. The rear camera should never be flipped.
  const effectiveFlipHorizontal = isRearCamera ? false : flipHorizontal;


  const checkPermissions = useCallback(async () => {
    try {
      const permissions = await navigator.permissions.query({ name: 'camera' as PermissionName });
      if (permissions.state === 'granted') {
        setPermissionGranted(true);
      } else {
        setPermissionGranted(false);
      }
      permissions.onchange = () => {
        setPermissionGranted(permissions.state === 'granted');
      };
    } catch (error) {
      console.error("Camera permission query failed:", error);
      setPermissionGranted(false);
    }
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Effect to enumerate video devices once permission is granted
  useEffect(() => {
    if (permissionGranted) {
      const getDevices = async () => {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoDevices = devices.filter(device => device.kind === 'videoinput');
          setAvailableDevices(videoDevices);
          if (videoDevices.length > 0 && !selectedDeviceId) {
            // Prefer the front-facing camera by default if available
            const frontCamera = videoDevices.find(device => device.label.toLowerCase().includes('front'));
            setSelectedDeviceId(frontCamera ? frontCamera.deviceId : videoDevices[0].deviceId);
          }
        } catch (error) {
            console.error("Could not enumerate devices:", error);
        }
      };
      getDevices();
    }
  }, [permissionGranted, selectedDeviceId]);

  // Effect for typing animation
  useEffect(() => {
    if (isAppActive) {
        setTypedLine1('');
        setTypedLine2('');
        return;
    }

    // Reset before starting
    setTypedLine1('');
    setTypedLine2('');

    const typingSpeed = 50; // Faster typing
    const timeouts: number[] = [];

    // Type line 1
    for (let i = 0; i < fullLine1.length; i++) {
        const timeoutId = setTimeout(() => {
            setTypedLine1(fullLine1.substring(0, i + 1));
        }, i * typingSpeed);
        timeouts.push(timeoutId as unknown as number);
    }

    // Type line 2
    const line2StartTime = fullLine1.length * typingSpeed + 100; // Add a small pause
    for (let i = 0; i < fullLine2.length; i++) {
        const timeoutId = setTimeout(() => {
            setTypedLine2(fullLine2.substring(0, i + 1));
        }, line2StartTime + i * typingSpeed);
        timeouts.push(timeoutId as unknown as number);
    }

    return () => {
        timeouts.forEach(clearTimeout);
    };
  }, [isAppActive]);


  const handleGrantPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      setPermissionGranted(true);
    } catch (err) {
      console.error("Error requesting camera permission:", err);
      setPermissionGranted(false);
    }
  };

  const handleToggleCamera = useCallback(() => {
    if (availableDevices.length > 1 && selectedDeviceId) {
      const currentIndex = availableDevices.findIndex(device => device.deviceId === selectedDeviceId);
      const nextIndex = (currentIndex + 1) % availableDevices.length;
      if (availableDevices[nextIndex]) {
        setSelectedDeviceId(availableDevices[nextIndex].deviceId);
      }
    }
  }, [availableDevices, selectedDeviceId]);

  const handleToggleActive = () => {
    if (isAppActive) {
      setIsAppActive(false);
    } else {
      setIsAnimating(true);
      setTimeout(() => {
        setIsAppActive(true);
        setIsAnimating(false);
      }, 400); // Corresponds to animation duration
    }
  };

  const renderContent = () => {
    if (permissionGranted === null) {
      return (
        <div className="flex items-center justify-center h-screen w-screen bg-gray-900 text-white">
          <p>Checking camera permissions...</p>
        </div>
      );
    }
    if (permissionGranted) {
      return <CameraView 
        isActive={isAppActive}
        onToggleActive={handleToggleActive}
        deviceId={selectedDeviceId}
        resolution={resolution}
        flipHorizontal={effectiveFlipHorizontal}
        showHandLandmarks={showHandLandmarks}
        showFaceLandmarks={showFaceLandmarks}
        showConfidence={showConfidence}
        processingQuality={processingQuality}
        availableDevices={availableDevices}
        onToggleCamera={handleToggleCamera}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />;
    }
    return <PermissionRequest onGrant={handleGrantPermission} />;
  };
  
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {renderContent()}
      {permissionGranted && (
         <>
          <div 
            className={`absolute inset-0 bg-black/70 backdrop-blur-sm z-20 transition-opacity duration-500 ease-in-out ${isAppActive ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} 
            aria-hidden={isAppActive}
          />
         
          {/* Welcome Text - Visible only when app is not active */}
          {!isAppActive && (
            <div className="absolute inset-0 z-30 flex flex-col items-start justify-start text-left p-8 sm:p-12 md:p-16 lg:p-20 pointer-events-none overflow-y-auto">
              {/* TOP TITLE SECTION */}
              <div className="mb-10 mt-10 md:mt-0 flex-shrink-0">
                <p className="text-2xl md:text-3xl font-medium" style={{color: '#a78bfa'}}>
                  For <span className="font-mono">{'{developers}'}</span>
                </p>
                <h1 className="text-6xl md:text-7xl font-bold text-white mt-4" style={{letterSpacing: '-0.04em', lineHeight: 1}}>
                  {typedLine1 || ' '}
                </h1>
                <h1 className="text-6xl md:text-7xl font-bold text-white -mt-2" style={{letterSpacing: '-0.04em', lineHeight: 1}}>
                  {typedLine2 || ' '}
                </h1>
                <div className="mt-4 inline-block bg-[#2a1d4a] bg-opacity-60 backdrop-blur-md rounded-xl shadow-[0_0_25px_rgba(168,85,247,0.5)] border border-purple-500/20">
                  <h2 className="text-3xl md:text-4xl font-semibold text-cyan-400 px-6 py-2 text-glow">
                    Touch2Everything
                  </h2>
                </div>
              </div>

              {/* NEW UI ELEMENT SECTION */}
              <div className="w-full max-w-lg bg-[#2a1d4a] bg-opacity-70 backdrop-blur-md rounded-[2rem] p-6 md:p-8 border border-purple-500/20 card-glow">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">A rich suite of tools that provide an exceptional developer experience</h2>
                  <div className="space-y-4">
                    {/* Card 1 */}
                    <div className="bg-[#4a2c8a] bg-opacity-60 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
                      <div className="absolute top-4 right-4 bg-purple-500/80 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        Powered by MediaPipe
                      </div>
                      <div className="flex-shrink-0 bg-gradient-to-br from-green-400 to-cyan-500 p-3 rounded-xl shadow-lg">
                        <HandIcon className="w-8 h-8 text-white"/>
                      </div>
                      <div>
                        <h3 className="text-lg md:text-xl font-bold text-white pr-32">Real-time Gesture API</h3>
                        <p className="text-purple-200 text-sm">Integrate intuitive hand movement controls.</p>
                      </div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-[#4a2c8a] bg-opacity-60 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
                      <div className="absolute top-4 right-4 bg-purple-500/80 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        On-device Processing
                      </div>
                      <div className="flex-shrink-0 bg-gradient-to-br from-pink-500 to-purple-600 p-3 rounded-xl shadow-lg">
                        <FaceLandmarksIcon className="w-8 h-8 text-white"/>
                      </div>
                      <div>
                        <h3 className="text-lg md:text-xl font-bold text-white pr-32">Face Analysis Toolkit</h3>
                        <p className="text-purple-200 text-sm">Estimate age and face shape from streams.</p>
                      </div>
                    </div>
                  </div>
              </div>
            </div>
          )}


          {/* Central Start Button - Visible only when app is not active */}
          {!isAppActive && (
            <div className="absolute bottom-4 inset-x-0 z-30 flex justify-center">
                <button
                  onClick={handleToggleActive}
                  disabled={isAnimating}
                  className="pointer-events-auto w-24 h-24 flex items-center justify-center rounded-full bg-gray-900/60 backdrop-blur-md hover:bg-gray-800/80 transition-all duration-300 shadow-lg shadow-[0_0_30px_10px_rgba(79,70,229,0.5)] border border-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-indigo-500 animate-pulse"
                  aria-label="Start detection"
                >
                  <div className={isAnimating ? 'animate-start-effect' : ''}>
                    <AppLogoIcon className="w-16 h-16" />
                  </div>
                </button>
            </div>
          )}

          <SettingsPanel 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)}
            // Camera Settings
            devices={availableDevices}
            selectedDeviceId={selectedDeviceId}
            onDeviceChange={setSelectedDeviceId}
            resolution={resolution}
            onResolutionChange={setResolution}
            // Display Settings
            flipHorizontal={flipHorizontal}
            onFlipHorizontalChange={setFlipHorizontal}
            showHandLandmarks={showHandLandmarks}
            onShowHandLandmarksChange={setShowHandLandmarks}
            showFaceLandmarks={showFaceLandmarks}
            onShowFaceLandmarksChange={setShowFaceLandmarks}
            showConfidence={showConfidence}
            onShowConfidenceChange={setShowConfidence}
            // AI Settings
            processingQuality={processingQuality}
            onProcessingQualityChange={setProcessingQuality}
          />
        </>
      )}
    </div>
  );
};

export default App;