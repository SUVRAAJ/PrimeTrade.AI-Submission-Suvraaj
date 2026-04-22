const { getRedisClient } = require('../config/redis');

// Cache GET responses in Redis
const cache = (ttl) => async (req, res, next) => {
  const client = getRedisClient();

  // Skip cache if Redis is unavailable
  if (!client || client.status !== 'ready') return next();

  const key = `cache:${req.user?.id}:${req.originalUrl}`;

  try {
    const cached = await client.get(key);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    // Override res.json to store response in cache
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        client.setex(key, ttl || parseInt(process.env.CACHE_TTL) || 300, JSON.stringify(body));
      }
      return originalJson(body);
    };

    next();
  } catch {
    next(); // Cache errors should never block the request
  }
};

// Invalidate all cache entries for a user
const invalidateUserCache = async (userId) => {
  const client = getRedisClient();
  if (!client || client.status !== 'ready') return;

  try {
    const keys = await client.keys(`cache:${userId}:*`);
    if (keys.length > 0) await client.del(...keys);
  } catch {
    // Silently fail — cache invalidation is best-effort
  }
};

module.exports = { cache, invalidateUserCache };