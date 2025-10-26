import React from 'react';
import { Gesture } from '../types';

interface InfoCardProps {
  title: string;
  value: string;
  secondaryValue?: string;
  confidence?: number;
  showConfidence?: boolean;
}

export const GESTURE_EMOJI_MAP: Partial<Record<Gesture, string>> = {
    'THUMBS UP': '👍',
    'THUMBS DOWN': '👎',
    'POINTING': '👉',
    'PEACE': '✌️',
    'STOP': '✋',
    'FIST': '👊',
    'OK': '👌',
    'I LOVE YOU': '🤟',
    'HELLO': '🤙',
    'THANK YOU': '🥰',
    'BIG THUMBS UP': '🙌',
};

export const InfoCard: React.FC<InfoCardProps> = ({ title, value, secondaryValue, confidence, showConfidence = true }) => {
  const confidenceValue = confidence ?? 0;
  const confidenceColor = confidenceValue > 0.2 ? 'text-indigo-400' : 'text-yellow-400';
  const confidencePercentage = (confidenceValue * 100).toFixed(0);
  
  const emoji = title === 'Gesture' ? GESTURE_EMOJI_MAP[value as Gesture] ?? null : null;

  return (
    <div className="bg-gray-900/60 backdrop-blur-md rounded-3xl shadow-lg shadow-indigo-500/30 p-4 text-white flex-1 border border-indigo-500/20 overflow-hidden flex items-start justify-between gap-3">
       <div className="flex-1 min-w-0">
        <h3 className="text-xs font-normal text-gray-400 uppercase tracking-wider">{title}</h3>
        <p className="text-xl font-semibold truncate mt-1">{value}</p>
        {secondaryValue && value !== '...' && (
          <p className="text-sm font-medium text-gray-300 truncate -mt-1 capitalize">
            {secondaryValue.toLowerCase()} Shape
          </p>
        )}
        {confidence !== undefined && showConfidence && (
          <div className="mt-2">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-medium text-gray-400">Confidence</span>
              <span className={`text-xs font-bold ${confidenceColor}`}>{confidencePercentage}%</span>
            </div>
            <div className="w-full bg-gray-700/50 rounded-full h-1.5">
              <div
                className={confidenceValue > 0.2 ? `bg-indigo-500 h-1.5 rounded-full` : `bg-indigo-600 h-1.5 rounded-full`}
                style={{ width: `${confidencePercentage}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>
      {title === 'Gesture' && emoji && (
        <div 
          className="flex-shrink-0 w-11 h-11 bg-black/40 rounded-full flex items-center justify-center shadow-md border border-indigo-500/20"
          aria-hidden="true"
        >
          <span className="text-2xl">{emoji}</span>
        </div>
      )}
    </div>
  );
};