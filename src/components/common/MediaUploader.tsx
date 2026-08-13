import React, { useState, useCallback, DragEvent } from 'react';

interface MediaUploaderProps {
  /** Maximum number of files user can select */
  maxFiles?: number;
  /** Accept attribute for the file input (e.g., "image/*,video/*") */
  accept?: string;
  /** Called when the selected files change */
  onChange: (files: File[]) => void;
  /** Initial files (e.g., when editing) */
  initialFiles?: File[];
}

export default function MediaUploader({ maxFiles = 5, accept = "image/*,video/*", onChange, initialFiles = [] }: MediaUploaderProps) {
  const [files, setFiles] = useState<File[]>(initialFiles);

  const updateParent = (newFiles: File[]) => {
    setFiles(newFiles);
    onChange(newFiles);
  };

  const handleFiles = (selected: FileList) => {
    const arr = Array.from(selected);
    const combined = [...files, ...arr].slice(0, maxFiles);
    updateParent(combined);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => e.preventDefault();

  const removeFile = (idx: number) => {
    const newFiles = files.filter((_, i) => i !== idx);
    updateParent(newFiles);
  };

  const renderPreview = (file: File, idx: number) => {
    const url = URL.createObjectURL(file);
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    return (
      <div key={idx} className="relative w-24 h-24 mr-2 mb-2 rounded overflow-hidden border border-ink-200 dark:border-ink-700 bg-ink-100 dark:bg-ink-800">
        {isImage ? (
          <img src={url} alt={file.name} className="object-cover w-full h-full" />
        ) : isVideo ? (
          <video src={url} className="object-cover w-full h-full" controls muted />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-xs text-ink-600 dark:text-ink-300 p-1 text-center break-all">
            {file.name}
          </div>
        )}
        <button
          type="button"
          onClick={() => removeFile(idx)}
          className="absolute top-0 right-0 -mt-1 -mr-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
        >✕</button>
      </div>
    );
  };

  return (
    <div className="mt-4">
      <div
        className="flex flex-wrap"
      >
        {files.map(renderPreview)}
      </div>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        className="mt-2 p-4 border-2 border-dashed border-ink-300 dark:border-ink-600 rounded hover:bg-ink-100 dark:hover:bg-ink-800 cursor-pointer"
        onClick={() => document.getElementById('media-uploader-input')?.click()}
      >
        <p className="text-center text-ink-600 dark:text-ink-300">Drag & drop files here or click to select (max {maxFiles})</p>
        <input
          id="media-uploader-input"
          type="file"
          multiple
          accept={accept}
          style={{ display: 'none' }}
          onChange={onInputChange}
        />
      </div>
    </div>
  );
}
