import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, payload } = body;
    
    console.log('🔄 Processing AG API request:', { action, payload });

    // AG API credentials
    const sn = process.env.API_SN || 'tnv';
    const secret = process.env.API_SECRET_KEY || 'VJ3Z394e88U8Gz9wa64sMlW8871m481o';
    
    // Valid actions
    const validActions = [
      'create', 'balanceAll', 'gameCode', 'gameUrl', 
      'transfer', 'transferAll', 'balance', 'record'
    ];
    
    if (!validActions.includes(action)) {
      return NextResponse.json({
        code: -1,
        msg: `Invalid action: ${action}`
      }, { status: 400 });
    }

    // สร้าง authentication headers
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 10);
    
    // สร้าง signature
    const signStr = `${sn}${timestamp}${random}${JSON.stringify(payload)}${secret}`;
    const crypto = await import('crypto');
    const sign = crypto.createHash('md5').update(signStr).digest('hex');
    
    // 🔥 เชื่อมตรงกับ AG API
    const agApiUrl = `https://ap.api-bet.net/api/server/${action}`;
    
    console.log('📤 Sending to AG API:', {
      url: agApiUrl,
      action,
      sn,
      timestamp,
      random,
      sign: sign.substring(0, 10) + '...'
    });

    const response = await fetch(agApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'sn': sn,
        'timestamp': timestamp,
        'random': random,
        'sign': sign,
        'Accept': 'application/json',
        'User-Agent': 'NG-Game-Platform/1.0'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45000)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ AG API Error:', {
        status: response.status,
        error: errorText
      });
      
      return NextResponse.json({
        code: -1,
        msg: `AG API Error: ${response.status}`,
        data: null
      }, { status: 500 });
    }

    const data = await response.json();
    
    console.log('✅ AG API Response:', {
      action,
      code: data.code,
      msg: data.msg,
      hasData: !!data.data
    });

    return NextResponse.json(data);

  } catch (error: any) {
    console.error('❌ API Error:', error.message);
    
    return NextResponse.json({
      code: -1,
      msg: error.name === 'TimeoutError' ? 'Request timeout' : error.message,
      data: null
    }, { status: 500 });
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}