import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Frame } from "./Frame";
import { BEATS, beat, FPS, STORY } from "./story";

const Shot: React.FC<{ from: number }> = ({ from }) => <Frame index={from + useCurrentFrame()} />;

const Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0b1c2c" }}>
    {STORY.map((s) => (
      <Sequence key={s.name} name={s.name} from={beat(s.from)} durationInFrames={beat(s.to) - beat(s.from)} premountFor={0}>
        <Shot from={beat(s.from)} />
      </Sequence>
    ))}
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={beat(BEATS)} fps={FPS} width={1080} height={1920} />
);
