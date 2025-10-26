import React from 'react';
import { 
    XIcon, 
    CameraIcon, 
    AppLogoIcon, 
    FlipIcon, 
    HandIcon, 
    FaceLandmarksIcon, 
    PercentIcon, 
    BrainIcon, 
    ResolutionIcon 
} from './icons';
import { Resolution } from '../types';
import { ProcessingQuality } from '../App';

// --- Component Props ---
interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  // Camera
  devices: MediaDeviceInfo[];
  selectedDeviceId?: string;
  onDeviceChange: (deviceId: string) => void;
  resolution: Resolution;
  onResolutionChange: (resolution: Resolution) => void;
  // Display
  flipHorizontal: boolean;
  onFlipHorizontalChange: (checked: boolean) => void;
  showHandLandmarks: boolean;
  onShowHandLandmarksChange: (checked: boolean) => void;
  showFaceLandmarks: boolean;
  onShowFaceLandmarksChange: (checked: boolean) => void;
  showConfidence: boolean;
  onShowConfidenceChange: (checked: boolean) => void;
  // AI
  processingQuality: ProcessingQuality;
  onProcessingQualityChange: (quality: ProcessingQuality) => void;
}

const RESOLUTION_OPTIONS: Resolution[] = [
    { width: 640, height: 480, label: '480p' },
    { width: 1280, height: 720, label: '720p' },
    { width: 1920, height: 1080, label: '1080p' },
];

const QUALITY_OPTIONS: ProcessingQuality[] = ['Fast', 'Balanced', 'Detailed'];


