import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, FileSearch, HelpCircle } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

const ResultScreen = ({ data }) => {
    const navigate = useNavigate();
    const score = data.finalRiskScore || 0;

    let riskStatus, colorClass, borderClass, bgClass, icon;

    if (score < 40) {
        riskStatus = "Low Risk";
        colorClass = "text-success";
        borderClass = "border-success";
        bgClass = "bg-success/10";
        icon = <ShieldCheck size={64} className="text-success drop-shadow-[0_0_15px_rgba(0,200,83,0.8)]" />;
    } else if (score < 70) {
        riskStatus = "Medium Risk";
        colorClass = "text-warning";
        borderClass = "border-warning";
        bgClass = "bg-warning/10";
        icon = <HelpCircle size={64} className="text-warning drop-shadow-[0_0_15px_rgba(255,152,0,0.8)]" />;
    } else {
        riskStatus = "High Risk";
        colorClass = "text-danger";
        borderClass = "border-danger";
        bgClass = "bg-danger/10";
        icon = <ShieldAlert size={64} className="text-danger drop-shadow-[0_0_15px_rgba(255,59,59,0.8)]" />;
    }

    // Calculate generic chart offset
    const circumference = 2 * Math.PI * 90;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-start h-full p-4 md:p-8 animate-fade-in">
            <div className="text-center mb-10 w-full">
                <h2 className="text-3xl font-bold mb-2">Verification Complete</h2>
                <p className="text-gray-400">Final analysis results based on multi-layered AI verification.</p>
            </div>

            {data.errorMessage && (
                <div className="w-full max-w-4xl mx-auto mb-8 p-4 bg-danger/20 border border-danger/50 rounded-lg flex items-start gap-4 animate-bounce">
                    <ShieldAlert className="text-danger flex-shrink-0 mt-1" size={24} />
                    <div>
                        <h3 className="text-danger font-bold text-lg">Verification Rejected</h3>
                        <p className="text-gray-300">{data.errorMessage}</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-4xl mx-auto">

                {/* Score Ring Component */}
                <GlassCard className="flex flex-col items-center justify-center p-8">
                    <div className="relative w-64 h-64 mb-6 flex items-center justify-center">
                        {/* Background Circle */}
                        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                            <circle cx="128" cy="128" r="90" stroke="rgba(255,255,255,0.1)" strokeWidth="16" fill="transparent" />
                            {/* Foreground Animated Circle */}
                            <circle
                                cx="128" cy="128" r="90"
                                stroke="currentColor"
                                strokeWidth="16" fill="transparent"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                className={`transition-all duration-1000 ease-out ${colorClass}`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-bold tracking-tighter">{score}%</span>
                            <span className="text-sm font-medium text-gray-400 uppercase tracking-widest mt-1">Risk Score</span>
                        </div>

                        {/* Animated Glow depending on score */}
                        <div className={`absolute inset-0 rounded-full blur-3xl opacity-20 ${bgClass} animate-pulse pointer-events-none`}></div>
                    </div>

                    <div className={`flex items-center gap-3 px-6 py-3 rounded-xl border ${borderClass} ${bgClass}`}>
                        {icon}
                        <div>
                            <p className="text-sm text-gray-400">System Decision:</p>
                            <p className={`text-xl font-bold ${colorClass}`}>{riskStatus}</p>
                        </div>
                    </div>
                </GlassCard>

                {/* Breakdown Panel */}
                <div className="space-y-6 flex flex-col">
                    <GlassCard className="flex-1">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 border-b border-white/10 pb-2">
                            <FileSearch className="text-accent" size={20} /> Module Breakdown
                        </h3>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-gray-300">Document Validation</span>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold">{Math.round(data.docConfidence || 0)}%</span>
                                    <span className={`px-2 py-1 text-xs rounded border ${data.docConfidence >= 70 ? 'bg-success/20 text-success border-success/30' : 'bg-danger/20 text-danger border-danger/30'}`}>
                                        {data.docConfidence >= 70 ? 'Valid' : 'Doubtful'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-gray-300">Face Match</span>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold">{data.faceMatchScore || 0}%</span>
                                    <span className={`px-2 py-1 text-xs rounded border ${data.faceMatchScore >= 80 ? 'bg-success/20 text-success border-success/30' : 'bg-danger/20 text-danger border-danger/30'}`}>
                                        {data.faceMatchScore >= 80 ? 'Matched' : 'Mismatch'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-gray-300">Liveness Detection</span>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold">{Math.round(data.livenessScore || 0)}%</span>
                                    <span className={`px-2 py-1 text-xs rounded border ${data.livenessScore >= 60 ? 'bg-success/20 text-success border-success/30' : 'bg-danger/20 text-danger border-danger/30'}`}>
                                        {data.livenessScore >= 60 ? 'Passed' : 'Failed'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-gray-300">Metadata Risk</span>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold">{Math.round(data.tamperingScore || 0)}%</span>
                                    <span className={`px-2 py-1 text-xs rounded border ${data.tamperingScore < 20 ? 'bg-primary/20 text-primary border-primary/30' : 'bg-warning/20 text-warning border-warning/30'}`}>
                                        {data.tamperingScore < 20 ? 'Low' : 'Review'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-gray-300">Demographics (AI)</span>
                                <div className="flex items-center gap-2">
                                    {(data.emotion || data.estimatedAge) ? (
                                        <>
                                            <span className="font-medium text-sm text-gray-300 capitalize">{data.emotion || 'Unknown'}</span>
                                            <span className="text-gray-500">•</span>
                                            <span className="font-medium text-sm text-gray-300">~{data.estimatedAge || '?'} yrs</span>
                                            <span className={`ml-2 px-2 py-1 text-[10px] rounded border ${['fear', 'angry', 'sad', 'disgust'].includes(data.emotion?.toLowerCase())
                                                    ? 'bg-danger/20 text-danger border-danger/30'
                                                    : 'bg-success/20 text-success border-success/30'
                                                }`}>
                                                {['fear', 'angry', 'sad', 'disgust'].includes(data.emotion?.toLowerCase()) ? 'Flagged' : 'Normal'}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-sm text-gray-500">Not Extracted</span>
                                    )}
                                </div>
                            </div>                        </div>
                    </GlassCard>

                    <GlassCard className="bg-background/80 border-accent/20">
                        <h3 className="text-sm uppercase tracking-wider font-bold mb-3 text-gray-400">AI Risk Explanation</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                            {data.riskExplanations && data.riskExplanations.length > 0 ? (
                                data.riskExplanations.map((exp, idx) => (
                                    <li key={idx} className="mb-1">{exp}</li>
                                ))
                            ) : (
                                <li>Identity verification analysis complete.</li>
                            )}
                        </ul>
                    </GlassCard>
                </div>

            </div>

            <div className="mt-12">
                <button className="btn-primary" onClick={() => navigate('/')}>Return to Home</button>
            </div>

        </div>
    );
};

export default ResultScreen;
