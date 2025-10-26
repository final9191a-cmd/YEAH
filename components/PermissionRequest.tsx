
import React from 'react';
import { CameraIcon } from './icons';

interface PermissionRequestProps {
  onGrant: () => void;
}

export const PermissionRequest: React.FC<PermissionRequestProps> = ({ onGrant }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-gray-900 text-white p-8 text-center">
        <div className="max-w-md">
            <div className="mb-6">
                <CameraIcon className="w-20 h-20 text-cyan-400 mx-auto" />
            </div>
            <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-cyan-500">
                Camera Access Required
            </h1>
            <p className="text-gray-300 mb-8">
                Touch 2 Everything needs access to your camera to enable real-time gesture and age recognition. Your camera data is processed locally on your device and is never stored or shared.
            </p>
            <button
                onClick={onGrant}
                className="px-8 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-bold rounded-full hover:opacity-90 transition-opacity transform hover:scale-105 duration-300"
            >
                Grant Permission
            </button>
        </div>
    </div>
  );
};
