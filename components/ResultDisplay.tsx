import React from 'react';
import { LoadingSpinner, ImageIcon, ErrorIcon, MusicNoteIcon } from './Icons';

interface ResultDisplayProps {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
  showImage: boolean;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageUrl, isLoading, error, showImage }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-content-200 gap-4">
          <LoadingSpinner className="w-16 h-16" />
          <p className="font-semibold animate-pulse">Generating your masterpiece...</p>
        </div>
      );
    }
    if (error) {
      return (
         <div className="flex flex-col items-center justify-center text-red-400 gap-4 p-4">
          <ErrorIcon className="w-16 h-16" />
          <p className="font-semibold">Generation Failed</p>
        </div>
      );
    }
    if (imageUrl) {
        if (showImage) {
            return <img src={imageUrl} alt="Generated result" className="w-full h-full object-contain rounded-xl" />;
        }
        return (
            <div className="flex flex-col items-center justify-center text-content-200 gap-4">
              <MusicNoteIcon className="w-16 h-16" />
              <p className="font-semibold animate-pulse">Moye Moye...</p>
            </div>
        );
    }
    return (
      <div className="flex flex-col items-center justify-center text-content-200/50 gap-4">
        <ImageIcon className="w-16 h-16" />
        <p className="font-semibold">Your generated image will appear here</p>
      </div>
    );
  };

  return (
    <div className="w-full aspect-square bg-base-200 rounded-xl flex items-center justify-center p-2 border-2 border-base-300">
      {renderContent()}
    </div>
  );
};
