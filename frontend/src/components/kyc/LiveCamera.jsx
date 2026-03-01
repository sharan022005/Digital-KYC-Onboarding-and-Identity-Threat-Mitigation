import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, CheckCircle2, RotateCcw, Video } from 'lucide-react';

const LiveCamera = ({ onComplete }) => {
    const webcamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const [capturing, setCapturing] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState([]);
    const [videoBlobUrl, setVideoBlobUrl] = useState(null);
    const [videoBlob, setVideoBlob] = useState(null);
    const [isVerifying, setIsVerifying] = useState(false);
    const [livenessMessage, setLivenessMessage] = useState('Position your face in the oval');
    const [selfieImage, setSelfieImage] = useState(null); // Keep a still for the UI later

    const handleDataAvailable = useCallback(
        ({ data }) => {
            if (data.size > 0) {
                setRecordedChunks((prev) => prev.concat(data));
            }
        },
        [setRecordedChunks]
    );

    const handleStartCaptureClick = useCallback(() => {
        setCapturing(true);
        setLivenessMessage('Recording... Please blink and turn head slightly.');
        // Also capture a still image for the rest of the flow
        if (webcamRef.current) {
            setSelfieImage(webcamRef.current.getScreenshot());
        }

        mediaRecorderRef.current = new MediaRecorder(webcamRef.current.stream, {
            mimeType: "video/webm"
        });
        mediaRecorderRef.current.addEventListener(
            "dataavailable",
            handleDataAvailable
        );
        mediaRecorderRef.current.start();

        // Auto stop after 3 seconds
        setTimeout(() => {
            handleStopCaptureClick();
        }, 3000);
    }, [webcamRef, setCapturing, mediaRecorderRef, handleDataAvailable]);

    const handleStopCaptureClick = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }
        setCapturing(false);
        setLivenessMessage('Recording Complete. Review and Submit.');
    }, [mediaRecorderRef, setCapturing]);

    // Handle whenever chunks finish assembling
    React.useEffect(() => {
        if (!capturing && recordedChunks.length > 0) {
            const blob = new Blob(recordedChunks, {
                type: "video/webm"
            });
            const url = URL.createObjectURL(blob);
            setVideoBlobUrl(url);
            setVideoBlob(blob);
            setRecordedChunks([]);
        }
    }, [capturing, recordedChunks]);

    const handleRetake = () => {
        setVideoBlobUrl(null);
        setVideoBlob(null);
        setSelfieImage(null);
        setLivenessMessage('Position your face in the oval');
    };

    const handleVerify = async () => {
        if (!videoBlob) return;
        setIsVerifying(true);
        setLivenessMessage("Analyzing Security Features...");

        try {
            // Prepare FormData for the backend API
            const formData = new FormData();
            formData.append('video_frame', videoBlob, 'liveness_video.webm');

            // Call real Python Fast API Backend
            const response = await fetch('http://localhost:8000/kyc/liveness-check', {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();

            if (data.status === "Pass") {
                setLivenessMessage(`Passed! ${data.message}`);
                setTimeout(() => {
                    setIsVerifying(false);
                    onComplete({
                        selfieImage: selfieImage, // We pass the still image to Face Match Module
                        livenessScore: data.liveness_score,
                        faceMatchScore: 92
                    });
                }, 1500);
            } else {
                setLivenessMessage(`Failed: ${data.message || 'Spoofing Detected'}. Try again.`);
                setTimeout(() => {
                    setIsVerifying(false);
                    handleRetake();
                }, 2500);
            }
        } catch (error) {
            console.error("Liveness Check Error:", error);
            setLivenessMessage("Error reaching AI Engine. Retrying...");
            setTimeout(() => { setIsVerifying(false); handleRetake(); }, 2000);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-4">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold mb-2">Liveness Check</h2>
                <p className="text-gray-400">Please align your face within the guide.</p>
            </div>

            <div className="relative w-[320px] h-[320px] md:w-[400px] md:h-[400px] mx-auto rounded-full overflow-hidden border-4 border-accent shadow-[0_0_30px_rgba(0,194,255,0.3)] bg-black flex items-center justify-center">

                {!videoBlobUrl ? (
                    <>
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            videoConstraints={{ facingMode: "user" }}
                            className="w-full h-full object-cover"
                        />
                        {/* Overlay Guide */}
                        <div className="absolute inset-0 pointer-events-none custom-mask"></div>
                        <div className="absolute bottom-6 w-full text-center z-20">
                            <span className="bg-background/80 backdrop-blur px-4 py-2 rounded-full border border-white/20 text-sm font-medium">
                                {livenessMessage}
                            </span>
                        </div>
                    </>
                ) : (
                    <>
                        <video src={videoBlobUrl} loop autoPlay muted className="w-full h-full object-cover" />
                        {isVerifying && (
                            <div className="absolute inset-0 bg-background/50 backdrop-blur flex flex-col items-center justify-center gap-4 animate-pulse">
                                <div className="text-accent text-center bg-background/80 px-6 py-2 rounded-full border border-accent">
                                    {livenessMessage}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="mt-8 flex gap-4">
                {!videoBlobUrl ? (
                    <button
                        onClick={capturing ? handleStopCaptureClick : handleStartCaptureClick}
                        className={`flex items-center gap-2 ${capturing ? 'btn-secondary text-danger border-danger' : 'btn-primary'}`}
                    >
                        {capturing ? <><RotateCcw size={20} className="animate-spin" /> Recording...</> : <><Video size={20} /> Record Liveness Video</>}
                    </button>
                ) : (
                    <>
                        <button
                            onClick={handleRetake}
                            disabled={isVerifying}
                            className={`btn-secondary flex items-center gap-2 ${isVerifying ? 'opacity-50' : ''}`}
                        >
                            <RotateCcw size={20} /> Retake
                        </button>
                        <button
                            onClick={handleVerify}
                            disabled={isVerifying}
                            className={`btn-primary flex items-center gap-2 ${isVerifying ? 'opacity-50' : ''}`}
                        >
                            <CheckCircle2 size={20} /> {isVerifying ? 'Verifying Liveness...' : 'Submit for AI Verification'}
                        </button>
                    </>
                )}
            </div>

            <style jsx>{`
        .custom-mask {
           mask-image: radial-gradient(ellipse 60% 80% at center, transparent 40%, black 100%);
           background-color: rgba(10, 25, 47, 0.7);
        }
      `}</style>
        </div>
    );
};

export default LiveCamera;
