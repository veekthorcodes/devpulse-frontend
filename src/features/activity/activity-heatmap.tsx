import { cn } from "@/lib/utils";

interface ActivityHeatmapProps {
  activity: Record<string, number>;
  year: number;
}

function getIntensity(count: number): string {
  if (count === 0) return "bg-muted";
  if (count <= 2) return "bg-emerald-200 dark:bg-emerald-900";
  if (count <= 5) return "bg-emerald-400 dark:bg-emerald-700";
  if (count <= 10) return "bg-emerald-500 dark:bg-emerald-500";
  return "bg-emerald-700 dark:bg-emerald-300";
}

function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildCalendarGrid(activity: Record<string, number>, year: number) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const start = new Date(year, 0, 1);
  const end = year === currentYear ? today : new Date(year, 11, 31);

  const days: { date: string; count: number }[] = [];
  const d = new Date(start);
  while (d <= end) {
    const dateStr = formatLocalDate(d);
    days.push({ date: dateStr, count: activity[dateStr] ?? 0 });
    d.setDate(d.getDate() + 1);
  }

  return days;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CELL = 14;
const GAP = 3;
const STEP = CELL + GAP;

export function ActivityHeatmap({ activity, year }: ActivityHeatmapProps) {
  const days = buildCalendarGrid(activity, year);
  const totalCommits = days.reduce((sum, d) => sum + d.count, 0);

  const firstDay = new Date(days[0].date + "T00:00:00");
  const startOffset = firstDay.getDay();
  const paddedDays = [
    ...Array.from<null>({ length: startOffset }).fill(null),
    ...days,
  ];

  const weeks: (typeof days[number] | null)[][] = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7));
  }

  const monthLabels: { label: string; col: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, colIdx) => {
    for (const day of week) {
      if (day) {
        const month = new Date(day.date + "T00:00:00").getMonth();
        if (month !== lastMonth) {
          monthLabels.push({ label: MONTHS[month], col: colIdx });
          lastMonth = month;
        }
        break;
      }
    }
  });

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto">
        {/* Month labels */}
        <div className="relative mb-1" style={{ height: 16 }}>
          {monthLabels.map((m, i) => (
            <span
              key={i}
              className="text-xs text-muted-foreground absolute"
              style={{ left: m.col * STEP }}
            >
              {m.label}
            </span>
          ))}
        </div>

        {/* Grid */}
        <div
          className="inline-grid"
          style={{
            gridTemplateColumns: `repeat(${weeks.length}, ${CELL}px)`,
            gap: GAP,
          }}
        >
          {weeks.map((week, colIdx) => (
            <div key={colIdx} className="flex flex-col" style={{ gap: GAP }}>
              {week.map((day, rowIdx) => (
                <div
                  key={rowIdx}
                  title={day ? `${day.date}: ${day.count} contributions` : ""}
                  style={{ width: CELL, height: CELL }}
                  className={cn(
                    "rounded-sm",
                    day ? getIntensity(day.count) : "bg-transparent"
                  )}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <span>Less</span>
          {["bg-muted", "bg-emerald-200 dark:bg-emerald-900", "bg-emerald-400 dark:bg-emerald-700", "bg-emerald-500 dark:bg-emerald-500", "bg-emerald-700 dark:bg-emerald-300"].map((cls, i) => (
            <div key={i} style={{ width: CELL, height: CELL }} className={cn("rounded-sm", cls)} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
