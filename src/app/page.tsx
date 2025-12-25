'use client';
import React, { useState, useEffect } from 'react';
import { Gamepad2, LogOut, User, Loader2, ChevronRight, ExternalLink, AlertCircle, X } from 'lucide-react';

// ✅ API Configuration
const API_CONFIG = {
  baseUrl: '/api/game',
  sn: 'tnv',
  secret: 'VJ3Z394e88U8Gz9wa64sMlW8871m481o'
};

// ✅ Import crypto-js สำหรับ MD5
import CryptoJS from 'crypto-js';

// ✅ API Call Function
export const apiCall = async (action: string, payload: any) => {
  console.log('📤 API Request:', { action, payload });
  
  try {
    const random = Math.random().toString(36).substring(2, 18);
    const signStr = `${random}${API_CONFIG.sn}${API_CONFIG.secret}`;
    const sign = CryptoJS.MD5(signStr).toString();
    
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
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    console.log('📥 API Response:', { action, code: data.code });
    
    return data;
  } catch (error) {
    console.error('❌ API Error:', error);
    return { 
      code: -1, 
      msg: error instanceof Error ? error.message : 'Network error', 
      data: null 
    };
  }
};

interface User {
  playerId: string;
  currency: string;
  platType: string;
}

interface GameItem {
  platType: string;
  gameType: string;
  gameCode: string;
  gameName: Record<string, string> | string;
  status: number;
}

