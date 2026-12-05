import React from 'react';
import { Composition } from 'remotion';
import { EpisodeComposition } from './components/EpisodeComposition';
import { demoShowcaseEpisode } from './episodes/demoShowcase';
import { patagoniaEpisode } from './episodes/patagonia';
import { sample15sEpisode } from './episodes/sample15s';
import type { EpisodeSpec } from './lib/types';

const EPISODES: EpisodeSpec[] = [patagoniaEpisode, sample15sEpisode, demoShowcaseEpisode];

export const StudioRoot: React.FC = () => {
  return (
    <>
      {EPISODES.map((episode) => (
        <Composition
          key={episode.id}
          id={episode.id}
          component={EpisodeComposition}
          durationInFrames={Math.round(episode.durationSec * episode.fps)}
          fps={episode.fps}
          width={episode.width}
          height={episode.height}
          defaultProps={{ episode }}
        />
      ))}
    </>
  );
};
