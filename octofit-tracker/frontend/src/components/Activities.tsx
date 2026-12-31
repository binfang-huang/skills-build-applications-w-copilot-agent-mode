import { useApiResource } from '../api/useApiResource.js';
import { ResourcePanel } from './ResourcePanel.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
};

type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const resource = useApiResource<ActivitiesResponse>('/api/activities');
  const activities = resource.status === 'success' ? resource.data.activities : [];

  return (
    <ResourcePanel
      title="Activities"
      loading={resource.status === 'loading'}
      error={resource.status === 'error' ? resource.message : undefined}
      empty={resource.status === 'success' && activities.length === 0}
      emptyMessage="No activities yet."
    >
      <ul className="list-group">
        {activities.map((activity, index) => (
          <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
            {activity.type}: {activity.minutes} minutes, {activity.points} points
          </li>
        ))}
      </ul>
    </ResourcePanel>
  );
}
