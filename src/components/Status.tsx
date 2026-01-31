import React from 'react';
import { CheckCircle, AlertCircle, RotateCcw, Download } from 'lucide-react';

interface StatusProps {
    status: 'PROCESSING' | 'COMPLETE' | 'ERROR';
    message?: string;
    onDownload?: () => void;
    onReset?: () => void;
}

export const Status: React.FC<StatusProps> = ({ status, message, onDownload, onReset }) => {
    return (
        <div className="animate-fade-in" style={{ width: '100%' }}>
            <div className="card" style={{ cursor: 'default', minHeight: '300px' }}>

                {status === 'PROCESSING' && (
                    <>
                        <div className="loader" style={{ width: 48, height: 48, borderWidth: 3 }}></div>
                        <h3 style={{ marginTop: '1rem' }}>Processing...</h3>
                        <p className="animate-pulse">{message || 'Analyzing pages'}</p>
                    </>
                )}

                {status === 'ERROR' && (
                    <>
                        <div style={{ color: 'var(--error)' }}>
                            <AlertCircle size={48} />
                        </div>
                        <h3>Something went wrong</h3>
                        <p style={{ textAlign: 'center', maxWidth: '300px' }}>
                            {message || 'Could not process the file.'}
                        </p>
                        <button className="btn btn-secondary" onClick={onReset} style={{ marginTop: '1rem' }}>
                            <RotateCcw size={18} />
                            Try Again
                        </button>
                    </>
                )}

                {status === 'COMPLETE' && (
                    <>
                        <div style={{ color: 'var(--accent)' }}>
                            <CheckCircle size={48} />
                        </div>
                        <h3>Ready!</h3>
                        <p>Your PDF is clean and ready.</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '300px', marginTop: '1rem' }}>
                            <button className="btn" onClick={onDownload}>
                                <Download size={20} />
                                Download PDF
                            </button>

                            <button className="btn btn-secondary" onClick={onReset}>
                                Process Another
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
