import { Composition } from "remotion";
import { GardenReel } from "./GardenReel";
import { FPS, SECONDS } from "./timing";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="GardenReel"
    component={GardenReel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={Math.round(SECONDS * FPS)}
  />
);
