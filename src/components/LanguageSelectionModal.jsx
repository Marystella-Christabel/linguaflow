import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getContinents, languagesData } from '../data/languages';

const LanguageSelectionModal = ({ isOpen, onClose, side, currentLanguage, onSelectLanguage }) => {
  const continents = getContinents();
  const [activeContinent, setActiveContinent] = useState(continents[0]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(10, 0, 0, 0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}
        onClick={onClose}
      >
        <motion.div 
          initial={{ y: 50, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="modal-content"
          style={{
            background: 'var(--color-bg-panel)', width: '800px', maxWidth: '95%',
            height: '600px', maxHeight: '90vh', borderRadius: '24px',
            border: '1px solid var(--color-border)', display: 'flex', overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            position: 'relative'
          }}
        >
          <button onClick={onClose} style={{
            position: 'absolute', top: '16px', right: '16px', zIndex: 10,
            background: 'var(--color-bg-dark)', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center',
            cursor: 'pointer', color: 'var(--color-text-secondary)'
          }}>
            <X size={18} />
          </button>

          {/* Sidebar - Continents */}
          <div className="modal-sidebar" style={{
            width: '240px', background: 'var(--color-bg-dark)', borderRight: '1px solid var(--color-border)',
            padding: '24px 16px', overflowY: 'auto'
          }}>
            <h3 className="sidebar-title" style={{ fontSize: '14px', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', paddingLeft: '12px' }}>
              Select Continent
            </h3>
            <div className="continents-list" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {continents.map(continent => (
                <button 
                  key={continent}
                  onClick={() => setActiveContinent(continent)}
                  style={{
                    background: activeContinent === continent ? 'var(--color-blue-glow)' : 'transparent',
                    color: activeContinent === continent ? 'var(--color-blue)' : 'var(--color-text-primary)',
                    border: 'none', padding: '12px', borderRadius: '12px', textAlign: 'left',
                    cursor: 'pointer', fontSize: '15px', fontWeight: activeContinent === continent ? '600' : '400',
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center'
                  }}
                  className="continent-btn"
                >
                  <span style={{flex: 1}}>{continent}</span>
                  {activeContinent === continent && <div style={{width: 6, height: 6, borderRadius: '50%', background: 'var(--color-blue)'}}/>}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content - Countries and Languages */}
          <div className="modal-main-content" style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
            <h2 className="modal-title" style={{ fontSize: '24px', margin: '0 0 24px 0', color: 'var(--color-text-primary)' }}>
              Languages in {activeContinent}
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {languagesData[activeContinent]?.map(data => (
                <div key={data.country} style={{ background: 'var(--color-bg-dark)', borderRadius: '16px', padding: '20px', border: '1px solid var(--color-border)' }}>
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '16px', color: 'var(--color-yellow)' }}>{data.country}</h4>
                  <div className="languages-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                    {data.languages.map(lang => {
                      const isSelected = currentLanguage?.code === lang.code;
                      return (
                        <button
                          key={lang.code}
                          onClick={() => { onSelectLanguage(side, lang); onClose(); }}
                          style={{
                            background: isSelected ? 'var(--color-blue)' : 'var(--color-bg-panel)',
                            color: isSelected ? 'var(--color-bg-dark)' : 'var(--color-text-primary)',
                            border: `1px solid ${isSelected ? 'var(--color-blue)' : 'var(--color-border)'}`,
                            padding: '12px 16px', borderRadius: '12px', cursor: 'pointer',
                            textAlign: 'left', fontSize: '15px', fontWeight: isSelected ? '600' : '400',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            transition: 'all 0.2s'
                          }}
                          className="lang-btn"
                        >
                          {lang.name}
                          {isSelected && <Check size={16} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// Hover CSS
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .continent-btn:hover:not(:active) { background: var(--color-bg-hover) !important; }
    .lang-btn:hover { border-color: var(--color-blue) !important; }
    
    @media (max-width: 768px) {
      .modal-content {
        flex-direction: column !important;
        height: 95vh !important;
        width: 100% !important;
        border-radius: 20px 20px 0 0 !important;
        position: absolute !important;
        bottom: 0 !important;
      }
      .modal-sidebar {
        width: 100% !important;
        height: auto !important;
        border-right: none !important;
        border-bottom: 1px solid var(--color-border) !important;
        padding: 16px !important;
        flex-shrink: 0 !important;
      }
      .continents-list {
        flex-direction: row !important;
        overflow-x: auto !important;
        padding-bottom: 8px !important;
      }
      .continent-btn {
        white-space: nowrap !important;
        padding: 8px 16px !important;
      }
      .sidebar-title {
        display: none !important;
      }
      .modal-main-content {
        padding: 20px !important;
      }
      .modal-title {
        font-size: 20px !important;
        margin-bottom: 16px !important;
      }
      .languages-grid {
        grid-template-columns: 1fr 1fr !important;
      }
    }
    
    @media (max-width: 480px) {
      .languages-grid {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  document.head.appendChild(style);
}

export default LanguageSelectionModal;
