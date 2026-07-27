# Net Study Time (Study Sanctuary)

웹캠 AI 자세 분석 기반 **순공부시간 측정 & 학습실 랭킹** PWA 웹앱.

스마트폰 전면 카메라와 MediaPipe Pose를 이용해 학생의 자세를 실시간 분석하고,
졸음·딴짓·자리이탈 등 **비몰입 시간을 자동으로 제거**하여 **순수 공부 시간(Net Study
Time)을 초 단위로 측정**한다. 같은 학교/학습실 학생끼리 일간·주간·월간 랭킹을 매겨
자기주도 학습을 독려한다.

> 🔗 배포: https://net-study-time.vercel.app

---

## 주요 기능

- **AI 자세 분석** — MediaPipe Pose로 33개 신체 랜드마크를 추출해 몰입/비몰입을 판정
  - 졸음/엎드림 (고개 각도, 5초 버퍼)
  - 자리 이탈 (사람 미감지)
  - 스마트폰 만지기/딴짓 (손-얼굴 거리 + 고개 방향, 3초 버퍼)
- **온디바이스 처리** — 영상은 브라우저 안에서만 분석되며 서버로 전송되지 않는다
- **순공부시간 타이머** — 몰입 상태일 때만 시간이 누적, 몰입률(%) 실시간 표시
- **학교 단위 랭킹** — 일간/주간/월간 리더보드 (KST 기준)
- **개인 통계** — 최근 30일 공부시간 추이 차트
- **초대코드 기반 학교 가입** — 교사가 학교를 만들고 6자리 코드를 발급, 학생은 코드로 가입
- **PWA** — 홈 화면 추가, Wake Lock으로 학습 중 화면 꺼짐 방지

---

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, Turbopack) / React 19 / TypeScript |
| 스타일 | Tailwind CSS 4 |
| 자세 분석 | `@mediapipe/tasks-vision` (PoseLandmarker) |
| 백엔드 | Supabase (PostgreSQL + Auth + RLS) |
| 차트 | Recharts |
| 아이콘 | lucide-react |

---

## 시작하기

### 사전 준비

- Node.js 20 이상
- Supabase 프로젝트 ([supabase.com](https://supabase.com))

### 1. 설치

```bash
git clone https://github.com/commetee12-source/net-study-time.git
cd net-study-time
npm install
```

### 2. 환경변수 설정

`.env.example`을 복사해 `.env.local`을 만들고 Supabase 값을 채운다.

```bash
cp .env.example .env.local
```

```env
# Supabase Dashboard → Project Settings → API 에서 확인
NEXT_PUBLIC_SUPABASE_URL=https://<프로젝트-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon 또는 publishable 키>
```

### 3. 데이터베이스 스키마 적용

Supabase Dashboard → SQL Editor 에서 아래 파일을 실행한다.

```
supabase/migrations/000_full_schema.sql
```

> `000_full_schema.sql` 하나면 테이블·RLS·함수가 모두 생성된다.
> (`001`~`008`은 이를 단계별로 쪼갠 개별 마이그레이션으로, 순서대로 실행해도 결과는 같다.)

### 4. 실행

```bash
npm run dev      # 개발 서버 (http://localhost:3000)
npm run build    # 프로덕션 빌드
npm run start    # 빌드 결과 실행
```

> 카메라(`getUserMedia`)는 `localhost` 또는 HTTPS에서만 동작한다. 실기기 테스트는
> 배포본(HTTPS)이나 HTTPS 터널을 이용한다.

---

## 사용 흐름

1. **교사** — 회원가입 → 회원가입 2단계의 "선생님이신가요? 학교 만들기" →
   학교 생성 후 **6자리 초대코드** 발급
2. **학생** — 회원가입 → 초대코드 + 학번 + 이름 입력 → 학교 배정 완료
3. `/study`에서 카메라 권한을 허용하고 학습 시작 → 순공부시간이 측정된다
4. `/ranking`에서 학교 랭킹, `/stats`에서 개인 추이 확인

---

## 라우트

| 경로 | 설명 |
|---|---|
| `/login` | 로그인 |
| `/signup` | 회원가입 (계정 → 초대코드/프로필 2단계) |
| `/admin/create-school` | 학교 생성 및 초대코드 발급 (교사) |
| `/forgot-password` | 비밀번호 재설정 메일 요청 |
| `/reset-password` | 재설정 링크에서 새 비밀번호 설정 |
| `/study` | 학습 모드 (카메라 + 타이머) |
| `/ranking` | 일간/주간/월간 랭킹 |
| `/stats` | 개인 통계 |
| `/settings` | 프로필·학교 정보, 로그아웃 |

---

## 프로젝트 구조

```
src/
├── app/                    # Next.js App Router 페이지
│   ├── study/              # 학습 모드
│   ├── ranking/            # 랭킹
│   ├── stats/              # 통계
│   ├── admin/create-school # 학교 생성
│   └── ...                 # login, signup, forgot/reset-password, settings
├── components/
│   ├── providers/          # AuthProvider (세션·프로필·라우팅 가드)
│   ├── common/             # BottomNav 등
│   └── stats/              # TrendChart
├── hooks/                  # usePoseDetection, useStudySession, useStudyTimer,
│                           #   useRanking, useWakeLock
├── lib/
│   ├── supabase.ts         # Supabase 클라이언트
│   ├── pose-analyzer.ts    # MediaPipe 초기화·프레임 분석·비몰입 판정
│   └── api/                # auth, profiles, sessions, rankings, statistics
└── types/database.ts       # DB 타입 정의

supabase/migrations/        # DB 스키마·RLS·함수 마이그레이션
public/                     # manifest.json, PWA 아이콘
```

---

## 데이터베이스

| 테이블 | 용도 |
|---|---|
| `schools` | 학교 + 초대코드 |
| `profiles` | 학생 프로필 (학번, 이름, 소속 학교) |
| `study_sessions` | 학습 세션 (총시간, 순공부시간, 몰입률) |
| `focus_logs` | 몰입 상태 로그 |

RPC 함수: `generate_invite_code`, `join_school_by_invite`, `get_ranking`.

모든 테이블에 **Row Level Security**가 적용되어, 학생 개인정보(학번·이름)는 같은
학교 안에서만 조회된다. RPC 함수는 로그인 사용자만 실행할 수 있으며, 본인 확인 및
소속 학교 검증 가드를 거친다.

---

## 참고 사항

- **비밀번호 재설정 메일**은 Supabase 기본 내장 메일러를 사용한다. 시간당 발송 제한이
  낮으므로, 실서비스에서는 Dashboard → Authentication → SMTP Settings에서 커스텀
  SMTP(Resend, SendGrid 등)를 연결하는 것을 권장한다.
- 학습 중에는 배터리 소모가 크다. FPS는 배터리 절약을 위해 제한되어 있다.
