import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

function SharedContentView() {
  const { shareId } = useParams();
  const [sharedContent, setSharedContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // In a real app, this would fetch from backend API
    // For demo, we're using localStorage
    try {
      const stored = localStorage.getItem(`shared-${shareId}`);
      if (stored) {
        setSharedContent(JSON.parse(stored));
      } else {
        setError('Shared content not found or expired');
      }
    } catch (err) {
      setError('Error loading shared content');
    } finally {
      setLoading(false);
    }
  }, [shareId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading shared content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Content Not Found</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            to="/"
            className="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg font-medium"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {sharedContent.title}
                </h1>
                <p className="text-purple-200 text-sm mt-1">
                  Shared on {new Date(sharedContent.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-white text-sm bg-black bg-opacity-20 px-3 py-1 rounded-full">
                🔗 Shared
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap text-gray-700 font-sans text-lg leading-relaxed">
                {sharedContent.content}
              </pre>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Shared via CodeCanvas AI Content Generator</span>
              <Link
                to="/"
                className="text-primary hover:text-secondary font-medium"
              >
                Create your own content →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SharedContentView;