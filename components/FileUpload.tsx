import React, { useState, useRef } from 'react';
import { Upload, Camera, X } from 'lucide-react';

interface FileUploadProps {
  onImageSelected: (base64: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onImageSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onImageSelected(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 ease-in-out
        ${isDragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*" 
        className="hidden" 
      />

      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-white rounded-full shadow-sm ring-1 ring-slate-100">
          <Upload className="w-8 h-8 text-brand-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Upload study material</h3>
          <p className="text-sm text-slate-500 mt-1">
            Drag & drop notes, textbook pages, or slides here.
          </p>
        </div>
        
        <div className="flex gap-3 mt-4">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
          >
            Select File
          </button>
          {/* In a real app, we'd implement a camera modal here */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-white text-slate-700 ring-1 ring-slate-200 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            Camera
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-2">Supports JPG, PNG, WEBP</p>
      </div>
    </div>
  );
};

export default FileUpload;