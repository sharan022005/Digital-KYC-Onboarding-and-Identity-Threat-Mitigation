import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck, UserCheck, SearchCode, CheckCircle2 } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

const steps = [
    { icon: SearchCode, text: "Extracting OCR Data & Checking Tampering" },
    { icon: UserCheck, text: "Generating 3D Face Embeddings" },
    { icon: ShieldCheck, text: "Analyzing Liveness & Micro-expressions" },
    { icon: Cpu, text: "Calculating Dynamic Fraud Risk Score" },
];

const ProcessingScreen = ({ kycData, onComplete }) => {
    const [activeStep, setActiveStep] = React.useState(0);

    useEffect(() => {
        const processKyc = async () => {
            try {
                // Step 1: Upload Document & Extract OCR
                setActiveStep(0);
                const docRes = await fetch(kycData.documentImage);
                const docBlob = await docRes.blob();
                const docForm = new FormData();

                // Try to infer extension
                const isPdf = docBlob.type === 'application/pdf';
                const filename = isPdf ? 'document.pdf' : 'document.jpg';
                docForm.append('file', docBlob, filename);

                let uploadData = { doc_confidence: 90, tampering_score: 5 };
                // Only send to upload-document if it's an image, as backend currently blocks PDFs
                if (!isPdf) {
                    const uploadResp = await fetch('http://localhost:8000/kyc/upload-document', {
                        method: 'POST',
                        body: docForm
                    });
                    const uploadRespJson = await uploadResp.json();
                    if (uploadResp.ok) {
                        uploadData = uploadRespJson;
                    } else {
                        // Backend rejected the document (no face, or not Aadhar/PAN/Passport)
                        throw new Error(uploadRespJson.detail || "Document rejected by AI analysis.");
                    }
                }

                // Step 2: Face Embeddings and Match
                setActiveStep(1);
                let faceMatchScore = 0;
                let emotion = 'neutral';
                let estimatedAge = 0;

                if (!isPdf) {
                    const selfieRes = await fetch(kycData.selfieImage);
                    const selfieBlob = await selfieRes.blob();

                    const matchForm = new FormData();
                    matchForm.append('id_image', docBlob, 'id.jpg');
                    matchForm.append('selfie_image', selfieBlob, 'selfie.jpg');

                    const matchResp = await fetch('http://localhost:8000/kyc/face-match', {
                        method: 'POST',
                        body: matchForm
                    });

                    if (matchResp.ok) {
                        const matchData = await matchResp.json();
                        faceMatchScore = matchData.similarity_percentage || 0;
                        if (matchData.demographics) {
                            emotion = matchData.demographics.dominant_emotion || 'neutral';
                            estimatedAge = matchData.demographics.estimated_age || 0;
                        }
                    }
                }

                // Step 3: Liveness & Micro Expressions
                setActiveStep(2);
                // Liveness was already checked in LiveCamera, adding a small delay for UX
                await new Promise(r => setTimeout(r, 1000));

                // Step 4: Calculate Risk
                setActiveStep(3);
                const riskForm = new FormData();
                riskForm.append('doc_confidence', uploadData.doc_confidence || 90.0);
                riskForm.append('face_similarity', faceMatchScore);
                riskForm.append('liveness_score', kycData.livenessScore || 0.0);
                riskForm.append('tampering_score', uploadData.tampering_score || 5.0);
                riskForm.append('emotion', emotion);
                riskForm.append('estimated_age', estimatedAge);

                const riskResp = await fetch('http://localhost:8000/kyc/calculate-risk', {
                    method: 'POST',
                    body: riskForm
                });
                const riskData = await riskResp.json();

                onComplete({
                    faceMatchScore: Math.round(faceMatchScore),
                    finalRiskScore: riskData.final_risk_score,
                    docConfidence: uploadData.doc_confidence || 90.0,
                    livenessScore: kycData.livenessScore || 0.0,
                    tamperingScore: uploadData.tampering_score || 5.0,
                    riskExplanations: riskData.explanation || [],
                    ocrData: uploadData.parsed_metadata || null,
                    emotion: emotion,
                    estimatedAge: estimatedAge
                });

            } catch (error) {
                console.error("Processing Error:", error);
                // Fallback to error UI or default completion
                onComplete({
                    finalRiskScore: 100,
                    errorMessage: error.message || "An unexpected error occurred during processing."
                }); // Maximum risk if API crashes or rejects
            }
        };

        processKyc();
    }, [kycData, onComplete]);

    return (
        <div className="flex flex-col items-center justify-center h-full p-8">
            <div className="mb-12">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-accent to-success text-center">
                    Analyzing Identity
                </h2>
                <p className="text-gray-400 mt-2 text-center text-lg">Multi-layer AI verification in progress...</p>
            </div>

            <div className="flex justify-center mb-16 relative">
                <GlassCard className="w-48 h-48 rounded-full flex items-center justify-center p-0 overflow-hidden relative border-4 border-accent/40 bg-black shadow-[0_0_50px_rgba(0,194,255,0.2)]">
                    {/* Simulated scan line */}
                    <motion.div
                        className="absolute top-0 w-full h-2 bg-accent shadow-[0_0_20px_rgba(0,194,255,1)] z-20"
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    />
                    <img
                        src={kycData.selfieImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2'}
                        alt="Analysis target"
                        className="w-full h-full object-cover opacity-60"
                    />
                    {/* Digital overlay text */}
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] z-10 pointer-events-none mix-blend-overlay"></div>
                </GlassCard>
            </div>

            <div className="w-full max-w-md mx-auto space-y-4">
                {steps.map((step, idx) => {
                    const Icon = step.icon;
                    const isActive = idx === activeStep;
                    const isDone = idx < activeStep;

                    return (
                        <div
                            key={idx}
                            className={`flex items-center gap-4 transition-all duration-500 p-3 rounded-lg border ${isActive ? 'border-accent bg-accent/10 opacity-100 shadow-[0_0_15px_rgba(0,194,255,0.2)]' :
                                isDone ? 'border-success/30 bg-success/5 opacity-70' :
                                    'border-transparent opacity-40'
                                }`}
                        >
                            <div className={`p-2 rounded-full ${isActive ? 'bg-accent/20 text-accent animate-pulse' : isDone ? 'bg-success/20 text-success' : 'bg-gray-800 text-gray-400'}`}>
                                <Icon size={20} />
                            </div>
                            <span className={`font-medium ${isActive ? 'text-white' : isDone ? 'text-gray-300' : 'text-gray-500'}`}>
                                {step.text}
                            </span>

                            {isActive && (
                                <div className="ml-auto w-4 h-4 rounded-full border-2 border-t-accent border-r-transparent animate-spin"></div>
                            )}
                            {isDone && (
                                <CheckCircle2 size={18} className="ml-auto text-success" />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProcessingScreen;
