import Link from 'next/link';

export default function Home() {
  return (
    <div className="container animate-fade-in" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
      <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>
        Lighthouse Study Tracker
      </h1>
      <p style={{ fontSize: '1.25rem', color: 'var(--foreground)', opacity: 0.8, maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        여름학교 학생들의 자기주도학습을 효율적으로 관리하고, 교사 간 원활한 인수인계를 돕는 스마트 모니터링 시스템입니다.
      </p>
      
      <div className="grid grid-cols-2 gap-6" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>학생 포탈</h2>
          <p style={{ marginBottom: '2rem', opacity: 0.8 }}>주간 및 일일 학습 계획을 수립하고, 실시간으로 학습 달성률을 기록하세요.</p>
          <Link href="/login" className="btn btn-primary" style={{ width: '100%' }}>
            학생으로 로그인
          </Link>
        </div>
        
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>교사 포탈</h2>
          <p style={{ marginBottom: '2rem', opacity: 0.8 }}>학생들의 실시간 학습 현황을 대시보드로 확인하고 인수인계 일지를 작성하세요.</p>
          <Link href="/login" className="btn btn-secondary" style={{ width: '100%' }}>
            교사로 로그인
          </Link>
        </div>
      </div>
    </div>
  );
}
