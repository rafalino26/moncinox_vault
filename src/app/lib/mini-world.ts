export function timeScene(hour: number) {
  if (hour < 5) return 'midnight';
  if (hour < 10) return 'morning';
  if (hour < 16) return 'day';
  if (hour < 18) return 'sunset';
  return 'night';
}

const key = 'moncinox:monthly-savings-goal:v1';

export function savingsGoal() {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  } catch { return 0; }
}

export function setSavingsGoal(value: number) {
  if (value > 0) localStorage.setItem(key, String(value));
  else localStorage.removeItem(key);
}

export function crossedGoal(total: number, added: number, goal: number) {
  return goal > 0 && total >= goal && total - added < goal;
}

export function gardenLevel(transactions: { tipe: string }[], incomeCount: number) {
  let points = incomeCount;
  for (const row of transactions) {
    points += row.tipe === 'tabungan' ? 3 : 1;
    if (points >= 30) break;
  }
  return points >= 30 ? 3 : points >= 12 ? 2 : points >= 3 ? 1 : 0;
}
