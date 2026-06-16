import { useEffect, useState } from 'react';
import { supabase, Photo } from '../lib/supabase';
import { Image, Sparkles } from 'lucide-react';

export default function GalleryWall() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Slideshow rotation and temporary real-time focus trackers
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [newPhotoInterrupt, setNewPhotoInterrupt] = useState<Photo | null>(null);

  useEffect(() => {
    loadInitialPhotos();

    const channel = supabase
      .channel('photos-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'photos',
        },
        (payload) => {
          const newPhoto = payload.new as Photo;
          // If the setup auto-approves or has a fallback default true status
          if (newPhoto.approved) {
            setPhotos((prev) => {
              if (prev.some((p) => p.id === newPhoto.id)) return prev;
              return [newPhoto, ...prev];
            });
            triggerLiveInterrupt(newPhoto);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'photos',
        },
        (payload) => {
          const updatedPhoto = payload.new as Photo;
          
          setPhotos((prev) => {
            const exists = prev.some((p) => p.id === updatedPhoto.id);
            
            // Scenario A: Photo was newly approved via Moderation Panel
            if (updatedPhoto.approved && !exists) {
              triggerLiveInterrupt(updatedPhoto);
              return [updatedPhoto, ...prev];
            }
            
            // Scenario B: Photo was already approved, update details inside array
            if (updatedPhoto.approved && exists) {
              return prev.map((p) => (p.id === updatedPhoto.id ? updatedPhoto : p));
            }
            
            // Scenario C: Photo was hidden/unapproved, drop it off the screen array immediately
            return prev.filter((p) => p.id !== updatedPhoto.id);
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'photos',
        },
        (payload) => {
          const deletedPhoto = payload.old as Photo;
          setPhotos((prev) => prev.filter((p) => p.id !== deletedPhoto.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadInitialPhotos = async () => {
    try {
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPhotos(data || []);
    } catch (err) {
      console.error('Failed to load photos:', err);
    } finally {
      setLoading(false);
    }
  };

  // Interrupt the current slideshow loop for 8 seconds when a fresh photo hits the grid
  const triggerLiveInterrupt = (photo: Photo) => {
    setNewPhotoInterrupt(photo);
    setTimeout(() => {
      setNewPhotoInterrupt(null);
    }, 8000);
  };

  // Automatic Slideshow loop system ticker (Cycles photo elements every 5 seconds)
  useEffect(() => {
    if (photos.length <= 1 || newPhotoInterrupt) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [photos, newPhotoInterrupt]);

  // Adjust current slide counter tracker safely if photos are deleted or arrays shrink
  useEffect(() => {
    if (currentIndex >= photos.length && photos.length > 0) {
      setCurrentIndex(0);
    }
  }, [photos, currentIndex]);

  // Choose display content asset frame (Interrupt asset takes ultimate precedence)
  const activePhoto = newPhotoInterrupt || photos[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden flex flex-col relative select-none">
      <style>{`
        @keyframes fade-in-scale {
          0% { opacity: 0; transform: scale(0.96); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      {/* Cinematic Dynamic Blurred Ambient Backdrop */}
      {activePhoto && (
        <div 
          className="absolute inset-0 bg-cover bg-center filter blur-3xl opacity-20 scale-105 transition-all duration-1000 ease-in-out z-0"
          style={{ backgroundImage: `url(${activePhoto.image_url})` }}
        />
      )}

      {/* Top Banner Control Header */}
      <header className="absolute top-0 left-0 right-0 z-50 bg-slate-950/60 backdrop-blur-md border-b border-slate-800/40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Image className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">Live Photo Wall</h1>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
              </p>
            </div>
          </div>
          <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
        </div>
      </header>

      {/* Centered Image Projector Section */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10 min-h-screen pt-24 pb-12">
        {loading ? (
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Initializing slideshow stream...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="text-center max-w-md animate-fade-in-scale">
            <div className="w-20 h-20 mx-auto mb-5 bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-800 shadow-xl">
              <Image className="w-9 h-9 text-slate-700" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No photos live yet</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Scan the custom QR code setup, snap an image, and toggle approval in the moderation board to activate the presentation stream!
            </p>
          </div>
        ) : (
          <div className="relative flex flex-col items-center justify-center max-w-[92vw] max-h-[80vh] w-full h-full">
            
            {/* Pop-up Overlay alert banner when active interrupt is triggered */}
            {newPhotoInterrupt && (
              <div className="absolute -top-12 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold px-6 py-2 rounded-full shadow-2xl text-xs uppercase tracking-widest animate-bounce z-50 border border-white/10">
                ✨ New Photo Just Approved!
              </div>
            )}

            {/* Display Framing Unit */}
            <div 
              key={activePhoto.id} 
              className="animate-fade-in-scale bg-slate-900/90 p-3 rounded-2xl shadow-2xl border border-slate-800 flex items-center justify-center max-w-full max-h-[74vh] overflow-hidden transition-all duration-500 shadow-black/80"
            >
              <img
                src={activePhoto.image_url}
                alt="Event Stream Display Frame"
                className="max-w-full max-h-[71vh] object-contain rounded-xl shadow-inner select-none pointer-events-none"
              />
            </div>

            {/* Pagination tracking footer index tags */}
            {!newPhotoInterrupt && (
              <div className="absolute -bottom-10 bg-slate-900/80 backdrop-blur-md px-4 py-1.5 rounded-full text-slate-400 text-xs border border-slate-800/80 font-medium tracking-wide">
                Looping {currentIndex + 1} of {photos.length}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}