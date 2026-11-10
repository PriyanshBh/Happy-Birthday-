import { useState, useRef, useEffect, useCallback } from 'react';

// Frequency averages from laptop microphones are usually well below 0.6.
// These defaults catch a normal close-range blow while still requiring a
// short, sustained burst so that ordinary room noise is ignored.
export const useBlowDetection = (threshold = 0.28, sustainCount = 5) => {
  const [isListening, setIsListening] = useState(false);
  const [isBlowing, setIsBlowing] = useState(false);
  const [micPermission, setMicPermission] = useState('prompt'); // 'prompt', 'granted', 'denied'
  const [volume, setVolume] = useState(0); // For visual feedback

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const microphoneRef = useRef(null);
  const animationFrameRef = useRef(null);
  const blowCounterRef = useRef(0);
  const streamRef = useRef(null);
  const activeThresholdRef = useRef(threshold);
  const activeSustainCountRef = useRef(sustainCount);

  const isMobileDevice = () => {
    const ua = navigator.userAgent || '';
    const hasMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
    const touchSmallScreen = navigator.maxTouchPoints > 1 && window.innerWidth <= 1024;
    return hasMobileUA || touchSmallScreen;
  };

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      setMicPermission('granted');
      return true;
    } catch (err) {
      console.error("Mic denied:", err);
      setMicPermission('denied');
      return false;
    }
  }, []);

  const startListening = useCallback(async () => {
    if (micPermission === 'denied') return;

    try {
      if (!streamRef.current) {
        const granted = await requestPermission();
        if (!granted) return;
      }

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      analyserRef.current = audioContextRef.current.createAnalyser();
      microphoneRef.current = audioContextRef.current.createMediaStreamSource(streamRef.current);

      microphoneRef.current.connect(analyserRef.current);
      analyserRef.current.fftSize = 512;
      analyserRef.current.smoothingTimeConstant = 0.3;

      if (isMobileDevice()) {
        activeThresholdRef.current = Math.max(0.18, threshold - 0.08);
        activeSustainCountRef.current = Math.max(3, Math.round(sustainCount * 0.6));
      } else {
        activeThresholdRef.current = threshold;
        activeSustainCountRef.current = sustainCount;
      }

      blowCounterRef.current = 0;
      setIsListening(true);
      detectBlow();
    } catch (err) {
      console.error("Error starting listener:", err);
    }
  }, [micPermission, requestPermission]);

  const stopListening = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    // We don't close context/stream to allow restart, just stop loop
    setIsListening(false);
    setIsBlowing(false);
    setVolume(0);
    blowCounterRef.current = 0;
  }, []);

  const detectBlow = () => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Focus on lower frequencies where "wind" noise usually is
    // The lower part of the spectrum (0-50 bins or so)
    let sum = 0;
    const binCount = 50;
    for (let i = 0; i < binCount; i++) {
      sum += dataArray[i];
    }
    const average = sum / binCount;
    const normalizedVolume = average / 255;

    setVolume(normalizedVolume); // Expose for UI

    // Lower threshold and lower sustain on mobile for easier detection.
    if (normalizedVolume > activeThresholdRef.current) {
      blowCounterRef.current += 1;
    } else {
      blowCounterRef.current = Math.max(0, blowCounterRef.current - 1);
    }

    if (blowCounterRef.current > activeSustainCountRef.current) {
      setIsBlowing(true);
      // Do not auto-stop here, let parent decide
    }

    animationFrameRef.current = requestAnimationFrame(detectBlow);
  };

  useEffect(() => {
    return () => {
      stopListening();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopListening]);

  return { requestPermission, startListening, stopListening, isListening, isBlowing, volume, micPermission };
};
