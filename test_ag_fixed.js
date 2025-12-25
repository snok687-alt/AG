const CryptoJS = require('crypto-js');

const sn = 'tnv';
const secret = 'VJ3Z394e88U8Gz9wa64sMlW8871m481o';

console.log('=== Test 1: balance ===');
const timestamp1 = Date.now().toString();
const random1 = 'test123';
const payload1 = {"playerId":"sakkkon","platType":"ag","currency":"CNY"};
const payloadStr1 = JSON.stringify(payload1);
const signStr1 = `${sn}${timestamp1}${random1}${payloadStr1}${secret}`;
const sign1 = CryptoJS.MD5(signStr1).toString();

console.log(`curl -X POST http://47.238.3.148/api/game/balance -H "Content-Type: application/json" -H "sn: ${sn}" -H "timestamp: ${timestamp1}" -H "random: ${random1}" -H "sign: ${sign1}" -d '${payloadStr1}'`);

console.log('\n=== Test 2: balanceAll ===');
const timestamp2 = Date.now().toString();
const random2 = 'test456';
const payload2 = {"playerId":"sakkkon","currency":"CNY"};
const payloadStr2 = JSON.stringify(payload2);
const signStr2 = `${sn}${timestamp2}${random2}${payloadStr2}${secret}`;
const sign2 = CryptoJS.MD5(signStr2).toString();

console.log(`curl -X POST http://47.238.3.148/api/game/balanceAll -H "Content-Type: application/json" -H "sn: ${sn}" -H "timestamp: ${timestamp2}" -H "random: ${random2}" -H "sign: ${sign2}" -d '${payloadStr2}'`);
