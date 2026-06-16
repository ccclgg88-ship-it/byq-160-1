import { createContext, useContext } from 'react'
import type { Cell, BoardSnapshot, Target, PetMood, Position, BubbleColor } from '../types'

export interface BoardSessionConfig {
  colors: BubbleColor[]
  maxRelaxValue: number
  shuffleLimit: number
}

export interface BoardSession {
  board: Cell[][]
  movesLeft: number
  targets: Target[]
  relaxValue: number
  shuffleCount: number
  undoStack: BoardSnapshot[]
  undoCount: number
  petMood: PetMood
  selectedCell: Position | null
  isAnimating: boolean
  gameStatus: 'idle' | 'playing' | 'win' | 'lose'
  invalidSwaps: number
  usedUltimate: boolean
  comboCount: number
  config: BoardSessionConfig | null

  setBoard: (board: Cell[][]) => void
  setMovesLeft: (moves: number) => void
  setTargets: (targets: Target[]) => void
  setRelaxValue: (value: number) => void
  setSelectedCell: (pos: Position | null) => void
  setIsAnimating: (animating: boolean) => void
  setPetMood: (mood: PetMood) => void
  setGameStatus: (status: 'idle' | 'playing' | 'win' | 'lose') => void
  setComboCount: (count: number) => void
  decrementMoves: () => void
  incrementInvalidSwaps: () => void
  pushUndo: (snapshot: BoardSnapshot) => void
  popUndo: () => BoardSnapshot | null
  useUndo: () => boolean
  useShuffle: () => boolean
  useUltimate: (board?: Cell[][]) => boolean
}

export const BoardSessionContext = createContext<BoardSession | null>(null)

export const useBoardSession = (): BoardSession => {
  const session = useContext(BoardSessionContext)
  if (!session) {
    throw new Error('useBoardSession must be used within a BoardSessionContext.Provider')
  }
  return session
}
