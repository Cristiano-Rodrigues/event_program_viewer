import { getActivities } from './actions';
import { ScheduleTabs } from '@/components/schedule-tabs';

export const revalidate = 5; // Revalidate every 5 seconds for auto-refresh

export default async function Home() {
  const activities = await getActivities();

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
            Programa - Jornada Tech
          </h1>
          <p className="mt-4 text-xl text-gray-500">
            Tecnologia, inovação e o futuro de Angola
          </p>
        </div>

        <ScheduleTabs activities={activities} />
      </div>
    </main>
  );
}
