'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Image, File, X } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing?: boolean;
}

const ACCEPTED_FILES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
};

const FILE_ICONS: Record<string, typeof FileText> = {
  'application/pdf': FileText,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': FileText,
  'image/jpeg': Image,
  'image/png': Image,
};

export function FileUpload({ onFileSelect, isProcessing = false }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILES,
    maxFiles: 1,
    disabled: isProcessing,
  });

  const clearFile = () => {
    setSelectedFile(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (type: string) => {
    const Icon = FILE_ICONS[type] || File;
    return <Icon className="w-8 h-8" />;
  };

  if (selectedFile && !isProcessing) {
    return (
      <div className="card-elevated p-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-lg bg-mystic-900/50 flex items-center justify-center text-mystic-400">
            {getFileIcon(selectedFile.type)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-parchment-100 font-medium truncate">{selectedFile.name}</p>
            <p className="text-parchment-400 text-sm">{formatFileSize(selectedFile.size)}</p>
          </div>
          <button
            onClick={clearFile}
            className="p-2 text-parchment-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
            aria-label="Remove file"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`dropzone ${isDragActive ? 'active' : ''} ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input {...getInputProps()} />
      
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-mystic-900/50 flex items-center justify-center">
          <Upload className={`w-8 h-8 text-mystic-400 ${isDragActive ? 'animate-bounce' : ''}`} />
        </div>
        
        {isDragActive ? (
          <p className="text-xl text-mystic-300 font-display">Release to upload!</p>
        ) : (
          <>
            <p className="text-xl text-parchment-200 font-display mb-2">
              Drop your manuscript here
            </p>
            <p className="text-parchment-400 mb-4">
              or click to browse your files
            </p>
          </>
        )}
        
        <div className="flex justify-center gap-3 text-sm text-parchment-500">
          <span className="tag">.docx</span>
          <span className="tag">.pdf</span>
          <span className="tag">.jpg</span>
          <span className="tag">.png</span>
        </div>
      </div>
    </div>
  );
}
