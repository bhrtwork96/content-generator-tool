import React, { useState } from 'react';
import axios from 'axios';

function ShareModal({ content, isOpen, onClose }) {
  const [shareUrl, setShareUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (!content) return;
    
    setLoading(true);
    try {
      // For now, we'll create a simple shareable text
      // In a real app, this would save to database and generate a unique URL
      const uniqueId = Math.random().toString(36).substring(2, 10);
      const shareableContent = {
        id: uniqueId,
        content: content,
        createdAt: new Date().toISOString(),
        title: `Shared Content ${new Date().toLocaleDateString()}`
      };
      
      // Store in localStorage for demo (in real app, this goes to backend)
      localStorage.setItem(`shared-${uniqueId}`, JSON.stringify(shareableContent));
      
      // Create shareable URL
      const url = `${window.location.origin}/shared/${uniqueId}`;
      setShareUrl(url);
      
    } catch (error) {
      console.error('Share error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Share Content</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Create a shareable link that others can view.
          </p>

          {!shareUrl ? (
            <button
              onClick={handleShare}
              disabled={loading || !content}
              className="w-full bg-primary hover:bg-secondary text-white font-medium py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                  Creating Share Link...
                </>
              ) : (
                'Create Share Link'
              )}
            </button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm bg-gray-50"
                />
                <button
                  onClick={handleCopyLink}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Anyone with this link can view the content
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <div className="flex items-start">
              <span className="text-blue-500 mr-2">💡</span>
              <div className="text-sm text-blue-700">
                <strong>How it works:</strong> This creates a public link that anyone can view. Perfect for sharing with clients or team members.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShareModal;