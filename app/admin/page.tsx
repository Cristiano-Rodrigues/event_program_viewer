import { getActivities, logoutAdmin } from '@/app/actions';
import { AdminActivityList } from '@/components/admin-activity-list';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '@vercel/postgres';
import { revalidatePath } from 'next/cache';

export const revalidate = 0; // Always fetch latest for admin

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  
  if (!session || session.value !== 'authenticated') {
    redirect('/admin/login');
  }

  const activities = await getActivities();

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Painel do Administrador</h1>
            <p className="mt-2 text-sm text-gray-500">
              Gerir o estado das atividades da Jornada Tech.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
              &larr; Voltar à Visão Pública
            </Link>
            <form action={logoutAdmin}>
              <button type="submit" className="px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-md font-medium">
                Sair
              </button>
            </form>
          </div>
        </div>

        {activities.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">Nenhuma atividade encontrada.</p>
            <Link href="/api/seed" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Popular Banco de Dados
            </Link>
          </div>
        ) : (
          <AdminActivityList activities={activities} />
        )}
      </div>
    </main>
  );
}
