import { useCallback, useState, useEffect } from 'react';
import * as Speech from 'expo-speech';

interface UseExpoSpeechOptions {
  onEnd?: () => void;
  onError?: () => void;
}

export function useExpoSpeech(options: UseExpoSpeechOptions = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);

  const speak = useCallback((text: string) => {
    Speech.stop();
    Speech.speak(text, {
      rate,
      language: 'en-US',
      onDone: () => {
        setIsPlaying(false);
        options.onEnd?.();
      },
      onError: () => {
        setIsPlaying(false);
        options.onError?.();
      },
    });
    setIsPlaying(true);
  }, [rate, options]);

  const stop = useCallback(() => {
    Speech.stop();
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => { Speech.stop(); };
  }, []);

  return { isPlaying, rate, setRate, speak, stop };
}
