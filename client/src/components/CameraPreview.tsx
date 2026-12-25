'use client';

import { useEffect, useRef, useState } from 'react';
import { ComfortLevel } from '@/types/interview';

export default function CameraPreview({ level }: { level: ComfortLevel }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    if (level === 1) {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
      return;
    }

    async function startCamera() {
      try {
        setError(null);
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setError('Camera permission denied or no webcam detected.');
      }
    }

    startCamera();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [level]);
if (level === 1) {
    return (
      <div className="flex h-56 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D5CEC0] bg-[#EDF2EF]/50 p-4 text-center">
        <span className="text-2xl opacity-80">🎧</span>
        <p className="font-serif text-base font-medium text-[#2B2E2C]">Camera is off</p>
        <p className="text-xs text-[#6E726E]">
          Focus purely on organizing your thoughts first.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
      {error ? (
        <div className="flex h-full items-center justify-center p-4 text-center text-sm text-rose-300">
          {error}
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full scale-x-[-1] object-cover transition-all duration-300 ${
              level === 2 ? 'blur-lg opacity-75' : 'blur-0 opacity-100'
            }`}
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {level === 2 ? 'Blurred · Local only' : 'Live · Local only'}
          </span>
        </>
      )}
    </div>
  );
}