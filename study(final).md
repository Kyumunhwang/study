# 제품 요구사항 정의서 (PRD) - 최종본

## 1. 프로젝트 개요 (Project Overview)
* **프로젝트명:** Lighthouse Study Tracker (등대 여름학교 자기주도학습 관리 시스템)
* **배경:** 여름방학 4주 동안 다른 수업 외 남는 시간에 자습(Self-study)을 하는 8명의 학생들을 유기적으로 관리하고, 여러 교사가 시간별로 교대하며 학생들의 학습 상태를 모니터링 및 피드백을 인수인계할 수 있는 도구.
* **핵심 제약 조건:** * Antigravity 환경을 활용하여 가볍고 빠른 웹 애플리케이션 구축.
  * 데이터는 Google Sheets API를 통해 완벽히 영구 보존.

## 2. 시스템 아키텍처 및 기술 스택
* **UI & 애플리케이션 계층:** Antigravity 
  * Antigravity의 강점을 살려 프론트엔드 라우팅(학생 포탈 / 교사 포탈 화면 분리) 및 효율적인 상태 관리 구현.
* **데이터베이스:** Google Sheets (Google Sheets API 연동)
  * 클라우드 기반 영구 저장소로 활용하여 컨테이너 초기화 시에도 데이터 유실 방지.
* **인증 및 보안:** Antigravity 환경의 서버 사이드 환경변수(ENV)나 시크릿 관리 도구를 활용하여 Google Service Account JSON 키 은닉.

## 3. 데이터 모델링 (Google Sheets 구조)
1개의 구글 스프레드시트 파일에 5개의 시트(Tab)를 구성하여 관계형 데이터베이스처럼 활용합니다.

1. **Users:** `user_id` (학번 또는 교사ID), `password`, `role` (student/teacher)
   * 학생과 교사의 로그인 및 권한 판별을 위한 시트.
2. **WeeklyPlans:** `plan_id`, `user_id`, `week_number`, `goal_text`, `created_at`
   * 매주 월요일 작성하는 주간 목표 관리.
3. **DailyPlans:** `daily_id`, `plan_id`, `date`, `status`
   * 일일 계획의 마스터 정보.
4. **Tasks:** `task_id`, `daily_id`, `subject`, `content`, `is_completed`
   * 학생들이 스스로 학습 영역(과목 및 상세 내용)을 직접 입력하고 달성 여부를 체크하는 세부 항목.
5. **TeacherLogs:** `log_id`, `user_id` (작성 교사ID), `date`, `time_slot`, `target_student_id`, `behavior_note`, `handoff_note`
   * 시간별 교사 모니터링 기록 및 다음 교사 전달 사항.

## 4. 기능적 요구사항
### 4.1 학생 포탈 (Student Portal)
* **주간 계획 폼:** 매주 월요일 주간 목표 수립.
* **일일 계획 폼:** 매일 아침 주간 계획을 바탕으로 당일의 세부 학습 항목(Tasks)을 직접 입력하고 수정.
* **실시간 체크리스트:** 자습 시간 중 학습 완료 항목을 체크하면 즉시 Google Sheets에 반영되며, 당일 진행률 시각화 표시.

### 4.2 교사 포탈 (Teacher Portal)
* **실시간 대시보드:** 8명 학생의 당일 계획 및 실시간 달성률을 한눈에 파악.
* **인수인계 일지 작성:** 교시(Time Slot)별 담당 교사가 학생 관찰 내용과 다음 교사를 위한 인수인계(Handoff) 메모 작성.
* **타임라인 뷰:** 이전 교시 교사들이 남긴 메모를 시간 역순으로 조회하여 관리의 연속성 확보.

## 5. 배포 및 운영 (Antigravity 기반)
1. **환경 설정:** Google Cloud Console에서 Google Sheets API 활성화 및 서비스 계정 키(JSON) 발급 후, 생성한 구글 시트에 편집자 권한 부여.
2. **개발:** Antigravity 환경에서 학생용/교사용 UI 컴포넌트를 개발하고, Google Sheets API와의 비동기 통신 로직(Read/Write) 구현.
3. **배포:** Antigravity 프로젝트를 호스팅 환경에 배포하고, 서버 환경 변수에 Google API 키 등록.
4. **운영 & 백업:** 관리자 및 교사는 필요시 시스템을 거치지 않고 Google Sheets에 직접 접속해 데이터를 확인하거나 엑셀(xlsx)로 다운로드하여 영구 보관.
