#!/bin/bash

SN="tnv"
SECRET="VJ3Z394e88U8Gz9wa64sMlW8871m481o"

# สร้าง random ที่ถูกต้อง 16-32 ตัว (lowercase + number)
RANDOM_STR=$(cat /dev/urandom | tr -dc 'a-z0-9' | head -c 20)

# Signature: md5(random + sn + secretKey)
SIGN_STR="${RANDOM_STR}${SN}${SECRET}"
SIGN=$(echo -n "$SIGN_STR" | md5sum | cut -d' ' -f1)

echo "Random (${#RANDOM_STR} chars): $RANDOM_STR"
echo "SN: $SN"
echo "Sign String: $SIGN_STR"
echo "Sign: $SIGN"
echo ""

# Test balance
PAYLOAD='{"playerId":"sakkkon","platType":"ag","currency":"CNY"}'

echo "Testing balance API..."
curl -X POST http://47.238.3.148/api/game/balance \
  -H "Content-Type: application/json" \
  -H "sn: $SN" \
  -H "random: $RANDOM_STR" \
  -H "sign: $SIGN" \
  -d "$PAYLOAD"

echo -e "\n"
