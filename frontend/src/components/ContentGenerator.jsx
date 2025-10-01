import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import Templates from './Templates';
import ContentHistory from './ContentHistory';
import ShareModal from './ShareModal';


function ContentGenerator() {
  const { user } = useAuth();
  const [showTemplates, setShowTemplates] = useState(false);
  const [formData, setFormData] = useState({
    prompt: '',
    tone: 'professional',
    contentType: 'blog_post',
    length: 500
  });
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usageStats, setUsageStats] = useState(null);
  const [copySuccess, setCopySuccess] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [exportLoading, setExportLoading] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);


  //  export functions for pdf
  const handleExportPDF = async () => {
    setExportLoading('pdf');
    try {
      const response = await axios.post(
        'http://localhost:5000/api/export/pdf',
        {
          content: generatedContent,
          title: `Generated_Content_${new Date().getTime()}`
        },
        { responseType: 'blob' }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Generated_Content_${new Date().getTime()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setCopySuccess('PDF downloaded successfully!');
      setTimeout(() => setCopySuccess(''), 3000);
    } catch (error) {
      console.error('PDF export error:', error);
      setError('Failed to export PDF');
    } finally {
      setExportLoading('');
    }
  };

  //  export functions for pdf
  const handleExportHTML = async () => {
    setExportLoading('html');
    try {
      const response = await axios.post(
        'http://localhost:5000/api/export/html',
        {
          content: generatedContent,
          title: `Generated_Content_${new Date().getTime()}`
        },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Generated_Content_${new Date().getTime()}.html`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setCopySuccess('HTML downloaded successfully!');
      setTimeout(() => setCopySuccess(''), 3000);
    } catch (error) {
      console.error('HTML export error:', error);
      setError('Failed to export HTML');
    } finally {
      setExportLoading('');
    }
  };


  //this function to handle loading history items:
  const handleLoadHistoryItem = (historyItem) => {
    setFormData(prev => ({
      ...prev,
      prompt: historyItem.prompt,
      tone: historyItem.settings?.tone || 'professional',
      length: historyItem.settings?.length || 500,
      contentType: historyItem.settings?.contentType || 'blog_post'
    }));
    setGeneratedContent(historyItem.generatedContent);
    setShowHistory(false);
    setError('');
  };


  //templat handler
  const handleTemplateSelect = (template) => {
    setFormData({
      prompt: template.prompt,
      tone: template.tone,
      contentType: template.contentType,
      length: template.length
    });
    setShowTemplates(false);
  };

  // Content type options
  const contentTypes = [
    { value: 'blog_post', label: 'Blog Post', icon: '📝', description: 'Long-form articles and blog content' },
    { value: 'social_media', label: 'Social Media', icon: '📱', description: 'Posts for Twitter, Facebook, Instagram' },
    { value: 'product_description', label: 'Product Description', icon: '🛍️', description: 'E-commerce product content' },
    { value: 'email', label: 'Email', icon: '✉️', description: 'Newsletters and marketing emails' },
    { value: 'ad_copy', label: 'Ad Copy', icon: '📢', description: 'PPC and social media ads' },
  ];

  // Tone options
  const tones = [
    { value: 'professional', label: 'Professional', description: 'Formal and business-appropriate' },
    { value: 'casual', label: 'Casual', description: 'Conversational and friendly' },
    { value: 'enthusiastic', label: 'Enthusiastic', description: 'Energetic and excited' },
    { value: 'authoritative', label: 'Authoritative', description: 'Expert and confident' },
    { value: 'friendly', label: 'Friendly', description: 'Warm and approachable' },
  ];

  useEffect(() => {
    fetchUsageStats();
  }, []);

  const fetchUsageStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/generate/usage');
      setUsageStats(response.data);
    } catch (error) {
      console.error('Error fetching usage stats:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentTypeSelect = (type) => {
    setFormData(prev => ({
      ...prev,
      contentType: type
    }));
  };

  const handleToneSelect = (tone) => {
    setFormData(prev => ({
      ...prev,
      tone
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setGeneratedContent('');
    setCopySuccess('');

    if (!formData.prompt.trim()) {
      setError('Please enter a prompt');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/generate/content', formData);
      setGeneratedContent(response.data.content);
      setUsageStats(prev => ({
        ...prev,
        wordsUsed: response.data.wordsUsed,
        wordsRemaining: response.data.wordsRemaining
      }));
    } catch (error) {
      console.error('Generation error:', error);
      setError(error.response?.data?.message || 'Failed to generate content. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedContent);
      setCopySuccess('Copied to clipboard!');
      setTimeout(() => setCopySuccess(''), 3000);
    } catch (err) {
      setCopySuccess('Failed to copy');
    }
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `generated-content-${new Date().getTime()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleClear = () => {
    setFormData({
      prompt: '',
      tone: 'professional',
      contentType: 'blog_post',
      length: 500
    });
    setGeneratedContent('');
    setError('');
    setCopySuccess('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/*  Header with Templates Toggle */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Content Generator</h1>
            <p className="mt-2 text-gray-600">
              Create amazing AI-powered content in seconds
            </p>
          </div>
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="bg-white hover:bg-gray-700 hover:text-white text-gray-700 font-medium py-2 px-4 border border-gray-300 rounded-lg transition duration-200"
          >
            {showTemplates ? 'Hide Templates' : 'Browse Templates'}
          </button>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="bg-gray-700 hover:bg-white hover:text-gray-700 text-white font-medium my-2 py-1 px-4 rounded-lg transition duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
        >
          <span className="text-lg">🕒</span>
          <span className="font-semibold">
            {showHistory ? 'Hide History' : 'History'}
          </span>
        </button>

        {/* Templates Section */}
        {showTemplates && (
          <div className="mb-8">
            <Templates onTemplateSelect={handleTemplateSelect} />
          </div>
        )}

        {/* History Section */}
        {showHistory && (
          <div className="mb-8">
            <ContentHistory onLoadHistoryItem={handleLoadHistoryItem} />
          </div>
        )}


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Input Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prompt Input */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  What would you like to create?
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Describe your content in detail for best results
                </p>
              </div>
              <div className="p-6">
                <textarea
                  name="prompt"
                  value={formData.prompt}
                  onChange={handleInputChange}
                  placeholder="Example: Write a blog post about the benefits of renewable energy for small businesses..."
                  className="w-full h-32 px-3 py-2 text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  disabled={loading}
                />
                <div className="mt-2 text-sm text-gray-500">
                  {formData.prompt.length}/1000 characters
                </div>
              </div>
            </div>

            {/* Content Type Selection */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Content Type
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Choose the type of content you want to generate
                </p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {contentTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => handleContentTypeSelect(type.value)}
                      className={`p-4 border-2 rounded-lg text-left transition duration-200 ${formData.contentType === type.value
                        ? 'border-primary bg-primary bg-opacity-5'
                        : 'border-gray-200 hover:border-gray-300'
                        }`}
                      disabled={loading}
                    >
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">{type.icon}</span>
                        <div>
                          <div className="font-medium text-gray-900">{type.label}</div>
                          <div className="text-sm text-gray-500">{type.description}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tone and Length Settings */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Settings
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Customize the tone and length of your content
                </p>
              </div>
              <div className="p-6 space-y-6">
                {/* Tone Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tone
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {tones.map((tone) => (
                      <button
                        key={tone.value}
                        onClick={() => handleToneSelect(tone.value)}
                        className={`p-3 cursor-pointer border rounded-lg text-center transition duration-200 ${formData.tone === tone.value
                          ? 'border-primary bg-gray-500 text-white'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        disabled={loading}
                      >
                        <div className="text-sm font-medium">{tone.label}</div>
                        <div className="text-xs opacity-75 mt-1">{tone.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Length Slider */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Length: {formData.length} words
                  </label>
                  <input
                    type="range"
                    name="length"
                    min="100"
                    max="2000"
                    step="100"
                    value={formData.length}
                    onChange={handleInputChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                    disabled={loading}
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Short (100)</span>
                    <span>Medium (500)</span>
                    <span>Long (1000+)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-6">
                <button
                  onClick={handleGenerate}
                  disabled={loading || !formData.prompt.trim()}
                  className="w-full border bg-white hover:bg-gray-700 hover:text-white text-gray-700 font-medium py-3 px-4 cursor-pointer rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Generating Content...
                    </>
                  ) : (
                    'Generate Content'
                  )}
                </button>

                {usageStats && (
                  <div className="mt-4 text-center text-sm text-gray-900">
                    This will use approximately {formData.length} words from your quota
                    ({usageStats.wordsRemaining.toLocaleString()} words remaining)
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Preview & Results */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg overflow-hidden sticky top-8">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Generated Content
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your AI-generated content will appear here
                </p>
              </div>

              <div className="p-6">
                {generatedContent ? (
                  <div className="space-y-4">
                    {/* Content Display */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                      <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                        {generatedContent}
                      </pre>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                      <button
                        onClick={handleCopyToClipboard}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                      >
                        📋 Copy
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center"
                      >
                        💾 Download
                      </button>
                    </div>
                    <div className="flex space-x-3 mt-3">
                      <button
                        onClick={() => setShowShareModal(true)}
                        disabled={!generatedContent}
                        className="flex-1 bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center disabled:opacity-50"
                      >
                        🔗 Share
                      </button>
                    </div>
                    <div className="flex space-x-3 mt-3">
                      <button
                        onClick={handleExportPDF}
                        disabled={exportLoading === 'pdf'}
                        className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center disabled:opacity-50"
                      >
                        {exportLoading === 'pdf' ? 'Generating...' : '📄 PDF'}
                      </button>
                      <button
                        onClick={handleExportHTML}
                        disabled={exportLoading === 'html'}
                        className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center disabled:opacity-50"
                      >
                        {exportLoading === 'html' ? 'Generating...' : '🌐 HTML'}
                      </button>
                    </div>

                    {copySuccess && (
                      <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-2 rounded text-sm text-center">
                        {copySuccess}
                      </div>
                    )}

                    {/* Regenerate Button */}
                    <button
                      onClick={handleGenerate}
                      disabled={loading}
                      className="w-full bg-primary hover:bg-secondary text-white font-medium py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50"
                    >
                      🔄 Regenerate
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4">✨</div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      No content generated yet
                    </h4>
                    <p className="text-gray-500 text-sm">
                      Fill out the form and click "Generate Content" to create your first piece of AI-powered content.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Usage Stats */}
            {usageStats && (
              <div className="mt-6 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Your Usage
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Words Used</span>
                        <span className="font-medium">{usageStats.wordsUsed.toLocaleString()}</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary rounded-full h-2 transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (usageStats.wordsUsed / usageStats.wordsLimit) * 100)}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Words Remaining</span>
                        <span className="font-medium text-success">{usageStats.wordsRemaining.toLocaleString()}</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-success rounded-full h-2 transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (usageStats.wordsRemaining / usageStats.wordsLimit) * 100)}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Plan</span>
                        <span className="text-sm font-medium text-accent capitalize">{usageStats.subscription}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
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
      <ShareModal
        content={generatedContent}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
      />
    </div >

  );
}

export default ContentGenerator;