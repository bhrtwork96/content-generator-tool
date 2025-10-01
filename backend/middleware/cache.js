const cache = new Map();

export const cacheMiddleware = (duration = 300) => { // 5 minutes default
  return (req, res, next) => {
    const key = req.originalUrl;
    
    if (req.method !== 'GET') {
      return next();
    }

    const cached = cache.get(key);
    if (cached && Date.now() - cached.timestamp < duration * 1000) {
      console.log('Cache hit for:', key);
      return res.json(cached.data);
    }

    // Override res.json to cache the response
    const originalJson = res.json;
    res.json = function(data) {
      cache.set(key, {
        data,
        timestamp: Date.now()
      });
      originalJson.call(this, data);
    };

    next();
  };
};