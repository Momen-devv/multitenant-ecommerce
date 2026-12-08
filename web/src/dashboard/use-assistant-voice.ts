'use client';

import { useEffect, useRef, useState } from 'react';

type Recognition = {
  lang: string;
  processLocally?: boolean;
  onaudiostart: (() => void) | null;
  onaudioend: (() => void) | null;
  onnomatch: (() => void) | null;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

type RecognitionConstructor = {
  new (): Recognition;
  available?(options: {
    langs: string[];
    processLocally: true;
  }): Promise<string>;
};

type VoiceStatus = 'idle' | 'starting' | 'listening' | 'processing';

function speechRecognition() {
  const browser = window as Window & {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

function speechLanguage() {
  const pageLanguage = document.documentElement.lang || navigator.language;
  const browserLanguage = navigator.language;
  if (
    !pageLanguage.includes('-') &&
    browserLanguage.startsWith(`${pageLanguage}-`)
  ) {
    return browserLanguage;
  }
  return pageLanguage === 'en' ? 'en-US' : pageLanguage;
}

function speechError(error: string) {
  switch (error) {
    case 'no-speech':
      return 'No speech was captured. Wait for “Listening…” before speaking, then try again.';
    case 'audio-capture':
      return 'The browser could not open the microphone input. Check the selected microphone and try again.';
    case 'not-allowed':
      return 'Allow this site access to the microphone in your browser, then try again.';
    case 'network':
      return 'Could not connect to the browser’s speech recognition service. Try again or type your reply.';
    case 'service-not-allowed':
      return 'The browser’s speech recognition service is unavailable. Try again or type your reply.';
    case 'language-not-supported':
      return 'The browser does not support voice input in this language. You can type your reply.';
    default:
      return 'Voice input failed. Try again or type your reply.';
  }
}

export function useAssistantVoice(
  active: boolean,
  onTranscript: (text: string) => void,
) {
  const recognition = useRef<Recognition | null>(null);
  const localLanguage = useRef<string | null>(null);
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const Speech = speechRecognition();
    setSupported(Boolean(Speech));
    const language = speechLanguage();
    let checking = true;
    void Speech?.available?.({ langs: [language], processLocally: true })
      .then((availability) => {
        if (checking && availability === 'available')
          localLanguage.current = language;
      })
      .catch(() => {});
    return () => {
      checking = false;
    };
  }, []);

  useEffect(() => {
    if (!active) setStatus('idle');
    return () => {
      const speech = recognition.current;
      if (!speech) return;
      recognition.current = null;
      speech.onaudiostart =
        speech.onaudioend =
        speech.onnomatch =
        speech.onresult =
        speech.onerror =
        speech.onend =
          null;
      speech.abort();
    };
  }, [active]);

  function toggle() {
    if (recognition.current) {
      if (status === 'starting') {
        recognition.current.abort();
      } else if (status === 'listening') {
        setStatus('processing');
        recognition.current.stop();
      }
      return;
    }
    const Speech = speechRecognition();
    if (!Speech) return;

    setError('');
    const speech = new Speech();
    speech.lang = speechLanguage();
    if (localLanguage.current === speech.lang) speech.processLocally = true;
    speech.onaudiostart = () => setStatus('listening');
    speech.onaudioend = () => setStatus('processing');
    let receivedTranscript = false;
    let endedWithError = false;
    speech.onnomatch = () => {
      endedWithError = true;
      setError(
        'The browser heard speech but could not transcribe it. Try again or type your reply.',
      );
    };
    speech.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript.trim();
      if (transcript) {
        receivedTranscript = true;
        onTranscript(transcript);
      }
    };
    speech.onerror = ({ error }) => {
      endedWithError = true;
      if (error === 'aborted') return;
      if (error === 'service-not-allowed' && speech.processLocally)
        localLanguage.current = null;
      setError(speechError(error));
    };
    speech.onend = () => {
      recognition.current = null;
      setStatus('idle');
      if (!receivedTranscript && !endedWithError) {
        setError(
          'Voice input ended without a transcript. Try again or type your reply.',
        );
      }
    };
    recognition.current = speech;
    try {
      setStatus('starting');
      speech.start();
    } catch {
      recognition.current = null;
      setStatus('idle');
      setError('Could not start the microphone. You can type your reply.');
    }
  }

  return { supported, busy: status !== 'idle', status, error, toggle };
}
