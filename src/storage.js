import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'side_quest_logger_v1';
const USER_KEY = 'side_quest_user_v1';

export async function getStorage() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { quests: [], checkins: [] };
    return JSON.parse(raw);
  } catch {
    return { quests: [], checkins: [] };
  }
}

export async function setStorage(data) {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function getUser() {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveUser(user) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

// XP: each check-in earns 10 XP (flat)
export const XP_PER_CHECKIN = 10;

// Total XP a quest is worth = targetDays * 10 (or 100 if no target)
export function questTotalXP(quest) {
  return (quest.targetDays || 10) * XP_PER_CHECKIN;
}

// Add XP to user profile and persist
export async function awardXP(xp) {
  const user = await getUser();
  if (!user) return 0;
  const newTotal = (user.totalXP || 0) + xp;
  await saveUser({ ...user, totalXP: newTotal });
  return newTotal;
}

export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function getDaysSince(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return Math.max(0, Math.floor((now - d) / 86400000));
}

export function getToday() {
  return new Date().toISOString().slice(0, 10);
}

export function hasCheckinToday(checkins, questId) {
  const today = getToday();
  return checkins.some(c => c.questId === questId && c.date === today);
}

export function getStreak(checkins, questId) {
  const qc = checkins
    .filter(c => c.questId === questId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  if (!qc.length) return 0;
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (qc[0].date !== today && qc[0].date !== yesterday) return 0;
  const dates = new Set(qc.map(c => c.date));
  let streak = 0;
  let cur = new Date(qc[0].date);
  while (true) {
    const ds = cur.toISOString().slice(0, 10);
    if (!dates.has(ds)) break;
    streak++;
    cur = new Date(cur - 86400000);
  }
  return streak;
}

export function getAvgScore(checkins, questId, metric) {
  const vals = checkins
    .filter(c => c.questId === questId && c.scores?.[metric] != null)
    .map(c => c.scores[metric]);
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function getVerdict(checkins, questId) {
  const qc = checkins
    .filter(c => c.questId === questId)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  if (qc.length < 4) return null;
  const half = Math.floor(qc.length / 2);
  const avg = arr => {
    let sum = 0, count = 0;
    arr.forEach(c =>
      ['mood','productivity','focus','energy'].forEach(m => {
        if (c.scores?.[m] != null) { sum += c.scores[m]; count++; }
      })
    );
    return count ? sum / count : 5;
  };
  const diff = avg(qc.slice(-half)) - avg(qc.slice(0, half));
  if (diff > 0.5) return 'helped';
  if (diff < -0.5) return 'hurt';
  return 'neutral';
}

export function getLast14Days() {
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}