import React from 'react';
import {Composition} from 'remotion';
import {Bro2, BRO2_END} from './bro/Bro2';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Bro2" component={Bro2} durationInFrames={Math.round(BRO2_END * 30)} fps={30} width={1080} height={1920} />
  </>
);
