import React, { useEffect } from 'react';

interface AdBannerProps {
  isPremium: boolean;
  onUpgrade: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({ isPremium, onUpgrade }) => {
  useEffect(() => {
    // We run this to "fill" the ad slot.
    if (!isPremium) {
      // Wrap in timeout to ensure DOM element is rendered and has width before AdSense tries to calculate size.
      // This fixes the "No slot size for availableWidth=0" error.
      const timer = setTimeout(() => {
        try {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (err) {
          console.error("AdSense error:", err);
        }
      }, 1000); // 1 second delay to ensure layout stability

      return () => clearTimeout(timer);
    }
  }, [isPremium]);

  if (isPremium) return null;

  return (
    <div className="w-full bg-gray-50 border-t border-gray-200 fixed bottom-0 left-0 right-0 flex flex-col items-center z-50 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
      
      {/* Upgrade Nudge */}
      <div className="w-full bg-baby-blue/30 py-1 px-4 flex justify-between items-center">
        <span className="text-[10px] font-bold text-baby-dark opacity-60">ADVERTISEMENT</span>
        <button 
          onClick={onUpgrade}
          className="text-[10px] font-bold text-blue-600 hover:text-blue-800 hover:underline"
        >
          Remove ads ($2.99)
        </button>
      </div>

      {/* Ad Container 
          NOTE: Removed 'flex' class. AdSense needs a block container to calculate width correctly.
          Added 'mx-auto' to center it.
      */}
      <div className="w-full max-w-[320px] min-h-[60px] my-2 mx-auto overflow-hidden bg-white border border-gray-200 rounded-md relative text-center">
        
        {/* 1. External AdSense Script */}
        <script 
          async 
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1909087601343978"
          crossOrigin="anonymous"
        />

        {/* 2. The Ad Slot 
            Added width: '100%' to explicit style to ensure it takes up space.
        */}
        {/* BabyReverse_Home_BottomBanner */}
        <ins 
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client="ca-pub-1909087601343978"
          data-ad-slot="3318802632"
          data-ad-format="auto"
          data-full-width-responsive="true"
        />

        {/* Fallback placeholder */}
        <div className="absolute inset-0 flex flex-col items-center justify-center -z-10 pointer-events-none">
          <p className="text-xs text-gray-300 font-bold tracking-widest uppercase">Loading Ad...</p>
        </div>

      </div>
    </div>
  );
};