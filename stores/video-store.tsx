import createContextHook from '@nkzw/create-context-hook';
import { useState } from 'react';

interface Transcription {
  text: string;
  chunks: Array<{
    timestamp: [number, number];
    text: string;
    speaker: string | null;
  }>;
  inferred_languages: string[];
}

interface VideoStore {
  currentVideo: string | null;
  audioFile: string | null;
  transcription: Transcription | null;
  processedVideo: string | null;
  isProcessing: boolean;
  processingStep: string;
  selectedLanguage: string;
  setVideo: (video: string) => void;
  setAudioFile: (audio: string) => void;
  setTranscription: (data: Transcription) => void;
  setProcessedVideo: (video: string) => void;
  setProcessingStep: (step: string) => void;
  setSelectedLanguage: (lang: string) => void;
  reset: () => void;
}

export const [VideoStoreProvider, useVideoStore] = createContextHook<VideoStore>(() => {
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<Transcription | null>(null);
  const [processedVideo, setProcessedVideo] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('idle');
  const [selectedLanguage, setSelectedLanguage] = useState('az');

  const setVideo = (video: string) => {
    setCurrentVideo(video);
  };

  const setAudioFileHandler = (audio: string) => {
    setAudioFile(audio);
  };

  const setTranscriptionHandler = (data: Transcription) => {
    setTranscription(data);
  };

  const setProcessedVideoHandler = (video: string) => {
    setProcessedVideo(video);
  };

  const setProcessingStepHandler = (step: string) => {
    setProcessingStep(step);
    setIsProcessing(step !== 'idle' && step !== 'complete');
  };

  const setSelectedLanguageHandler = (lang: string) => {
    setSelectedLanguage(lang);
  };

  const reset = () => {
    setCurrentVideo(null);
    setAudioFile(null);
    setTranscription(null);
    setProcessedVideo(null);
    setIsProcessing(false);
    setProcessingStep('idle');
    setSelectedLanguage('az');
  };

  return {
    currentVideo,
    audioFile,
    transcription,
    processedVideo,
    isProcessing,
    processingStep,
    selectedLanguage,
    setVideo,
    setAudioFile: setAudioFileHandler,
    setTranscription: setTranscriptionHandler,
    setProcessedVideo: setProcessedVideoHandler,
    setProcessingStep: setProcessingStepHandler,
    setSelectedLanguage: setSelectedLanguageHandler,
    reset,
  };
});