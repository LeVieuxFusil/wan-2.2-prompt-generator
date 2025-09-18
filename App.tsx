import React, { useState, useCallback } from 'react';
import { PromptDisplay } from './components/PromptDisplay';
import { Loader } from './components/Loader';
import { Icon } from './components/Icon';
import { PromptBuilder } from './components/PromptBuilder';
import { ImageUploader } from './components/ImageUploader';
import { JsonDisplayModal } from './components/JsonDisplayModal';
import { generateVideoPrompt, generateJsonPrompt } from './services/geminiService';
import type { PromptFields } from './types';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [promptFields, setPromptFields] = useState<PromptFields>({
    openingScene: '',
    mainAction: '',
    cameraMovement: '',
    styleAndAtmosphere: '',
    duration: '5',
    aspectRatio: '16:9',
    negativePrompt: 'blurry, static image, sitting people, calm atmosphere, daylight'
  });
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [generatedJson, setGeneratedJson] = useState<string | null>(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState<boolean>(false);
  const [isJsonLoading, setIsJsonLoading] = useState<boolean>(false);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleImageUpload = useCallback((file: File) => {
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
  }, []);

  const handlePromptFieldsChange = useCallback((field: keyof PromptFields, value: string) => {
    setPromptFields(prev => ({ ...prev, [field]: value }));
  }, []);

  const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: { data: await base64EncodedDataPromise as string, mimeType: file.type },
    };
  };

  const handleGeneratePrompt = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setGeneratedPrompt(null);
    setGeneratedJson(null);

    try {
      let imagePart;
      if (imageFile) {
        imagePart = await fileToGenerativePart(imageFile);
      }

      const promptText = await generateVideoPrompt(promptFields, imagePart);
      setGeneratedPrompt(promptText);

    } catch (err) {
      console.error(err);
      setError('Une erreur est survenue lors de la génération du prompt. Veuillez vérifier la console et réessayer.');
    } finally {
      setIsLoading(false);
    }
  }, [promptFields, imageFile]);
  
  const handleGenerateJson = useCallback(async () => {
    if (!generatedPrompt) return;
    
    setIsJsonModalOpen(true);
    setIsJsonLoading(true);
    setJsonError(null);
    setGeneratedJson(null);

    try {
      const jsonPrompt = await generateJsonPrompt(generatedPrompt, promptFields);
      setGeneratedJson(jsonPrompt);
    } catch (err) {
      console.error(err);
      setJsonError('Une erreur est survenue lors de la génération du JSON. Veuillez réessayer.');
    } finally {
      setIsJsonLoading(false);
    }
  }, [generatedPrompt, promptFields]);


  const areFieldsFilled = promptFields.openingScene.trim() !== '' && 
                          promptFields.mainAction.trim() !== '' && 
                          promptFields.cameraMovement.trim() !== '' && 
                          promptFields.styleAndAtmosphere.trim() !== '';

  return (
    <div className="min-h-screen flex flex-col font-sans bg-base-100">
      <header className="py-4 px-6 md:px-10 border-b border-base-300/50 sticky top-0 z-10 bg-base-100/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-brand-secondary to-brand-primary rounded-lg flex items-center justify-center">
                <Icon name="wand" className="w-6 h-6 text-white"/>
            </div>
          <h1 className="text-2xl font-bold tracking-tight text-content-100">
            Wan 2.2 Prompt Generator
          </h1>
        </div>
      </header>
      
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold text-content-100">1. Téléchargez une image (Optionnel)</h2>
            <ImageUploader onImageUpload={handleImageUpload} imageUrl={imageUrl} />

            <h2 className="text-xl font-semibold text-content-100">2. Décrivez votre Scène & Paramètres</h2>
            <PromptBuilder fields={promptFields} onChange={handlePromptFieldsChange} />

            <button
              onClick={handleGeneratePrompt}
              disabled={!areFieldsFilled || isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-secondary to-brand-primary text-white font-semibold py-3 px-6 rounded-lg shadow-lg shadow-brand-primary/20 hover:shadow-xl hover:shadow-brand-primary/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary mt-4"
            >
              {isLoading ? (
                <>
                  <Loader />
                  <span>Génération en cours...</span>
                </>
              ) : (
                <>
                   <Icon name="sparkles" className="w-5 h-5" />
                  <span>Générer le Prompt Anglais</span>
                </>
              )}
            </button>
            {error && <p className="text-red-400 text-center mt-2">{error}</p>}
          </div>

          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold text-content-100">Résultat Généré</h2>
            {isLoading && (
              <div className="bg-base-200/50 rounded-lg p-8 flex flex-col items-center justify-center h-full border border-dashed border-base-300">
                  <Loader />
                  <p className="mt-4 text-content-200 animate-pulse">Génération de la magie cinématique...</p>
              </div>
            )}
            {!isLoading && generatedPrompt && (
              <PromptDisplay prompt={generatedPrompt} onGenerateJson={handleGenerateJson}/>
            )}
            {!isLoading && !generatedPrompt && (
                 <div className="bg-base-200/50 rounded-lg p-8 flex flex-col items-center justify-center h-full border border-dashed border-brand-primary/20 text-center">
                    <Icon name="eye" className="w-12 h-12 text-base-300 mb-4" />
                    <p className="text-content-200">Votre prompt généré apparaîtra ici.</p>
                </div>
            )}
          </div>

        </div>
      </main>
       <footer className="py-4 px-6 md:px-10 mt-8 border-t border-base-300/50">
          <div className="container mx-auto text-center text-sm text-content-200">
              <p>Propulsé par Gemini API. Conçu pour la génération vidéo Wan 2.2.</p>
          </div>
      </footer>
      <JsonDisplayModal 
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        isLoading={isJsonLoading}
        error={jsonError}
        jsonString={generatedJson}
      />
    </div>
  );
};

export default App;