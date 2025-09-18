import React, { useState, useCallback } from 'react';
import { Icon } from './Icon';

interface PromptDisplayProps {
  prompt: string | null;
  onGenerateJson: () => void;
}

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt, onGenerateJson }) => {
  const [isPromptCopied, setIsPromptCopied] = useState(false);

  const handleCopy = useCallback((textToCopy: string | null) => {
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setIsPromptCopied(true);
      setTimeout(() => setIsPromptCopied(false), 2000);
    }
  }, []);

  return (
    <>
      {prompt && (
        <div className="bg-base-200 rounded-lg border border-base-300/50 shadow-inner">
          <div className="flex justify-between items-center p-4 border-b border-base-300/50">
             <h3 className="text-lg font-semibold text-content-100">Prompt Généré (Anglais)</h3>
             <div className="flex items-center gap-2">
                <button
                    onClick={onGenerateJson}
                    className="flex items-center gap-2 text-sm text-content-200 bg-transparent hover:bg-base-300 px-3 py-1.5 rounded-md transition-colors duration-200"
                    title="Traduire en prompt JSON pour Wan 2.2"
                >
                    <Icon name="code-bracket" className="w-5 h-5" />
                    <span>Générer JSON</span>
                </button>
                <button
                onClick={() => handleCopy(prompt)}
                className="flex items-center gap-2 text-sm text-content-200 bg-transparent hover:bg-base-300 px-3 py-1.5 rounded-md transition-colors duration-200"
                >
                {isPromptCopied ? <Icon name="check" className="w-4 h-4 text-green-400" /> : <Icon name="copy" className="w-4 h-4" />}
                {isPromptCopied ? 'Copié !' : 'Copier'}
                </button>
             </div>
          </div>
          <div className="p-4">
             <p className="text-content-200 leading-relaxed">{prompt}</p>
          </div>
        </div>
      )}
    </>
  );
};
