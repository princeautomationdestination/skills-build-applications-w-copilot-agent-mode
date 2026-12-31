import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  if (!_input || typeof _input !== 'object') throw badRequest('Valid activity data is required');

  const input = _input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };
  if (
    typeof input.userId !== 'string'
    || typeof input.teamId !== 'string'
    || typeof input.type !== 'string'
    || typeof input.minutes !== 'number'
  ) {
    throw badRequest('userId, teamId, type, and minutes are required');
  }
  if (!mongoose.isValidObjectId(input.userId) || !mongoose.isValidObjectId(input.teamId)) {
    throw badRequest('userId and teamId must be valid ObjectIds');
  }
  if (!input.type.trim() || !Number.isFinite(input.minutes) || input.minutes <= 0) {
    throw badRequest('type must be meaningful and minutes must be positive');
  }

  const [user, team] = await Promise.all([
    User.findById(input.userId).lean(),
    Team.findById(input.teamId).lean(),
  ]);
  if (!user || !team) throw Object.assign(new Error('User or team not found'), { status: 404 });

  return Activity.create({
    user: user._id,
    team: team._id,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!_input || typeof _input !== 'object') throw badRequest('Valid team data is required');

  const input = _input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (typeof input.name !== 'string' || !input.name.trim()) {
    throw badRequest('name is required');
  }
  if (typeof input.mascot !== 'string' || !input.mascot.trim()) {
    throw badRequest('mascot is required');
  }

  const memberIds = input.members === undefined ? [] : input.members;
  if (!Array.isArray(memberIds)) throw badRequest('members must be an array');
  if (memberIds.some((memberId) => typeof memberId !== 'string' || !mongoose.isValidObjectId(memberId))) {
    throw badRequest('members must contain valid ObjectIds');
  }

  const members = await User.find({ _id: { $in: memberIds } }).lean();
  if (members.length !== memberIds.length) {
    throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
  }

  const team = await Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members: memberIds,
  });
  await User.updateMany(
    { _id: { $in: memberIds } },
    { $set: { team: team._id } },
  );
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  if (totals.length === 0) return [];

  const teamIds = totals.map(({ _id }) => _id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamNames = new Map(
    teams.map((team) => [team._id.toString(), team.name]),
  );

  return totals
    .map(({ _id, totalPoints }) => ({
      teamName: teamNames.get(_id.toString()) ?? 'Unknown team',
      totalPoints,
      rank: 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(_userEmail: string) {
  if (typeof _userEmail !== 'string' || !_userEmail.trim()) {
    throw badRequest('A valid user email is required');
  }

  const user = await User.findOne({ email: _userEmail.trim() }).lean();
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const activities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = activities[0]?.type?.toLowerCase();
  const fitnessGoal = user.fitnessGoal?.toLowerCase();
  const preferredFocus = activityType === 'run'
    ? 'endurance'
    : activityType === 'strength'
      ? 'strength'
      : fitnessGoal;

  const workouts = await Workout.find().lean();
  const matching = workouts.find((workout) =>
    preferredFocus && workout.focus?.toLowerCase() === preferredFocus,
  ) ?? workouts.find((workout) =>
    fitnessGoal && workout.focus?.toLowerCase() === fitnessGoal,
  ) ?? workouts[0];

  if (!matching) return [];

  const reason = preferredFocus
    ? `Matches ${preferredFocus} activity pattern`
    : 'Matches your current fitness goal';
  return [{ ...matching, reason }];
}

export { User };
