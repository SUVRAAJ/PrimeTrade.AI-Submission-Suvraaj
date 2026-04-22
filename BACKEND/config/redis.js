const Redis = require('ioredis');
let redisClient= null
const connectRedis = () => {
  const client = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    // Retry strategy — fail fast in dev if Redis is unavailable
    retryStrategy: (times) => {
      if (times > 3) return null; // Stop retrying
      return Math.min(times * 100, 3000);
    },
    lazyConnect: true,
  });
 
  client.on('connect', () => console.log('Redis Connected'));
  client.on('error', (err) => {
    console.warn(`Redis unavailable: ${err.message}. Caching disabled.`);
    redisClient = null;
  });
  
  //connection established and catching error
  client.connect().catch(() => {
    console.warn('Redis connection failed. Running without cache.');
    redisClient = null;
  });
 
  return client;
};
 
const getRedisClient = () => redisClient;
 
const initRedis = () => {
  redisClient = connectRedis();
  return redisClient;
};
 
module.exports = { initRedis, getRedisClient };
