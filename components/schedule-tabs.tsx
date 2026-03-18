'use client';

import { Activity } from '@/app/actions';
import { ActivityCard, formatDateUTC, formatDateDDMMYYYY, getActivityStatus } from '@/components/activity-card';
import { useState, useEffect } from 'react';
import { cn } from '@/components/activity-card';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type FilterStatus = 'all' | 'upcoming' | 'ongoing' | 'finished';

export function ScheduleTabs({ activities }: { activities: Activity[] }) {
  const router = useRouter();
  const days = Array.from(new Set(activities.map(a => formatDateUTC(a.day)))).sort();
  const [activeDay, setActiveDay] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    
    if (days.includes(todayStr)) {
      return todayStr;
    }
    return days[0];
  });
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 5000);
    return () => clearInterval(interval);
  }, [router]);

  if (activities.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Nenhuma atividade encontrada. Por favor, popule o banco de dados.</p>
        <Link href="/api/seed" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          Popular Banco de Dados
        </Link>
      </div>
    );
  }

  const filteredActivities = activities.filter(a => {
    const isSameDay = formatDateUTC(a.day) === activeDay;
    if (!isSameDay) return false;
    
    if (statusFilter === 'all') return true;
    return getActivityStatus(a) === statusFilter;
  });

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex space-x-2 mb-4 overflow-x-auto pb-2">
        {days.map((day, index) => (
          <button
            key={day}
            onClick={() => setActiveDay(day)}
            className={cn(
              "px-6 py-3 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
              activeDay === day
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
            )}
          >
            Dia {index + 1} - {formatDateDDMMYYYY(day)}
          </button>
        ))}
      </div>

      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setStatusFilter('all')}
          className={cn(
            "px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
            statusFilter === 'all'
              ? "bg-gray-800 text-white"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          )}
        >
          Todas
        </button>
        <button
          onClick={() => setStatusFilter('ongoing')}
          className={cn(
            "px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
            statusFilter === 'ongoing'
              ? "bg-green-600 text-white"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          )}
        >
          Em andamento
        </button>
        <button
          onClick={() => setStatusFilter('upcoming')}
          className={cn(
            "px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
            statusFilter === 'upcoming'
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          )}
        >
          Em breve
        </button>
        <button
          onClick={() => setStatusFilter('finished')}
          className={cn(
            "px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
            statusFilter === 'finished'
              ? "bg-gray-500 text-white"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          )}
        >
          Concluídas
        </button>
      </div>

      <div className="space-y-4">
        {filteredActivities.length > 0 ? (
          filteredActivities.map(activity => (
            <ActivityCard key={activity.id} activity={activity} />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500 bg-white rounded-xl border border-gray-100">
            Nenhuma atividade encontrada com este filtro.
          </div>
        )}
      </div>
    </div>
  );
}
