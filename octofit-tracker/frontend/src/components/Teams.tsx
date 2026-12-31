import { useApiResource } from '../api/useApiResource.js';
import { ResourcePanel } from './ResourcePanel.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members: string[];
};

type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const resource = useApiResource<TeamsResponse>('/api/teams');
  const teams = resource.status === 'success' ? resource.data.teams : [];

  return (
    <ResourcePanel
      title="Teams"
      loading={resource.status === 'loading'}
      error={resource.status === 'error' ? resource.message : undefined}
      empty={resource.status === 'success' && teams.length === 0}
      emptyMessage="No teams yet."
    >
      <ul className="list-group">
        {teams.map((team, index) => (
          <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
            <strong>{team.name}</strong>{team.mascot ? ` — ${team.mascot}` : ''}
            <span className="d-block">{team.members.length} members</span>
          </li>
        ))}
      </ul>
    </ResourcePanel>
  );
}
