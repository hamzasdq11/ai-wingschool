import { useEffect, useState } from "react";

/**
 * A QR code, drawn once the encoder has loaded. It fills its box, unless
 * `pixels` is set: then every square is exactly that many pixels wide, which
 * keeps a long link readable on an ordinary computer screen.
 */
export function Qr({
  text,
  label,
  level = "M",
  pixels,
  className = "",
}: {
  text: string;
  label: string;
  level?: "L" | "M";
  pixels?: number;
  className?: string;
}) {
  const [code, setCode] = useState<{ d: string; size: number } | null>(null);

  useEffect(() => {
    let live = true;
    void import("qrcode-generator").then(({ default: qrcode }) => {
      if (!live) return;
      try {
        const qr = qrcode(0, level);
        qr.addData(text);
        qr.make();
        const size = qr.getModuleCount();
        let d = "";
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
        setCode({ d, size });
      } catch {
        setCode(null); // too long for any QR code
      }
    }, () => {});
    return () => {
      live = false;
    };
  }, [text, level]);

  if (!code && pixels) return null;
  const side = code && pixels ? code.size * pixels : undefined;
  return (
    <div className={`rounded-[1.1rem] border border-black/8 bg-white p-3 ${className}`}>
      {code && (
        <svg
          viewBox={`0 0 ${code.size} ${code.size}`}
          className={side ? "block" : "h-full w-full"}
          style={side ? { width: side, height: side } : undefined}
          role="img"
          aria-label={label}
          shapeRendering="crispEdges"
        >
          <path d={code.d} fill="#0a0a0a" />
        </svg>
      )}
    </div>
  );
}
