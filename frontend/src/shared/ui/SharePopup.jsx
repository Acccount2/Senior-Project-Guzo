import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Share2 } from 'lucide-react';

const SharePopup = ({ isOpen, onClose, shareData }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleCopy = async () => {
    const textToCopy = `${shareData.text}\n\n🔗 ${shareData.url}`;
    
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        onClose();
      } catch (err) {
        if (err.name !== 'AbortError') {
          handleCopy();
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-md transform rounded-2xl bg-white shadow-2xl transition-all">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
            <div className="flex items-center">
              <div className="rounded-full bg-primary-100 p-2 mr-3">
                <Share2 className="h-5 w-5 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-900">Share</h3>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {/* Preview Card */}
            <div className="rounded-xl border-2 border-neutral-100 bg-gradient-to-br from-neutral-50 to-white p-4 mb-6">
              <p className="text-sm text-neutral-600 mb-3 leading-relaxed">
                {shareData.text}
              </p>
              <div className="flex items-center text-xs text-neutral-500 bg-neutral-100 rounded-lg px-3 py-2">
                <div className="w-2 h-2 bg-primary-400 rounded-full mr-2 animate-pulse"></div>
                <span className="font-mono truncate">{shareData.url}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {navigator.share && (
                <button
                  onClick={handleNativeShare}
                  className="w-full flex items-center justify-center px-4 py-3 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-medium rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share via Apps
                </button>
              )}
              
              <button
                onClick={handleCopy}
                disabled={copied}
                className={`w-full flex items-center justify-center px-4 py-3 font-medium rounded-xl transition-all duration-200 ${
                  copied
                    ? 'bg-success-100 text-success-700 cursor-default'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:scale-105 active:scale-95'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied to Clipboard!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy to Clipboard
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-neutral-100 px-6 py-4">
            <p className="text-xs text-neutral-500 text-center">
              Share this amazing destination with your friends and family! ✈️
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharePopup;
