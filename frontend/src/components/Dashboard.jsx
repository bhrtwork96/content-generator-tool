import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Dashboard() {
  const [usageStats, setUsageStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentHistory, setRecentHistory] = useState([]);
  const [sharedContent, setSharedContent] = useState([]);
  useEffect(() => {
    fetchRecentHistory();
    fetchSharedContent();
  }, []);

  useEffect(() => {
    fetchUsageStats();
  }, []);

  const fetchRecentHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/history?page=1&limit=5');
      setRecentHistory(response.data.history);
    } catch (error) {
      console.error('Error fetching recent history:', error);
    }
  };

  const fetchSharedContent = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/share/shared-with-me');
      setSharedContent(response.data.sharedContent);
    } catch (error) {
      console.error('Error fetching shared content:', error);
    }
  };

  const fetchUsageStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/generate/usage');
      setUsageStats(response.data);
    } catch (error) {
      setError('Failed to load usage statistics');
      console.error('Error fetching usage stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePercentage = (used, total) => {
    return total > 0 ? Math.min(100, (used / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back! 👋</h1>
          <p className="mt-2 text-gray-600">
            Ready to create amazing content? Start generating below.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Generate Content Card */}
          <Link
            to="/generate"
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition duration-200"
          >
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-primary bg-opacity-10 rounded-md p-3">
                  <div className="w-6 h-6 bg-primary rounded-sm"></div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Generate Content</h3>
                  <p className="text-sm text-gray-500">Create new AI-powered content</p>
                </div>
              </div>
            </div>
          </Link>

          {/* Usage Stats Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-success bg-opacity-10 rounded-md p-3">
                  <div className="w-6 h-6 bg-success rounded-sm"></div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Usage</h3>
                  <p className="text-sm text-gray-500">Your content generation stats</p>
                </div>
              </div>
            </div>
          </div>

          {/* Templates Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-accent bg-opacity-10 rounded-md p-3">
                  <div className="w-6 h-6 bg-accent rounded-sm"></div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Templates</h3>
                  <p className="text-sm text-gray-500">Browse content templates</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Recent Activity */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Recent Generations
              </h3>
            </div>
            <div className="p-6">
              {recentHistory.length > 0 ? (
                <div className="space-y-4">
                  {recentHistory.map((item) => (
                    <div key={item._id} className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {item.prompt.substring(0, 60)}...
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(item.createdAt).toLocaleDateString()} • {item.wordCount} words
                        </p>
                      </div>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded capitalize">
                        {item.settings?.tone}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No recent generations</p>
              )}
            </div>
          </div>

          {/* Shared Content */}
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Shared Content
              </h3>
            </div>
            <div className="p-6">
              {sharedContent.length > 0 ? (
                <div className="space-y-4">
                  {sharedContent.slice(0, 5).map((item) => (
                    <div key={item._id} className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          By {item.createdBy?.username}
                        </p>
                      </div>
                      <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">
                        Shared
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No shared content</p>
              )}
            </div>
          </div>
        </div>

        {/* Usage Statistics */}
        {usageStats && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Usage Statistics
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Your current usage and limits
              </p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* Words Used */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Words Used</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {usageStats.wordsUsed.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary rounded-full h-2 transition-all duration-500"
                        style={{
                          width: `${calculatePercentage(usageStats.wordsUsed, usageStats.wordsLimit)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Words Remaining */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Words Remaining</span>
                    <span className="text-2xl font-bold text-success">
                      {usageStats.wordsRemaining.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-success rounded-full h-2 transition-all duration-500"
                        style={{
                          width: `${calculatePercentage(usageStats.wordsRemaining, usageStats.wordsLimit)}%`
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Total Limit */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Total Limit</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {usageStats.wordsLimit.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    Monthly word allowance
                  </div>
                </div>

                {/* Plan Type */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-500">Current Plan</span>
                    <span className="text-lg font-bold text-accent capitalize">
                      {usageStats.subscription}
                    </span>
                  </div>
                  <div className="mt-2">
                    <button className="text-sm text-primary hover:text-secondary font-medium">
                      Upgrade Plan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity Placeholder */}
        <div className="mt-8 bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Quick Start
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started with these content types
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: 'Blog Posts', description: 'Long-form articles and blog content', icon: '📝' },
                { name: 'Social Media', description: 'Posts for Twitter, Facebook, Instagram', icon: '📱' },
                { name: 'Product Descriptions', description: 'E-commerce product content', icon: '🛍️' },
                { name: 'Email Campaigns', description: 'Newsletters and marketing emails', icon: '✉️' },
                { name: 'Ad Copy', description: 'PPC and social media ads', icon: '📢' },
                { name: 'Video Scripts', description: 'YouTube and TikTok scripts', icon: '🎥' },
              ].map((item, index) => (
                <Link
                  key={index}
                  to="/generate"
                  className="block p-4 border border-gray-200 rounded-lg hover:border-primary hover:shadow-md transition duration-200"
                >
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">{item.icon}</span>
                    <div>
                      <h4 className="font-medium text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-red-400">⚠️</span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-1 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;