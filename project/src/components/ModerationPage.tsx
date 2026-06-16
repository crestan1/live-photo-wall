import { useEffect, useState } from 'react';
import { supabase, Photo } from '../lib/supabase';
import { Shield, Check, X, Loader2, Trash2 } from 'lucide-react';

export default function ModerationPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadAllPhotos();
  }, []);

  const loadAllPhotos = async () => {
    try {
      const { data, error } = await supabase
        .from('photos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPhotos(data || []);
    } catch (err) {
      console.error('Failed to load photos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setUpdating(id);
    try {
      const { error } = await supabase
        .from('photos')
        .update({ approved: true })
        .eq('id', id);

      if (error) throw error;
      setPhotos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, approved: true } : p))
      );
    } catch (err) {
      console.error('Failed to approve photo:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleHide = async (id: string) => {
    setUpdating(id);
    try {
      const { error } = await supabase
        .from('photos')
        .update({ approved: false })
        .eq('id', id);

      if (error) throw error;
      setPhotos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, approved: false } : p))
      );
    } catch (err) {
      console.error('Failed to hide photo:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this photo?')) return;
    setUpdating(id);
    try {
      const { error } = await supabase.from('photos').delete().eq('id', id);
      if (error) throw error;
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete photo:', err);
    } finally {
      setUpdating(null);
    }
  };

  const hiddenCount = photos.filter((p) => !p.approved).length;
  const visibleCount = photos.filter((p) => p.approved).length;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-lg">Moderation Panel</h1>
                <p className="text-xs text-slate-400">
                  {visibleCount} visible &middot; {hiddenCount} hidden
                </p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-2 text-xs">
            <button
              onClick={() => setPhotos([...photos].sort((a, b) => (a.approved === b.approved ? 0 : a.approved ? -1 : 1)))}
              className="px-3 py-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
            >
              All Photos
            </button>
            <button
              onClick={() => setPhotos([...photos].filter((p) => p.approved))}
              className="px-3 py-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Visible Only
            </button>
            <button
              onClick={() => setPhotos([...photos].filter((p) => !p.approved))}
              className="px-3 py-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
            >
              Hidden Only
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-indigo-400" />
              <p className="text-slate-400">Loading photos...</p>
            </div>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                <Shield className="w-10 h-10 text-slate-600" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No photos to moderate</h2>
              <p className="text-slate-400">Photos will appear here when guests upload them</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className={`group relative bg-slate-900 rounded-xl overflow-hidden border-2 transition-all ${
                  photo.approved ? 'border-emerald-500/30' : 'border-red-500/30 opacity-60'
                }`}
              >
                <img
                  src={photo.image_url}
                  alt="Event photo"
                  className="w-full aspect-square object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="flex gap-2 justify-center">
                    {photo.approved ? (
                      <button
                        onClick={() => handleHide(photo.id)}
                        disabled={updating === photo.id}
                        className="flex items-center gap-1 px-3 py-2 bg-slate-800/90 hover:bg-slate-700 rounded-lg text-sm font-medium backdrop-blur transition-all"
                      >
                        {updating === photo.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" />
                        )}
                        Hide
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApprove(photo.id)}
                        disabled={updating === photo.id}
                        className="flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-all"
                      >
                        {updating === photo.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        Approve
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(photo.id)}
                      disabled={updating === photo.id}
                      className="flex items-center gap-1 px-3 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="absolute top-2 right-2">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded backdrop-blur ${
                      photo.approved
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}
                  >
                    {photo.approved ? 'Visible' : 'Hidden'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
