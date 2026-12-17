import { Clock, CheckCircle2, Flame, IndianRupee } from 'lucide-react';
import { formatRupees } from '../lib/supabase';

function isToday(isoString) {
  if (!isoString) return true;
  const date = new Date(isoString);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export default function SummaryBar({ orders }) {
  const activeQueue = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;

  const readyCount = orders.filter((o) => o.status === 'ready').length;

  const todaysOrders = orders.filter((o) => isToday(o.created_at));
  const completedToday = todaysOrders.filter(
    (o) => o.status === 'completed'
  ).length;

  const totalRevenue = todaysOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const stats = [
    {
      label: 'Active Queue',
      value: activeQueue,
      icon: Flame,
      accent: 'text-[#FF7A00]',
      bg: 'bg-[#FF7A00]/15',
      border: 'border-[#FF7A00]/30',
    },
    {
      label: 'Ready for Pickup',
      value: readyCount,
      icon: Clock,
      accent: 'text-emerald-400',
      bg: 'bg-emerald-500/15',
      border: 'border-emerald-500/30',
    },
    {
      label: 'Completed Today',
      value: completedToday,
      icon: CheckCircle2,
      accent: 'text-sky-400',
      bg: 'bg-sky-500/15',
      border: 'border-sky-500/30',
    },
    {
      label: "Today's Revenue",
      value: formatRupees(totalRevenue),
      icon: IndianRupee,
      accent: 'text-[#FF7A00]',
      bg: 'bg-[#FF7A00]/15',
      border: 'border-[#FF7A00]/30',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9E9E9E]">
                {stat.label}
              </p>
              <p className="text-2xl font-extrabold text-white mt-1 tracking-tight">
                {stat.value}
              </p>
            </div>
            <div
              className={`w-11 h-11 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-center shrink-0`}
            >
              <Icon className={`w-5 h-5 ${stat.accent}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
