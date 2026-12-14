"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import QRCode from "qrcode";

/** QR code that opens the product page; regenerates when the slug changes. */
export default function QrCodePanel({ url, filename }: { url: string; filename: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    QRCode.toDataURL(url, { width: 320, margin: 2, errorCorrectionLevel: "M" })
      .then((d) => live && setSrc(d))
      .catch(() => live && setSrc(null));
    return () => {
      live = false;
    };
  }, [url]);

  return (
    <div className="flex items-center gap-4">
      <div className="w-28 h-28 rounded-xl border border-stone-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
        {src ? <img src={src} alt={`QR code for ${url}`} className="w-full h-full" /> : null}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-stone-500 break-all mb-2">{url}</p>
        {src && (
          <a href={src} download={`${filename}-qr.png`} className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700">
            <Download className="h-4 w-4" /> Download PNG
          </a>
        )}
      </div>
    </div>
  );
}
