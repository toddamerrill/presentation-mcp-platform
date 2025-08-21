import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Redis } from 'ioredis';

export class OAuth2Manager {
  constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
  }
  
  async generateDeviceCode(clientId) {
    const deviceCode = crypto.randomBytes(32).toString('hex');
    const userCode = this.generateUserCode();
    
    await this.redis.setex(
      `device:${deviceCode}`,
      600, // 10 minutes
      JSON.stringify({
        client_id: clientId,
        user_code: userCode,
        status: 'pending'
      })
    );
    
    await this.redis.setex(
      `user_code:${userCode}`,
      600,
      deviceCode
    );
    
    return { device_code: deviceCode, user_code: userCode };
  }
  
  generateUserCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      if (i === 4) code += '-';
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }
  
  async validateToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded;
    } catch (error) {
      return null;
    }
  }
  
  async exchangeDeviceCode(deviceCode) {
    const data = await this.redis.get(`device:${deviceCode}`);
    if (!data) return null;
    
    const deviceData = JSON.parse(data);
    if (deviceData.status !== 'authorized') return null;
    
    // Generate tokens
    const accessToken = jwt.sign(
      { 
        user_id: deviceData.user_id,
        client_id: deviceData.client_id,
        scope: 'presentation infographic'
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    const refreshToken = crypto.randomBytes(32).toString('hex');
    
    // Store refresh token
    await this.redis.setex(
      `refresh:${refreshToken}`,
      30 * 24 * 60 * 60, // 30 days
      JSON.stringify({
        user_id: deviceData.user_id,
        client_id: deviceData.client_id
      })
    );
    
    // Clean up device code
    await this.redis.del(`device:${deviceCode}`);
    
    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 86400,
      refresh_token: refreshToken
    };
  }
}
