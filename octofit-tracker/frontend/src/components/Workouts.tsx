import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../api/useApiData.js';

type WorkoutSuggestion = {
  title: string;
  reason?: string;
};

export default function Workouts() {
  const { data, loading, error } = useApiData<{ suggestions: WorkoutSuggestion[] }>(
    '/api/workouts/suggestions/mona%40example.com',
  );
  const suggestions = data?.suggestions ?? [];

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={loading}
      error={error}
      empty={suggestions.length === 0}
      emptyText="No workout suggestions yet."
    >
      <ul>
        {suggestions.map((suggestion, index) => (
          <li key={`${suggestion.title}-${index}`}>
            {suggestion.title}
            {suggestion.reason ? `: ${suggestion.reason}` : ''}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
