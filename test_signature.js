const CryptoJS = require('crypto-js');

const sn = 'tnv';
const secret = 'VJ3Z394e88U8Gz9wa64sMlW8871m481o';
const timestamp = Date.now().toString();
const random = 'test123';
const payload = {"playerId":"sakkkon","currency":"CNY"};
const payloadStr = JSON.stringify(payload);

const signStr = `${sn}${timestamp}${random}${payloadStr}${secret}`;
const sign = CryptoJS.MD5(signStr).toString();

console.log('SN:', sn);
console.log('Timestamp:', timestamp);
console.log('Random:', random);
console.log('Payload:', payloadStr);
console.log('Sign String:', signStr);
console.log('Sign (MD5):', sign);

// Test curl command
console.log('\nTest with curl:');
console.log(`curl -X POST http://47.238.3.148/api/game/balance \\
  -H "Content-Type: application/json" \\
  -H "sn: ${sn}" \\
  -H "timestamp: ${timestamp}" \\
  -H "random: ${random}" \\
  -H "sign: ${sign}" \\
  -d '${payloadStr}'`);
