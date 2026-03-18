import { Activity } from '@/app/actions';
import { MapPin, User, Clock } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimeUTC(dateInput: Date | string) {
  const date = new Date(dateInput);
  return date.toISOString().substring(11, 16);
}

export function formatDateUTC(dateInput: Date | string) {
  const date = new Date(dateInput);
  return date.toISOString().substring(0, 10);
}

export function formatDateDDMMYYYY(dateInput: Date | string) {
  const date = new Date(dateInput);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export function getActivityStatus(activity: Activity): 'upcoming' | 'ongoing' | 'finished' {
  if (activity.status_override) {
    return activity.status_override;
  }

  // Adjust 'now' to Angola time (UTC+1) to compare with the wall-clock time stored in DB
  const now = new Date();
  const angolaOffset = 1 * 60 * 60 * 1000;
  const nowAngola = new Date(now.getTime() + angolaOffset);

  const start = new Date(activity.start_time);
  const end = new Date(activity.end_time);

  if (nowAngola > end) {
    return 'finished';
  }
  if (nowAngola >= start && nowAngola <= end) {
    return 'ongoing';
  }
  return 'upcoming';
}

export function ActivityCard({ activity }: { activity: Activity }) {
  const status = getActivityStatus(activity);

  const statusColors = {
    upcoming: 'bg-blue-100 text-blue-800 border-blue-200',
    ongoing: 'bg-green-100 text-green-800 border-green-200',
    finished: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  const statusLabels = {
    upcoming: 'Em breve',
    ongoing: 'Em andamento',
    finished: 'Concluído',
  };

  return (
    <div className={cn(
      "p-4 rounded-xl border transition-all duration-200",
      status === 'ongoing' ? 'shadow-md border-green-300 bg-white' : 'bg-white/50 border-gray-100'
    )} suppressHydrationWarning>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-lg text-gray-900 leading-tight">
          {activity.title}
        </h3>
        <span className={cn(
          "px-2.5 py-1 rounded-full text-xs font-medium border",
          statusColors[status]
        )} suppressHydrationWarning>
          {statusLabels[status]}
        </span>
      </div>
      
      <div className="space-y-2 mt-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>
            {formatTimeUTC(activity.start_time)} - {formatTimeUTC(activity.end_time)}
          </span>
        </div>
        
        {activity.location && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span>{activity.location}</span>
          </div>
        )}
        
        {activity.responsible && (
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span>{activity.responsible}</span>
          </div>
        )}
      </div>
    </div>
  );
}
