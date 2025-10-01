import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import axios from 'axios';

function Templates({ onTemplateSelect }) {
  const [templates, setTemplates] = useLocalStorage('cachedTemplates', []);
  const [lastFetchTime, setLastFetchTime] = useLocalStorage('templatesLastFetch', 0);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      // Cache for 5 minutes
      const isCacheValid = Date.now() - lastFetchTime < 5 * 60 * 1000;
      console.log(lastFetchTime)

      if (templates.length > 0 && isCacheValid) {
        console.log('Using cached templates');
        return;
      }
      const response = await axios.get('http://localhost:5000/api/templates');
      setTemplates(response.data.templates);
      setLastFetchTime(Date.now());

      // Extract unique categories
      const uniqueCategories = ['all', ...new Set(response.data.templates.map(t => t.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = async (template) => {
    try {
      const response = await axios.post(`http://localhost:5000/api/templates/${template._id}/use`);
      onTemplateSelect(response.data.template);
    } catch (error) {
      console.error('Error using template:', error);
    }
  };

  const filteredTemplates = selectedCategory === 'all'
    ? templates
    : templates.filter(t => t.category === selectedCategory);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Category Filter */}
      <div className="border-b border-gray-200">
        <div className="px-6 py-4">
          <h3 className="text-lg font-medium text-gray-900">Content Templates</h3>
          <p className="text-sm text-gray-500 mt-1">
            Choose from professionally designed templates
          </p>
        </div>

        <div className="px-6 pb-4">
          <div className="flex space-x-2 overflow-x-auto">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${selectedCategory === category
                  ? 'bg-gray-700 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {category === 'all' ? 'All Templates' : category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <div
              key={template._id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-medium text-gray-900">{template.name}</h4>
                  <p className="text-sm text-gray-500 mt-1">{template.description}</p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {template.usageCount} uses
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <span className="w-20">Tone:</span>
                  <span className="capitalize">{template.tone}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="w-20">Length:</span>
                  <span>{template.length} words</span>
                </div>
              </div>

              <button
                onClick={() => handleUseTemplate(template)}
                className="w-full bg-gray-800 hover:bg-secondary  text-white font-medium py-2 px-4 rounded transition duration-200"
              >
                Use Template
              </button>
            </div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📝</div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No templates found</h4>
            <p className="text-gray-500">
              No templates available for the selected category.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Templates;