'use client';

import { updateActivity } from '@/app/actions';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useTransition } from 'react';

export function EditActivityForm({ 
  id, 
  activity, 
  dayFormatted, 
  startFormatted, 
  endFormatted 
}: { 
  id: string, 
  activity: any, 
  dayFormatted: string, 
  startFormatted: string, 
  endFormatted: string 
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await updateActivity(id, formData);
      if (result.success) {
        toast.success('Atividade atualizada com sucesso!');
        router.push('/admin');
        router.refresh();
      } else {
        if (result.error === 'Unauthorized') {
          window.location.href = '/admin/login';
        } else {
          toast.error('Erro ao atualizar a atividade.');
        }
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Título</label>
        <input type="text" name="title" defaultValue={activity.title} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Dia</label>
        <input type="date" name="day" defaultValue={dayFormatted} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Início</label>
          <input type="datetime-local" name="start_time" defaultValue={startFormatted} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Fim</label>
          <input type="datetime-local" name="end_time" defaultValue={endFormatted} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Local</label>
        <input type="text" name="location" defaultValue={activity.location || ''} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Responsável</label>
        <input type="text" name="responsible" defaultValue={activity.responsible || ''} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500" />
      </div>
      <div className="pt-4">
        <button type="submit" disabled={isPending} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50">
          {isPending ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>
    </form>
  );
}
