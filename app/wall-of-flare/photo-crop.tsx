"use client";
import { useEffect, useRef, useState } from "react";

export default function PhotoCrop({ onDone, onCancel }: { onDone: (image: string) => void; onCancel: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const drag = useRef<[number, number] | null>(null);
  const [zoom, setZoom] = useState(1);
  const [loaded, setLoaded] = useState(false);

  const size = () => {
    const i = img.current!;
    const cover = 200 / Math.min(i.naturalWidth, i.naturalHeight);
    return [i.naturalWidth * cover * zoom, i.naturalHeight * cover * zoom];
  };

  const paint = () => {
    if (!img.current || !ref.current) return;
    const [w, h] = size();
    pos.current.x = Math.min(0, Math.max(200 - w, pos.current.x));
    pos.current.y = Math.min(0, Math.max(200 - h, pos.current.y));
    const ctx = ref.current.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 200, 200);
    ctx.drawImage(img.current, pos.current.x, pos.current.y, w, h);
  };

  useEffect(paint, [loaded, zoom]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const i = new Image();
    i.onload = () => {
      URL.revokeObjectURL(url);
      img.current = i;
      const cover = 200 / Math.min(i.naturalWidth, i.naturalHeight);
      pos.current = { x: (200 - i.naturalWidth * cover) / 2, y: (200 - i.naturalHeight * cover) / 2 };
      setZoom(1);
      setLoaded(true);
      paint();
    };
    i.src = url;
  };

  const changeZoom = (next: number) => {
    pos.current.x = 100 - ((100 - pos.current.x) * next) / zoom;
    pos.current.y = 100 - ((100 - pos.current.y) * next) / zoom;
    setZoom(next);
  };

  return (
    <>
      <p><input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} /></p>
      {loaded && (
        <>
          <canvas
            ref={ref}
            width={200}
            height={200}
            style={{ border: "1px solid black", touchAction: "none", cursor: "move", width: 200, height: 200 }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = [e.clientX, e.clientY];
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              pos.current.x += e.clientX - drag.current[0];
              pos.current.y += e.clientY - drag.current[1];
              drag.current = [e.clientX, e.clientY];
              paint();
            }}
            onPointerUp={() => (drag.current = null)}
          />
          <p>
            zoom <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(e) => changeZoom(Number(e.target.value))} />
          </p>
          <p>drag to move, then crop to the square</p>
          <button onClick={() => onDone(ref.current!.toDataURL("image/jpeg", 0.92))}>use crop</button>{" "}
        </>
      )}
      <button onClick={onCancel}>cancel</button>
    </>
  );
}
