import { Activity, Team, User, Workout } from '../models/index.js';
import { Types } from 'mongoose';

export async function listActivities() {
  return Activity.find().sort({ occurredAt: -1 }).lean();
}

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError('Activity details are required', 400);
  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string' ||
    !Types.ObjectId.isValid(userId) ||
    typeof teamId !== 'string' ||
    !Types.ObjectId.isValid(teamId) ||
    typeof type !== 'string' ||
    !type.trim() ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes < 1
  ) {
    throw httpError('A valid user, team, activity type, and positive minutes are required', 400);
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user) throw httpError('User not found', 404);
  if (!team) throw httpError('Team not found', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw httpError('Team details are required', 400);
  const { name, mascot } = input;
  if (typeof name !== 'string' || !name.trim()) throw httpError('Team name is required', 400);
  if (typeof mascot !== 'string' || !mascot.trim()) throw httpError('Team mascot is required', 400);

  let members: string[] = [];
  if (input.members !== undefined) {
    if (
      !Array.isArray(input.members) ||
      !input.members.every((member): member is string => typeof member === 'string' && Types.ObjectId.isValid(member))
    ) {
      throw httpError('Team members must be valid user IDs', 400);
    }
    members = input.members;
  }

  const uniqueMembers = [...new Set(members)];
  if (uniqueMembers.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: uniqueMembers } });
    if (existingMembers !== uniqueMembers.length) throw httpError('One or more team members were not found', 404);
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members: uniqueMembers });
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() })
    .select('_id fitnessGoal')
    .lean();
  if (!user) throw httpError('User not found', 404);

  const [workouts, recentActivities] = await Promise.all([
    Workout.find().lean(),
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(10).select('type').lean(),
  ]);
  const goalFocus = user.fitnessGoal?.trim().toLowerCase();
  const goalMatches = goalFocus
    ? workouts.filter((workout) => workout.focus.toLowerCase() === goalFocus)
    : [];
  let matchedWorkouts = goalMatches;
  let reason = goalMatches.length > 0 ? `Recommended to support your ${user.fitnessGoal} goal.` : '';

  if (matchedWorkouts.length === 0 && recentActivities.length > 0) {
    const activityType = recentActivities[0].type.toLowerCase();
    const activityFocus = /run|walk|cycle|swim|cardio/.test(activityType)
      ? 'endurance'
      : /strength|weight|resistance/.test(activityType)
        ? 'strength'
        : activityType;
    matchedWorkouts = workouts.filter((workout) => workout.focus.toLowerCase() === activityFocus);
    if (matchedWorkouts.length > 0) reason = `Recommended based on your recent ${recentActivities[0].type} activity.`;
  }

  return matchedWorkouts.map((workout) => ({ ...workout, reason }));
}

export { User };
