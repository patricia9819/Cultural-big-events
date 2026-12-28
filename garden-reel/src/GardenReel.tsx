import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Shot } from "./Shot";
import { CUTS, frameOf } from "./timing";

export const GardenReel: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#f4eee4" }}>
      {CUTS.map((c, i) => {
        // 有溶接的那一幕提早一點開始，前一幕多留一點，兩幕疊在一起
        const next = CUTS[i + 1];
        const fade = c.fadeIn ? Math.round(c.fadeIn * fps) : 0;
        const start = frameOf(c.from, fps) - Math.round(fade * 0.27);
        const nextFade = next?.fadeIn ? Math.round(next.fadeIn * fps) : 0;
        const end = next
          ? frameOf(next.from, fps) + Math.round(nextFade * 0.73)
          : durationInFrames;
        return (
          <Sequence
            key={c.id}
            name={c.name}
            from={start}
            durationInFrames={end - start}
          >
            <Shot id={c.id} start={start} fade={fade} grade={c.grade} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("music.m4a")} />
    </AbsoluteFill>
  );
};
