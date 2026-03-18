import { getActivity } from '@/app/actions';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDateUTC, formatTimeUTC } from '@/components/activity-card';
import { EditActivityForm } from '@/components/edit-activity-form';

export default async function EditActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  if (!session || session.value !== 'authenticated') {
    redirect('/admin/login');
  }

  const { id } = await params;
  const activity = await getActivity(id);

  if (!activity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Atividade não encontrada.</p>
          <Link href="/admin" className="text-blue-600 hover:text-blue-800">&larr; Voltar ao painel</Link>
        </div>
      </div>
    );
  }

  const dayFormatted = formatDateUTC(activity.day);
  const startFormatted = `${formatDateUTC(activity.start_time)}T${formatTimeUTC(activity.start_time)}`;
  const endFormatted = `${formatDateUTC(activity.end_time)}T${formatTimeUTC(activity.end_time)}`;

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Editar Atividade</h1>
          <Link href="/admin" className="text-blue-600 hover:text-blue-800 font-medium">&larr; Voltar</Link>
        </div>
        <EditActivityForm 
          id={id} 
          activity={activity} 
          dayFormatted={dayFormatted} 
          startFormatted={startFormatted} 
          endFormatted={endFormatted} 
        />
      </div>
    </main>
  );
}
