export function calculateSemester(joinYear) {
  const now = new Date();

  const joinStart = new Date(joinYear, 6); // July

  const monthsElapsed =
    (now.getFullYear() - joinStart.getFullYear()) * 12 +
    (now.getMonth() - joinStart.getMonth());

  return Math.floor(monthsElapsed / 6) + 1;
}