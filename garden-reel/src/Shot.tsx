import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

// 一幕：畫面是事先用 scene/render.cjs 一格一格算好的，檔名就是全片的第幾格
export const Shot: React.FC<{ id: string; start: number; fade: number }> = ({ id, start, fade }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: fade
          ? interpolate(frame, [-0.5, fade], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : 1,
      }}
    >
      <Img src={staticFile(`shots/${id}/${String(start + frame).padStart(5, "0")}.jpg`)} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
