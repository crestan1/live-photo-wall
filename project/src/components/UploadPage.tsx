import { useState, useRef, useCallback } from 'react';
import { Camera, Upload, CheckCircle, X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export default function UploadPage() {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [uploadedCount, setUploadedCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = (file: File, maxWidth: number = 1200): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (blob) resolve(blob);
              else reject(new Error('Failed to compress image'));
            },
            'image/jpeg',
            0.85
          );
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const uploadFiles = useCallback(async (files: FileList) => {
    setStatus('uploading');
    setProgress(0);
    setErrorMessage(null);

    const fileArray = Array.from(files);
    const totalFiles = fileArray.length;
    let successCount = 0;

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const compressedBlob = await compressImage(file);
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('party-gallery')
          .upload(fileName, compressedBlob, {
            contentType: 'image/jpeg',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('party-gallery')
          .getPublicUrl(fileName);

        const { error: insertError } = await supabase.from('photos').insert({
          image_url: urlData.publicUrl,
          approved: true,
        });

        if (insertError) throw insertError;

        successCount++;
        setProgress(Math.round(((i + 1) / totalFiles) * 100));
      }

      setUploadedCount(successCount);
      setStatus('success');

      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
        setUploadedCount(0);
      }, 3000);
    } catch (err) {
      console.error('Upload error:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to upload photos');
      setStatus('error');
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadFiles(files);
    }
    e.target.value = '';
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const resetState = () => {
    setStatus('idle');
    setProgress(0);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white flex flex-col">
      <header className="p-4 flex items-center justify-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
          <Camera className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold">Event Photo Wall</h1>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-20">
        {status === 'idle' && (
          <div className="text-center max-w-sm">
            <div
              onClick={handleButtonClick}
              className="w-40 h-40 mx-auto mb-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex flex-col items-center justify-center cursor-pointer shadow-2xl shadow-indigo-500/30 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Camera className="w-12 h-12 mb-2" />
              <span className="text-sm font-medium">Tap to Add</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Share Your Moment</h2>
            <p className="text-slate-400 text-sm">
              Take a photo or choose from your gallery. It will appear on the big screen instantly!
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        )}

        {status === 'uploading' && (
          <div className="text-center max-w-sm w-full px-4">
            <div className="w-24 h-24 mx-auto mb-6 relative">
              <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${progress * 2.89} 289`}
                  className="transition-all duration-300"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold">{progress}%</span>
              </div>
            </div>
            <h2 className="text-xl font-bold mb-2">Uploading to the Big Screen...</h2>
            <p className="text-slate-400 text-sm flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending your memory
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center max-w-sm animate-fade-in">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Success!</h2>
            <p className="text-slate-400">
              {uploadedCount === 1
                ? 'Your photo is now on the big screen!'
                : `${uploadedCount} photos uploaded to the big screen!`}
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center max-w-sm animate-fade-in">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-red-400 to-pink-500 rounded-full flex items-center justify-center shadow-2xl shadow-red-500/30">
              <X className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Oops!</h2>
            <p className="text-slate-400 mb-6">{errorMessage || 'Something went wrong'}</p>
            <button
              onClick={resetState}
              className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      <footer className="p-4 text-center text-slate-500 text-xs">
        Powered by Event Photo Wall
      </footer>
    </div>
  );
}
