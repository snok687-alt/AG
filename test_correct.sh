#!/bin/bash

SN="tnv"
SECRET="VJ3Z394e88U8Gz9wa64sMlW8871m481o"
RANDOM=$(cat /dev/urandom | tr -dc 'a-z0-9' | fold -w 16 | head -n 1)

# Signature ที่ถูกต้อง: md5(random + sn + secretKey)
SIGN_STR="${RANDOM}${SN}${SECRET}"
SIGN=$(echo -n "$SIGN_STR" | md5sum | cut -d' ' -f1)

echo "Random: $RANDOM"
echo "SN: $SN"
echo "Sign String: $SIGN_STR"
echo "Sign: $SIGN"
echo ""

# Test balance
PAYLOAD='{"playerId":"sakkkon","platType":"ag","currency":"CNY"}'

curl -X POST http://47.238.3.148/api/game/balance \
  -H "Content-Type: application/json" \
  -H "sn: $SN" \
  -H "random: $RANDOM" \
  -H "sign: $SIGN" \
  -d "$PAYLOAD"

echo ""
