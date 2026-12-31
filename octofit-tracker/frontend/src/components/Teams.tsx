import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name?: string;
  mascot?: string;
  members?: unknown[];
};

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      dataKey="teams"
      emptyText="teams"
      renderItem={(team) => `${team.name ?? 'Team'}${team.mascot ? ` - Mascot: ${team.mascot}` : ''}${team.members?.length ? ` - ${team.members.length} members` : ''}`}
    />
  );
}
