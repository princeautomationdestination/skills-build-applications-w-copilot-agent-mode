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
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent(email)}`}
      dataKey="suggestions"
      emptyText="workout suggestions"
      renderItem={(workout) => `${workout.title ?? 'Workout'}${workout.reason ? ` - ${workout.reason}` : ''}${workout.minutes ? ` - ${workout.minutes} minutes` : ''}${workout.difficulty ? ` (${workout.difficulty})` : ''}`}
    />
  );
}
