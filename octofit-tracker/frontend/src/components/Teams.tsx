import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name?: string;
  mascot?: string;
  members?: unknown[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => {
        if (!Array.isArray(result)) throw new Error('Invalid teams response');
        if (active) setTeams(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      emptyMessage="No teams"
      items={teams}
      error={error}
      renderItem={(team) => `${team.name ?? 'Team'}${team.mascot ? ` - Mascot: ${team.mascot}` : ''}${team.members?.length ? ` - ${team.members.length} members` : ''}`}
    />
  );
}
