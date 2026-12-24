import { AbsoluteFill, Audio, Composition, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Frame } from "./Frame";
import { BEATS, beat, FPS, STORY } from "./story";

const Shot: React.FC<{ from: number }> = ({ from }) => <Frame index={from + useCurrentFrame()} />;

// The film as it was made: one finished picture per frame (public/f/0000.jpg ...), written by the compositors in v2/py.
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

// The same film from one video file (public/master.mp4). Light enough to open in the Studio, to swap the music or put something on top.
const ReelFromMaster: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0b1c2c" }}>
    <OffthreadVideo src={staticFile("master.mp4")} muted />
    {STORY.map((s) => (
      <Sequence key={s.name} name={s.name} from={beat(s.from)} durationInFrames={beat(s.to) - beat(s.from)}>
        <AbsoluteFill />
      </Sequence>
    ))}
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={beat(BEATS)} fps={FPS} width={1080} height={1920} />
    <Composition id="ReelFromMaster" component={ReelFromMaster} durationInFrames={beat(BEATS)} fps={FPS} width={1080} height={1920} />
  </>
);
