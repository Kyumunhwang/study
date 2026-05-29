import { NextResponse } from 'next/server';
import { getSheetData, appendSheetData, updateSheetData } from '@/lib/googleSheets';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, payload } = body;

    if (action === 'ADD_WEEKLY_PLAN') {
      const { plan_id, user_id, week_number, goal_text, created_at } = payload;
      await appendSheetData('WeeklyPlans!A:E', [[plan_id, user_id, week_number, goal_text, created_at]]);
      return NextResponse.json({ success: true });
    }

    if (action === 'UPDATE_WEEKLY_PLAN') {
      const { plan_id, goal_text } = payload;
      const plans = await getSheetData('WeeklyPlans!A:E');
      const rowIndex = plans.findIndex(row => row[0] === plan_id);
      
      if (rowIndex !== -1) {
        const exactRow = rowIndex + 1; 
        const rowData = plans[rowIndex];
        rowData[3] = goal_text;
        await updateSheetData(`WeeklyPlans!A${exactRow}:E${exactRow}`, [rowData]);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }

    if (action === 'DELETE_WEEKLY_PLAN') {
      const { plan_id } = payload;
      const plans = await getSheetData('WeeklyPlans!A:E');
      const rowIndex = plans.findIndex(row => row[0] === plan_id);
      
      if (rowIndex !== -1) {
        const exactRow = rowIndex + 1; 
        const rowData = plans[rowIndex];
        rowData[3] = ''; // clear text
        await updateSheetData(`WeeklyPlans!A${exactRow}:E${exactRow}`, [rowData]);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
    }


    if (action === 'ADD_DAILY_PLAN') {
      const { daily_id, plan_id, date, status } = payload;
      await appendSheetData('DailyPlans!A:D', [[daily_id, plan_id, date, status]]);
      return NextResponse.json({ success: true });
    }

    if (action === 'ADD_TASK') {
      const { task_id, daily_id, subject, content, is_completed } = payload;
      await appendSheetData('Tasks!A:E', [[task_id, daily_id, subject, content, is_completed.toString()]]);
      return NextResponse.json({ success: true });
    }

    if (action === 'TOGGLE_TASK') {
      const { task_id, is_completed } = payload;
      const tasks = await getSheetData('Tasks!A:E');
      // Find row index (Adding 1 because Sheets are 1-indexed)
      // tasks includes header if we fetched A1:E, but our getSheetData uses A:E so it includes header at index 0.
      const rowIndex = tasks.findIndex(row => row[0] === task_id);
      
      if (rowIndex !== -1) {
        const exactRow = rowIndex + 1; 
        const rowData = tasks[rowIndex];
        rowData[4] = is_completed.toString(); // Update is_completed
        
        await updateSheetData(`Tasks!A${exactRow}:E${exactRow}`, [rowData]);
        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Action error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
