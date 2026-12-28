
function formatLocalDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getTaskDateLimits(referenceDate = new Date()) {
  const start = new Date(referenceDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(referenceDate);
  const month = end.getMonth();
  const day = end.getDate();

  end.setDate(1);
  end.setFullYear(end.getFullYear() + 1);
  end.setMonth(month);

  const lastDayOfTargetMonth = new Date(
    end.getFullYear(),
    month + 1,
    0
  ).getDate();

  end.setDate(Math.min(day, lastDayOfTargetMonth));
  end.setHours(23, 59, 0, 0);

  return {
    min: formatLocalDateTime(start),
    max: formatLocalDateTime(end),
  };
}

export function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 16);
  }

  return formatLocalDateTime(date);
}

export function isWithinTaskDateLimits(
  value: string,
  min: string,
  max: string
): boolean {
  if (!value) return true;

  const normalized = value.slice(0, 16);
  return normalized >= min && normalized <= max;
}
