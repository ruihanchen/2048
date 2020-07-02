import { createContext, useContext } from 'react';

// wanted to try context api, cleaner than threading history/dispatch through props
// if I split components out again later they can just call useGame() instead of prop drilling

export const GameContext = createContext(null);

// wrapping useContext so consumers only need to import one thing
export function useGame() {
  return useContext(GameContext);
}
