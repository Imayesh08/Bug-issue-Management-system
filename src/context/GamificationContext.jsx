import { createContext, useContext, useMemo } from 'react';
import { useBugs } from './BugContext';
import { computeDevStats } from '../utils/gamification';

const GamificationContext = createContext(null);

// All developers tracked in the leaderboard
const ALL_DEVS = ['Dave Dev', 'Alice Admin', 'Sam Senior', 'Tina Tester'];

export function GamificationProvider({ children }) {
  const { bugs, activity } = useBugs();

  // Recompute whenever bugs or activity changes
  const leaderboard = useMemo(() =>
    ALL_DEVS
      .map(name => computeDevStats(name, bugs, activity))
      .sort((a, b) => b.points - a.points)
      .map((dev, idx) => ({ ...dev, rank: idx + 1 })),
    [bugs, activity]
  );

  const topDev = leaderboard[0] || null;

  return (
    <GamificationContext.Provider value={{ leaderboard, topDev }}>
      {children}
    </GamificationContext.Provider>
  );
}

export const useGamification = () => {
  const ctx = useContext(GamificationContext);
  if (!ctx) throw new Error('useGamification outside GamificationProvider');
  return ctx;
};