// --- Main Settings Panel Component ---
export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
    isOpen, onClose, devices, selectedDeviceId, onDeviceChange, resolution, onResolutionChange,
    flipHorizontal, onFlipHorizontalChange, showHandLandmarks, onShowHandLandmarksChange,
    showFaceLandmarks, onShowFaceLandmarksChange,
    showConfidence, onShowConfidenceChange, processingQuality, onProcessingQualityChange
}) => {
  return (
    <div
      className={`fixed inset-0 bg-[#121212] text-gray-200 z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="flex items-center justify-between p-4 flex-shrink-0">
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close settings">
            <XIcon className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-semibold">Settings</h2>
          <div className="w-10"></div> {/* Spacer to balance the close button */}
        </header>
        
        {/* Scrollable Content */}
        <main className="flex-grow overflow-y-auto p-4 space-y-10">
          {/* App Info Section */}
          <div className="flex flex-col items-center gap-3 text-center my-6">
            <AppLogoIcon />
            <h3 className="text-2xl font-bold text-white tracking-wide mt-3">Touch 2 Everything</h3>
            <p className="text-sm text-gray-400">Version 1.0.0</p>
          </div>

          {/* Display & Overlays Section */}
          <SettingsSection title="Display & Overlays">
             <SettingsToggleItem
                icon={<FlipIcon className="w-5 h-5 text-gray-400" />}
                label="Flip video horizontally"
                checked={flipHorizontal}
                onChange={onFlipHorizontalChange}
              />
              <SettingsToggleItem
                icon={<HandIcon className="w-5 h-5 text-gray-400" />}
                label="Show Hand Landmarks"
                checked={showHandLandmarks}
                onChange={onShowHandLandmarksChange}
              />
               <SettingsToggleItem
                icon={<FaceLandmarksIcon className="w-5 h-5 text-gray-400" />}
                label="Show Face Landmarks"
                checked={showFaceLandmarks}
                onChange={onShowFaceLandmarksChange}
              />
               <SettingsToggleItem
                icon={<PercentIcon className="w-5 h-5 text-gray-400" />}
                label="Show Confidence Score"
                checked={showConfidence}
                onChange={onShowConfidenceChange}
              />
          </SettingsSection>

          {/* Camera Settings Section */}
          <SettingsSection title="Camera & Video">
            <SettingsSelectItem
              icon={<CameraIcon className="w-5 h-5 text-gray-400" />}
              label="Source"
              value={selectedDeviceId || ''}
              onChange={(e) => onDeviceChange(e.target.value)}
            >
              {devices.map(device => (
                  <option key={device.deviceId} value={device.deviceId}>{device.label || `Camera ${device.deviceId.slice(0, 8)}`}</option>
              ))}
            </SettingsSelectItem>

            <SettingsSelectItem
              icon={<ResolutionIcon className="w-5 h-5 text-gray-400" />}
              label="Resolution"
              value={resolution.label}
              onChange={(e) => {
                  const selectedRes = RESOLUTION_OPTIONS.find(r => r.label === e.target.value);
                  if (selectedRes) onResolutionChange(selectedRes);
              }}
            >
              {RESOLUTION_OPTIONS.map(res => (
                  <option key={res.label} value={res.label}>{res.label}</option>
              ))}
            </SettingsSelectItem>
          </SettingsSection>

          {/* AI & Processing Section */}
          <SettingsSection title="AI & Processing">
            <SettingsSegmentedControl
              icon={<BrainIcon className="w-5 h-5 text-gray-400" />}
              label="Processing Quality"
              options={QUALITY_OPTIONS}
              value={processingQuality}
              onChange={onProcessingQualityChange}
            />
          </SettingsSection>

        </main>
      </div>
    </div>
  );
};

// --- Helper Components for UI Structure ---

const SettingsSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section>
    <h4 className="text-gray-400 text-sm font-semibold px-2 mb-2 uppercase tracking-wide">{title}</h4>
    <div className="space-y-2">
      {children}
    </div>
  </section>
);

const SettingsToggleItem: React.FC<{ icon: React.ReactNode; label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ icon, label, checked, onChange }) => (
  <div className="flex items-center justify-between p-3 bg-[#1C1C1E] rounded-xl">
    <div className="flex items-center gap-4">
      {icon}
      <label className="text-white font-medium cursor-pointer" onClick={() => onChange(!checked)}>{label}</label>
    </div>
    <ToggleSwitch checked={checked} onChange={onChange} />
  </div>
);

const SettingsSelectItem: React.FC<{ icon: React.ReactNode; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; children: React.ReactNode; }> = ({ icon, label, value, onChange, children }) => (
  <div className="flex items-center justify-between p-3 bg-[#1C1C1E] rounded-xl">
    <div className="flex items-center gap-4">
      {icon}
      <span className="text-white font-medium">{label}</span>
    </div>
    <div className="relative">
        <select 
            value={value}
            onChange={onChange}
            className="appearance-none bg-transparent text-gray-400 font-medium pr-6 text-right focus:outline-none cursor-pointer"
        >
            {children}
        </select>
        <svg className="w-4 h-4 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
    </div>
  </div>
);

const SettingsSegmentedControl: React.FC<{ icon: React.ReactNode; label: string; options: string[]; value: string; onChange: (value: any) => void; }> = ({ icon, label, options, value, onChange }) => (
  <div className="flex flex-col gap-3 p-3 bg-[#1C1C1E] rounded-xl">
    <div className="flex items-center gap-4">
        {icon}
        <span className="text-white font-medium">{label}</span>
    </div>
    <div className="grid grid-cols-3 gap-2 bg-gray-800/50 p-1 rounded-lg">
      {options.map(option => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors duration-200 ${
            value === option ? 'bg-gray-200 text-black' : 'text-gray-300 hover:bg-gray-700/50'
          }`}
          aria-pressed={value === option}
        >
          {option}
        </button>
      ))}
    </div>
  </div>
);


// New ToggleSwitch styled to match the image
const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; }> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500 ${checked ? 'bg-gray-200' : 'bg-gray-700'}`}
  >
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-lg ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-7 bg-gray-900' : 'translate-x-1 bg-gray-500'}`}
    />
  </button>
);
