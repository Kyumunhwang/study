import { NextResponse } from 'next/server';
import { getSheetData } from '@/lib/googleSheets';

export async function POST(request: Request) {
  try {
    const { userId, password } = await request.json();

    if (!userId || !password) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    const rows = await getSheetData('Users!A2:C');
    
    const user = rows.find(row => row[0] === userId && row[1] === password);
    
    if (user) {
      return NextResponse.json({
        userId: user[0],
        role: user[2] // 'student' or 'teacher'
      });
    }

    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
