import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Grade } from "./timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 一幕：畫面是事先用 scene/render.cjs 一格一格算好的，檔名就是全片的第幾格
export const Shot: React.FC<{
  id: string;
  start: number;
  fade: number;
  grade?: Grade;
}> = ({ id, start, fade, grade }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = grade
    ? interpolate((start + frame) / fps, [grade.from, grade.to], [0, 1], clamp)
    : 0;
  const mix = (v: number) => 1 + (v - 1) * k;
  return (
    <AbsoluteFill
      style={{
        opacity: fade ? interpolate(frame, [-0.5, fade], [0, 1], clamp) : 1,
      }}
    >
      <Img
        src={staticFile(
          `shots/${id}/${String(start + frame).padStart(5, "0")}.jpg`,
        )}
        style={{
          width: "100%",
          height: "100%",
          filter:
            grade && k > 0
              ? `brightness(${mix(grade.brightness)}) contrast(${mix(grade.contrast)}) saturate(${mix(grade.saturate)})`
              : undefined,
        }}
      />
    </AbsoluteFill>
  );
};
