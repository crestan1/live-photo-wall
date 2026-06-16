import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Download, ExternalLink, QrCode, Image, Shield, Zap } from 'lucide-react';

export default function HostDashboard() {
  const [isDownloading, setIsDownloading] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const uploadUrl = `${window.location.origin}/upload`;

  const downloadQRCode = () => {
    setIsDownloading(true);
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) {
      setIsDownloading(false);
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      if (ctx) {
        ctx.scale(2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = 'event-qr-code.png';
      downloadLink.href = pngFile;
      downloadLink.click();
      setIsDownloading(false);
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
            Event Photo Wall
          </h1>
          <p className="text-slate-400 text-lg">Real-time photo sharing for your event</p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
              <h2 className="text-xl font-semibold">How It Works</h2>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <h3 className="font-medium mb-1">Display the QR Code</h3>
                  <p className="text-slate-400 text-sm">Show this QR on your projector or TV screen</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <h3 className="font-medium mb-1">Guests Scan & Upload</h3>
                  <p className="text-slate-400 text-sm">They take photos on their phones and upload instantly</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <h3 className="font-medium mb-1">Photos Appear Live</h3>
                  <p className="text-slate-400 text-sm">Images pop up on your gallery wall in real-time</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                <QrCode className="w-5 h-5 text-pink-400" />
              </div>
              <h2 className="text-xl font-semibold">Share QR Code</h2>
            </div>

            <div ref={qrRef} className="bg-white p-6 rounded-2xl inline-block mb-6">
              <QRCodeSVG
                value={uploadUrl}
                size={200}
                level="H"
                includeMargin={false}
                bgColor="#ffffff"
                fgColor="#0f172a"
              />
            </div>

            <button
              onClick={downloadQRCode}
              disabled={isDownloading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              <Download className="w-5 h-5" />
              {isDownloading ? 'Preparing...' : 'Download QR Code'}
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-8">
          <Link
            to="/gallery"
            target="_blank"
            className="group bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-2xl p-6 hover:border-indigo-400/50 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Image className="w-6 h-6 text-indigo-400" />
                <h3 className="font-semibold text-lg">Live Gallery Wall</h3>
              </div>
              <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            </div>
            <p className="text-slate-400 text-sm">Open the projector view for your event display</p>
          </Link>

          <Link
            to="/moderation"
            target="_blank"
            className="group bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border border-emerald-500/30 rounded-2xl p-6 hover:border-emerald-400/50 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-emerald-400" />
                <h3 className="font-semibold text-lg">Moderation Panel</h3>
              </div>
              <ExternalLink className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </div>
            <p className="text-slate-400 text-sm">Approve or hide photos from the live gallery</p>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/upload"
            target="_blank"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
          >
            <span>Or open upload page directly</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
