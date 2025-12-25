const CryptoJS = require('crypto-js');

const sn = 'tnv';
const secret = 'VJ3Z394e88U8Gz9wa64sMlW8871m481o';

// Test 1: balance (with platType)
console.log('=== Test 1: balance ===');
let timestamp = Date.now().toString();
let random = 'test123';
let payload = {"playerId":"sakkkon","platType":"ag","currency":"CNY"};
let payloadStr = JSON.stringify(payload);
let signStr = `${sn}${timestamp}${random}${payloadStr}${secret}`;
let sign = CryptoJS.MD5(signStr).toString();

console.log(`curl -X POST http://47.238.3.148/api/game/balance \\
  -H "Content-Type: application/json" \\
  -H "sn: ${sn}" \\
  -H "timestamp: ${timestamp}" \\
  -H "random: ${random}" \\
  -H "sign: ${sign}" \\
  -d '${payloadStr}'
`);

// Test 2: balanceAll
console.log('\n=== Test 2: balanceAll ===');
timestamp = Date.now().toString();
random = 'test456';
payload = {"playerId":"sakkkon","currency":"CNY"};
payloadStr = JSON.stringify(payload);
signStr = `${sn}${timestamp}${random}${payloadStr}${secret}`;
sign = CryptoJS.MD5(signStr).toString();

console.log(`curl -X POST http://47.238.3.148/api/game/balanceAll \\
  -H "Content-Type: application/json" \\
  -H "sn: ${sn}" \\
  -H "timestamp: ${timestamp}" \\
  -H "random: ${random}" \\
  -H "sign: ${sign}" \\
  -d '${payloadStr}'
`);

// Test 3: create player
console.log('\n=== Test 3: create ===');
timestamp = Date.now().toString();
random = 'test789';
payload = {"playerId":"testuser123","platType":"ag","currency":"CNY"};
payloadStr = JSON.stringify(payload);
signStr = `${sn}${timestamp}${random}${payloadStr}${secret}`;
sign = CryptoJS.MD5(signStr).toString();

console.log(`curl -X POST http://47.238.3.148/api/game/create \\
  -H "Content-Type: application/json" \\
  -H "sn: ${sn}" \\
  -H "timestamp: ${timestamp}" \\
  -H "random: ${random}" \\
  -H "sign: ${sign}" \\
  -d '${payloadStr}'
`);
