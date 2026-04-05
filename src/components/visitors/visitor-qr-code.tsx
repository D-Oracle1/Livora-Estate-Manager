'use client';

import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface VisitorQRCodeProps {
  qrCode: string;
  visitorName: string;
}

export function VisitorQRCode({ qrCode, visitorName }: VisitorQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, qrCode, {
      width: 200,
      margin: 2,
      color: { dark: '#0A1F44', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    });
  }, [qrCode]);

  const downloadQR = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `visitor-pass-${visitorName.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="p-3 bg-white rounded-xl border border-border shadow-sm">
        <canvas ref={canvasRef} className="block" />
      </div>
      <button
        onClick={downloadQR}
        className="text-xs text-[#2563EB] hover:underline font-medium"
      >
        Download QR Code
      </button>
    </div>
  );
}
