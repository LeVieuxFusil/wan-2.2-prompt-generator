import React, { useState, useCallback, useEffect } from 'react';
import { Icon } from './Icon';
import { Loader } from './Loader';

interface JsonDisplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  error: string | null;
  jsonString: string | null;
}

export const JsonDisplayModal: React.FC<JsonDisplayModalProps> = ({ isOpen, onClose, isLoading, error, jsonString }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsCopied(false);
    }
  }, [isOpen]);

  const handleCopy = useCallback(() => {
    if (jsonString) {
      navigator.clipboard.writeText(jsonString);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  }, [jsonString]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-base-200 w-full max-w-2xl rounded-lg border border-base-300/50 shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-base-300/50">
          <h2 className="text-lg font-semibold text-content-100">Prompt JSON pour Wan 2.2</h2>
          <button 
            onClick={onClose}
            className="text-content-200 hover:text-white transition-colors"
            aria-label="Fermer la fenêtre"
          >
            <Icon name="close" className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-grow">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-64">
              <Loader />
              <p className="mt-4 text-content-200">Génération du JSON...</p>
            </div>
          )}
          {error && <p className="text-red-400 text-center">{error}</p>}
          {jsonString && !isLoading && (
            <pre className="bg-base-100 text-sm text-content-100 p-4 rounded-md overflow-x-auto">
              <code>{jsonString}</code>
            </pre>
          )}
        </div>
        
        {/* Footer */}
        <div className="flex justify-end items-center p-4 border-t border-base-300/50">
          <button 
            onClick={handleCopy}
            disabled={!jsonString || isLoading}
            className="flex items-center justify-center gap-2 bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg shadow-lg shadow-brand-primary/20 hover:shadow-xl hover:shadow-brand-primary/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCopied ? <Icon name="check" className="w-5 h-5" /> : <Icon name="copy" className="w-5 h-5" />}
            {isCopied ? 'Copié !' : 'Copier le JSON'}
          </button>
        </div>
      </div>
    </div>
  );
};
