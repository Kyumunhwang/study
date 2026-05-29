"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentPortal() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({ weeklyPlans: [], dailyPlans: [], tasks: [] });
  
  const [newWeeklyGoal, setNewWeeklyGoal] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('');
  const [newTaskContent, setNewTaskContent] = useState('');

  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editGoalText, setEditGoalText] = useState('');
  
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'student') {
      router.push('/login');
      return;
    }
    setUser(parsedUser);
    fetchData(parsedUser.userId);
  }, []);

  const fetchData = async (userId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/student/data?userId=${userId}&t=${Date.now()}`);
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

  const getWeekNumber = (d: Date) => {
    const date = new Date(d.getTime());
    date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay()||7));
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
    return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
  };

  const today = new Date();
  const currentWeek = `${today.getFullYear()}-W${getWeekNumber(today)}`;
  const currentDateStr = today.toISOString().split('T')[0];

  const currentWeeklyPlans = data.weeklyPlans?.filter((p: any) => p.week_number === currentWeek) || [];
  const currentDailyPlan = data.dailyPlans?.find((p: any) => p.date === currentDateStr);
  const todaysTasks = data.tasks?.filter((t: any) => t.daily_id === currentDailyPlan?.daily_id) || [];
  
  const uncompletedTasks = todaysTasks.filter((t: any) => !t.is_completed);
  const completedTasksCount = todaysTasks.length - uncompletedTasks.length;

  const handleAddWeeklyGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeeklyGoal.trim()) return;
    if (currentWeeklyPlans.length >= 5) return;
    
    const plan_id = `WP-${Date.now()}`;
    await fetch('/api/student/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'ADD_WEEKLY_PLAN',
        payload: {
          plan_id, user_id: user.userId, week_number: currentWeek, goal_text: newWeeklyGoal, created_at: currentDateStr
        }
      })
    });
    setNewWeeklyGoal('');
    fetchData(user.userId);
  };

  const handleUpdateWeeklyGoal = async (plan_id: string) => {
    if (!editGoalText.trim()) return;
    
    await fetch('/api/student/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'UPDATE_WEEKLY_PLAN',
        payload: { plan_id, goal_text: editGoalText }
      })
    });
    setEditingGoalId(null);
    setEditGoalText('');
    fetchData(user.userId);
  };

  const handleDeleteWeeklyGoal = async (plan_id: string) => {
    await fetch('/api/student/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'DELETE_WEEKLY_PLAN',
        payload: { plan_id }
      })
    });
    fetchData(user.userId);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskSubject.trim() || !newTaskContent.trim()) return;
    
    let daily_id = currentDailyPlan?.daily_id;
    
    if (!daily_id) {
      daily_id = `DP-${Date.now()}`;
      await fetch('/api/student/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ADD_DAILY_PLAN',
          payload: {
            daily_id, plan_id: currentWeeklyPlans[0]?.plan_id || '', date: currentDateStr, status: 'In Progress'
          }
        })
      });
    }

    const task_id = `T-${Date.now()}`;
    await fetch('/api/student/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'ADD_TASK',
        payload: {
          task_id, daily_id, subject: newTaskSubject, content: newTaskContent, is_completed: false
        }
      })
    });
    
    setNewTaskSubject('');
    setNewTaskContent('');
    fetchData(user.userId);
  };

  const toggleTask = async (task: any) => {
    const updatedTasks = data.tasks.map((t: any) => 
      t.task_id === task.task_id ? { ...t, is_completed: !t.is_completed } : t
    );
    setData({ ...data, tasks: updatedTasks });

    await fetch('/api/student/actions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'TOGGLE_TASK',
        payload: { task_id: task.task_id, is_completed: !task.is_completed }
      })
    });
    
    fetchData(user.userId);
  };

  if (loading && !data.weeklyPlans.length) return <div className="container">로딩 중...</div>;

  return (
    <div className="container animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h2>안녕하세요, {user?.userId} 학생!</h2>
        <button className="btn btn-secondary" onClick={() => { localStorage.clear(); router.push('/login'); }}>로그아웃</button>
      </div>

      <div className="grid grid-cols-2 gap-6" style={{ gridTemplateColumns: '1fr 2fr' }}>
        
        <div>
          <div className="card mb-4">
            <h3 style={{ marginBottom: '1rem' }}>이번 주 목표 ({currentWeek})</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
              {currentWeeklyPlans.map((plan: any) => (
                <div key={plan.plan_id} style={{ background: 'var(--surface)', padding: '0.75rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {editingGoalId === plan.plan_id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                      <input 
                        type="text" 
                        className="input-field" 
                        style={{ padding: '0.4rem 0.75rem', flex: 1 }}
                        value={editGoalText} 
                        onChange={(e) => setEditGoalText(e.target.value)}
                      />
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.75rem' }} onClick={() => handleUpdateWeeklyGoal(plan.plan_id)}>저장</button>
                      <button className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem' }} onClick={() => setEditingGoalId(null)}>취소</button>
                    </div>
                  ) : (
                    <>
                      <span style={{ flex: 1 }}>{plan.goal_text}</span>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => { setEditingGoalId(plan.plan_id); setEditGoalText(plan.goal_text); }}>수정</button>
                        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => handleDeleteWeeklyGoal(plan.plan_id)}>삭제</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            {currentWeeklyPlans.length < 5 && (
              <form onSubmit={handleAddWeeklyGoal}>
                <div className="input-group">
                  <input type="text" className="input-field" placeholder={`목표 추가 (${currentWeeklyPlans.length}/5)`} value={newWeeklyGoal} onChange={(e)=>setNewWeeklyGoal(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>목표 추가하기</button>
              </form>
            )}
          </div>
          
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>새로운 학습 등록</h3>
            <form onSubmit={handleAddTask}>
              <div className="input-group">
                <label className="input-label">과목</label>
                <input type="text" className="input-field" placeholder="예) 수학" value={newTaskSubject} onChange={(e)=>setNewTaskSubject(e.target.value)} required />
              </div>
              <div className="input-group">
                <label className="input-label">상세 내용</label>
                <input type="text" className="input-field" placeholder="예) 수능완성 3단원 풀이" value={newTaskContent} onChange={(e)=>setNewTaskContent(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>학습 추가하기</button>
            </form>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>오늘의 자습 체크리스트 ({currentDateStr})</h3>
            <span style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 'bold' }}>
              진행률: {todaysTasks.length > 0 ? Math.round((completedTasksCount / todaysTasks.length) * 100) : 0}% 
              ({completedTasksCount}/{todaysTasks.length})
            </span>
          </div>
          
          <div style={{ marginBottom: '1rem', height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              height: '100%', 
              background: 'var(--success)', 
              width: `${todaysTasks.length > 0 ? (completedTasksCount / todaysTasks.length) * 100 : 0}%`,
              transition: 'width 0.3s ease'
            }} />
          </div>

          {uncompletedTasks.length === 0 ? (
            <p style={{ opacity: 0.6, textAlign: 'center', padding: '2rem 0' }}>진행해야 할 학습이 없습니다.</p>
          ) : (
            <div>
              {uncompletedTasks.map((task: any) => (
                <div key={task.task_id} className={`task-item ${task.is_completed ? 'task-completed' : ''}`}>
                  <input 
                    type="checkbox" 
                    className="task-checkbox" 
                    checked={task.is_completed} 
                    onChange={() => toggleTask(task)} 
                  />
                  <div className="task-text">
                    <strong style={{ display: 'inline-block', width: '80px', color: 'var(--primary)' }}>{task.subject}</strong>
                    <span>{task.content}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {completedTasksCount > 0 && (
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <p style={{ fontSize: '0.9rem', opacity: 0.6, textAlign: 'center' }}>
                🎉 오늘 {completedTasksCount}개의 학습을 완료했습니다! (완료된 항목은 숨김 처리됩니다)
              </p>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
