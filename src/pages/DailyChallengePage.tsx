import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDailyStore } from '../store/dailyStore'
import { BoardSessionContext } from '../store/boardSession'
import GameBoard from '../components/GameBoard'
import PetHelper from '../components/PetHelper'
import { COLOR_MAP, DAILY_THEME_NAMES, MILESTONE_QUOTES } from '../types'
import { cloneBoard, shuffleBoard } from '../utils/gameEngine'

const DailyChallengePage = () => {
  const navigate = useNavigate()

  const store = useDailyStore()

  const {
    config,
    board,
    setBoard,
    movesLeft,
    targets,
    relaxValue,
    gameStatus,
    invalidSwaps,
    shuffleCount,
    undoCount,
    useUndo,
    popUndo,
    useShuffle,
    setMovesLeft,
    setTargets,
    setRelaxValue,
    comboCount,
    loadToday,
    startChallenge,
    resumeChallenge,
    resetChallenge,
    completeChallenge,
    failChallenge,
    showExitConfirm,
    setShowExitConfirm,
    save,
  } = store

  useEffect(() => {
    loadToday()
  }, [loadToday])

  const boardSession = useMemo(() => store.getBoardSession(), [store])

  const handleUndo = () => {
    if (!useUndo()) return
    const snapshot = popUndo()
    if (snapshot) {
      setBoard(cloneBoard(snapshot.board))
      setMovesLeft(snapshot.movesLeft)
      setTargets(snapshot.targets.map((t) => ({ ...t })))
      setRelaxValue(snapshot.relaxValue)
    }
  }

  const handleShuffle = () => {
    if (!useShuffle() || !config) return
    const shuffled = shuffleBoard(board, config.colors)
    setBoard(shuffled)
  }

  const handleGameEnd = (result: 'win' | 'lose', movesLeftAfterMove: number, _newRelax: number) => {
    if (result === 'win') {
      completeChallenge(movesLeftAfterMove, invalidSwaps)
    } else {
      failChallenge()
    }
  }

  const handleBack = () => {
    if (gameStatus === 'playing') {
      setShowExitConfirm(true)
    } else {
      navigate('/')
    }
  }

  if (!config) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-cream">
        <p className="text-gray-500">加载中...</p>
      </div>
    )
  }

  if (gameStatus === 'preview') {
    const todayCompleted = save.completed && save.currentDate === new Date().toISOString().split('T')[0]

    return (
      <div className="w-full h-full bg-gradient-to-b from-purple-100/50 via-cream to-pink-100/50 flex flex-col items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 max-w-sm w-full shadow-2xl">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">{todayCompleted ? '🏆' : '🌟'}</div>
            <h2 className="text-2xl font-bold text-purple-600 mb-2">{config.title}</h2>
            <p className="text-gray-500">今日主题：{DAILY_THEME_NAMES[config.type]}</p>
          </div>

          {todayCompleted && (
            <div className="bg-green-50 rounded-2xl p-4 mb-4 border-2 border-green-200">
              <div className="text-center">
                <p className="font-bold text-green-600 mb-2">✨ 今日已完成</p>
                <div className="flex justify-center gap-2 mb-2">
                  {[1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`text-3xl ${i <= save.stars ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      ⭐
                    </span>
                  ))}
                </div>
                <div className="flex justify-center gap-4 text-sm text-gray-600">
                  <span>剩余步数: <strong>{save.bestMovesLeft}</strong></span>
                  <span>连续: <strong className="text-orange-500">{save.streak}</strong> 天</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-purple-50 rounded-2xl p-4 mb-6">
            <h3 className="font-bold text-purple-700 mb-3">🎯 挑战规则</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>💪 步数限制：{config.moves} 步</p>
              <div>
                <p className="font-medium">目标：</p>
                {config.targets.map((target, i) => (
                  <p key={i} className="ml-2">
                    {target.type === 'eliminate' && target.color
                      ? `消除 ${COLOR_MAP[target.color].label} x${target.count}`
                      : `收集特殊气泡 x${target.count}`}
                  </p>
                ))}
              </div>
              {config.obstacles.length > 0 && (
                <p>🪨 障碍物：{config.obstacles.length} 个</p>
              )}
              <p>🔄 洗牌限 1 次 | ↩️ 撤销限 1 次</p>
              <p>📱 不可看广告加步</p>
            </div>
          </div>

          {save.ongoingGame && (
            <button
              onClick={resumeChallenge}
              className="w-full py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white rounded-xl font-bold mb-3 hover:scale-105 active:scale-95 transition-transform"
            >
              ▶️ 继续挑战
            </button>
          )}

          {!todayCompleted && (
            <button
              onClick={startChallenge}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 active:scale-95 transition-transform"
            >
              🚀 开始挑战
            </button>
          )}

          {todayCompleted && (
            <button
              onClick={startChallenge}
              className="w-full py-3 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-xl font-bold hover:scale-105 active:scale-95 transition-transform"
            >
              🔄 再玩一次
            </button>
          )}

          <button
            onClick={() => navigate('/')}
            className="w-full py-3 mt-3 bg-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-300 transition-colors"
          >
            返回地图
          </button>
        </div>
      </div>
    )
  }

  const isWin = gameStatus === 'win'
  const isLose = gameStatus === 'lose'

  return (
    <BoardSessionContext.Provider value={boardSession}>
      <div className="w-full h-full bg-gradient-to-b from-purple-100/30 via-cream to-pink-100/30 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-purple-500/80 backdrop-blur-sm shadow-md">
          <button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center text-white hover:bg-white/50 transition-colors"
          >
            ←
          </button>
          <div className="text-center text-white">
            <h1 className="text-lg font-bold">{config.title}</h1>
            <p className="text-xs text-purple-100">
              步数: <span className="font-bold">{movesLeft}</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/30 flex items-center justify-center">
            <span className="text-sm font-bold text-white">{comboCount > 1 ? `${comboCount}连击` : '💫'}</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4 overflow-auto">
          <div className="w-full max-w-xs">
            <p className="text-sm font-bold text-gray-600 mb-2 text-center">🎯 目标</p>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-3 flex flex-wrap gap-2 justify-center">
              {targets.map((target, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                    target.current >= target.count ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {target.type === 'eliminate' && target.color && <span>{COLOR_MAP[target.color].emoji}</span>}
                  {target.type === 'collectSpecial' && <span>✨</span>}
                  <span className="text-sm font-medium">{target.current}/{target.count}</span>
                  {target.current >= target.count && <span>✓</span>}
                </div>
              ))}
            </div>
          </div>

          <GameBoard cellSize={44} onGameEnd={handleGameEnd} />

          <div className="flex gap-3">
            <button
              onClick={handleUndo}
              disabled={undoCount <= 0}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                undoCount > 0 ? 'bg-blue-400 text-white hover:bg-blue-500 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              ↩️ 撤销 ({undoCount})
            </button>
            <button
              onClick={handleShuffle}
              disabled={shuffleCount >= 1}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                shuffleCount < 1 ? 'bg-orange-400 text-white hover:bg-orange-500 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              🔀 洗牌 ({1 - shuffleCount})
            </button>
          </div>

          <div className="w-full max-w-xs">
            <PetHelper />
          </div>
        </div>

        {(isWin || isLose) && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl animate-bounce-in">
              {isWin ? (
                <>
                  <div className="text-center mb-6">
                    <div className="text-6xl mb-4">🎉</div>
                    <h2 className="text-3xl font-bold text-purple-600 mb-2">挑战成功！</h2>
                    <p className="text-gray-500">今日压力已全部消除~</p>
                  </div>

                  <div className="flex justify-center gap-4 mb-4">
                    {[1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`text-4xl ${i <= save.stars ? 'animate-star-pop' : 'opacity-30'}`}
                      >
                        ⭐
                      </span>
                    ))}
                  </div>

                  <div className="bg-purple-50 rounded-2xl p-4 mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">剩余步数</span>
                      <span className="font-bold text-lg text-purple-600">{movesLeft}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">连续天数</span>
                      <span className="font-bold text-lg text-orange-500">{save.streak} 天</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">累计完成</span>
                      <span className="font-bold text-lg text-purple-600">{save.totalCompleted} 次</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">获得轻松值</span>
                      <span className="font-bold text-lg text-coral">+{relaxValue}</span>
                    </div>
                  </div>

                  {[3, 7, 30].map((milestone) => {
                    if (save.streak === milestone && MILESTONE_QUOTES[milestone]) {
                      return (
                        <div key={milestone} className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-4 mb-4 text-center animate-bounce-in">
                          <div className="text-3xl mb-2">🔥</div>
                          <p className="font-bold text-yellow-700">{milestone}天里程碑！</p>
                          <p className="text-sm text-yellow-600">{MILESTONE_QUOTES[milestone]}</p>
                        </div>
                      )
                    }
                    return null
                  })}

                  <button
                    onClick={() => navigate('/')}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 active:scale-95 transition-transform"
                  >
                    返回地图 🗺️
                  </button>
                </>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <div className="text-6xl mb-4">😢</div>
                    <h2 className="text-3xl font-bold text-gray-600 mb-2">挑战失败</h2>
                    <p className="text-gray-500">明天再来，别灰心！</p>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">当前连续天数</span>
                      <span className="font-bold text-lg text-orange-500">{save.streak} 天</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={resetChallenge}
                      className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:scale-105 active:scale-95 transition-transform"
                    >
                      重新挑战 🔄
                    </button>
                    <button
                      onClick={() => navigate('/')}
                      className="w-full py-3 bg-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-300 transition-colors"
                    >
                      返回地图 🗺️
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {showExitConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl">
              <div className="text-center mb-6">
                <div className="text-5xl mb-4">⚠️</div>
                <h2 className="text-xl font-bold text-gray-700 mb-2">确认退出？</h2>
                <p className="text-gray-500 text-sm">当前挑战进度将会保存，你可以稍后继续。</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 py-3 bg-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-300 transition-colors"
                >
                  继续挑战
                </button>
                <button
                  onClick={() => {
                    setShowExitConfirm(false)
                    navigate('/')
                  }}
                  className="flex-1 py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-colors"
                >
                  退出
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </BoardSessionContext.Provider>
  )
}

export default DailyChallengePage
