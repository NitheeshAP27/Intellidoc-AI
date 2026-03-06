"use client";

import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { UploadCloud, File, X, Sparkles } from 'lucide-react';

interface UploadDropzoneProps {
    onFileUpload: (file: File) => void;
    isUploading: boolean;
}

export function UploadDropzone({ onFileUpload, isUploading }: UploadDropzoneProps) {
    const [isDragActive, setIsDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    }, []);

    const handleFile = useCallback((file: File) => {
        setSelectedFile(file);
        onFileUpload(file);
    }, [onFileUpload]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [handleFile]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    }, [handleFile]);

    const removeFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedFile(null);
    };

    return (
        <div className="w-full">
            <div
                className="relative group rounded-3xl border-2 border-dashed p-10 transition-all duration-300 ease-in-out cursor-pointer overflow-hidden"
                style={{
                    borderColor: isDragActive
                        ? 'rgba(99,102,241,0.8)'
                        : selectedFile
                            ? 'rgba(16,185,129,0.5)'
                            : 'rgba(255,255,255,0.1)',
                    background: isDragActive
                        ? 'rgba(99,102,241,0.08)'
                        : selectedFile
                            ? 'rgba(16,185,129,0.06)'
                            : 'rgba(255,255,255,0.03)',
                    boxShadow: isDragActive ? '0 0 30px rgba(99,102,241,0.2) inset' : 'none',
                    transform: isDragActive ? 'scale(1.01)' : 'scale(1)',
                }}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => !isUploading && document.getElementById('file-upload-v2')?.click()}
            >
                <input
                    id="file-upload-v2"
                    type="file"
                    className="hidden"
                    onChange={handleChange}
                    accept=".pdf,.txt,.docx,.md"
                    disabled={isUploading}
                />

                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-3xl"
                    style={{ background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.07) 0%, transparent 70%)' }} />

                <div className="flex flex-col items-center justify-center space-y-4 text-center z-10 relative">
                    {!selectedFile ? (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center"
                        >
                            <div className="p-4 rounded-2xl mb-5 group-hover:scale-110 transition-transform"
                                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
                                <UploadCloud className="w-10 h-10" style={{ color: '#a5b4fc' }} />
                            </div>
                            <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                                Drop your document here
                            </h3>
                            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
                                Supports PDF, TXT, DOCX, Markdown · up to 50 MB
                            </p>
                            <div className="btn-glow mt-6 px-6 py-2.5 rounded-full text-white text-sm font-semibold flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5" />
                                Browse Files
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-4 p-4 rounded-2xl w-full max-w-md"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-card)' }}
                        >
                            <div className="p-3 rounded-xl" style={{ background: isUploading ? 'rgba(99,102,241,0.2)' : 'rgba(16,185,129,0.15)', border: `1px solid ${isUploading ? 'rgba(99,102,241,0.3)' : 'rgba(16,185,129,0.25)'}` }}>
                                {isUploading ? (
                                    <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: '#a5b4fc', borderTopColor: 'transparent' }} />
                                ) : (
                                    <File className="w-6 h-6" style={{ color: '#6ee7b7' }} />
                                )}
                            </div>
                            <div className="flex-1 text-left overflow-hidden">
                                <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{selectedFile.name}</p>
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB · {isUploading ? 'Analyzing...' : 'Ready'}</p>
                            </div>

                            {!isUploading && (
                                <button
                                    onClick={removeFile}
                                    className="p-2 rounded-full transition-colors"
                                    style={{ color: 'var(--text-muted)' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = '#fca5a5')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