const App = () => {
  const [user, setUser] = useState<User | null>(null);
  const [gameLoading, setGameLoading] = useState<string>('');
  const [error, setError] = useState('');
  const [playerId, setPlayerId] = useState('sakkkon');
  const [gameList, setGameList] = useState<GameItem[]>([]);
  const [selectedGameType, setSelectedGameType] = useState('');
  const [showGames, setShowGames] = useState(false);
  const [gameUrl, setGameUrl] = useState('');
  const [showGameModal, setShowGameModal] = useState(false);
  const [currentGame, setCurrentGame] = useState<GameItem | null>(null);

  // โหลดรายการเกม
  const loadGameList = async () => {
    try {
      console.log('🔄 Loading games...');
      
      const result = await apiCall('gameCode', {
        platType: 'ag',
        page: 1,
        limit: 200
      });
      
      let games: GameItem[] = [];
      
      if (result.code === 1 || result.code === 10000) {
        const responseData = result.data || {};
        
        if (Array.isArray(responseData)) {
          games = responseData;
        } else if (responseData.records) {
          games = responseData.records;
        } else if (responseData.list) {
          games = responseData.list;
        }
        
        games = games
          .filter(game => game && game.gameCode)
          .map(game => ({
            platType: game.platType || 'ag',
            gameType: game.gameType || '2',
            gameCode: game.gameCode,
            gameName: typeof game.gameName === 'string' 
              ? { 'zh-hans': game.gameName, 'en': game.gameName }
              : game.gameName || { 'zh-hans': game.gameCode, 'en': game.gameCode },
            status: 1
          }));
      }
      
      if (games.length === 0) {
        games = getFallbackGames();
      }
      
      console.log(`✅ Loaded ${games.length} games`);
      setGameList(games);
      
    } catch (error) {
      console.error('❌ Error loading games:', error);
      setGameList(getFallbackGames());
    }
  };

  const getFallbackGames = (): GameItem[] => {
    return [
      { platType: 'ag', gameType: '2', gameCode: 'CQSL', gameName: { 'zh-hans': '传奇电子', 'en': 'CQ9 Slots' }, status: 1 },
      { platType: 'ag', gameType: '2', gameCode: 'JLSL', gameName: { 'zh-hans': '金龙电子', 'en': 'JL Slots' }, status: 1 },
      { platType: 'ag', gameType: '2', gameCode: 'PGSL', gameName: { 'zh-hans': 'PG电子', 'en': 'PG Slots' }, status: 1 },
      { platType: 'ag', gameType: '3', gameCode: 'BGLOT', gameName: { 'zh-hans': '北京赛车', 'en': 'BG Lottery' }, status: 1 },
      { platType: 'ag', gameType: '4', gameCode: 'SABA', gameName: { 'zh-hans': '沙巴体育', 'en': 'SABA Sports' }, status: 1 },
      { platType: 'ag', gameType: '5', gameCode: 'KGES', gameName: { 'zh-hans': '王者电竞', 'en': 'King Esports' }, status: 1 }
    ];
  };

  useEffect(() => {
    if (user) {
      loadGameList();
    }
  }, [user]);

  const handleLogin = async () => {
    if (!playerId || playerId.trim() === '') {
      setError('请输入玩家账号');
      return;
    }

    setGameLoading('login');
    setError('');
    
    try {
      const newUser = {
        playerId: playerId.trim(),
        currency: 'CNY',
        platType: 'ag'
      };
      
      setUser(newUser);
      await loadGameList();
      
    } catch (error) {
      console.error('❌ Login error:', error);
      setError('登录失败');
    } finally {
      setGameLoading('');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setPlayerId('');
    setGameList([]);
    setShowGames(false);
    setShowGameModal(false);
    setGameUrl('');
    setCurrentGame(null);
    setSelectedGameType('');
    setError('');
  };

  const handlePlayGame = async (game: GameItem) => {
    if (!user) return;

    setGameLoading(game.gameCode);
    setError('');
    
    try {
      const result = await apiCall('gameUrl', {
        playerId: user.playerId,
        platType: game.platType,
        currency: 'CNY',
        gameType: game.gameType,
        gameCode: game.gameCode,
        ingress: 'device2',
        lang: 'zh-hans'
      });
      
      if (result.code === 1 || result.code === 10000) {
        let url = result.data?.url || result.data;
        
        if (!url) {
          url = `https://demo.aggames.com/game/${game.gameCode}?player=${user.playerId}`;
        }
        
        setCurrentGame(game);
        setGameUrl(url);
        setShowGameModal(true);
      } else {
        throw new Error('获取游戏链接失败');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setError('打开游戏失败');
      setTimeout(() => setError(''), 3000);
    } finally {
      setGameLoading('');
    }
  };

  const closeGameModal = () => {
    setShowGameModal(false);
    setGameUrl('');
    setCurrentGame(null);
  };

  const LoginPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-purple-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-4">
              <Gamepad2 className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">游戏平台</h1>
            <p className="text-gray-300">🎮 AG 游戏</p>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-white p-3 rounded-lg mb-4 text-sm flex items-start">
              <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-white text-sm font-medium mb-2">玩家账号</label>
              <input
                type="text"
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value.toLowerCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="输入账号"
                className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/50"
                autoFocus
                disabled={gameLoading === 'login'}
              />
            </div>

            <button
              onClick={handleLogin}
              disabled={gameLoading === 'login' || !playerId}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-4 rounded-xl hover:from-yellow-500 hover:to-orange-600 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center"
            >
              {gameLoading === 'login' ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  登录中...
                </>
              ) : (
                '立即登录'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const HomePage = () => {
    const gamesByType: Record<string, GameItem[]> = {};
    gameList.forEach(game => {
      const type = game.gameType || '2';
      if (!gamesByType[type]) gamesByType[type] = [];
      gamesByType[type].push(game);
    });

    const getGameTypeName = (type: string) => {
      const names: Record<string, string> = { 
        '2': '电子游艺', '3': '彩票游戏', '4': '体育竞技', 
        '5': '电子竞技', '6': '捕鱼游戏', '7': '棋牌游戏', '8': '真人娱乐'
      };
      return names[type] || '游戏';
    };

    const getGameTypeIcon = (type: string) => {
      const icons: Record<string, string> = { 
        '2': '🎮', '3': '🎲', '4': '⚽', '5': '🎯', '6': '🎣', '7': '🃏', '8': '👤'
      };
      return icons[type] || '🎮';
    };

    const getGameName = (game: GameItem) => {
      if (!game.gameName) return game.gameCode;
      if (typeof game.gameName === 'string') return game.gameName;
      return game.gameName['zh-hans'] || game.gameName['en'] || game.gameCode;
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-purple-800 pb-20">
        {/* Header */}
        <div className="bg-black/30 backdrop-blur-lg border-b border-white/10 sticky top-0 z-10">
          <div className="px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mr-3">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold">{user?.playerId}</p>
                  <p className="text-gray-400 text-xs">AG 游戏平台</p>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="p-2 bg-red-500/20 rounded-full hover:bg-red-500/30 transition-all"
              >
                <LogOut className="w-5 h-5 text-red-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mx-4 mt-4 bg-red-500/20 border border-red-500 text-white p-3 rounded-lg text-sm flex items-start">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Games Section */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white text-xl font-bold">
              {showGames ? getGameTypeName(selectedGameType) : '游戏大厅'} ({showGames ? gamesByType[selectedGameType]?.length : gameList.length}款)
            </h2>
          </div>
          
          {!showGames ? (
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(gamesByType)
                .filter(([_, games]) => games.length > 0)
                .map(([type, games]) => (
                <button
                  key={type}
                  onClick={() => { setSelectedGameType(type); setShowGames(true); }}
                  className={`bg-gradient-to-br ${
                    type === '2' ? 'from-blue-500 to-cyan-600' :
                    type === '3' ? 'from-purple-500 to-pink-600' :
                    type === '4' ? 'from-green-500 to-emerald-600' :
                    type === '5' ? 'from-red-500 to-orange-600' :
                    type === '6' ? 'from-teal-500 to-cyan-600' :
                    type === '7' ? 'from-indigo-500 to-purple-600' :
                    'from-yellow-500 to-orange-600'
                  } rounded-2xl p-6 text-white shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all`}
                >
                  <div className="text-4xl mb-2">{getGameTypeIcon(type)}</div>
                  <p className="font-bold text-lg">{getGameTypeName(type)}</p>
                  <p className="text-xs opacity-80 mt-1">{games.length} 款游戏</p>
                  <ChevronRight className="w-5 h-5 mt-2 opacity-70 mx-auto" />
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <button 
                onClick={() => setShowGames(false)} 
                className="text-yellow-400 text-sm mb-2 flex items-center hover:text-yellow-300 transition-all"
              >
                ← 返回分类
              </button>
              
              {gamesByType[selectedGameType]?.map((game: GameItem, idx: number) => (
                <div key={idx} className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20 hover:border-yellow-400/50 transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">{getGameTypeIcon(game.gameType)}</span>
                        <div>
                          <h3 className="text-white font-bold">{getGameName(game)}</h3>
                          <p className="text-gray-400 text-xs mt-1">代码: {game.gameCode}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePlayGame(game)}
                      disabled={gameLoading === game.gameCode}
                      className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-lg font-bold hover:from-yellow-500 hover:to-orange-600 transition-all disabled:opacity-50 min-w-[120px] flex items-center justify-center"
                    >
                      {gameLoading === game.gameCode ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          加载中
                        </>
                      ) : (
                        '开始游戏'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Game Modal */}
        {showGameModal && gameUrl && currentGame && (
          <div className="fixed inset-0 bg-black z-50 flex flex-col">
            <div className="bg-gradient-to-r from-purple-900 to-blue-900 p-4 flex items-center justify-between shadow-lg">
              <div className="flex items-center">
                <Gamepad2 className="w-6 h-6 text-yellow-400 mr-2" />
                <div>
                  <h3 className="text-white font-bold">{getGameName(currentGame)}</h3>
                  <p className="text-gray-400 text-xs">代码: {currentGame.gameCode}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.open(gameUrl, '_blank', 'noopener,noreferrer')}
                  className="px-4 py-2 bg-blue-500/30 hover:bg-blue-500/50 text-white rounded-lg text-sm flex items-center transition-all"
                >
                  <ExternalLink className="w-4 h-4 mr-1" />
                  新窗口
                </button>
                <button 
                  onClick={closeGameModal}
                  className="px-4 py-2 bg-red-500/30 hover:bg-red-500/50 text-white rounded-lg text-sm flex items-center transition-all"
                >
                  <X className="w-4 h-4 mr-1" />
                  关闭
                </button>
              </div>
            </div>
            <iframe 
              src={gameUrl}
              className="flex-1 w-full border-0"
              title={`AG Game - ${getGameName(currentGame)}`}
              allow="autoplay; fullscreen; payment; camera; microphone"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="font-sans">
      {!user ? <LoginPage /> : <HomePage />}
    </div>
  );
};

export default App;