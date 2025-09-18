import React from 'react';
import type { PromptFields } from '../types';

interface PromptBuilderProps {
  fields: PromptFields;
  onChange: (field: keyof PromptFields, value: string) => void;
}

const cameraMovements = [
  {
    category: "Mouvements de rotation (Panoramiques)",
    options: [
      { label: "Panoramique horizontal (Pan) - Rotation G/D", value: "Pan left/right" },
      { label: "Panoramique vertical (Tilt) - Rotation H/B", value: "Tilt up/down" },
      { label: "Roll (Roulis) - Rotation sur l'axe", value: "Camera roll" },
    ],
  },
  {
    category: "Mouvements de translation (Travellings)",
    options: [
      { label: "Travelling avant - Avance vers le sujet", value: "Dolly forward" },
      { label: "Travelling arrière - Recule du sujet", value: "Dolly backward" },
      { label: "Travelling latéral (Truck/Crab) - Déplacement latéral", value: "Trucking shot" },
      { label: "Travelling vertical (Pedestal) - Déplacement vertical", value: "Pedestal up/down" },
      { label: "Travelling circulaire (Arc) - Tourne autour du sujet", value: "Arc shot" },
      { label: "Travelling compensé (Vertigo) - Zoom + recul/avancée", value: "Dolly zoom / Vertigo effect" },
    ],
  },
  {
    category: "Mouvements optiques",
    options: [
      { label: "Zoom - Change la focale", value: "Zoom in/out" },
    ],
  },
  {
    category: "Mouvements spécialisés et outils d’appui",
    options: [
      { label: "Caméra épaule (Handheld) - Mouvement naturel porté", value: "Handheld camera" },
      { label: "Steadicam - Mouvement stabilisé porté", value: "Steadicam shot" },
      { label: "Grue (Crane/Louma) - Mouvement ample sur grue", value: "Crane shot" },
      { label: "Plan débullé/dutch angle - Cadre incliné", value: "Dutch angle" },
    ],
  },
  {
      category: "Mouvements rapides et variations",
      options: [
        { label: "Whip pan/Swish pan - Panoramique ultra-rapide", value: "Whip pan" },
        { label: "Tracking - Suit un sujet en mouvement", value: "Tracking shot" },
      ],
  },
  {
    category: "Autres",
    options: [
        { label: "Plan fixe - Caméra immobile", value: "Static shot" },
    ]
  }
];


const Field: React.FC<{
  name: keyof PromptFields;
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
}> = ({ name, label, placeholder, value, onChange, rows = 3 }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-content-200 mb-1">{label}</label>
        <textarea
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            className="mt-1 block w-full rounded-md bg-base-100 border-2 border-base-300/50 focus:border-brand-primary focus:ring-0 focus:bg-base-200/50 text-sm transition-colors"
        />
    </div>
);

