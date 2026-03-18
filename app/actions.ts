'use server';

import { sql } from '@vercel/postgres';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export type Activity = {
  id: string;
  title: string;
  day: Date;
  start_time: Date;
  end_time: Date;
  location: string;
  responsible: string;
  status_override: 'upcoming' | 'ongoing' | 'finished' | null;
};

export async function getActivities(): Promise<Activity[]> {
  try {
    const { rows } = await sql<Activity>`
      SELECT * FROM activities
      ORDER BY start_time ASC
    `;
    return rows;
  } catch (error) {
    console.error('Failed to fetch activities:', error);
    return [];
  }
}

export async function updateActivityStatus(id: string, status: 'upcoming' | 'ongoing' | 'finished' | null) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  if (!session || session.value !== 'authenticated') {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    if (status === null) {
      await sql`
        UPDATE activities
        SET status_override = NULL
        WHERE id = ${id}
      `;
    } else {
      await sql`
        UPDATE activities
        SET status_override = ${status}
        WHERE id = ${id}
      `;
    }
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to update activity status:', error);
    return { success: false, error: 'Failed to update status' };
  }
}

export async function loginAdmin(prevState: any, formData: FormData) {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  try {
    const { rows } = await sql`
      SELECT * FROM admins WHERE username = ${username} AND password = ${password}
    `;

    if (rows.length > 0) {
      const cookieStore = await cookies();
      cookieStore.set('admin_session', 'authenticated', {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 60 * 60 * 24, // 1 day
        path: '/',
      });
    } else {
      return { error: 'Credenciais inválidas' };
    }
  } catch (error) {
    console.error('Login error:', error);
    return { error: 'Erro ao conectar ao banco de dados' };
  }

  redirect('/admin');
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_session');
  redirect('/admin/login');
}

export async function deleteActivity(id: string) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  if (!session || session.value !== 'authenticated') {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    await sql`DELETE FROM activities WHERE id = ${id}`;
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete activity:', error);
    return { success: false, error: 'Failed to delete activity' };
  }
}

export async function getActivity(id: string): Promise<Activity | null> {
  try {
    const { rows } = await sql<Activity>`SELECT * FROM activities WHERE id = ${id}`;
    return rows[0] || null;
  } catch (error) {
    console.error('Failed to fetch activity:', error);
    return null;
  }
}

export async function updateActivity(id: string, formData: FormData) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  if (!session || session.value !== 'authenticated') {
    return { success: false, error: 'Unauthorized' };
  }

  const title = formData.get('title') as string;
  const day = formData.get('day') as string;
  const start_time = formData.get('start_time') as string;
  const end_time = formData.get('end_time') as string;
  const location = formData.get('location') as string;
  const responsible = formData.get('responsible') as string;

  try {
    await sql`
      UPDATE activities
      SET title = ${title},
          day = ${day},
          start_time = ${start_time},
          end_time = ${end_time},
          location = ${location},
          responsible = ${responsible}
      WHERE id = ${id}
    `;
    
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to update activity:', error);
    return { success: false, error: 'Failed to update activity' };
  }
}

