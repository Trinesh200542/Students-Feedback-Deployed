export function generateAcademicYears(range = 5) {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 0-11

  // Academic year starts in June/July
  const baseYear = currentMonth >= 6 ? currentYear : currentYear - 1;

  const years = [];

  for (let i = -range; i <= range; i++) {
    const start = baseYear + i;
    years.push(`${start}-${String(start + 1).slice(-2)}`);
  }

  return years;
}