import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Check, RotateCcw, Volume2 } from 'lucide-react';
import { classifySeverity } from '../../utils/helpers';

// ── Waveform bars ─────────────────────────────────────────────────────────────
function Waveform({ active }) {
  const bars = 20;
  return (
    <div className="flex items-center justify-center gap-[3px] h-10">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className={`w-[3px] rounded-full ${active ? 'bg-primary-500' : 'bg-zinc-300 dark:bg-zinc-600'}`}
          animate={active ? {
            height: [
              4,
              Math.random() * 28 + 8,
              Math.random() * 20 + 4,
              Math.random() * 32 + 6,
              4,
            ],
          } : { height: 4 }}
          transition={active ? {
            duration: 0.6 + Math.random() * 0.4,
            repeat: Infinity,
            repeatType: 'mirror',
            delay: i * 0.04,
            ease: 'easeInOut',
          } : { duration: 0.3 }}
        />
      ))}
    </div>
  );
}

// ── Pulse ring around mic button ──────────────────────────────────────────────
function PulseRing({ active }) {
  if (!active) return null;
  return (
    <>
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border-2 border-primary-400"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1 + i * 0.4, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
/**
 * VoiceInput
 * @param {function} onTranscript  - called with (text, field) when speech finalised
 * @param {string}   targetField   - which form field to fill: 'title' | 'description'
 * @param {string}   placeholder   - hint shown in the transcript area
 */
export default function VoiceInput({ onTranscript, targetField = 'title', placeholder = 'Speak your bug description...' }) {
  const [isOpen,       setIsOpen]       = useState(false);
  const [isListening,  setIsListening]  = useState(false);
  const [interim,      setInterim]      = useState('');   // live partial text
  const [final,        setFinal]        = useState('');   // confirmed text
  const [error,        setError]        = useState('');
  const [severity,     setSeverity]     = useState(null);
  const [field,        setField]        = useState(targetField);
  const [confidence,   setConfidence]   = useState(null);
  const recognitionRef = useRef(null);
  const supported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Clean up on unmount
  useEffect(() => () => recognitionRef.current?.abort(), []);

  const startListening = useCallback(() => {
    if (!supported) { setError('Web Speech API not supported in this browser. Try Chrome or Edge.'); return; }
    setError('');
    setInterim('');
    setFinal('');
    setSeverity(null);
    setConfidence(null);

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous      = true;   // keep listening until stopped
    rec.interimResults  = true;   // show partial results live
    rec.lang            = 'en-US';
    rec.maxAlternatives = 1;

    rec.onstart = () => setIsListening(true);

    rec.onresult = (e) => {
      let interimText = '';
      let finalText   = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          finalText  += t;
          setConfidence(Math.round(e.results[i][0].confidence * 100));
        } else {
          interimText += t;
        }
      }
      if (interimText) setInterim(interimText);
      if (finalText) {
        setFinal(prev => {
          const combined = (prev + ' ' + finalText).trim();
          // Run AI severity classification on the fly
          setSeverity(classifySeverity(combined));
          return combined;
        });
        setInterim('');
      }
    };

    rec.onerror = (e) => {
      setIsListening(false);
      if (e.error === 'not-allowed') setError('Microphone access denied. Please allow mic permissions.');
      else if (e.error === 'no-speech') setError('No speech detected. Try again.');
      else setError(`Error: ${e.error}`);
    };

    rec.onend = () => setIsListening(false);

    recognitionRef.current = rec;
    rec.start();
  }, [supported]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const handleAccept = useCallback(() => {
    const text = final.trim();
    if (!text) return;
    onTranscript(text, field);
    setIsOpen(false);
    setFinal('');
    setInterim('');
    setSeverity(null);
  }, [final, field, onTranscript]);

  const handleReset = () => {
    stopListening();
    setFinal('');
    setInterim('');
    setSeverity(null);
    setError('');
    setConfidence(null);
  };

  const handleClose = () => {
    stopListening();
    setIsOpen(false);
    setFinal('');
    setInterim('');
    setError('');
  };

  const displayText = final + (interim ? (final ? ' ' : '') + interim : '');

  return (
    <>
      {/* ── Trigger button ── */}
      <motion.button
        type="button"
        onClick={() => { setIsOpen(true); }}
        whileTap={{ scale: 0.92 }}
        title="Voice input"
        className={`relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all border ${
          isListening
            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
            : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-primary-300 dark:hover:border-primary-700 hover:text-primary-600 dark:hover:text-primary-400'
        }`}
      >
        <div className="relative">
          <Mic size={15} />
          {isListening && (
            <motion.span
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.4, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full"
            />
          )}
        </div>
        <span className="hidden sm:inline">Voice</span>
      </motion.button>

      {/* ── Modal overlay ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && handleClose()}
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-surface-900 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isListening
                      ? 'bg-gradient-to-br from-red-500 to-rose-600'
                      : 'bg-gradient-to-br from-primary-500 to-violet-600'
                  }`}>
                    <Volume2 size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white text-sm">Voice Input</p>
                    <p className="text-[11px] text-zinc-400">
                      {isListening ? 'Listening...' : final ? 'Review your transcript' : 'Click mic to start'}
                    </p>
                  </div>
                </div>
                <button onClick={handleClose} className="btn-ghost p-2 text-zinc-400">
                  <X size={16} />
                </button>
              </div>

              <div className="px-6 py-5 space-y-5">
                {/* Field selector */}
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Fill field</p>
                  <div className="flex gap-2">
                    {['title', 'description'].map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setField(f)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                          field === f
                            ? 'bg-primary-600 text-white shadow-glow-sm'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Waveform + mic button */}
                <div className="flex flex-col items-center gap-4">
                  <Waveform active={isListening} />

                  {/* Big mic button */}
                  <div className="relative flex items-center justify-center">
                    <PulseRing active={isListening} />
                    <motion.button
                      type="button"
                      onClick={isListening ? stopListening : startListening}
                      whileTap={{ scale: 0.92 }}
                      whileHover={{ scale: 1.05 }}
                      className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${
                        isListening
                          ? 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-200 dark:shadow-red-900/40'
                          : 'bg-gradient-to-br from-primary-500 to-violet-600 shadow-primary-200 dark:shadow-primary-900/40'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        {isListening ? (
                          <motion.div key="off" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                            <MicOff size={24} className="text-white" />
                          </motion.div>
                        ) : (
                          <motion.div key="on" initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                            <Mic size={24} className="text-white" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>

                  <p className="text-xs text-zinc-400 text-center">
                    {isListening
                      ? 'Tap to stop · speak clearly'
                      : final
                      ? 'Tap to record more'
                      : 'Tap the mic to start speaking'
                    }
                  </p>
                </div>

                {/* Live transcript box */}
                <div className={`min-h-[80px] rounded-2xl border-2 p-4 transition-all ${
                  isListening
                    ? 'border-primary-300 dark:border-primary-700 bg-primary-50/50 dark:bg-primary-900/10'
                    : final
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10'
                    : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50'
                }`}>
                  {displayText ? (
                    <div>
                      {/* Final text */}
                      {final && (
                        <span className="text-sm text-zinc-900 dark:text-white font-medium leading-relaxed">
                          {final}
                        </span>
                      )}
                      {/* Interim text (live, dimmed) */}
                      {interim && (
                        <span className="text-sm text-zinc-400 dark:text-zinc-500 italic leading-relaxed">
                          {final ? ' ' : ''}{interim}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-zinc-400 dark:text-zinc-500 italic">{placeholder}</p>
                  )}
                </div>

                {/* Confidence + AI severity */}
                <AnimatePresence>
                  {(confidence !== null || severity) && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-3 flex-wrap"
                    >
                      {confidence !== null && (
                        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800 rounded-xl px-3 py-2">
                          <div className="w-16 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${confidence}%` }}
                              transition={{ duration: 0.5 }}
                              className={`h-full rounded-full ${confidence >= 80 ? 'bg-emerald-500' : confidence >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                            />
                          </div>
                          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">{confidence}% confidence</span>
                        </div>
                      )}
                      {severity && (
                        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold ${severity.color}`}>
                          🤖 AI: {severity.level}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                      <span className="text-red-500 shrink-0 mt-0.5">⚠️</span>
                      <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action buttons */}
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={handleReset}
                    className="btn-ghost flex-1 text-sm py-2.5 text-zinc-500">
                    <RotateCcw size={14} /> Reset
                  </button>
                  <motion.button
                    type="button"
                    onClick={handleAccept}
                    disabled={!final.trim()}
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary flex-1 text-sm py-2.5 disabled:opacity-40"
                  >
                    <Check size={14} />
                    Use as {field}
                  </motion.button>
                </div>

                {/* Browser hint */}
                {!supported && (
                  <p className="text-center text-xs text-zinc-400">
                    Voice input requires Chrome, Edge, or Safari 14.1+
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
