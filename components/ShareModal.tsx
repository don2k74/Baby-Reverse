
import React, { useState, useEffect } from 'react';
import { MediaType, ShareVersion } from '../types';
import { XMarkIcon, ArrowDownTrayIcon, ShareIcon, ClipboardIcon, CheckIcon, SparklesIcon } from '@heroicons/react/24/solid';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalBlob: Blob | null;
  reversedBlob: Blob | null;
  mediaType: MediaType;
  translation: string | null;
}

// Simple SVG Icons for platforms to avoid heavy icon libraries
const FacebookIcon = () => (
  <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
);
const TwitterIcon = () => (
  <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
);
const InstagramIcon = () => (
  <svg className="w-6 h-6 text-pink-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.36-.2 6.78-2.618 6.98-6.98.058-1.28.072-1.689.072-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.98-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
);
const WhatsAppIcon = () => (
  <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.891-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
);

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  originalBlob,
  reversedBlob,
  mediaType,
  translation
}) => {
  const [version, setVersion] = useState<ShareVersion>('reversed');
  const [caption, setCaption] = useState('');
  const [copied, setCopied] = useState(false);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      const baseCaption = "Listen to my baby's babbling backwards! #BabyTalk #ReversedAudio";
      const fullCaption = translation 
        ? `My baby said: "${translation}" 👶✨\n\n${baseCaption}`
        : baseCaption;
      setCaption(fullCaption);
      setVersion('reversed');
    }
  }, [isOpen, translation]);

  if (!isOpen) return null;

  const handleNativeShare = async (overrideVersion?: ShareVersion) => {
    // Determine which version to share: override takes precedence, then current state
    const targetVersion = overrideVersion || version;
    const blobToShare = targetVersion === 'reversed' ? reversedBlob : originalBlob;
    
    if (!blobToShare) return;

    const ext = mediaType === MediaType.VIDEO ? 'mp4' : 'wav';
    const filename = `baby_${targetVersion}_${Date.now()}.${ext}`;
    const file = new File([blobToShare], filename, { type: blobToShare.type });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Baby Reverse Message',
          text: caption,
          files: [file],
        });
      } catch (error) {
        console.log('Share cancelled', error);
      }
    } else {
      // Fallback for desktop
      handleDownload(targetVersion);
      copyCaption();
      alert(`Shared to clipboard! ${targetVersion} file downloaded.`);
    }
  };

  // This function handles the platform button click
  const handlePlatformShare = (platform: string) => {
    // 1. Copy caption first (most apps don't read it from intent with files)
    copyCaption();
    // 2. Trigger native share which shows the app picker using the SELECTED version
    handleNativeShare();
  };

  const handleDownload = (overrideVersion?: ShareVersion) => {
    // Handle if passed as event object or explicitly string
    const targetVersion = (typeof overrideVersion === 'string') ? overrideVersion : version;
    const blobToShare = targetVersion === 'reversed' ? reversedBlob : originalBlob;
    
    if (!blobToShare) return;

    const url = URL.createObjectURL(blobToShare);
    const a = document.createElement('a');
    a.href = url;
    a.download = `baby_${targetVersion}_recording.${mediaType === MediaType.VIDEO ? 'mp4' : 'wav'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyCaption = () => {
    navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeTabClass = "bg-baby-blue text-blue-900 shadow-sm ring-2 ring-blue-200";
  const inactiveTabClass = "bg-gray-100 text-gray-500 hover:bg-gray-200";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
          <h2 className="text-xl font-display font-bold text-gray-800">Share Recording</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <XMarkIcon className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          
          {/* 1. Select Version */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">
              1. Select Version to Share
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setVersion('reversed')}
                className={`p-3 rounded-xl text-sm font-bold transition-all flex flex-col items-center gap-2 ${version === 'reversed' ? activeTabClass : inactiveTabClass}`}
              >
                <span>Reversed (Funny)</span>
                {version === 'reversed' && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
              </button>
              <button
                onClick={() => setVersion('original')}
                className={`p-3 rounded-xl text-sm font-bold transition-all flex flex-col items-center gap-2 ${version === 'original' ? activeTabClass : inactiveTabClass}`}
              >
                <span>Original</span>
                {version === 'original' && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
              </button>
            </div>
          </div>

          {/* 2. Caption */}
          <div className="mb-6">
             <div className="flex justify-between items-end mb-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide">
                2. Suggested Caption
              </label>
              <button 
                onClick={copyCaption}
                className="text-xs text-blue-500 font-bold flex items-center gap-1 hover:text-blue-600"
              >
                {copied ? <CheckIcon className="w-3 h-3" /> : <ClipboardIcon className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
             </div>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 focus:ring-2 focus:ring-baby-blue focus:border-baby-blue outline-none resize-none h-24"
            />
          </div>

          {/* 3. Actions */}
          <div className="space-y-4">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
              3. Share
            </label>
            
            {/* Primary CTA: Share Reversed */}
            <button
              onClick={() => handleNativeShare('reversed')}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:from-indigo-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 transform active:scale-95"
            >
              <SparklesIcon className="w-5 h-5" />
              Share Reversed {mediaType === MediaType.VIDEO ? 'Video' : 'Audio'}
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-300 text-xs font-bold">OR</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            {/* Platform Grid */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              <button onClick={() => handlePlatformShare('facebook')} className="bg-blue-50 hover:bg-blue-100 p-3 rounded-xl flex flex-col items-center gap-1 transition-colors group">
                <div className="bg-white p-2 rounded-full shadow-sm group-active:scale-95 transition-transform">
                  <FacebookIcon />
                </div>
                <span className="text-[10px] font-bold text-gray-600">Facebook</span>
              </button>
              <button onClick={() => handlePlatformShare('instagram')} className="bg-pink-50 hover:bg-pink-100 p-3 rounded-xl flex flex-col items-center gap-1 transition-colors group">
                <div className="bg-white p-2 rounded-full shadow-sm group-active:scale-95 transition-transform">
                  <InstagramIcon />
                </div>
                <span className="text-[10px] font-bold text-gray-600">Instagram</span>
              </button>
              <button onClick={() => handlePlatformShare('twitter')} className="bg-gray-50 hover:bg-gray-100 p-3 rounded-xl flex flex-col items-center gap-1 transition-colors group">
                <div className="bg-white p-2 rounded-full shadow-sm group-active:scale-95 transition-transform">
                  <TwitterIcon />
                </div>
                <span className="text-[10px] font-bold text-gray-600">Twitter/X</span>
              </button>
              <button onClick={() => handlePlatformShare('whatsapp')} className="bg-green-50 hover:bg-green-100 p-3 rounded-xl flex flex-col items-center gap-1 transition-colors group">
                <div className="bg-white p-2 rounded-full shadow-sm group-active:scale-95 transition-transform">
                  <WhatsAppIcon />
                </div>
                <span className="text-[10px] font-bold text-gray-600">WhatsApp</span>
              </button>
            </div>

            <button
              onClick={() => handleNativeShare()}
              className="w-full bg-baby-dark text-white py-3 rounded-xl font-bold shadow-md flex items-center justify-center gap-2 hover:bg-gray-800 transition-all active:scale-95"
            >
              <ShareIcon className="w-5 h-5" />
              Share Selected
            </button>

            {/* Explicit Download Section */}
            <div className="pt-4 border-t border-gray-100 mt-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 text-center">Save to Device</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleDownload('original')}
                  className="px-3 py-3 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-gray-200"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  Download Original
                </button>
                <button
                  onClick={() => handleDownload('reversed')}
                  className="px-3 py-3 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-gray-200"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  Download Reversed
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
