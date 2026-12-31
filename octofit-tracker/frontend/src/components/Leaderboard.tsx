import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName?: string;
  totalPoints?: number;
  rank?: number;
};

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="leaderboard rankings"
      renderItem={(entry) => `${entry.rank ? `${entry.rank}. ` : ''}${entry.teamName ?? 'Unknown team'} - ${entry.totalPoints ?? 0} points`}
    />
  );
}
