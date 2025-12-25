#!/bin/bash

SN="tnv"
SECRET="VJ3Z394e88U8Gz9wa64sMlW8871m481o"

# Test 1: balance
echo "=== Test 1: balance with platType ==="
TIMESTAMP=$(date +%s)000
RANDOM=$(cat /dev/urandom | tr -dc 'a-z0-9' | fold -w 8 | head -n 1)
PAYLOAD='{"playerId":"sakkkon","platType":"ag","currency":"CNY"}'
SIGN_STR="${SN}${TIMESTAMP}${RANDOM}${PAYLOAD}${SECRET}"
SIGN=$(echo -n "$SIGN_STR" | md5sum | cut -d' ' -f1)

echo "Timestamp: $TIMESTAMP"
echo "Random: $RANDOM"
echo "Sign: $SIGN"

curl -X POST http://47.238.3.148/api/game/balance \
  -H "Content-Type: application/json" \
  -H "sn: $SN" \
  -H "timestamp: $TIMESTAMP" \
  -H "random: $RANDOM" \
  -H "sign: $SIGN" \
  -d "$PAYLOAD"

echo -e "\n\n=== Test 2: balanceAll ==="
TIMESTAMP2=$(date +%s)000
RANDOM2=$(cat /dev/urandom | tr -dc 'a-z0-9' | fold -w 8 | head -n 1)
PAYLOAD2='{"playerId":"sakkkon","currency":"CNY"}'
SIGN_STR2="${SN}${TIMESTAMP2}${RANDOM2}${PAYLOAD2}${SECRET}"
SIGN2=$(echo -n "$SIGN_STR2" | md5sum | cut -d' ' -f1)

echo "Timestamp: $TIMESTAMP2"
echo "Random: $RANDOM2"
echo "Sign: $SIGN2"

curl -X POST http://47.238.3.148/api/game/balanceAll \
  -H "Content-Type: application/json" \
  -H "sn: $SN" \
  -H "timestamp: $TIMESTAMP2" \
  -H "random: $RANDOM2" \
  -H "sign: $SIGN2" \
  -d "$PAYLOAD2"

echo ""
