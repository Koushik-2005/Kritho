type AttendanceChartProps = {
  present: number;
  absent: number;
  late: number;
};

function ratio(value: number, total: number) {
  if (total <= 0) {
    return 0;
  }

  return Math.round((value / total) * 100);
}

export function AttendanceChart({ present, absent, late }: AttendanceChartProps) {
  const total = present + absent + late;

  return (
    <section className="panel card-glow p-5">
      <h3 className="text-lg font-semibold text-slate-900">Attendance Mix</h3>
      <div className="mt-4 space-y-3 text-sm">
        <div>
          <div className="mb-1 flex items-center justify-between text-slate-700">
            <span>Present</span>
            <span>{ratio(present, total)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-emerald-500"
              style={{ width: `${ratio(present, total)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-slate-700">
            <span>Late</span>
            <span>{ratio(late, total)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-amber-500"
              style={{ width: `${ratio(late, total)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between text-slate-700">
            <span>Absent</span>
            <span>{ratio(absent, total)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-rose-500"
              style={{ width: `${ratio(absent, total)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}