export const PromptBuilder: React.FC<PromptBuilderProps> = ({ fields, onChange }) => {
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    onChange(e.target.name as keyof PromptFields, e.target.value);
  };
  
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.name as keyof PromptFields, e.target.value);
  };

  const selectedCameraValues = fields.cameraMovement ? fields.cameraMovement.split(', ').filter(v => v) : [];

  const handleCameraMovementClick = (value: string) => {
    const newValues = selectedCameraValues.includes(value)
      ? selectedCameraValues.filter(v => v !== value)
      : [...selectedCameraValues, value];
    onChange('cameraMovement', newValues.join(', '));
  };
  
  const fieldData = [
    { name: 'openingScene', label: "Scène d'ouverture", placeholder: "Ex: Une ruelle brumeuse de New York la nuit, éclairée par des néons vacillants..." },
    { name: 'mainAction', label: "Action principale", placeholder: "Ex: Un homme encapuchonné court, serpentant à travers la foule, une mallette à la main..." },
    { name: 'styleAndAtmosphere', label: "Style et atmosphère", placeholder: "Ex: Éclairage 'neon rim light', colorimétrie 'bleach-bypass', grain de film 16mm, 'anamorphic bokeh'..." },
    { name: 'negativePrompt', label: "Prompt Négatif (éléments à exclure)", placeholder: "Ex: flou, image statique, personnes assises, ambiance calme..." }
  ];
  
  return (
    <div className="space-y-6 bg-base-200 border border-base-300/50 p-6 rounded-lg">
      <Field
          name="openingScene"
          label={fieldData[0].label}
          placeholder={fieldData[0].placeholder}
          value={fields.openingScene}
          onChange={handleTextChange}
        />
        <Field
          name="mainAction"
          label={fieldData[1].label}
          placeholder={fieldData[1].placeholder}
          value={fields.mainAction}
          onChange={handleTextChange}
        />

        <div>
            <label htmlFor="cameraMovement" className="block text-sm font-medium text-content-200">Mouvement de caméra</label>
            <p className="text-xs text-content-200/70 mt-1 mb-2">Cliquez pour sélectionner un ou plusieurs mouvements.</p>
            <div
                id="cameraMovement"
                className="h-64 overflow-y-auto block w-full rounded-md bg-base-100 border border-base-300/50 text-sm shadow-inner"
            >
                {cameraMovements.map(group => (
                    <div key={group.category}>
                        <h4 className="font-semibold text-brand-primary/80 text-xs tracking-wider uppercase bg-base-200/50 p-2 sticky top-0 backdrop-blur-sm z-0">{group.category}</h4>
                        {group.options.map(option => {
                            const isSelected = selectedCameraValues.includes(option.value);
                            const [title, description] = option.label.split(' - ');
                            return (
                                <div
                                    key={option.value}
                                    onClick={() => handleCameraMovementClick(option.value)}
                                    className={`p-2.5 border-b border-base-300/50 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-brand-primary/10' : 'hover:bg-base-200/50'}`}
                                >
                                    <div className={`border-l-2 ${isSelected ? 'border-brand-primary pl-3' : 'border-transparent pl-3'}`}>
                                        <p className={`font-medium ${isSelected ? 'text-brand-primary' : 'text-content-100'}`}>{title}</p>
                                        <p className="text-xs text-content-200/80">{description}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>

        <Field
          name="styleAndAtmosphere"
          label={fieldData[2].label}
          placeholder={fieldData[2].placeholder}
          value={fields.styleAndAtmosphere}
          onChange={handleTextChange}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label htmlFor="duration" className="block text-sm font-medium text-content-200 mb-1">Durée (secondes)</label>
                <input
                    type="number"
                    id="duration"
                    name="duration"
                    value={fields.duration}
                    onChange={handleTextChange}
                    className="mt-1 block w-full rounded-md bg-base-100 border-2 border-base-300/50 focus:border-brand-primary focus:ring-0 focus:bg-base-200/50 text-sm transition-colors"
                />
             </div>
             <div>
                <label htmlFor="aspectRatio" className="block text-sm font-medium text-content-200 mb-1">Ratio d'aspect</label>
                <select 
                    id="aspectRatio" 
                    name="aspectRatio" 
                    value={fields.aspectRatio}
                    onChange={handleSelectChange}
                    className="mt-1 block w-full rounded-md bg-base-100 border-2 border-base-300/50 focus:border-brand-primary focus:ring-0 focus:bg-base-200/50 text-sm transition-colors"
                >
                    <option value="16:9">16:9 (Paysage)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                    <option value="1:1">1:1 (Carré)</option>
                    <option value="4:3">4:3 (Standard)</option>
                    <option value="3:4">3:4 (Portrait)</option>
                </select>
             </div>
        </div>
        
        <Field
          name="negativePrompt"
          label={fieldData[3].label}
          placeholder={fieldData[3].placeholder}
          value={fields.negativePrompt}
          onChange={handleTextChange}
          rows={2}
        />
    </div>
  );
};
