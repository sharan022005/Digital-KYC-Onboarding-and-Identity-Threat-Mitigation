import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

// Components we will build
import DocumentUpload from '../components/kyc/DocumentUpload';
import LiveCamera from '../components/kyc/LiveCamera';
import ProcessingScreen from '../components/kyc/ProcessingScreen';
import ResultScreen from './ResultScreen';

const steps = [
    { id: 1, title: 'Upload Document', description: 'Aadhaar, PAN, or Passport' },
    { id: 2, title: 'Selfie Verification', description: 'Live face mapping' },
    { id: 3, title: 'AI Processing', description: 'Risk score calculation' },
    { id: 4, title: 'Result', description: 'Final verification status' }
];

const KycVerificationFlow = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [kycData, setKycData] = useState({
        documentImage: null,
        selfieImage: null,
        ocrData: null,
        faceMatchScore: null,
        livenessScore: null,
        finalRiskScore: null,
    });

    const handleNextStep = () => {
        setCurrentStep((prev) => Math.min(prev + 1, 4));
    };

    const updateKycData = (data) => {
        setKycData(prev => ({ ...prev, ...data }));
    };

    return (
        <div className="min-h-[calc(100vh-80px)] px-4 py-8 max-w-5xl mx-auto flex flex-col pt-16">

            {/* Header & Title */}
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold mb-4">Identity Verification</h1>
                <p className="text-gray-400 max-w-lg mx-auto">
                    Complete these steps to verify your identity. Our AI system will check your document authenticity and compare it with your live selfie.
                </p>
            </div>

            {/* Progress Stepper */}
            <div className="mb-12">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 -mt-[1px] w-full h-[2px] bg-white/10 -z-10"></div>
                    {steps.map((step, idx) => {
                        const isActive = currentStep === step.id;
                        const isCompleted = currentStep > step.id;

                        return (
                            <div key={step.id} className="flex flex-col items-center relative gap-2 bg-background px-4">
                                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300
                  ${isCompleted ? 'bg-success/20 border-success text-success' :
                                        isActive ? 'bg-primary/50 border-accent text-accent shadow-[0_0_15px_rgba(0,194,255,0.4)]' :
                                            'bg-white/5 border-white/20 text-gray-500'}
                `}>
                                    {isCompleted ? <CheckCircle2 size={20} /> : <span>{step.id}</span>}
                                </div>
                                <div className="text-center hidden sm:block">
                                    <p className={`text-sm font-bold ${isActive ? 'text-accent' : isCompleted ? 'text-gray-300' : 'text-gray-500'}`}>{step.title}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Dynamic Content Area */}
            <GlassCard className="flex-grow flex flex-col relative overflow-hidden bg-white/5 border border-white/10 p-0 md:p-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex-grow flex flex-col justify-center min-h-[400px]"
                    >
                        {currentStep === 1 && (
                            <DocumentUpload onComplete={(data) => { updateKycData(data); handleNextStep(); }} />
                        )}

                        {currentStep === 2 && (
                            <LiveCamera onComplete={(data) => { updateKycData(data); handleNextStep(); }} />
                        )}

                        {currentStep === 3 && (
                            <ProcessingScreen kycData={kycData} onComplete={(data) => { updateKycData(data); handleNextStep(); }} />
                        )}

                        {currentStep === 4 && (
                            <ResultScreen data={kycData} />
                        )}
                    </motion.div>
                </AnimatePresence>
            </GlassCard>

        </div>
    );
};

export default KycVerificationFlow;
