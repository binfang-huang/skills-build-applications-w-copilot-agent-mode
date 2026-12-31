import { useApiResource } from '../api/useApiResource.js';
import { ResourcePanel } from './ResourcePanel.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const resource = useApiResource<LeaderboardResponse>('/api/leaderboard');
  const entries = resource.status === 'success' ? resource.data.leaderboard : [];

  return (
    <ResourcePanel
      title="Leaderboard"
      loading={resource.status === 'loading'}
      error={resource.status === 'error' ? resource.message : undefined}
      empty={resource.status === 'success' && entries.length === 0}
      emptyMessage="No leaderboard scores yet."
    >
      <ol className="list-group list-group-numbered">
        {entries.map((entry) => (
          <li className="list-group-item" key={`${entry.rank}-${entry.teamName}`}>
            {entry.teamName}: {entry.totalPoints} points
          </li>
        ))}
      </ol>
    </ResourcePanel>
  );
}
