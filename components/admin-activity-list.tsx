'use client';

import { Activity, updateActivityStatus, deleteActivity } from '@/app/actions';
import { getActivityStatus, formatTimeUTC, formatDateDDMMYYYY } from '@/components/activity-card';
import { useTransition, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';

export function AdminActivityList({ activities }: { activities: Activity[] }) {
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleStatusChange = (id: string, status: 'upcoming' | 'ongoing' | 'finished' | null) => {
    startTransition(async () => {
      const result = await updateActivityStatus(id, status);
      if (result.success) {
        toast.success('Estado da atividade atualizado com sucesso!');
      } else {
        if (result.error === 'Unauthorized') {
          window.location.href = '/admin/login';
        } else {
          toast.error('Erro ao atualizar o estado da atividade.');
        }
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const result = await deleteActivity(id);
      if (result.success) {
        toast.success('Atividade excluída com sucesso!');
      } else {
        if (result.error === 'Unauthorized') {
          window.location.href = '/admin/login';
        } else {
          toast.error('Erro ao excluir a atividade.');
        }
      }
      setDeletingId(null);
    });
  };

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horário</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atividade</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {activities.map((activity) => {
            const currentStatus = getActivityStatus(activity);
            
            return (
              <tr key={activity.id} className={isPending ? 'opacity-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDateDDMMYYYY(activity.start_time).substring(0, 5)}, {formatTimeUTC(activity.start_time)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="font-medium">{activity.title}</div>
                  <div className="text-gray-500 text-xs">{activity.responsible}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap" suppressHydrationWarning>
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${currentStatus === 'ongoing' ? 'bg-green-100 text-green-800' : 
                      currentStatus === 'finished' ? 'bg-gray-100 text-gray-800' : 
                      'bg-blue-100 text-blue-800'}`} suppressHydrationWarning>
                    {currentStatus === 'ongoing' ? 'Em andamento' : currentStatus === 'finished' ? 'Concluído' : 'Em breve'}
                  </span>
                  {activity.status_override && (
                    <span className="ml-2 text-xs text-orange-500 font-medium">(Manual)</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => handleStatusChange(activity.id, 'ongoing')}
                      disabled={isPending}
                      className="text-green-600 hover:text-green-900 disabled:opacity-50"
                    >
                      Iniciar
                    </button>
                    <button
                      onClick={() => handleStatusChange(activity.id, 'finished')}
                      disabled={isPending}
                      className="text-gray-600 hover:text-gray-900 disabled:opacity-50"
                    >
                      Concluir
                    </button>
                    <button
                      onClick={() => handleStatusChange(activity.id, null)}
                      disabled={isPending}
                      className="text-blue-600 hover:text-blue-900 disabled:opacity-50"
                    >
                      Repor
                    </button>

                    <span className="text-gray-300">|</span>

                    <Link href={`/admin/edit/${activity.id}`} className="text-indigo-600 hover:text-indigo-900">
                      Editar
                    </Link>

                    {deletingId === activity.id ? (
                      <div className="flex items-center space-x-2 bg-red-50 px-2 py-1 rounded">
                        <span className="text-xs text-red-800">Certeza?</span>
                        <button onClick={() => handleDelete(activity.id)} disabled={isPending} className="text-red-700 font-bold hover:text-red-900">Sim</button>
                        <button onClick={() => setDeletingId(null)} disabled={isPending} className="text-gray-600 hover:text-gray-900">Não</button>
                      </div>
                    ) : (
                      <button onClick={() => setDeletingId(activity.id)} disabled={isPending} className="text-red-600 hover:text-red-900 disabled:opacity-50">
                        Excluir
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

