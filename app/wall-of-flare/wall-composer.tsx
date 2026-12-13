"use client";
import { useState } from "react";
import FlairCanvas from "../extras/flair-canvas";
import PhotoCrop from "./photo-crop";

export default function WallComposer({ save }: { save: (image: string) => Promise<void> }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [cropping, setCropping] = useState(false);

  if (cropping)
    return (
      <PhotoCrop
        onDone={(p) => {
          setPhoto(p);
          setCropping(false);
        }}
        onCancel={() => setCropping(false)}
      />
    );

  return (
    <>
      <p>
        <button onClick={() => setCropping(true)}>{photo ? "change photo" : "add a photo"}</button>{" "}
        {photo && <button onClick={() => setPhoto(null)}>remove photo</button>}
      </p>
      <FlairCanvas key={photo ?? "blank"} initial={photo ?? undefined} jpeg={!!photo} save={save} label="post" />
    </>
  );
}
