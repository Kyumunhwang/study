"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TeacherPortal() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({ students: [], todaysTasks: [], todaysLogs: [] });
  
  const [selectedStudent, setSelectedStudent] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [behaviorNote, setBehaviorNote] = useState('');
  const [handoffNote, setHandoffNote] = useState('');

  const router = useRouter();
  const currentDateStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'teacher') {
      router.push('/login');
      return;
    }
    setUser(parsedUser);
    fetchData();
    
    // Auto refresh every 30 seconds for real-time feel
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/teacher/data?date=${currentDateStr}&t=${Date.now()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !timeSlot || !behaviorNote) return;

    const log_id = `LOG-${Date.now()}`;
    await fetch('/api/teacher/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'ADD_LOG',
        payload: {
          log_id, 
          user_id: user.userId, 
          date: currentDateStr, 
          time_slot: timeSlot, 
          target_student_id: selectedStudent, 
          behavior_note: behaviorNote, 
          handoff_note: handoffNote
        }
      })
    });

    setBehaviorNote('');
    setHandoffNote('');
    fetchData();
  };

  if (loading && !data.students.length) return <div className="container">로딩 중...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h2>교사 포탈 ({currentDateStr})</h2>
        <button className="btn btn-secondary" onClick={() => { localStorage.clear(); router.push('/login'); }}>로그아웃</button>
      </div>

      <div className="grid grid-cols-2 gap-6" style={{ gridTemplateColumns: '2fr 1fr' }}>
        
        {/* Left Column: Dashboard & Logs Timeline */}
        <div>
          <div className="card mb-4">
            <h3 style={{ marginBottom: '1rem' }}>학생 실시간 달성률 대시보드</h3>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {data.students.map((student: any) => {
                const sTasks = data.todaysTasks.filter((t: any) => t.user_id === student.user_id);
                const total = sTasks.length;
                const completed = sTasks.filter((t: any) => t.is_completed).length;
                const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
                
                return (
                  <div key={student.user_id} style={{ border: '1px solid var(--border)', borderRadius: '8px', padding: '1rem' }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{student.user_id}</div>
                    <div style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '0.5rem' }}>진행률: {percent}% ({completed}/{total})</div>
                    <div style={{ height: '6px', background: 'var(--surface)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${percent}%`, height: '100%', background: percent === 100 ? 'var(--success)' : 'var(--primary)', transition: 'width 0.3s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>인수인계 타임라인</h3>
            {data.todaysLogs.length === 0 ? (
              <p style={{ opacity: 0.6 }}>오늘 등록된 일지가 없습니다.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Sort descending (latest first) */}
                {[...data.todaysLogs].reverse().map((log: any) => (
                  <div key={log.log_id} style={{ borderLeft: '4px solid var(--primary)', paddingLeft: '1rem', background: 'var(--surface)', padding: '1rem', borderRadius: '0 8px 8px 0' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                      {log.time_slot} | 작성자: {log.user_id} | 대상: {log.target_student_id}
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold' }}>관찰 내용: </span> {log.behavior_note}
                    </div>
                    {log.handoff_note && (
                      <div style={{ background: 'var(--warning)', color: '#000', padding: '0.5rem', borderRadius: '4px', fontSize: '0.9rem' }}>
                        <span style={{ fontWeight: 'bold' }}>인수인계: </span> {log.handoff_note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Handoff Form */}
        <div>
          <div className="card" style={{ position: 'sticky', top: '100px' }}>
            <h3 style={{ marginBottom: '1rem' }}>인수인계 일지 작성</h3>
            <form onSubmit={handleAddLog}>
              <div className="input-group">
                <label className="input-label">대상 학생</label>
                <select className="input-field" value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} required>
                  <option value="">학생 선택</option>
                  {data.students.map((s: any) => (
                    <option key={s.user_id} value={s.user_id}>{s.user_id}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">시간(교시)</label>
                <input type="text" className="input-field" placeholder="예: 1교시 (09:00-10:00)" value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required />
              </div>
              <div className="input-group">
                <label className="input-label">관찰 내용</label>
                <textarea className="input-field" rows={3} placeholder="학습 태도, 특이사항 등" value={behaviorNote} onChange={e => setBehaviorNote(e.target.value)} required />
              </div>
              <div className="input-group">
                <label className="input-label">다음 교사 전달사항 (선택)</label>
                <textarea className="input-field" rows={2} placeholder="다음 교시 선생님이 확인해야 할 사항" value={handoffNote} onChange={e => setHandoffNote(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>일지 등록</button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
