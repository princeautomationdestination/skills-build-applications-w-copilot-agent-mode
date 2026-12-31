import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title?: string;
  reason?: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
};

export default function Workouts() {
  const email = 'mona@example.com';
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(email)}`)
      .then(({ suggestions: result }) => {
        if (!Array.isArray(result)) throw new Error('Invalid workout suggestions response');
        if (active) setSuggestions(result);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
    return () => {
      active = false;
    };
  }, [email]);

  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyMessage="No workout suggestions"
      items={suggestions}
      error={error}
      renderItem={(workout) => `${workout.title ?? 'Workout'}${workout.reason ? ` - ${workout.reason}` : ''}${workout.minutes ? ` - ${workout.minutes} minutes` : ''}${workout.difficulty ? ` (${workout.difficulty})` : ''}`}
    />
  );
}
