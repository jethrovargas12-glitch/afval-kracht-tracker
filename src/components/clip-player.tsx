import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';

import { C } from '@/lib/theme';
import type { Clip } from '@/lib/types';

/** null until the setting is known, so nothing starts moving too early. */
function useReduceMotion(): boolean | null {
  const [reduce, setReduce] = useState<boolean | null>(null);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** Muted, looping clip. The poster covers it until a frame is on screen: `playing` alone turns true while still loading. */
export function ClipPlayer({ clip, active = true }: { clip: Clip; active?: boolean }) {
  const reduceMotion = useReduceMotion();
  const [tapped, setTapped] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const player = useVideoPlayer(clip.video, (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const failed = status === 'error';
  const shouldPlay = active && !failed && (reduceMotion === false || tapped);

  useEffect(() => {
    if (shouldPlay) player.play();
    else player.pause();
  }, [shouldPlay, player]);

  return (
    <Pressable onPress={() => setTapped(true)} accessibilityRole="image" accessibilityLabel={`Animation: ${clip.name}`} style={s.frame}>
      {!failed && <VideoView player={player} style={s.video} nativeControls={false} contentFit="contain" playsInline onFirstFrameRender={() => setHasFrame(true)} />}
      {(!hasFrame || !isPlaying || failed) && clip.poster !== null && (
        <View testID="poster" style={StyleSheet.absoluteFill}>
          <Image source={clip.poster} style={StyleSheet.absoluteFill} contentFit="contain" />
        </View>
      )}
    </Pressable>
  );
}

export function Poster({ clip, width = 96 }: { clip: Clip; width?: number }) {
  return <Image source={clip.poster} style={{ width, height: (width * 9) / 16, borderRadius: 10, backgroundColor: C.studio }} contentFit="cover" accessible={false} />;
}

const s = StyleSheet.create({
  // Explicit size: on web a <video> ignores inset and falls back to its own pixel size.
  video: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: 20, overflow: 'hidden', backgroundColor: C.studio },
});
