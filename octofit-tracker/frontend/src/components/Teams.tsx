import { CapabilityCard } from './CapabilityCard.js';
import { useApiData } from '../api/useApiData.js';

type Team = {
  name: string;
  members?: string[];
};

export default function Teams() {
  const { data, loading, error } = useApiData<{ teams: Team[] }>('/api/teams');
  const teams = data?.teams ?? [];

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={loading}
      error={error}
      empty={teams.length === 0}
      emptyText="No teams yet."
    >
      <ul>
        {teams.map((team, index) => (
          <li key={`${team.name}-${index}`}>
            {team.name}
            {team.members?.length ? `: ${team.members.join(', ')}` : ''}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
