/**
 * MLAHFNA-OS Warehouse Voice Assistant Hook
 * Uses Web Speech API (SpeechRecognition + SpeechSynthesis) and Web Audio API
 * Provides hands-free voice command parsing and tactile audio feedback for warehouse operators.
 */

import { useState, useEffect, useRef, useCallback } from "react";

// Web Speech API interface declarations for TypeScript
interface IWindowSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: IWindowSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: IWindowSpeechRecognition, ev: ISpeechRecognitionEvent) => void) | null;
  onerror: ((this: IWindowSpeechRecognition, ev: ISpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: IWindowSpeechRecognition, ev: Event) => void) | null;
}

interface ISpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: ISpeechRecognitionResultList;
}

interface ISpeechRecognitionResultList {
  length: number;
  item(index: number): ISpeechRecognitionResult;
  [index: number]: ISpeechRecognitionResult;
}

interface ISpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): ISpeechRecognitionAlternative;
  [index: number]: ISpeechRecognitionAlternative;
}

interface ISpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface ISpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export type VoiceIntentType =
  | "RECEIVE"
  | "CONFIRM"
  | "QUANTITY"
  | "CLEAR"
  | "CANCEL"
  | "UNKNOWN";

export interface ParsedVoiceCommand {
  intent: VoiceIntentType;
  rawTranscript: string;
  confidence: number;
  quantity?: number;
  payload?: string;
}

export interface UseVoiceAssistantOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  feedbackAudio?: boolean;
  onCommand?: (command: ParsedVoiceCommand) => void;
  onReceive?: () => void;
  onConfirm?: () => void;
  onQuantityChange?: (qty: number) => void;
  onClear?: () => void;
  onCancel?: () => void;
  onUnknownCommand?: (transcript: string) => void;
}

export interface UseVoiceAssistantResult {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  interimTranscript: string;
  lastCommand: ParsedVoiceCommand | null;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  speak: (text: string, customLang?: string) => Promise<void>;
  playBeep: (type?: "listening" | "success" | "confirm" | "error") => void;
}

// Spoken numbers dictionary fallback
const WORD_TO_NUMBER: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  hundred: 100,
  // French numbers
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six_fr: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  vingt: 20,
  cinquante: 50,
  cent: 100,
  // Arabic numbers (phonetic)
  wahed: 1,
  jouj: 2,
  tlata: 3,
  arbaa: 4,
  khamsa: 5,
  ashra: 10,
};

/**
 * Natural language intent parser for warehouse operations
 */
export function parseVoiceIntent(transcript: string, confidence = 1.0): ParsedVoiceCommand {
  const clean = transcript.trim().toLowerCase();

  // 1. Quantity Detection ("Quantity 10", "Qty 25", "Quantité 10", "كمية 10", "Set quantity to 50")
  const qtyNumericMatch = clean.match(
    /(?:set\s+)?(?:quantity|qty|quantite|quantité|الكمية|كمية)\s*(?:to\s*)?(\d+)/i
  );
  if (qtyNumericMatch && qtyNumericMatch[1]) {
    const qty = parseInt(qtyNumericMatch[1], 10);
    return {
      intent: "QUANTITY",
      rawTranscript: transcript,
      confidence,
      quantity: isNaN(qty) ? 1 : qty,
    };
  }

  // Spoken word quantity ("Quantity ten", "Quantité cinq")
  const qtyWordMatch = clean.match(
    /(?:quantity|qty|quantite|quantité|كمية)\s+([a-zA-Z\u0600-\u06FF]+)/i
  );
  if (qtyWordMatch && qtyWordMatch[1]) {
    const wordKey = qtyWordMatch[1].toLowerCase();
    if (wordKey in WORD_TO_NUMBER) {
      return {
        intent: "QUANTITY",
        rawTranscript: transcript,
        confidence,
        quantity: WORD_TO_NUMBER[wordKey],
      };
    }
  }

  // Pure standalone numbers ("10", "50")
  if (/^\d+$/.test(clean)) {
    return {
      intent: "QUANTITY",
      rawTranscript: transcript,
      confidence,
      quantity: parseInt(clean, 10),
    };
  }

  // 2. Receive Mode ("Receive", "Recevoir", "Inbound", "Start scanning", "استلام")
  if (
    /^(receive|reception|recevoir|inbound|start\s+scan|mode\s+reception|استلام|بدء\s+الاستلام)/i.test(
      clean
    )
  ) {
    return {
      intent: "RECEIVE",
      rawTranscript: transcript,
      confidence,
    };
  }

  // 3. Confirm Intent ("Confirm", "Submit", "Validate", "Done", "Confirmer", "Valider", "تأكيد")
  if (
    /^(confirm|submit|validate|done|save|finish|confirmer|valider|soumettre|terminer|تأكيد|ارسال|إرسال|حفظ)/i.test(
      clean
    )
  ) {
    return {
      intent: "CONFIRM",
      rawTranscript: transcript,
      confidence,
    };
  }

  // 4. Clear Intent ("Clear", "Reset", "Effacer", "مسح")
  if (/^(clear|reset|empty|effacer|reinitialiser|مسح|تفريغ)/i.test(clean)) {
    return {
      intent: "CLEAR",
      rawTranscript: transcript,
      confidence,
    };
  }

  // 5. Cancel Intent ("Cancel", "Close", "Stop", "Annuler", "Fermer", "إلغاء")
  if (/^(cancel|close|stop|exit|annuler|fermer|arreter|arrête|إلغاء|خروج)/i.test(clean)) {
    return {
      intent: "CANCEL",
      rawTranscript: transcript,
      confidence,
    };
  }

  // Unknown command
  return {
    intent: "UNKNOWN",
    rawTranscript: transcript,
    confidence,
  };
}

