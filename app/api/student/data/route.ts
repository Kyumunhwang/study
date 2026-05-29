import { NextResponse } from 'next/server';
import { getSheetData } from '@/lib/googleSheets';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
  }

  try {
    const [weeklyRows, dailyRows, taskRows] = await Promise.all([
      getSheetData('WeeklyPlans!A2:E'),
      getSheetData('DailyPlans!A2:D'),
      getSheetData('Tasks!A2:E')
    ]);

    const weeklyPlans = weeklyRows.filter(row => row[1] === userId && row[3] && row[3].trim() !== '').map(row => ({
      plan_id: row[0] || '', user_id: row[1] || '', week_number: row[2] || '', goal_text: row[3] || '', created_at: row[4] || ''
    }));

    const planIds = weeklyPlans.map(p => p.plan_id);
    const dailyPlans = dailyRows.filter(row => planIds.includes(row[1])).map(row => ({
      daily_id: row[0] || '', plan_id: row[1] || '', date: row[2] || '', status: row[3] || ''
    }));

    const dailyIds = dailyPlans.map(d => d.daily_id);
    const tasks = taskRows.filter(row => dailyIds.includes(row[1])).map(row => ({
      task_id: row[0] || '', daily_id: row[1] || '', subject: row[2] || '', content: row[3] || '', is_completed: row[4]?.toString().toLowerCase() === 'true'
    }));

    return NextResponse.json({ weeklyPlans, dailyPlans, tasks });
  } catch (error) {
    console.error('Fetch data error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
