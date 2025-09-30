import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ContentHistory({ onLoadHistoryItem }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchHistory();
  }, [currentPage]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/history?page=${currentPage}&limit=10`);
      setHistory(response.data.history);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      setError('Failed to load history');
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this history item?')) {
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`);
      // Remove from local state
      setHistory(prev => prev.filter(item => item._id !== id));
    } catch (error) {
      setError('Failed to delete history item');
      console.error('Error deleting history:', error);
    }
  };

  const handleLoadItem = (item) => {
    if (onLoadHistoryItem) {
      onLoadHistoryItem({
        prompt: item.prompt,
        generatedContent: item.generatedContent,
        settings: item.settings
      });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading && history.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Content History
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Your previously generated content
          </p>
        </div>
        <div className="p-6">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Content History
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your previously generated content
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded text-sm font-medium"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-sm">
            {error}
          </div>
        )}

        {history.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📝</div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No history yet</h4>
            <p className="text-gray-500">
              Your generated content will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-200"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm mb-1">
                      {truncateText(item.prompt, 60)}
                    </h4>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span className="capitalize">{item.settings?.tone || 'professional'}</span>
                      <span>•</span>
                      <span>{item.settings?.length || 500} words</span>
                      <span>•</span>
                      <span>{formatDate(item.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-500 hover:text-red-700 ml-2 cursor-pointer"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>

                <div className="bg-gray-50 rounded p-3 mb-3">
                  <p className="text-sm text-gray-700">
                    {truncateText(item.generatedContent)}
                  </p>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => handleLoadItem(item)}
                    className="justify-self-center cursor-pointer bg-gray-700 hover:bg-secondary text-white text-sm font-medium py-2 px-3 rounded transition duration-200 w-52"
                  >
                    Load & Regenerate
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(item.generatedContent)}
                    className="bg-gray-100 cursor-copy hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 px-3 rounded transition duration-200"
                    title="Copy to clipboard"
                  >
                    📋
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-between items-center">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <span className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ContentHistory;