import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName?: string;
  totalPoints?: number;
  rank?: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard: result }) => {
        if (!Array.isArray(result)) throw new Error('Invalid leaderboard response');
        if (active) setLeaderboard(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No leaderboard rankings"
      items={leaderboard}
      error={error}
      renderItem={(entry) => `${entry.rank ? `${entry.rank}. ` : ''}${entry.teamName ?? 'Unknown team'} - ${entry.totalPoints ?? 0} points`}
    />
  );
}
