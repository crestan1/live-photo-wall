import { useState, useRef, useCallback } from 'react';
import { Camera, Upload, CheckCircle, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export default function UploadPage() {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showOptions, setShowOptions] = useState(false);

  // Separate refs for targeting specific native pickers
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Client-side canvas HTML5 compression logic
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

  const uploadFile = useCallback(async (file: File) => {
    setStatus('uploading');
    setProgress(10);
    setErrorMessage(null);
    setShowOptions(false);

    try {
      // 1. Run background compression
      const compressedBlob = await compressImage(file);
      setProgress(40);

      // 2. Generate clean, uncollidable filename
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;

      // 3. Upload to Supabase Storage Bucket
      const { error: uploadError } = await supabase.storage
        .from('party-gallery')
        .upload(fileName, compressedBlob, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadError) throw uploadError;
      setProgress(70);

      // 4. Resolve public URL resource path
      const { data: urlData } = supabase.storage
        .from('party-gallery')
        .getPublicUrl(fileName);

      // 5. Insert row into database (sets approved to true for instant showcase loop)
      const { error: insertError } = await supabase.from('photos').insert({
        image_url: urlData.publicUrl,
        approved: true, 
      });

      if (insertError) throw insertError;

      setProgress(100);
      setStatus('success');

      // Clear the success screen after 3 seconds and go back to idle
      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
      }, 3000);

    } catch (err) {
      console.error('Upload processing thread error:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to upload photo');
      setStatus('error');
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadFile(files[0]); // Grab only the single target file element
    }
    e.target.value = ''; // Flush input value buffer context
  };

  const resetState = () => {
    setStatus('idle');
    setProgress(0);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white flex flex-col relative select-none">
      
      {/* HIDDEN BROWSER NATIVE INPUT PIPELINES */}
      {/* Option A Input: Direct Camera Capture */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg, image/png"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Option B Input: Standard Photo Gallery Picker (Single selection enforced) */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg, image/png"
        onChange={handleFileChange}
        className="hidden"
      />

      <header className="p-4 flex items-center justify-center gap-3 border-b border-white/5 bg-slate-950/20 backdrop-blur-sm">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-600/20">
          <Camera className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Event Photo Wall</h1>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-20">
        {status === 'idle' && (
          <div className="text-center max-w-sm animate-fade-in">
            <div
              onClick={() => setShowOptions(true)}
              className="w-40 h-40 mx-auto mb-6 bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 rounded-full flex flex-col items-center justify-center cursor-pointer shadow-2xl shadow-indigo-500/30 transition-all duration-300 hover:scale-105 active:scale-95 border border-white/10 group"
            >
              <Upload className="w-12 h-12 mb-2 group-hover:translate-y-[-2px] transition-transform duration-300" />
              <span className="text-sm font-semibold tracking-wide">Tap to Add</span>
              <span className="text-[10px] text-indigo-200 opacity-80 mt-0.5">Upload 1 Photo</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Share Your Moment</h2>
            <p className="text-slate-400 text-sm leading-relaxed px-2">
              Take a fresh photo or choose from your gallery. It will appear on the big screen instantly!
            </p>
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
                  className="transition-all duration-300 ease-out"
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
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              Processing your image asset
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center max-w-sm">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30 border border-white/10">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Success!</h2>
            <p className="text-slate-300 font-medium">
              Your photo is now live on the wall! 🎉
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center max-w-sm">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-red-400 to-pink-500 rounded-full flex items-center justify-center shadow-2xl shadow-red-500/30 border border-white/10">
              <X className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Oops!</h2>
            <p className="text-red-300 text-sm bg-red-500/10 border border-red-500/20 p-3 rounded-xl mb-6">
              {errorMessage || 'Something went wrong'}
            </p>
            <button
              onClick={resetState}
              className="bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 px-6 py-3 rounded-xl font-semibold transition-all shadow-lg"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      {/* OPTIONS SHEET DRAWER SLIDER */}
      {showOptions && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center transition-all duration-300 animate-fade-in">
          <div className="absolute inset-0" onClick={() => setShowOptions(false)} />
          <div className="relative w-full max-w-md bg-slate-900 border-t border-slate-800/80 rounded-t-3xl p-6 shadow-2xl z-10 space-y-4 pb-10">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-200">Select Image Source</h3>
              <button 
                onClick={() => setShowOptions(false)}
                className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              {/* Option A: Launches device camera hardware */}
              <button
                onClick={() => {
                  setShowOptions(false);
                  cameraInputRef.current?.click();
                }}
                className="flex flex-col items-center justify-center p-5 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/30 rounded-2xl transition-all group active:scale-95"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                  <Camera className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm text-slate-200">Take Photo</span>
                <span className="text-[10px] text-slate-500 mt-1">Open Camera</span>
              </button>

              {/* Option B: Triggers media gallery library view */}
              <button
                onClick={() => {
                  setShowOptions(false);
                  galleryInputRef.current?.click();
                }}
                className="flex flex-col items-center justify-center p-5 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/30 rounded-2xl transition-all group active:scale-95"
              >
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition-transform">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm text-slate-200">Photo Library</span>
                <span className="text-[10px] text-slate-500 mt-1">Pick 1 Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="p-4 text-center text-slate-600 text-xs mt-auto font-medium">
        Powered by Creshyt
      </footer>
    </div>
  );
}