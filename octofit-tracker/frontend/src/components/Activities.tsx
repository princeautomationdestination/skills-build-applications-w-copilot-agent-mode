import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: result }) => {
        if (!Array.isArray(result)) throw new Error('Invalid activities response');
        if (active) setActivities(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load activities');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      emptyMessage="No activities"
      items={activities}
      error={error}
      renderItem={(activity) => `${activity.type ?? 'Activity'} - ${activity.minutes ?? 0} minutes, ${activity.points ?? 0} points`}
    />
  );
}
