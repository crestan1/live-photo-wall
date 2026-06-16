import { useEffect, useState } from 'react';
import { supabase, Photo } from '../lib/supabase';
import { Image, Sparkles } from 'lucide-react';

export default function GalleryWall() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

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
          if (newPhoto.approved) {
            setPhotos((prev) => [newPhoto, ...prev]);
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
          setPhotos((prev) =>
            prev.map((p) => (p.id === updatedPhoto.id ? updatedPhoto : p))
          );
          if (!updatedPhoto.approved) {
            setPhotos((prev) => prev.filter((p) => p.id !== updatedPhoto.id));
          }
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

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fade-in-scale {
          0% { opacity: 0; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.5s ease-out forwards; }
      `}</style>

      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Image className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Live Photo Wall</h1>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
              </p>
            </div>
          </div>
          <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
        </div>
      </header>

      <main className="pt-20 pb-8 px-4 scrollbar-hide" style={{ maxHeight: '100vh' }}>
        {loading ? (
          <div className="flex items-center justify-center h-[80vh]">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-400">Loading photos...</p>
            </div>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex items-center justify-center h-[80vh]">
            <div className="text-center max-w-md animate-fade-in-scale">
              <div className="w-24 h-24 mx-auto mb-6 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                <Image className="w-10 h-10 text-slate-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No photos yet</h2>
              <p className="text-slate-400">
                Scan the QR code to share your first memory!
              </p>
            </div>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="break-inside-avoid animate-fade-in-scale rounded-xl overflow-hidden bg-slate-800"
              >
                <img
                  src={photo.image_url}
                  alt="Event photo"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
