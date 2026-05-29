"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
      });

      if (res.ok) {
        const data = await res.json();
        // Simple auth for a lightweight app: store in localStorage
        localStorage.setItem('user', JSON.stringify(data));
        
        if (data.role === 'student') {
          router.push('/student');
        } else if (data.role === 'teacher') {
          router.push('/teacher');
        } else {
          setError('알 수 없는 권한입니다.');
        }
      } else {
        const errorData = await res.json();
        setError(errorData.error || '로그인 실패');
      }
    } catch (err) {
      setError('서버와 통신할 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>로그인</h2>
        {error && (
          <div style={{ background: 'var(--danger)', color: '#fff', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label" htmlFor="userId">아이디 (학번 또는 교사ID)</label>
            <input 
              id="userId"
              type="text" 
              className="input-field" 
              value={userId} 
              onChange={(e) => setUserId(e.target.value)} 
              required 
            />
          </div>
          <div className="input-group">
            <label className="input-label" htmlFor="password">비밀번호</label>
            <input 
              id="password"
              type="password" 
              className="input-field" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  );
}
