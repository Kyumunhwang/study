import { NextResponse } from 'next/server';
import { appendSheetData } from '@/lib/googleSheets';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, payload } = body;

    if (action === 'ADD_LOG') {
      const { log_id, user_id, date, time_slot, target_student_id, behavior_note, handoff_note } = payload;
      await appendSheetData('TeacherLogs!A:G', [[log_id, user_id, date, time_slot, target_student_id, behavior_note, handoff_note]]);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Action error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
