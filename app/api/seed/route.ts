import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Drop existing tables to apply the new dates and times
    await sql`DROP TABLE IF EXISTS activities;`;
    await sql`DROP TABLE IF EXISTS admins;`;

    // Create tables
    await sql`
      CREATE TABLE activities (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        title TEXT NOT NULL,
        day DATE NOT NULL,
        start_time TIMESTAMP NOT NULL,
        end_time TIMESTAMP NOT NULL,
        location TEXT,
        responsible TEXT,
        status_override TEXT CHECK (status_override IN ('upcoming', 'ongoing', 'finished'))
      );
    `;

    await sql`
      CREATE TABLE admins (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      );
    `;

    // Seed Admin
    await sql`
      INSERT INTO admins (username, password) VALUES ('admin', 'admin.utah#3@2022x');
    `;

    // Seed Activities (Dates: 2026-03-19 and 2026-03-20, Times: -1 hour)
    await sql`
      INSERT INTO activities (title, day, start_time, end_time, location, responsible) VALUES
      -- Day 1: 2026-03-19
      ('Abertura do evento', '2026-03-19', '2026-03-19 08:30:00', '2026-03-19 09:00:00', 'Auditório', 'Corpo diretivo ISAF'),
      ('Abertura Hackathon', '2026-03-19', '2026-03-19 09:00:00', '2026-03-19 09:30:00', 'Auditório', 'Elas no Code'),
      ('Momento cultural', '2026-03-19', '2026-03-19 09:30:00', '2026-03-19 09:40:00', '', 'Música'),
      ('Hackathon', '2026-03-19', '2026-03-19 09:40:00', '2026-03-19 15:00:00', 'Lab. Informática', 'Equipas Femininas'),
      ('Abertura Sessão da Tarde', '2026-03-19', '2026-03-19 12:00:00', '2026-03-19 12:10:00', 'Auditório', 'Mestre Cerimônia'),
      ('Momento conversa (Mercado de TI em Angola - Desafios e Oportunidades)', '2026-03-19', '2026-03-19 12:10:00', '2026-03-19 12:50:00', 'Auditório', 'ARPTIC'),
      ('Pitchs (4)', '2026-03-19', '2026-03-19 12:50:00', '2026-03-19 13:30:00', 'Auditório', 'Expositores dos Projectos'),
      ('Palestra (CiberSegurança como vantagem competitiva para startups)', '2026-03-19', '2026-03-19 13:35:00', '2026-03-19 14:05:00', 'Auditório', 'Cyber0'),
      ('Momento cultural', '2026-03-19', '2026-03-19 14:05:00', '2026-03-19 14:20:00', '', 'Música'),
      ('Encerramento dia 01', '2026-03-19', '2026-03-19 14:20:00', '2026-03-19 14:30:00', 'Auditório', 'Coordenador do Curso'),

      -- Day 2: 2026-03-20
      ('Abertura do Evento', '2026-03-20', '2026-03-20 08:30:00', '2026-03-20 09:00:00', 'Auditório', 'Dr. Martha'),
      ('O papel dos sistemas de Informação na transformação tecnológica e no futuro de Angola', '2026-03-20', '2026-03-20 09:00:00', '2026-03-20 09:30:00', 'Auditório', 'Eng. Luís Fernandes'),
      ('Infraestrutura Digital de Angola: Papel dos dados na transformação digital', '2026-03-20', '2026-03-20 09:30:00', '2026-03-20 10:00:00', 'Auditório', 'Lírio Ramalheira - SETIC FP'),
      ('Momento cultural', '2026-03-20', '2026-03-20 10:00:00', '2026-03-20 10:10:00', 'Auditório', 'Música'),
      ('Abertura Sessão da Tarde', '2026-03-20', '2026-03-20 12:00:00', '2026-03-20 12:10:00', 'Auditório', 'Mestre Cerimônia'),
      ('Pitchs (4)', '2026-03-20', '2026-03-20 12:10:00', '2026-03-20 12:50:00', 'Auditório', 'Expositores'),
      ('Mesa Redonda: Aplicação de IA para a escalabilidade e eficiência de negócios', '2026-03-20', '2026-03-20 12:50:00', '2026-03-20 13:15:00', 'Auditório', 'TIS, ETIC'),
      ('Premiação Hackathon', '2026-03-20', '2026-03-20 13:20:00', '2026-03-20 14:05:00', 'Auditório', 'Elas no Code'),
      ('Encerramento do Evento', '2026-03-20', '2026-03-20 14:05:00', '2026-03-20 14:20:00', 'Auditório', 'Corpo Directivo ISAF');
    `;
    return NextResponse.json({ message: 'Banco de dados populado com sucesso!' });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
