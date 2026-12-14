import React, { useEffect, useRef } from 'react';
import { useVideoConfig, interpolate } from 'remotion';
import * as THREE from 'three';
import { loadStory, render, initStory } from './main';

interface StoryProps {
  from?: number;
  to?: number;
}

export const Story: React.FC<StoryProps> = ({ from = 0, to = 84.1 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { fps, width, height, durationInFrames } = useVideoConfig();

  useEffect(() => {
    if (!canvasRef.current) return;

    let mounted = true;

    async function init() {
      try {
        const storyModule = await import('../stories/dieselgate/story.js');
        if (!mounted) return;

        await initStory(storyModule.default || storyModule, canvasRef.current!);
        console.log('Story initialized for Remotion');

        // Ensure canvas size matches Remotion
        if (canvasRef.current) {
          canvasRef.current.width = width;
          canvasRef.current.height = height;
        }
      } catch (e) {
        console.error('Failed to load story:', e);
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, [width, height]);

  // Render each frame based on Remotion's frame
  useEffect(() => {
    const frame = Math.floor(
      interpolate(
        0,
        1,
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }
      ) * durationInFrames
    );

    const t = frame / 30;
    render(t);
  }, [fps, durationInFrames]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
};

export default Story;