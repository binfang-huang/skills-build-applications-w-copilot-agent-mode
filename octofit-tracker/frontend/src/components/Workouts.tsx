import { useApiResource } from '../api/useApiResource.js';
import { ResourcePanel } from './ResourcePanel.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

type WorkoutResponse = { suggestions: WorkoutSuggestion[] };
const suggestionPath = `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`;

export default function Workouts() {
  const resource = useApiResource<WorkoutResponse>(suggestionPath);
  const suggestions = resource.status === 'success' ? resource.data.suggestions : [];

  return (
    <ResourcePanel
      title="Workout suggestions"
      loading={resource.status === 'loading'}
      error={resource.status === 'error' ? resource.message : undefined}
      empty={resource.status === 'success' && suggestions.length === 0}
      emptyMessage="No workout suggestions available."
    >
      <ul className="list-group">
        {suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={suggestion._id ?? `${suggestion.title}-${index}`}>
            <strong>{suggestion.title}</strong>
            {suggestion.focus ? <span className="d-block">Focus: {suggestion.focus}</span> : null}
            {suggestion.reason ? <span className="d-block">{suggestion.reason}</span> : null}
          </li>
        ))}
      </ul>
    </ResourcePanel>
  );
}
