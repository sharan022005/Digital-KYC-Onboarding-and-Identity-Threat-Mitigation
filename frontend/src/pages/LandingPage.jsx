import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ScanFace, FileSearch, Activity, Lock, CheckCircle, Database, FileText } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen pt-24 px-6 md:px-12 max-w-7xl mx-auto">
            {/* Hero Section */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-24">
                <div className="flex-1 space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20">
                        <ShieldCheck size={20} />
                        <span className="font-semibold text-sm tracking-widest uppercase">Bank-Grade Security</span>
                    </div>

                    <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                        AI-Powered Secure Digital
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent to-success">
                            Identity Verification System
                        </span>
                    </h1>

                    <p className="text-lg text-gray-400 max-w-2xl leading-relaxed">
                        Multi-layered AI verification combining OCR, facial biometrics, liveness detection,
                        and dynamic fraud risk scoring to prevent identity fraud at onboarding.
                    </p>

                    <div className="flex flex-wrap gap-4 pt-4">
                        <button
                            onClick={() => navigate('/kyc-flow')}
                            className="btn-primary flex items-center gap-2"
                        >
                            Start Verification <ScanFace size={20} />
                        </button>
                        <button
                            onClick={() => navigate('/admin')}
                            className="btn-secondary flex items-center gap-2"
                        >
                            Admin Login <Lock size={20} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 relative">
                    {/* Animated Shield Illustration Placeholder */}
                    <div className="relative w-full aspect-square max-w-md mx-auto">
                        <div className="absolute inset-0 bg-accent/20 rounded-full blur-3xl animate-pulse"></div>
                        <div className="relative z-10 w-full h-full glass-card flex items-center justify-center rounded-full border-2 border-accent/30 shadow-[0_0_50px_rgba(0,194,255,0.1)]">
                            <ShieldCheck size={180} className="text-accent drop-shadow-[0_0_15px_rgba(0,194,255,0.8)]" />
                        </div>

                        {/* Floating Elements */}
                        <div className="absolute top-10 left-0 p-4 glass-card rounded-xl animate-bounce" style={{ animationDuration: '3s' }}>
                            <FileSearch className="text-success" size={24} />
                        </div>
                        <div className="absolute bottom-20 right-0 p-4 glass-card rounded-xl animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                            <ScanFace className="text-accent" size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Trust Strip */}
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 py-8 border-y border-white/10 mb-24 opacity-80">
                <div className="flex items-center gap-2 text-sm font-medium"><Lock className="text-success" size={18} /> End-to-End Encrypted</div>
                <div className="flex items-center gap-2 text-sm font-medium"><CheckCircle className="text-accent" size={18} /> AML Compliant</div>
                <div className="flex items-center gap-2 text-sm font-medium"><Activity className="text-warning" size={18} /> Real-Time AI Detection</div>
                <div className="flex items-center gap-2 text-sm font-medium"><Database className="text-primary" size={18} /> Regulatory Audit Logs</div>
            </div>

            {/* Features Grid */}
            <div className="mb-24">
                <h2 className="text-3xl font-bold text-center mb-12">Multi-Layered Protection</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    <GlassCard className="flex flex-col gap-4 group">
                        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30 group-hover:scale-110 transition-transform">
                            <FileText size={28} />
                        </div>
                        <h3 className="text-xl font-bold">Intelligent Document Validation</h3>
                        <p className="text-gray-400">AI-based OCR and tampering detection to instantly extract and verify ID metadata (Aadhaar, PAN).</p>
                    </GlassCard>

                    <GlassCard className="flex flex-col gap-4 group">
                        <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center text-accent border border-accent/30 group-hover:scale-110 transition-transform">
                            <ScanFace size={28} />
                        </div>
                        <h3 className="text-xl font-bold">Real-Time Face Biometric</h3>
                        <p className="text-gray-400">Deep learning embeddings for 1:1 facial comparison ensuring the live user matches the ID photo.</p>
                    </GlassCard>

                    <GlassCard className="flex flex-col gap-4 group">
                        <div className="w-14 h-14 rounded-2xl bg-success/20 flex items-center justify-center text-success border border-success/30 group-hover:scale-110 transition-transform">
                            <Activity size={28} />
                        </div>
                        <h3 className="text-xl font-bold">Anti-Spoof Liveness Detection</h3>
                        <p className="text-gray-400">Advanced 3D face mesh tracking to analyze blink rates and motion, preventing printed photo attacks.</p>
                    </GlassCard>

                    <GlassCard className="flex flex-col gap-4 group">
                        <div className="w-14 h-14 rounded-2xl bg-warning/20 flex items-center justify-center text-warning border border-warning/30 group-hover:scale-110 transition-transform">
                            <ShieldCheck size={28} />
                        </div>
                        <h3 className="text-xl font-bold">Dynamic Risk Scoring</h3>
                        <p className="text-gray-400">Explainable AI-driven fraud probability score aggregated from multiple biometric and metadata parameters.</p>
                    </GlassCard>

                </div>
            </div>
        </div>
    );
};

export default LandingPage;
