import React, { useState, useEffect, useRef } from 'react';
import { Mic, ArrowRightLeft, Volume2, Copy, Loader } from 'lucide-react';
import LanguageSelectionModal from './LanguageSelectionModal';

const TranslatorPanel = () => {
  const [sourceLang, setSourceLang] = useState({ code: 'en-US', name: 'English (US)' });
  const [targetLang, setTargetLang] = useState({ code: 'es-ES', name: 'Spanish' });
  const [isRecording, setIsRecording] = useState(false);
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [modalState, setModalState] = useState({ isOpen: false, side: null }); 

  const recognitionRef = useRef(null);
  const translateTimeoutRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          // Append final transcript
          setSourceText(prev => (prev + ' ' + finalTranscript).trim());
        }
      };

      recognition.onerror = (e) => {
        console.error('Speech recognition error', e);
        setIsRecording(false);
      };

      recognition.onend = () => {
        // If it stops unexpectedly, and it should still be recording, maybe restart it.
        // For simplicity, just update the state.
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const handleMicClick = () => {
    if (!recognitionRef.current) {
      alert("Speech Recognition API is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.lang = sourceLang.code;
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
    if (isRecording) {
      setIsRecording(false);
      recognitionRef.current?.stop();
    }
  };

  const fetchTranslation = async (text, fromCode, toCode) => {
    if (!text.trim()) {
      setTranslatedText('');
      return;
    }
    setIsTranslating(true);
    // MyMemory requires a contact email for large usage, but free tier works without it for small tests.
    // Strip regions if it fails, but MyMemory generally handles BCP-47 like en-US well.
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${fromCode}|${toCode}`;
    
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.responseData?.translatedText) {
        setTranslatedText(data.responseData.translatedText);
      }
    } catch (e) {
      console.error(e);
      setTranslatedText('Translation failed or API limit reached.');
    } finally {
      setIsTranslating(false);
    }
  };

  // Trigger translation when sourceText changes, heavily debounced.
  useEffect(() => {
    if (translateTimeoutRef.current) {
      clearTimeout(translateTimeoutRef.current);
    }
    
    if (sourceText) {
      translateTimeoutRef.current = setTimeout(() => {
         fetchTranslation(sourceText, sourceLang.code, targetLang.code);
      }, 1000); // Wait 1 second after typing/speaking stops
    } else {
      setTranslatedText('');
    }

    return () => clearTimeout(translateTimeoutRef.current);
  }, [sourceText, sourceLang, targetLang]);

  const speakText = (text, langCode) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // cancel ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    window.speechSynthesis.speak(utterance);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="translator-container" style={{ maxWidth: '900px', margin: '20px auto', width: '100%', padding: '0 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      
      <div className="lang-selector-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', background: 'var(--color-bg-panel)', padding: '8px', borderRadius: '20px', border: '1px solid var(--color-border)' }}>
        <button onClick={() => setModalState({ isOpen: true, side: 'source' })} style={langSelectBtnStyle}>
          {sourceLang.name}
        </button>

        <button onClick={handleSwap} style={{ background: 'var(--color-bg-dark)', border: '1px solid var(--color-border)', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'all 0.3s' }} className="swap-btn">
          <ArrowRightLeft size={20} color="var(--color-yellow)" />
        </button>

        <button onClick={() => setModalState({ isOpen: true, side: 'target' })} style={{...langSelectBtnStyle, color: 'var(--color-blue)'}} className="lang-select-btn">
          {targetLang.name}
        </button>
      </div>

      <div className="text-areas-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', flex: 1, minHeight: '300px' }}>
        {/* Source Text Area */}
        <div style={textAreaContainerStyle}>
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            style={textAreaStyle}
            placeholder="Type or speak here..."
            className="main-textarea"
          />
          <div style={toolBarStyle}>
             <button onClick={() => speakText(sourceText, sourceLang.code)} style={toolBtnStyle}><Volume2 size={18} /></button>
             <button onClick={() => copyToClipboard(sourceText)} style={toolBtnStyle}><Copy size={18} /></button>
          </div>
        </div>

        {/* Target Text Area */}
        <div style={{...textAreaContainerStyle, background: 'var(--color-blue-glow)', position: 'relative' }}>
          {isTranslating && (
             <div style={{ position: 'absolute', top: 24, right: 24 }}>
                <Loader size={20} className="animate-spin" color="var(--color-blue)" />
             </div>
          )}
          <textarea
            readOnly
            value={translatedText}
            style={{...textAreaStyle, color: 'var(--color-blue)'}}
            placeholder="Translation will appear here..."
            className="main-textarea"
          />
          <div style={toolBarStyle}>
             <button onClick={() => speakText(translatedText, targetLang.code)} style={toolBtnStyle}><Volume2 size={18} color="var(--color-blue)"/></button>
             <button onClick={() => copyToClipboard(translatedText)} style={toolBtnStyle}><Copy size={18} color="var(--color-blue)"/></button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '40px', marginBottom: '40px' }}>
        <button
          onClick={handleMicClick}
          className={isRecording ? 'animate-pulse-cyan' : ''}
          style={{
            width: '70px', height: '70px', borderRadius: '50%',
            background: isRecording ? 'var(--color-cyan)' : 'var(--color-blue)',
            border: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center',
            cursor: 'pointer', transition: 'all 0.3s',
            boxShadow: isRecording ? '0 0 20px var(--color-cyan-glow)' : '0 10px 25px var(--color-blue-glow-strong)'
          }}
        >
           <Mic size={28} color={isRecording ? "#000" : "#fff"} />
        </button>
      </div>
      
      <div style={{ textAlign: 'center', opacity: isRecording ? 1 : 0, transition: 'opacity 0.3s', color: 'var(--color-cyan)' }}>
        Listening carefully...
      </div>

      <LanguageSelectionModal
        isOpen={modalState.isOpen}
        side={modalState.side}
        currentLanguage={modalState.side === 'source' ? sourceLang : targetLang}
        onClose={() => setModalState({ isOpen: false, side: null })}
        onSelectLanguage={(side, lang) => {
          if (side === 'source') {
             setSourceLang(lang);
             if (isRecording) { recognitionRef.current?.stop(); setIsRecording(false); }
          }
          else setTargetLang(lang);
        }}
      />
    </div>
  );
};

const langSelectBtnStyle = {
  flex: 1, padding: '16px', background: 'transparent', border: 'none',
  fontSize: '18px', fontWeight: '500', color: 'var(--color-text-primary)', cursor: 'pointer',
  textAlign: 'center', borderRadius: '12px', transition: 'background 0.2s'
};

const textAreaContainerStyle = {
  background: 'var(--color-bg-panel)',
  borderRadius: '24px',
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid var(--color-border)',
};

const textAreaStyle = {
  flex: 1, background: 'transparent', border: 'none', resize: 'none',
  color: 'var(--color-text-primary)', fontSize: '22px', fontFamily: 'inherit',
  outline: 'none', lineHeight: '1.5', minHeight: '200px'
};

const toolBarStyle = {
  display: 'flex', gap: '12px', marginTop: '16px'
};

const toolBtnStyle = {
  background: 'transparent', border: 'none', cursor: 'pointer',
  color: 'var(--color-text-secondary)', padding: '8px', display: 'flex', alignItems: 'center',
  borderRadius: '8px', transition: 'background 0.2s'
};

// Injection
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .swap-btn:hover { background: var(--color-bg-hover) !important; transform: rotate(180deg); }
    @keyframes spin { 100% { transform: rotate(360deg); } }
    .animate-spin { animation: spin 1s linear infinite; }
    
    @media (max-width: 768px) {
      .text-areas-grid {
        grid-template-columns: 1fr !important;
        gap: 12px !important;
      }
      .main-textarea {
        font-size: 18px !important;
        min-height: 150px !important;
      }
      .lang-select-btn {
        font-size: 15px !important;
        padding: 12px 8px !important;
      }
      .translator-container {
        margin: 10px auto !important;
      }
      .lang-selector-bar {
        border-radius: 16px !important;
      }
      .swap-btn {
        width: 40px !important;
        height: 40px !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export default TranslatorPanel;
