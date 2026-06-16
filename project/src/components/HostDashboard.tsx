import { Instagram, Facebook, Globe, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SocialsPage() {
  const links = [
    {
      name: 'Instagram',
      description: 'Photos & Behind the Scenes Reels',
      url: 'https://www.instagram.com/creshyttt/',
      icon: <Instagram className="w-5 h-5 text-pink-500" />,
      color: 'hover:border-pink-500/30 hover:bg-pink-500/5',
    },
    {
      name: 'Facebook',
      description: 'Connect with me on Facebook',
      url: 'https://www.facebook.com/tits156',
      icon: <Facebook className="w-5 h-5 text-blue-500" />,
      color: 'hover:border-blue-500/30 hover:bg-blue-500/5',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col items-center justify-center p-4 select-none relative overflow-hidden">
      
      {/* Dynamic Background Glow Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full text-center z-10 space-y-6">
        
        {/* Profile Header */}
        <div className="space-y-3">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 p-[2px] shadow-xl shadow-indigo-500/10">
            <div className="w-full h-full bg-slate-900 rounded-2xl flex items-center justify-center border border-white/5">
              <Globe className="w-10 h-10 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Creshyt
            </h1>
            <p className="text-xs text-indigo-400 font-semibold tracking-wider uppercase mt-1">
              Developer & Content Creator
            </p>
          </div>
          <p className="text-sm text-slate-400 max-w-xs mx-auto leading-relaxed">
            Building clean web interfaces, custom bots, and creating automotive vlogs.
          </p>
        </div>

        {/* Links Grid */}
        <div className="space-y-3 pt-2">
          {links.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center p-4 bg-slate-900/60 backdrop-blur-sm border border-slate-800/80 rounded-2xl transition-all duration-300 transform hover:scale-[1.01] hover:-translate-y-0.5 active:scale-[0.99] group shadow-lg ${link.color}`}
            >
              <div className="p-3 bg-slate-800/50 rounded-xl border border-white/5 group-hover:scale-105 transition-transform">
                {link.icon}
              </div>
              <div className="text-left ml-4">
                <h3 className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors">
                  {link.name}
                </h3>
                <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors">
                  {link.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Subtle Divider */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-slate-800 to-transparent my-4" />

        {/* Route link back into your event control board */}
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-400 transition-colors py-2 px-4 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          Access Event Dashboard
        </Link>
      </div>

      <footer className="absolute bottom-4 text-center text-[10px] text-slate-600 tracking-wide font-medium">
        © {new Date().getFullYear()} • Powered by Creshyt
      </footer>
    </div>
  );
}