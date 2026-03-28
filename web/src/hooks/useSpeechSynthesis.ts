import { useCallback, useEffect, useRef, useState } from 'react';

interface UseSpeechSynthesisOptions {
  onEnd?: () => void;
  onError?: () => void;
}

export function useSpeechSynthesis(options: UseSpeechSynthesisOptions = {}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const speak = useCallback((text: string) => {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.lang = 'en-US';

    // Try to find a natural English voice
    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      v => v.lang.startsWith('en') && v.name.toLowerCase().includes('natural')
    ) || voices.find(v => v.lang.startsWith('en-US'));
    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onend = () => {
      setIsPlaying(false);
      optionsRef.current.onEnd?.();
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      optionsRef.current.onError?.();
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  }, [rate]);

  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setIsPlaying(false);
  }, []);

  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    setIsPlaying(true);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (window.speechSynthesis.paused) {
      resume();
    } else if (isPlaying) {
      pause();
    }
  }, [isPlaying, pause, resume]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return { isPlaying, rate, setRate, speak, pause, resume, stop, togglePlayPause };
}
