import CryptoJS from 'crypto-js';

const API_CONFIG = {
  baseUrl: '/api/game',
  sn: 'tnv',
  secret: 'VJ3Z394e88U8Gz9wa64sMlW8871m481o'
};

export const apiCall = async (action: string, payload: any) => {
  console.log('📤 API Request:', { action, payload });
  
  try {
    // สร้าง random string (16-32 ตัวอักษรตัวเล็ก + ตัวเลข)
    const random = Math.random().toString(36).substring(2, 18); // 16 ตัว
    
    // 🔥 Signature ที่ถูกต้อง: md5(random + sn + secretKey)
    const signStr = `${random}${API_CONFIG.sn}${API_CONFIG.secret}`;
    const sign = CryptoJS.MD5(signStr).toString();
    
    console.log('🔐 Auth:', { 
      sn: API_CONFIG.sn, 
      random, 
      sign: sign.substring(0, 10) + '...'
    });
    
    const res = await fetch(`${API_CONFIG.baseUrl}/${action}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'sn': API_CONFIG.sn,
        'random': random,
        'sign': sign
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('❌ HTTP Error:', res.status, errorText);
      return { code: -1, msg: `HTTP ${res.status}`, data: null };
    }

    const data = await res.json();
    console.log('📥 API Response:', { action, code: data.code, msg: data.msg, hasData: !!data.data });
    
    return data;
  } catch (error) {
    console.error('❌ API Error:', error);
    return { code: -1, msg: error instanceof Error ? error.message : 'Network error', data: null };
  }
};