
import React, { useState, useRef, useEffect } from 'react';
import { AppMode, MediaType, RecordingData } from './types';
import { reverseAudioBlob } from './utils/audioUtils';
import { translateBabyTalk } from './services/geminiService';
import { AdBanner } from './components/AdBanner';
import { ShareModal } from './components/ShareModal';
import { 
  MicrophoneIcon, 
  VideoCameraIcon, 
  StopIcon, 
  ArrowPathIcon, 
  ShareIcon,
  SparklesIcon,
  PlayIcon,
  PauseIcon,
  SpeakerWaveIcon
} from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.IDLE);
  const [mediaType, setMediaType] = useState<MediaType>(MediaType.AUDIO);
  const [recordingData, setRecordingData] = useState<RecordingData | null>(null);
  
  const [reversedBlob, setReversedBlob] = useState<Blob | null>(null);
  const [reversedUrl, setReversedUrl] = useState<string | null>(null);
  
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [isPlayingOriginal, setIsPlayingOriginal] = useState<boolean>(false);
  const [isPlayingReversed, setIsPlayingReversed] = useState<boolean>(false);
  
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const originalAudioRef = useRef<HTMLAudioElement | null>(null);
  const reversedAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Audio Elements
  useEffect(() => {
    originalAudioRef.current = new Audio();
    reversedAudioRef.current = new Audio();

    const handleEndedOriginal = () => setIsPlayingOriginal(false);
    const handleEndedReversed = () => setIsPlayingReversed(false);

    originalAudioRef.current.addEventListener('ended', handleEndedOriginal);
    reversedAudioRef.current.addEventListener('ended', handleEndedReversed);

    return () => {
      originalAudioRef.current?.removeEventListener('ended', handleEndedOriginal);
      reversedAudioRef.current?.removeEventListener('ended', handleEndedReversed);
    };
  }, []);

  // Start Recording
  const startRecording = async () => {
    try {
      const constraints = mediaType === MediaType.VIDEO 
        ? { video: { facingMode: 'user' }, audio: true }
        : { audio: true };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (mediaType === MediaType.VIDEO && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        // Stop tracks
        stream.getTracks().forEach(track => track.stop());
        
        const blob = new Blob(chunksRef.current, { 
          type: mediaType === MediaType.VIDEO ? 'video/mp4' : 'audio/webm' 
        });
        const url = URL.createObjectURL(blob);
        setRecordingData({ blob, url, type: mediaType });

        // Process Reverse Audio
        try {
           const revBlob = await reverseAudioBlob(blob);
           const revUrl = URL.createObjectURL(revBlob);
           setReversedBlob(revBlob);
           setReversedUrl(revUrl);
        } catch (e) {
          console.error("Could not reverse audio", e);
        }
      };

      mediaRecorder.start();
      setMode(AppMode.RECORDING);
    } catch (err) {
      console.error("Error accessing media devices:", err);
      alert("Please allow camera/microphone access to use this app.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setMode(AppMode.PREVIEW);
    }
  };

  const handleReset = () => {
    setMode(AppMode.IDLE);
    setRecordingData(null);
    setReversedBlob(null);
    setReversedUrl(null);
    setTranslation(null);
    setIsPlayingOriginal(false);
    setIsPlayingReversed(false);
    if (originalAudioRef.current) {
      originalAudioRef.current.pause();
      originalAudioRef.current.src = '';
    }
    if (reversedAudioRef.current) {
      reversedAudioRef.current.pause();
      reversedAudioRef.current.src = '';
    }
  };

  const togglePlayOriginal = () => {
    if (!originalAudioRef.current || !recordingData) return;
    
    if (isPlayingOriginal) {
      originalAudioRef.current.pause();
      setIsPlayingOriginal(false);
    } else {
      // Pause others
      reversedAudioRef.current?.pause();
      setIsPlayingReversed(false);

      originalAudioRef.current.src = recordingData.url;
      originalAudioRef.current.play();
      setIsPlayingOriginal(true);
    }
  };

  const togglePlayReversed = () => {
    if (!reversedAudioRef.current || !reversedUrl) return;

    if (isPlayingReversed) {
      reversedAudioRef.current.pause();
      setIsPlayingReversed(false);
    } else {
      // Pause others
      originalAudioRef.current?.pause();
      setIsPlayingOriginal(false);

      reversedAudioRef.current.src = reversedUrl;
      reversedAudioRef.current.play();
      setIsPlayingReversed(true);
    }
  };

  const handleTranslate = async () => {
    if (!recordingData) return;
    setIsTranslating(true);
    const result = await translateBabyTalk(recordingData.blob);
    setTranslation(result);
    setIsTranslating(false);
  };

  const handleUpgrade = () => {
    if (confirm("Upgrade to Premium for $2.99 to remove ads? (Mock Payment)")) {
      setIsPremium(true);
    }
  };

  // --- RENDER ---

  return (
    <div className={`min-h-screen bg-baby-blue/20 flex flex-col font-sans ${!isPremium ? 'pb-20' : ''}`}>
      
      {/* Header */}
      <header className="p-6 text-center">
        <h1 className="font-display text-4xl text-baby-dark font-bold tracking-tight">
          <span className="text-rose-400">Baby</span>Reverse
        </h1>
        <p className="text-gray-500 mt-2 text-sm">Find hidden messages in the babble!</p>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-lg mx-auto px-4">
        
        {mode === AppMode.IDLE && (
          <div className="space-y-8 w-full animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => { setMediaType(MediaType.AUDIO); setMode(AppMode.RECORDING); startRecording(); }}
                className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-xl transition-all flex flex-col items-center gap-4 border-2 border-baby-blue active:scale-95"
              >
                <div className="w-16 h-16 bg-baby-blue rounded-full flex items-center justify-center">
                  <MicrophoneIcon className="w-8 h-8 text-white" />
                </div>
                <span className="font-bold text-gray-700">Audio Mode</span>
              </button>

              <button 
                onClick={() => { setMediaType(MediaType.VIDEO); setMode(AppMode.RECORDING); startRecording(); }}
                className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-xl transition-all flex flex-col items-center gap-4 border-2 border-baby-pink active:scale-95"
              >
                <div className="w-16 h-16 bg-baby-pink rounded-full flex items-center justify-center">
                  <VideoCameraIcon className="w-8 h-8 text-white" />
                </div>
                <span className="font-bold text-gray-700">Video Mode</span>
              </button>
            </div>
            
            <div className="bg-white/60 p-6 rounded-2xl text-center border border-white">
              <p className="text-gray-600 text-sm">
                "Record your little one, play it backwards to hear the secret message, or let our AI translator interpret their babbles!"
              </p>
            </div>
          </div>
        )}

        {mode === AppMode.RECORDING && (
          <div className="w-full flex flex-col items-center space-y-8">
            <div className="relative w-full aspect-square max-w-xs bg-gray-900 rounded-3xl overflow-hidden shadow-2xl ring-4 ring-rose-200">
              {mediaType === MediaType.VIDEO ? (
                <video 
                  ref={videoRef} 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover transform scale-x-[-1]" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-baby-yellow">
                  <div className="animate-pulse">
                    <MicrophoneIcon className="w-32 h-32 text-white opacity-80" />
                  </div>
                </div>
              )}
              <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
                REC
              </div>
            </div>

            <button 
              onClick={stopRecording}
              className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors ring-4 ring-red-200"
            >
              <StopIcon className="w-10 h-10 text-white" />
            </button>
          </div>
        )}

        {mode === AppMode.PREVIEW && recordingData && (
          <div className="w-full flex flex-col space-y-6 pb-8">
            
            {/* Visual Preview */}
            <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-md relative group">
               {mediaType === MediaType.VIDEO ? (
                 <video 
                   src={recordingData.url} 
                   className="w-full h-full object-cover" 
                   controls={false} // We use custom controls
                   muted={false}
                 />
               ) : (
                 <div className="w-full h-full bg-baby-yellow flex items-center justify-center">
                   <SpeakerWaveIcon className="w-20 h-20 text-white/50" />
                 </div>
               )}
               {/* Overlay controls for original playback visual */}
               {mediaType === MediaType.VIDEO && isPlayingOriginal && (
                 <div className="absolute inset-0 flex items-center justify-center bg-black/10 pointer-events-none">
                    <PlayIcon className="w-12 h-12 text-white opacity-50" />
                 </div>
               )}
            </div>

            {/* Control Deck */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                {/* Play Original */}
                <button 
                  onClick={togglePlayOriginal}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl transition-colors ${isPlayingOriginal ? 'bg-blue-100 text-blue-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  {isPlayingOriginal ? <PauseIcon className="w-8 h-8 mb-2" /> : <PlayIcon className="w-8 h-8 mb-2" />}
                  <span className="text-xs font-bold">Original</span>
                </button>

                {/* Play Reversed */}
                <button 
                  onClick={togglePlayReversed}
                  disabled={!reversedUrl}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl transition-colors ${isPlayingReversed ? 'bg-rose-100 text-rose-600' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  {isPlayingReversed ? <PauseIcon className="w-8 h-8 mb-2" /> : <ArrowPathIcon className="w-8 h-8 mb-2" />}
                  <span className="text-xs font-bold">Play Backwards</span>
                </button>
              </div>

              {/* AI Feature */}
              <div className="border-t border-gray-100 pt-6">
                {!translation ? (
                  <button 
                    onClick={handleTranslate}
                    disabled={isTranslating}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl font-bold shadow-md flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-70"
                  >
                    {isTranslating ? (
                      <span className="animate-pulse">Translating...</span>
                    ) : (
                      <>
                        <SparklesIcon className="w-5 h-5" />
                        What are they saying? (AI)
                      </>
                    )}
                  </button>
                ) : (
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 relative">
                    <div className="absolute -top-3 left-4 bg-indigo-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <SparklesIcon className="w-3 h-3" /> AI Translation
                    </div>
                    <p className="text-indigo-900 italic font-medium mt-2 text-center text-lg">
                      "{translation}"
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button 
                  onClick={handleReset}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={() => setIsShareModalOpen(true)}
                  className="flex-1 py-3 bg-baby-green text-green-800 rounded-xl font-bold shadow-sm hover:bg-green-200 transition-colors flex items-center justify-center gap-2"
                >
                  <ShareIcon className="w-5 h-5" />
                  Share
                </button>
              </div>

            </div>
          </div>
        )}

      </main>

      <AdBanner isPremium={isPremium} onUpgrade={handleUpgrade} />
      
      {/* Share Modal */}
      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        originalBlob={recordingData?.blob || null}
        reversedBlob={reversedBlob}
        mediaType={mediaType}
        translation={translation}
      />

    </div>
  );
};

export default App;
