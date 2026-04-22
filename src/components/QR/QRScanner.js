import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, XCircle, CheckCircle, Upload, Image as ImageIcon, Loader } from 'lucide-react';

const QRScanner = ({ onScanSuccess, onScanError }) => {
  const [method, setMethod] = useState('camera'); // 'camera' or 'upload'
  const [isScanning, setIsScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const html5QrCodeRef = useRef(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch(e => console.error("ERR stop:", e));
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("qr-reader");
      }
      
      setIsScanning(true);
      await html5QrCodeRef.current.start(
        { facingMode: "environment" }, 
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          setLastResult(decodedText);
          if (onScanSuccess) onScanSuccess(decodedText);
          // Don't stop on success so we can scan multiple students
        },
        (errorMessage) => {
          // Slow down error logging to keep UI snappy
          if (onScanError && Math.random() > 0.95) onScanError(errorMessage);
        }
      );
    } catch (err) {
      console.error("Camera fail:", err);
      alert("Could not start camera. Please check permissions or use Upload method.");
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      await html5QrCodeRef.current.stop();
      setIsScanning(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessingFile(true);
    const html5QrCode = new Html5Qrcode("qr-reader-hidden");
    
    try {
      const decodedText = await html5QrCode.scanFile(file, true);
      setLastResult(decodedText);
      if (onScanSuccess) onScanSuccess(decodedText);
    } catch (err) {
      alert("Could not find a valid QR code in this image. Try a clearer photo.");
    } finally {
      setIsProcessingFile(false);
      html5QrCode.clear();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-dark-900/60 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-3xl w-full max-w-md relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 blur-3xl rounded-full"></div>
      
      <div className="text-center relative z-10 w-full">
        <h3 className="text-2xl font-black text-white mb-2 flex items-center justify-center gap-3">
          <div className="p-2 bg-brand-500/10 rounded-xl">
             <Camera className="w-6 h-6 text-brand-400" />
          </div>
          Verification Hub
        </h3>
        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Attendance Tracking</p>
      </div>

      {/* Method Toggle */}
      <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5 w-full relative z-10">
        <button 
          onClick={async () => { await stopCamera(); setMethod('camera'); }}
          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${method === 'camera' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
        >
          <Camera className="w-4 h-4" /> Live Camera
        </button>
        <button 
          onClick={async () => { await stopCamera(); setMethod('upload'); }}
          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${method === 'upload' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
        >
          <ImageIcon className="w-4 h-4" /> Scan Image
        </button>
      </div>

      <div className="w-full relative z-10">
        {method === 'camera' ? (
          <div className="space-y-4">
            {!isScanning ? (
              <button
                onClick={startCamera}
                className="w-full py-6 bg-brand-500 hover:bg-brand-600 text-white font-black uppercase text-xs tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-brand-500/20 active:scale-95 border-b-4 border-brand-700"
              >
                Activate Scanner
              </button>
            ) : (
              <div className="space-y-4">
                <div id="qr-reader" className="overflow-hidden rounded-3xl border-4 border-brand-500/30 bg-black/40 aspect-square flex items-center justify-center relative">
                   <div className="absolute inset-0 border-2 border-brand-500/20 animate-pulse pointer-events-none"></div>
                </div>
                <button
                  onClick={stopCamera}
                  className="w-full py-3 bg-red-500/10 text-red-500 hover:bg-red-500/20 font-black uppercase text-[0.65rem] tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" /> Close Camera
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-white/10 rounded-[2rem] p-10 text-center bg-white/5 hover:bg-white/10 transition-all cursor-pointer relative group">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              <div className="w-16 h-16 bg-brand-500/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                 {isProcessingFile ? <Loader className="w-8 h-8 text-brand-400 animate-spin" /> : <Upload className="w-8 h-8 text-brand-400" />}
              </div>
              <p className="text-white font-black uppercase text-[0.65rem] tracking-widest mb-1">Upload QR Photo</p>
              <p className="text-[0.6rem] text-gray-500">Tap to select from gallery</p>
            </div>
            {/* Hidden reader for file scanning */}
            <div id="qr-reader-hidden" className="hidden"></div>
          </div>
        )}
      </div>

      {/* Scan Result Feedback */}
      {lastResult && (
        <div className="w-full p-5 bg-green-500/10 border border-green-500/20 rounded-2xl animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-green-400/5 blur-2xl rounded-full"></div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[0.6rem] text-green-400 font-bold uppercase tracking-widest flex items-center gap-2">
              <CheckCircle className="w-3 h-3" /> Successfully Scanned
            </p>
            <span className="text-[0.5rem] text-gray-500 font-mono tracking-tighter">Verified Link: SECURE</span>
          </div>
          <p className="text-white font-mono text-xs truncate bg-black/40 p-2 rounded-lg border border-white/5">{lastResult}</p>
          <div className="mt-3 py-1 bg-green-500/20 rounded-full w-full overflow-hidden">
             <div className="h-full bg-green-500 w-full animate-progress-fast"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScanner;

