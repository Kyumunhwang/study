import { NextResponse } from 'next/server';
import { getSheetData } from '@/lib/googleSheets';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date'); // e.g. '2026-05-29'

  if (!date) {
    return NextResponse.json({ error: 'Missing date' }, { status: 400 });
  }

  try {
    const [usersRows, weeklyRows, dailyRows, taskRows, logRows] = await Promise.all([
      getSheetData('Users!A2:C'),
      getSheetData('WeeklyPlans!A2:E'),
      getSheetData('DailyPlans!A2:D'),
      getSheetData('Tasks!A2:E'),
      getSheetData('TeacherLogs!A2:G')
    ]);

    // Only get students
    const students = usersRows.filter(row => row[2] === 'student').map(row => ({
      user_id: row[0]
    }));

    const weeklyPlans = weeklyRows.map(row => ({
      plan_id: row[0], user_id: row[1]
    }));

    const todaysDailyPlans = dailyRows.filter(row => row[2] === date).map(row => ({
      daily_id: row[0], plan_id: row[1], date: row[2]
    }));
    
    // Map daily_id to user_id
    const dailyIdToUserId: Record<string, string> = {};
    todaysDailyPlans.forEach(dp => {
      const wp = weeklyPlans.find(w => w.plan_id === dp.plan_id);
      if (wp) {
        dailyIdToUserId[dp.daily_id] = wp.user_id;
      }
    });

    const dailyIds = todaysDailyPlans.map(d => d.daily_id);
    const todaysTasks = taskRows.filter(row => dailyIds.includes(row[1])).map(row => ({
      task_id: row[0], daily_id: row[1], subject: row[2], is_completed: row[4]?.toString().toLowerCase() === 'true',
      user_id: dailyIdToUserId[row[1]]
    }));

    const todaysLogs = logRows.filter(row => row[2] === date).map(row => ({
      log_id: row[0], user_id: row[1], date: row[2], time_slot: row[3], target_student_id: row[4], behavior_note: row[5], handoff_note: row[6]
    }));

    return NextResponse.json({ students, todaysTasks, todaysLogs });
  } catch (error) {
    console.error('Fetch teacher data error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
