import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { editImageWithPrompt } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { MagicWandIcon } from './components/Icons';

type ImageStyle = 'meme' | 'standard';

function App() {
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null);
  const [generatedImageBase64, setGeneratedImageBase64] = useState<string | null>(null);
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [imageStyle, setImageStyle] = useState<ImageStyle>('meme');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showGeneratedImage, setShowGeneratedImage] = useState<boolean>(false);
  const [playAudio, setPlayAudio] = useState<boolean>(false);


  useEffect(() => {
    if (!originalImageFile) {
      setOriginalImageBase64(null);
      return;
    }

    let isCancelled = false;
    fileToBase64(originalImageFile)
      .then(base64 => {
        if (!isCancelled) {
          setOriginalImageBase64(base64);
        }
      })
      .catch(err => {
        if (!isCancelled) {
          console.error("Error converting file to base64:", err);
          setError("Failed to read the selected image file.");
        }
      });
    
    return () => {
      isCancelled = true;
    };
  }, [originalImageFile]);

  const handleFileChange = (file: File | null) => {
    setOriginalImageFile(file);
    setGeneratedImageBase64(null);
    setShowGeneratedImage(false);
    setPlayAudio(false);
    setError(null);
  };
  
  const handleGenerate = useCallback(async () => {
    if (!originalImageBase64 || !originalImageFile) {
      setError("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageBase64(null);
    setShowGeneratedImage(false);
    setPlayAudio(false);

    try {
      const mimeType = originalImageFile.type;
      const base64Data = originalImageBase64.split(',')[1];
      
      let basePrompt = "Add Narendra Modi into the scene. He must be interacting directly with the person in the uploaded image. Do not add any text, captions, or watermarks to the image. Do not change the background or the original person. Make edits to blend him in seamlessly with realistic lighting and shadows.";
      
      let finalPrompt = "";
      if (imageStyle === 'meme') {
        finalPrompt = `Create a hyper-realistic and hilarious photo edit. ${basePrompt} The overall result should be humorous and look like a popular internet meme.`;
      } else {
        finalPrompt = `Create a hyper-realistic and standard photo edit. ${basePrompt}`;
      }

      if (userPrompt.trim()) {
        finalPrompt += ` Specifically, make him ${userPrompt.trim()}.`;
      }

      const result = await editImageWithPrompt(base64Data, mimeType, finalPrompt);
      
      setGeneratedImageBase64(`data:image/png;base64,${result}`);
      setIsLoading(false);
      setPlayAudio(true);

      setTimeout(() => {
        setShowGeneratedImage(true);
        setPlayAudio(false);
      }, 6000);
      
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
      setIsLoading(false);
    }
  }, [originalImageBase64, originalImageFile, userPrompt, imageStyle]);

  const canGenerate = !!originalImageBase64 && !isLoading;

  return (
    <div className="min-h-screen bg-base-100 text-content-100 font-sans flex flex-col">
       {playAudio && (
         <iframe
            width="1"
            height="1"
            src="https://www.youtube.com/embed/6GOY49E5F1I?autoplay=1"
            title="YouTube video player"
            frameBorder="0"
            allow="autoplay; encrypted-media"
            style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}
         ></iframe>
       )}

      <header className="bg-base-200/50 backdrop-blur-sm p-4 border-b border-base-300">
        <div className="container mx-auto flex items-center gap-3">
          <MagicWandIcon className="w-8 h-8 text-brand-secondary" />
          <h1 className="text-2xl font-bold tracking-tight">Modi Photo Booth</h1>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-content-200">1. Upload Your Photo</h2>
            <ImageUploader onFileSelect={handleFileChange} previewUrl={originalImageBase64} />
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-content-200">3. Generated Image</h2>
            <ResultDisplay 
              imageUrl={generatedImageBase64}
              isLoading={isLoading}
              error={error}
              showImage={showGeneratedImage}
            />
          </div>
        </div>
        
        <div className="mt-8 p-6 bg-base-200 rounded-xl shadow-lg">
          <h2 className="text-xl font-semibold text-content-200 mb-4 text-center">2. Generate Your Image</h2>
          
          <div className="max-w-lg mx-auto">
            <div className="mb-4">
              <label className="block text-sm font-medium text-content-200 mb-2">
                Choose Image Style
              </label>
              <div className="flex gap-4 rounded-lg bg-base-100 p-1">
                <button 
                  onClick={() => setImageStyle('meme')}
                  className={`w-full text-center py-2 px-4 rounded-md transition-colors text-sm font-semibold ${imageStyle === 'meme' ? 'bg-brand-primary text-white shadow' : 'hover:bg-base-300/50'}`}
                >
                  Funny Meme Style
                </button>
                <button 
                  onClick={() => setImageStyle('standard')}
                  className={`w-full text-center py-2 px-4 rounded-md transition-colors text-sm font-semibold ${imageStyle === 'standard' ? 'bg-brand-primary text-white shadow' : 'hover:bg-base-300/50'}`}
                >
                  Standard Realistic
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="user-prompt" className="block text-sm font-medium text-content-200 mb-2">
                Describe the interaction (optional)
              </label>
              <textarea
                id="user-prompt"
                rows={2}
                className="w-full bg-base-100 border border-base-300 rounded-lg p-2 text-content-100 focus:ring-brand-primary focus:border-brand-primary transition"
                placeholder="e.g., photobombing with a funny face, giving a high-five..."
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex justify-center mt-4">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="px-8 py-4 bg-brand-primary text-white font-bold rounded-lg shadow-md hover:bg-brand-secondary focus:outline-none focus:ring-4 focus:ring-brand-secondary/50 transition-all duration-300 disabled:bg-base-300 disabled:text-content-200/50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg"
            >
              <MagicWandIcon className="w-6 h-6" />
              <span>Generate with Modi</span>
            </button>
          </div>
        </div>

        {error && !isLoading && (
          <div className="mt-4 text-center p-3 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">
            {error}
          </div>
        )}

      </main>
      
      <footer className="text-center p-4 text-sm text-content-200/70">
        Powered by Gemini 2.5 Flash Image
      </footer>
    </div>
  );
}

export default App;