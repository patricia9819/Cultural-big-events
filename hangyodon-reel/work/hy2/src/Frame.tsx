import React from "react";
import { Img, staticFile } from "remotion";

// One finished frame of the film. The key gives every frame its own element, so an old picture can never linger.
export const Frame: React.FC<{ index: number }> = ({ index }) => {
  const src = staticFile(`f/${String(index).padStart(4, "0")}.jpg`);
  return <Img key={src} src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};