export function useVoiceAssistant(options: UseVoiceAssistantOptions = {}): UseVoiceAssistantResult {
  const {
    lang = "en-US",
    continuous = false,
    interimResults = true,
    feedbackAudio = true,
    onCommand,
    onReceive,
    onConfirm,
    onQuantityChange,
    onClear,
    onCancel,
    onUnknownCommand,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [lastCommand, setLastCommand] = useState<ParsedVoiceCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<IWindowSpeechRecognition | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Web Audio Synthesizer for tactile warehouse beeps
  const playBeep = useCallback(
    (type: "listening" | "success" | "confirm" | "error" = "success") => {
      if (!feedbackAudio || typeof window === "undefined") return;

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

        if (!AudioCtx) return;
        if (!audioContextRef.current || audioContextRef.current.state === "closed") {
          audioContextRef.current = new AudioCtx();
        }

        const ctx = audioContextRef.current;
        if (ctx.state === "suspended") {
          ctx.resume();
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === "listening") {
          // Subtle high prompt tone (1320Hz)
          osc.type = "sine";
          osc.frequency.setValueAtTime(1320, now);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.linearRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (type === "confirm") {
          // Double ascending arpeggio for confirm (1046.5Hz -> 2093Hz)
          osc.type = "triangle";
          osc.frequency.setValueAtTime(1046.5, now);
          osc.frequency.exponentialRampToValueAtTime(2093, now + 0.18);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
        } else if (type === "error") {
          // Low dissonance buzz
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.linearRampToValueAtTime(160, now + 0.25);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
          osc.start(now);
          osc.stop(now + 0.25);
        } else {
          // Success high ping (1760Hz)
          osc.type = "sine";
          osc.frequency.setValueAtTime(1760, now);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        }
      } catch {
        // Audio output muted or blocked by browser policy
      }
    },
    [feedbackAudio]
  );

  // Text-To-Speech (TTS) synthesizer via window.speechSynthesis
  const speak = useCallback(
    (text: string, customLang?: string): Promise<void> => {
      return new Promise((resolve) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          resolve();
          return;
        }

        // Cancel previous pending speech to prevent queuing lag
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = customLang || lang;
        utterance.rate = 1.05; // Slightly brisk for fast warehouse throughput
        utterance.pitch = 1.0;

        // Try to select an articulate voice if available
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(
          (v) =>
            v.lang.startsWith(utterance.lang.slice(0, 2)) &&
            (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();

        window.speechSynthesis.speak(utterance);
      });
    },
    [lang]
  );

  // Detect and initialize Speech Recognition instance
  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognitionConstructor =
      (window as unknown as { SpeechRecognition?: new () => IWindowSpeechRecognition })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => IWindowSpeechRecognition })
        .webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = lang;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      playBeep("listening");
    };

    recognition.onresult = (event: ISpeechRecognitionEvent) => {
      let finalTranscript = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results.item(i);
        const alt = item.item(0);
        if (item.isFinal) {
          finalTranscript += alt.transcript;
        } else {
          interim += alt.transcript;
        }
      }

      setInterimTranscript(interim);

      if (finalTranscript) {
        setTranscript(finalTranscript);
        setInterimTranscript("");

        // Parse intent from final recognized transcript
        const parsed = parseVoiceIntent(finalTranscript);
        setLastCommand(parsed);

        if (onCommand) onCommand(parsed);

        switch (parsed.intent) {
          case "RECEIVE":
            playBeep("success");
            if (onReceive) onReceive();
            break;
          case "CONFIRM":
            playBeep("confirm");
            if (onConfirm) onConfirm();
            break;
          case "QUANTITY":
            if (typeof parsed.quantity === "number") {
              playBeep("success");
              if (onQuantityChange) onQuantityChange(parsed.quantity);
            }
            break;
          case "CLEAR":
            playBeep("success");
            if (onClear) onClear();
            break;
          case "CANCEL":
            playBeep("error");
            if (onCancel) onCancel();
            break;
          default:
            if (onUnknownCommand) onUnknownCommand(finalTranscript);
            break;
        }
      }
    };

    recognition.onerror = (event: ISpeechRecognitionErrorEvent) => {
      setIsListening(false);
      if (event.error !== "no-speech") {
        setError(`Speech recognition error: ${event.error}`);
        playBeep("error");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup abort
        }
      }
    };
  }, [
    lang,
    continuous,
    interimResults,
    playBeep,
    onCommand,
    onReceive,
    onConfirm,
    onQuantityChange,
    onClear,
    onCancel,
    onUnknownCommand,
  ]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    setError(null);
    setTranscript("");
    setInterimTranscript("");
    try {
      recognitionRef.current.start();
    } catch {
      // If already started, do nothing
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isListening,
    isSupported,
    transcript,
    interimTranscript,
    lastCommand,
    error,
    startListening,
    stopListening,
    toggleListening,
    speak,
    playBeep,
  };
}
