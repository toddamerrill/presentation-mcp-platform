import { Redis } from 'ioredis';

export class RateLimiter {
  constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
    this.windowMs = 60 * 1000; // 1 minute
    this.maxRequests = 100;
  }
  
  async checkLimit(userId) {
    const key = `rate_limit:${userId}`;
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    // Remove old entries
    await this.redis.zremrangebyscore(key, '-inf', windowStart);
    
    // Count requests in window
    const count = await this.redis.zcard(key);
    
    if (count >= this.maxRequests) {
      return false;
    }
    
    // Add current request
    await this.redis.zadd(key, now, `${now}-${Math.random()}`);
    await this.redis.expire(key, Math.ceil(this.windowMs / 1000));
    
    return true;
  }
}
