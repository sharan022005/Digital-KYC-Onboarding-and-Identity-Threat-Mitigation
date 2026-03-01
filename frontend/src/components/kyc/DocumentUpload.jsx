import React, { useState, useRef } from 'react';
import { UploadCloud, FileCheck, AlertTriangle } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

const DocumentUpload = ({ onComplete }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            setFile(droppedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(droppedFile);
        }
    };

    const handleProcessDocument = () => {
        if (!file) return;

        setIsScanning(true);

        // Pre-flight check before handing off to the Processing Screen
        setTimeout(() => {
            setIsScanning(false);
            onComplete({
                documentImage: preview
            });
        }, 500);
    };

    return (
        <div className="flex flex-col items-center justify-center w-full h-full p-4">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">Upload Identity Document</h2>
                <p className="text-gray-400">Please upload a clear picture of your Aadhaar, PAN, or Passport.</p>
            </div>

            <div className="w-full max-w-md mx-auto">
                {!preview ? (
                    <GlassCard
                        className="border-dashed border-2 border-white/20 hover:border-accent/50 cursor-pointer flex flex-col items-center justify-center py-16 px-4 transition-all"
                        onClick={handleUploadClick}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                    >
                        <UploadCloud size={48} className="text-accent mb-4" />
                        <p className="text-lg font-medium mb-1">Click or drag file to upload</p>
                        <p className="text-sm text-gray-500">Supports JPG, PNG, PDF (Max 5MB)</p>
                    </GlassCard>
                ) : (
                    <div className="relative group rounded-xl max-h-[400px] min-h-[300px] w-full overflow-hidden border border-white/10 shadow-lg flex items-center justify-center bg-black/20">
                        {preview && preview.startsWith('data:image/') ? (
                            <img src={preview} alt="Document Preview" className="w-full h-full object-contain max-h-[400px]" />
                        ) : preview && preview.startsWith('data:application/pdf') ? (
                            <iframe src={`${preview}#toolbar=0&navpanes=0&scrollbar=0`} className="w-full h-[400px] border-none" title="Document Preview" />
                        ) : (
                            <div className="flex flex-col items-center">
                                <FileCheck size={48} className="text-accent mb-2" />
                                <p className="text-gray-300 px-4 text-center break-all w-full max-w-[90%]">{file?.name || 'Document Selected'}</p>
                            </div>
                        )}

                        {/* Animated Scanning Overlay */}
                        {isScanning && (
                            <div className="absolute inset-0 bg-accent/10 z-10 overflow-hidden">
                                <div className="w-full h-1 bg-accent shadow-[0_0_15px_rgba(0,194,255,1)] animate-scan"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-background/80 backdrop-blur px-6 py-3 rounded-full border border-accent text-accent font-medium flex items-center gap-2">
                                        <span className="animate-pulse">Analyzing OCR Data...</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!isScanning && (
                            <div className="absolute top-2 right-2 flex gap-2 z-20">
                                <button onClick={() => { setPreview(null); setFile(null); }} className="px-4 py-2 bg-background/80 hover:bg-danger/80 text-white rounded-lg transition-colors backdrop-blur text-sm font-medium">
                                    Retry
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,application/pdf"
                    className="hidden"
                />

                <div className="mt-8 flex justify-center">
                    <button
                        disabled={!preview || isScanning}
                        onClick={handleProcessDocument}
                        className={`btn-primary w-full ${(!preview || isScanning) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isScanning ? 'Processing...' : 'Verify Document'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DocumentUpload;
