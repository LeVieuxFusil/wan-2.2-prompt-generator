import React, { useCallback } from 'react';
import { Icon } from './Icon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imageUrl }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  }, [onImageUpload]);

  return (
    <div className="w-full">
      <label
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="cursor-pointer flex flex-col items-center justify-center w-full h-64 border-2 border-brand-primary/20 border-dashed rounded-lg bg-transparent hover:border-brand-primary hover:bg-base-200/50 transition-all duration-300"
      >
        {imageUrl ? (
          <img src={imageUrl} alt="Preview" className="w-full h-full object-contain rounded-lg p-2" />
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-content-200">
            <Icon name="upload" className="w-10 h-10 mb-3" />
            <p className="mb-2 text-sm"><span className="font-semibold">Cliquez pour téléverser</span> ou glissez-déposez</p>
            <p className="text-xs">L'image servira d'inspiration (Optionnel)</p>
          </div>
        )}
        <input id="dropzone-file" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
      </label>
    </div>
  );
};