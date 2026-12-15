import { useContext } from 'react'
import { ComposerStateContext } from '../contexts/ComposerStateContext'

export const useComposerContext = () => {
  const state = useContext(ComposerStateContext)
  if (!state) {
    throw new Error('useComposerContext must be used within a composer')
  }
  return state
}
