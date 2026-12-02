const cache = new Map();

export default function cacheMiddleware(req, res, next) {

  // Cache GET requests only. Never cache POST, PUT or DELETE.
  if (req.method !== 'GET') {
    return next();
  }

  const key = req.originalUrl;

  if (cache.has(key)) {
    res.set('X-Cache', 'HIT');
    return res.json(cache.get(key));
  }

  const originalJson = res.json.bind(res);

  res.json = (data) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      cache.set(key, data);
    }

    res.set('X-Cache', 'MISS');
    return originalJson(data);
  };

  next();
}