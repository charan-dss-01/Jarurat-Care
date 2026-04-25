export default function DashboardStatCard({
  icon: Icon,
  title,
  value,
  accentClass,
}) {
  return (
    <article className="glass-card-soft p-5 transition-transform duration-300 hover:scale-[1.02] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-300">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">{value}</p>
        </div>
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border text-white ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}
