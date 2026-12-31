import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      dataKey="activities"
      emptyText="activities"
      renderItem={(activity) => `${activity.type ?? 'Activity'} - ${activity.minutes ?? 0} minutes, ${activity.points ?? 0} points`}
    />
  );
}
