import React, { useRef, useState } from 'react';
import { UploadCloud, FileType } from 'lucide-react';

interface UploadProps {
    onFileSelected: (file: File) => void;
}

export const Upload: React.FC<UploadProps> = ({ onFileSelected }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const validateAndSelect = (file: File) => {
        console.log("File selected:", file.type, file.name); // Debug
        if (file.type !== 'application/pdf') {
            setError("Please upload a valid PDF file.");
            return;
        }
        setError(null);
        onFileSelected(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            validateAndSelect(e.dataTransfer.files[0]);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            validateAndSelect(e.target.files[0]);
        }
    };

    return (
        <div className="animate-fade-in">
            <div
                className={`card ${isDragging ? 'border-accent' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleClick}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInput}
                    accept="application/pdf"
                    style={{ display: 'none' }}
                />

                <div style={{
                    background: 'var(--bg)',
                    padding: '1rem',
                    borderRadius: '50%',
                    display: 'flex',
                    color: 'var(--fg)'
                }}>
                    {isDragging ? <FileType size={32} /> : <UploadCloud size={32} />}
                </div>

                <div style={{ textAlign: 'center' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 500, marginBottom: '0.5rem' }}>
                        Upload PDF
                    </h3>
                    <p style={{ fontSize: '0.9rem' }}>
                        Tap to browse or drop file here
                    </p>
                </div>

                {error && <div className="error-msg">{error}</div>}
            </div>
        </div>
    );
};
