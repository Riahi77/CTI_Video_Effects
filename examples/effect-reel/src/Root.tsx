import React from "react";
import { Composition } from "remotion";
import { EffectReel, REEL_DURATION_S } from "./EffectReel";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="EffectReel"
    component={EffectReel}
    durationInFrames={Math.round(REEL_DURATION_S * 30)}
    fps={30}
    width={1080}
    height={1920}
  />
);
