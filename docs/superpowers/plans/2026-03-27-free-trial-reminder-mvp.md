# Free Trial Reminder MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 앱인토스 미니앱으로 구독 서비스 무료체험 종료일을 등록·관리하고, 종료 3일 전 + 당일에 Smart Message 푸시 알림을 전송하며, 취소 시 절약 금액을 표시하는 MVP 앱 구현

**Architecture:** React + TypeScript + Vite 기반 앱인토스 비게임 미니앱. Supabase PostgreSQL로 데이터 저장, Supabase Edge Function + pg_cron으로 알림 스케줄링. 유저 식별은 익명 UUID (토스 OAuth2는 확인 후 v2 업그레이드).

**Tech Stack:** React 18, TypeScript, Vite, @apps-in-toss/web-framework, Supabase, TailwindCSS, shadcn-ui, vitest + @testing-library/react

---

## ⚠️ 시작 전 확인

- [ ] **강사님께 확인 필요**: 개인 개발자 계정으로 Smart Message 사용 가능 여부
- [ ] Task 1~9 (UI + DB)는 지금 바로 시작 가능
- [ ] Task 10 (푸시 알림)은 Smart Message 접근 확인 후 진행

---

## File Map

| 파일 | 역할 | 신규/수정 |
|------|------|---------|
| `granite.config.ts` | 앱인토스 브랜딩 + 네비게이션바 설정 | 신규 |
| `index.html` | viewport user-scalable=no 설정 | 수정 |
| `feature_list.json` | harness 기능 진행 추적 | 신규 |
| `claude-progress.txt` | 세션간 진행상황 기록 | 신규 |
| `src/types/subscription.ts` | TypeScript 타입 정의 (전체 앱 공유) | 신규 |
| `src/lib/supabase.ts` | Supabase 클라이언트 초기화 | 신규 |
| `src/lib/userId.ts` | 익명 UUID 유저 식별 (localStorage) | 신규 |
| `src/hooks/useSubscriptions.ts` | 구독 CRUD 로직 + React Query | 신규 |
| `src/pages/IntroPage.tsx` | 앱 첫 화면 (인트로 — 심사 필수) | 신규 |
| `src/pages/RegisterPage.tsx` | 구독 등록 폼 | 신규 |
| `src/pages/ListPage.tsx` | 구독 목록 + 삭제 | 신규 |
| `src/pages/DecisionPage.tsx` | 취소/계속 선택 + 절약 금액 표시 | 신규 |
| `src/components/SubscriptionCard.tsx` | 목록 카드 컴포넌트 | 신규 |
| `src/App.tsx` | 라우팅 설정 | 수정 |
| `supabase/migrations/001_create_subscriptions.sql` | DB 스키마 생성 | 신규 |
| `supabase/functions/notify-expiring/index.ts` | 알림 Edge Function | 신규 |

---

## Task 1: 프로젝트 초기화

**파일:**
- 수정: `index.html`
- 신규: `granite.config.ts`
- 신규: `feature_list.json`
- 신규: `claude-progress.txt`

### 1-1. 템플릿을 루트에 복사

- [ ] **Step 1: 터미널에서 실행** (free-trial-reminder/ 루트에서)

```bash
cd /Users/suehwang/Desktop/vibe_building/free-trial-reminder

# 템플릿 파일들을 루트로 복사 (apps-in-toss-fullstack-templates/ 제외)
cp apps-in-toss-fullstack-templates/package.json .
cp apps-in-toss-fullstack-templates/package-lock.json .
cp apps-in-toss-fullstack-templates/tsconfig.json .
cp apps-in-toss-fullstack-templates/tsconfig.app.json .
cp apps-in-toss-fullstack-templates/tsconfig.node.json .
cp apps-in-toss-fullstack-templates/vite.config.ts .
cp apps-in-toss-fullstack-templates/vitest.config.ts .
cp apps-in-toss-fullstack-templates/eslint.config.js .
cp apps-in-toss-fullstack-templates/components.json .
cp apps-in-toss-fullstack-templates/index.html .
cp -r apps-in-toss-fullstack-templates/src .
cp -r apps-in-toss-fullstack-templates/public .
```

- [ ] **Step 2: 의존성 설치**

```bash
npm install
```

예상 출력: `added XXX packages` (에러 없음)

- [ ] **Step 3: 개발 서버 확인**

```bash
npm run dev
```

예상 출력: `Local: http://localhost:XXXX/` 브라우저에서 템플릿 기본 화면 보임

### 1-2. harness-init 실행 (심사 반려 방지 기본 세팅)

- [ ] **Step 4: `/harness-init` 스킬 실행**

Claude Code에서 실행:
```
/harness-init
```

harness-init이 아래를 자동 생성한다:
- `granite.config.ts` — 앱 이름, 브랜딩, 네비게이션바
- `index.html` 업데이트 — viewport user-scalable=no
- `feature_list.json` — 기능 추적
- `claude-progress.txt` — 세션 상태

- [ ] **Step 5: granite.config.ts 생성 확인**

```bash
cat granite.config.ts
```

예상: `navigationBar: { withBackButton: true, withHomeButton: true }` 포함 여부 확인

- [ ] **Step 6: index.html viewport 확인**

`index.html`에 아래가 포함되어야 한다:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: initialize project from template with harness-init"
```

---

## Task 2: TypeScript 타입 + Supabase 스키마

**파일:**
- 신규: `src/types/subscription.ts`
- 신규: `supabase/migrations/001_create_subscriptions.sql`

- [ ] **Step 1: 테스트 작성**

`src/test/subscription.test.ts` 생성:

```typescript
import { describe, it, expect } from 'vitest'
import type { Subscription, SubscriptionStatus } from '../types/subscription'

describe('Subscription 타입', () => {
  it('status는 active | expired | cancelled 중 하나여야 한다', () => {
    const validStatuses: SubscriptionStatus[] = ['active', 'expired', 'cancelled']
    validStatuses.forEach(status => {
      const sub: Subscription = {
        id: 'test-id',
        user_id: 'user-uuid',
        service_name: '넷플릭스',
        trial_end_date: '2026-04-01',
        monthly_price: 17000,
        status,
        saved_amount: null,
        created_at: new Date().toISOString(),
        notification_3d_sent: false,
        notification_0d_sent: false,
        user_decision: 'pending',
      }
      expect(sub.status).toBe(status)
    })
  })

  it('monthly_price는 null일 수 있다 (선택 입력)', () => {
    const sub: Subscription = {
      id: 'test-id',
      user_id: 'user-uuid',
      service_name: '클로드',
      trial_end_date: '2026-04-01',
      monthly_price: null,
      status: 'active',
      saved_amount: null,
      created_at: new Date().toISOString(),
      notification_3d_sent: false,
      notification_0d_sent: false,
      user_decision: 'pending',
    }
    expect(sub.monthly_price).toBeNull()
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/subscription.test.ts
```

예상: FAIL with "Cannot find module '../types/subscription'"

- [ ] **Step 3: 타입 파일 생성**

`src/types/subscription.ts`:

```typescript
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled'
export type UserDecision = 'pending' | 'cancel' | 'continue'

export interface Subscription {
  id: string
  user_id: string
  service_name: string
  trial_end_date: string          // ISO date (YYYY-MM-DD)
  monthly_price: number | null    // null = 입력 안 함
  status: SubscriptionStatus
  saved_amount: number | null     // 취소 시 채워짐
  created_at: string
  notification_3d_sent: boolean
  notification_0d_sent: boolean
  user_decision: UserDecision
}

// 등록 폼에서 사용하는 입력 타입 (id, created_at 등 제외)
export interface SubscriptionInput {
  service_name: string
  trial_end_date: string
  monthly_price: number | null
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/subscription.test.ts
```

예상: PASS

- [ ] **Step 5: Supabase 마이그레이션 SQL 작성**

```bash
mkdir -p supabase/migrations
```

`supabase/migrations/001_create_subscriptions.sql`:

```sql
-- 구독 무료체험 종료일 관리 테이블
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,                      -- 익명 UUID (앱에서 생성)
  service_name text not null,
  trial_end_date date not null,
  monthly_price integer,                       -- null = 미입력, 원 단위
  status text not null default 'active'
    check (status in ('active', 'expired', 'cancelled')),
  saved_amount integer,                        -- 취소 시 계산되어 저장
  created_at timestamptz not null default now(),
  notification_3d_sent boolean not null default false,
  notification_0d_sent boolean not null default false,
  user_decision text not null default 'pending'
    check (user_decision in ('pending', 'cancel', 'continue'))
);

-- user_id로 빠른 조회 (목록 화면에서 사용)
create index if not exists subscriptions_user_id_idx on subscriptions(user_id);

-- 알림 스케줄러에서 사용하는 인덱스 (날짜 기반 조회)
create index if not exists subscriptions_trial_end_date_idx on subscriptions(trial_end_date);
```

- [ ] **Step 6: Commit**

```bash
git add src/types/subscription.ts src/test/subscription.test.ts supabase/
git commit -m "feat: add subscription types and database schema"
```

---

## Task 3: Supabase 클라이언트 + UUID 유저 식별

**파일:**
- 신규: `src/lib/supabase.ts`
- 신규: `src/lib/userId.ts`
- 신규: `.env.local` (gitignore에 포함되어 있음)

### 3-1. Supabase 프로젝트 세팅

- [ ] **Step 1: Supabase 프로젝트 생성**

1. https://supabase.com 접속 → 새 프로젝트 생성
2. 프로젝트 이름: `free-trial-reminder`
3. 생성 후 Settings > API 에서:
   - `Project URL` 복사
   - `anon public` key 복사

- [ ] **Step 2: .env.local 생성**

```bash
# 루트에 .env.local 파일 생성 (gitignore에 이미 포함됨)
echo 'VITE_SUPABASE_URL=여기에_프로젝트_URL_붙여넣기
VITE_SUPABASE_ANON_KEY=여기에_ANON_KEY_붙여넣기' > .env.local
```

- [ ] **Step 3: Supabase 패키지 설치**

```bash
npm install @supabase/supabase-js
```

### 3-2. userId 유틸리티

- [ ] **Step 4: userId 테스트 작성**

`src/test/userId.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest'

// localStorage를 초기화하고 매번 새로 테스트
beforeEach(() => {
  localStorage.clear()
})

describe('getUserId', () => {
  it('처음 호출 시 새 UUID를 생성하고 localStorage에 저장한다', async () => {
    const { getUserId } = await import('../lib/userId')
    const id = getUserId()
    expect(id).toMatch(/^[0-9a-f-]{36}$/)  // UUID 형식
    expect(localStorage.getItem('free_trial_user_id')).toBe(id)
  })

  it('두 번 호출해도 같은 UUID를 반환한다', async () => {
    const { getUserId } = await import('../lib/userId')
    const id1 = getUserId()
    const id2 = getUserId()
    expect(id1).toBe(id2)
  })
})
```

- [ ] **Step 5: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/userId.test.ts
```

예상: FAIL with "Cannot find module '../lib/userId'"

- [ ] **Step 6: userId.ts 구현**

`src/lib/userId.ts`:

```typescript
const USER_ID_KEY = 'free_trial_user_id'

// 앱 설치 시 한 번 생성되는 익명 UUID.
// 기기 변경 시 초기화됨 (토스 OAuth2로 나중에 교체 가능).
export function getUserId(): string {
  const existing = localStorage.getItem(USER_ID_KEY)
  if (existing) return existing

  const newId = crypto.randomUUID()
  localStorage.setItem(USER_ID_KEY, newId)
  return newId
}
```

- [ ] **Step 7: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/userId.test.ts
```

예상: PASS

- [ ] **Step 8: Supabase 클라이언트 생성**

`src/lib/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Subscription } from '../types/subscription'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('.env.local에 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY가 필요합니다')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 타입이 있는 DB 헬퍼 (raw supabase 직접 쓰는 것보다 오류 방지)
export type SubscriptionRow = Subscription
```

- [ ] **Step 9: 마이그레이션 실행**

Supabase 대시보드 > SQL Editor 에서 `supabase/migrations/001_create_subscriptions.sql` 내용 붙여넣고 실행.

또는 Supabase CLI 사용:
```bash
npx supabase db push
```

- [ ] **Step 10: Commit**

```bash
git add src/lib/ src/test/userId.test.ts
git commit -m "feat: add Supabase client and anonymous UUID user identification"
```

---

## Task 4: useSubscriptions 훅 (CRUD)

**파일:**
- 신규: `src/hooks/useSubscriptions.ts`
- 테스트: `src/test/useSubscriptions.test.ts`

- [ ] **Step 1: 테스트 작성**

`src/test/useSubscriptions.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'

// Supabase mock — 실제 DB 호출 없이 테스트
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({
        data: [
          {
            id: 'sub-1',
            user_id: 'user-uuid',
            service_name: '넷플릭스',
            trial_end_date: '2026-04-10',
            monthly_price: 17000,
            status: 'active',
            saved_amount: null,
            created_at: '2026-03-27T00:00:00Z',
            notification_3d_sent: false,
            notification_0d_sent: false,
            user_decision: 'pending',
          },
        ],
        error: null,
      }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
    })),
  },
}))

vi.mock('../lib/userId', () => ({
  getUserId: vi.fn(() => 'user-uuid'),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return React.createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('useSubscriptions', () => {
  it('구독 목록을 불러온다', async () => {
    const { useSubscriptions } = await import('../hooks/useSubscriptions')
    const { result } = renderHook(() => useSubscriptions(), { wrapper })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.subscriptions).toHaveLength(1)
    expect(result.current.subscriptions[0].service_name).toBe('넷플릭스')
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/useSubscriptions.test.ts
```

예상: FAIL with "Cannot find module '../hooks/useSubscriptions'"

- [ ] **Step 3: useSubscriptions 훅 구현**

`src/hooks/useSubscriptions.ts`:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { getUserId } from '../lib/userId'
import type { Subscription, SubscriptionInput, UserDecision } from '../types/subscription'

const QUERY_KEY = 'subscriptions'

// 구독 목록 조회
export function useSubscriptions() {
  const userId = getUserId()

  const { data, isLoading, error } = useQuery({
    queryKey: [QUERY_KEY, userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('trial_end_date', { ascending: true })

      if (error) throw error
      return data as Subscription[]
    },
  })

  return {
    subscriptions: data ?? [],
    isLoading,
    error,
  }
}

// 구독 등록
export function useAddSubscription() {
  const queryClient = useQueryClient()
  const userId = getUserId()

  return useMutation({
    mutationFn: async (input: SubscriptionInput) => {
      const { error } = await supabase.from('subscriptions').insert({
        ...input,
        user_id: userId,
        status: 'active',
        notification_3d_sent: false,
        notification_0d_sent: false,
        user_decision: 'pending',
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    },
  })
}

// 구독 삭제
export function useDeleteSubscription() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    },
  })
}

// 취소/계속 결정 업데이트
export function useUpdateDecision() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      decision,
      monthly_price,
    }: {
      id: string
      decision: UserDecision
      monthly_price: number | null
    }) => {
      const updates: Partial<Subscription> = {
        user_decision: decision,
        status: decision === 'cancel' ? 'cancelled' : 'active',
        saved_amount: decision === 'cancel' ? (monthly_price ?? null) : null,
      }
      const { error } = await supabase
        .from('subscriptions')
        .update(updates)
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] })
    },
  })
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/useSubscriptions.test.ts
```

예상: PASS

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useSubscriptions.ts src/test/useSubscriptions.test.ts
git commit -m "feat: add useSubscriptions hook with CRUD operations"
```

---

## Task 5: IntroPage (인트로 화면)

**파일:**
- 신규: `src/pages/IntroPage.tsx`

> ⚠️ **앱인토스 심사 규칙**: 앱 시작 시 로그인을 바로 호출하면 반려. 반드시 인트로 화면을 먼저 보여줘야 한다.

- [ ] **Step 1: 테스트 작성**

`src/test/IntroPage.test.tsx`:

```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import IntroPage from '../pages/IntroPage'

describe('IntroPage', () => {
  it('앱 이름과 시작 버튼이 표시된다', () => {
    render(
      <MemoryRouter>
        <IntroPage />
      </MemoryRouter>
    )
    expect(screen.getByText(/무료체험/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /시작/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/IntroPage.test.tsx
```

예상: FAIL with "Cannot find module '../pages/IntroPage'"

- [ ] **Step 3: IntroPage 구현**

`src/pages/IntroPage.tsx`:

```tsx
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function IntroPage() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-white">
      {/* 앱 아이콘 영역 */}
      <div className="w-20 h-20 bg-blue-500 rounded-2xl flex items-center justify-center mb-8">
        <span className="text-white text-3xl">🔔</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-3">
        무료체험 종료 알리미
      </h1>

      <p className="text-base text-gray-500 mb-2">
        까먹어서 돈 나가는 일, 이제 없애요.
      </p>

      <p className="text-sm text-gray-400 mb-12">
        종료 3일 전에 알려드릴게요.
        <br />
        그때까지 마음껏 쓰세요!
      </p>

      <Button
        onClick={() => navigate('/list')}
        className="w-full max-w-sm h-14 text-base font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded-2xl"
      >
        시작하기
      </Button>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/IntroPage.test.tsx
```

예상: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/IntroPage.tsx src/test/IntroPage.test.tsx
git commit -m "feat: add IntroPage (required for Toss mini-app review)"
```

---

## Task 6: RegisterPage (구독 등록 폼)

**파일:**
- 신규: `src/pages/RegisterPage.tsx`

- [ ] **Step 1: 테스트 작성**

`src/test/RegisterPage.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import RegisterPage from '../pages/RegisterPage'

// useAddSubscription mock
vi.mock('../hooks/useSubscriptions', () => ({
  useAddSubscription: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(MemoryRouter, null, children)
  )
}

describe('RegisterPage', () => {
  it('서비스 이름과 종료일 입력 필드가 있다', () => {
    render(<RegisterPage />, { wrapper })
    expect(screen.getByPlaceholderText(/서비스 이름/i)).toBeInTheDocument()
    expect(screen.getByText(/종료일/i)).toBeInTheDocument()
  })

  it('서비스 이름 없이 등록하면 등록 버튼이 비활성화된다', () => {
    render(<RegisterPage />, { wrapper })
    const button = screen.getByRole('button', { name: /등록/i })
    expect(button).toBeDisabled()
  })

  it('과거 날짜는 선택할 수 없다 (min 속성)', () => {
    render(<RegisterPage />, { wrapper })
    const dateInput = screen.getByLabelText(/종료일/i)
    const today = new Date().toISOString().split('T')[0]
    expect(dateInput).toHaveAttribute('min', today)
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/RegisterPage.test.tsx
```

예상: FAIL

- [ ] **Step 3: RegisterPage 구현**

`src/pages/RegisterPage.tsx`:

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAddSubscription } from '../hooks/useSubscriptions'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { mutate: addSubscription, isPending } = useAddSubscription()

  const [serviceName, setServiceName] = useState('')
  const [trialEndDate, setTrialEndDate] = useState('')
  const [price, setPrice] = useState('')

  // 과거 날짜 차단용: 오늘 날짜
  const today = new Date().toISOString().split('T')[0]

  const canSubmit = serviceName.trim() !== '' && trialEndDate !== ''

  function handleSubmit() {
    if (!canSubmit) return

    addSubscription(
      {
        service_name: serviceName.trim(),
        trial_end_date: trialEndDate,
        monthly_price: price ? parseInt(price, 10) : null,
      },
      {
        onSuccess: () => navigate('/list'),
      }
    )
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-8 pb-6 bg-white">
      <h2 className="text-xl font-bold text-gray-900 mb-8">
        무료체험 등록
      </h2>

      <div className="flex flex-col gap-6 flex-1">
        {/* 서비스 이름 */}
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">
            서비스 이름
          </Label>
          <Input
            placeholder="서비스 이름 (예: 넷플릭스)"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="h-12 text-base"
          />
        </div>

        {/* 종료일 */}
        <div>
          <Label
            htmlFor="trial-end-date"
            className="text-sm font-medium text-gray-700 mb-2 block"
          >
            종료일
          </Label>
          <Input
            id="trial-end-date"
            type="date"
            aria-label="종료일"
            min={today}
            value={trialEndDate}
            onChange={(e) => setTrialEndDate(e.target.value)}
            className="h-12 text-base"
          />
        </div>

        {/* 가격 (선택) */}
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-1 block">
            월 구독 가격 <span className="text-gray-400 font-normal">(선택)</span>
          </Label>
          <p className="text-xs text-blue-500 mb-2">
            입력하면 총 얼마나 아꼈는지 알려드려요!
          </p>
          <div className="relative">
            <Input
              type="number"
              placeholder="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-12 text-base pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              원
            </span>
          </div>
        </div>
      </div>

      {/* 등록 버튼 */}
      <Button
        onClick={handleSubmit}
        disabled={!canSubmit || isPending}
        className="w-full h-14 text-base font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded-2xl mt-6 disabled:opacity-40"
      >
        {isPending ? '등록 중...' : '등록하기'}
      </Button>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/RegisterPage.test.tsx
```

예상: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/RegisterPage.tsx src/test/RegisterPage.test.tsx
git commit -m "feat: add RegisterPage with subscription form and date validation"
```

---

## Task 7: SubscriptionCard + ListPage (목록 화면)

**파일:**
- 신규: `src/components/SubscriptionCard.tsx`
- 신규: `src/pages/ListPage.tsx`

### 7-1. SubscriptionCard 컴포넌트

- [ ] **Step 1: 테스트 작성**

`src/test/SubscriptionCard.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SubscriptionCard from '../components/SubscriptionCard'
import type { Subscription } from '../types/subscription'

const mockSub: Subscription = {
  id: 'sub-1',
  user_id: 'user-uuid',
  service_name: '넷플릭스',
  trial_end_date: '2026-04-10',
  monthly_price: 17000,
  status: 'active',
  saved_amount: null,
  created_at: '2026-03-27T00:00:00Z',
  notification_3d_sent: false,
  notification_0d_sent: false,
  user_decision: 'pending',
}

describe('SubscriptionCard', () => {
  it('서비스 이름과 종료일을 표시한다', () => {
    render(
      <MemoryRouter>
        <SubscriptionCard subscription={mockSub} onDelete={vi.fn()} />
      </MemoryRouter>
    )
    expect(screen.getByText('넷플릭스')).toBeInTheDocument()
    expect(screen.getByText(/2026-04-10/)).toBeInTheDocument()
  })

  it('가격이 있으면 표시한다', () => {
    render(
      <MemoryRouter>
        <SubscriptionCard subscription={mockSub} onDelete={vi.fn()} />
      </MemoryRouter>
    )
    expect(screen.getByText(/17,000원/)).toBeInTheDocument()
  })

  it('status가 expired이면 "종료됨" 뱃지를 표시한다', () => {
    const expiredSub = { ...mockSub, status: 'expired' as const }
    render(
      <MemoryRouter>
        <SubscriptionCard subscription={expiredSub} onDelete={vi.fn()} />
      </MemoryRouter>
    )
    expect(screen.getByText('종료됨')).toBeInTheDocument()
  })

  it('삭제 버튼 클릭 시 onDelete가 호출된다', () => {
    const onDelete = vi.fn()
    render(
      <MemoryRouter>
        <SubscriptionCard subscription={mockSub} onDelete={onDelete} />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /삭제/i }))
    expect(onDelete).toHaveBeenCalledWith('sub-1')
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/SubscriptionCard.test.tsx
```

예상: FAIL

- [ ] **Step 3: SubscriptionCard 구현**

`src/components/SubscriptionCard.tsx`:

```tsx
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Subscription } from '../types/subscription'

interface Props {
  subscription: Subscription
  onDelete: (id: string) => void
}

// 날짜 차이 계산 (오늘부터 며칠 남았는지)
function getDaysLeft(trialEndDate: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(trialEndDate)
  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export default function SubscriptionCard({ subscription, onDelete }: Props) {
  const navigate = useNavigate()
  const daysLeft = getDaysLeft(subscription.trial_end_date)
  const isExpired = subscription.status === 'expired' || daysLeft < 0
  const isUrgent = daysLeft >= 0 && daysLeft <= 3

  return (
    <div
      className={cn(
        'bg-white rounded-2xl p-4 border',
        isExpired ? 'border-gray-200 opacity-60' : 'border-gray-100 shadow-sm'
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* 서비스 이름 + 상태 뱃지 */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold text-gray-900">
              {subscription.service_name}
            </span>
            {isExpired && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                종료됨
              </span>
            )}
            {isUrgent && !isExpired && (
              <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">
                D-{daysLeft}
              </span>
            )}
          </div>

          {/* 종료일 */}
          <p className="text-sm text-gray-500">
            종료일: {subscription.trial_end_date}
            {!isExpired && daysLeft > 3 && (
              <span className="ml-1 text-gray-400">({daysLeft}일 남음)</span>
            )}
          </p>

          {/* 가격 */}
          {subscription.monthly_price && (
            <p className="text-sm text-gray-400 mt-0.5">
              월 {subscription.monthly_price.toLocaleString()}원
            </p>
          )}
        </div>

        {/* 액션 버튼 */}
        <div className="flex flex-col gap-1 ml-3">
          {!isExpired && subscription.user_decision === 'pending' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/decision/${subscription.id}`)}
              className="text-xs h-8 px-3"
            >
              결정하기
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-label="삭제"
            onClick={() => onDelete(subscription.id)}
            className="text-xs h-8 px-3 text-red-400 hover:text-red-600 hover:bg-red-50"
          >
            삭제
          </Button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/SubscriptionCard.test.tsx
```

예상: PASS

### 7-2. ListPage

- [ ] **Step 5: 테스트 작성**

`src/test/ListPage.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ListPage from '../pages/ListPage'

vi.mock('../hooks/useSubscriptions', () => ({
  useSubscriptions: () => ({
    subscriptions: [
      {
        id: 'sub-1',
        user_id: 'u',
        service_name: '클로드',
        trial_end_date: '2026-04-10',
        monthly_price: 25000,
        status: 'active',
        saved_amount: null,
        created_at: '2026-03-27T00:00:00Z',
        notification_3d_sent: false,
        notification_0d_sent: false,
        user_decision: 'pending',
      },
    ],
    isLoading: false,
    error: null,
  }),
  useDeleteSubscription: () => ({ mutate: vi.fn(), isPending: false }),
}))

describe('ListPage', () => {
  it('구독 카드가 표시된다', () => {
    render(
      <MemoryRouter>
        <ListPage />
      </MemoryRouter>
    )
    expect(screen.getByText('클로드')).toBeInTheDocument()
  })

  it('"새 구독 추가" 버튼이 있다', () => {
    render(
      <MemoryRouter>
        <ListPage />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: /추가/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 6: ListPage 구현**

`src/pages/ListPage.tsx`:

```tsx
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSubscriptions, useDeleteSubscription } from '../hooks/useSubscriptions'
import SubscriptionCard from '../components/SubscriptionCard'

export default function ListPage() {
  const navigate = useNavigate()
  const { subscriptions, isLoading } = useSubscriptions()
  const { mutate: deleteSubscription } = useDeleteSubscription()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400">불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-8 pb-24 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">내 무료체험</h2>
        <span className="text-sm text-gray-400">{subscriptions.length}개</span>
      </div>

      {subscriptions.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-20">
          <p className="text-4xl mb-4">🔔</p>
          <p className="text-gray-500 text-base mb-1">아직 등록된 무료체험이 없어요</p>
          <p className="text-gray-400 text-sm">무료체험 시작할 때 등록해두면</p>
          <p className="text-gray-400 text-sm">알림을 보내드려요!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {subscriptions.map((sub) => (
            <SubscriptionCard
              key={sub.id}
              subscription={sub}
              onDelete={deleteSubscription}
            />
          ))}
        </div>
      )}

      {/* 하단 고정 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 px-6 pb-6 pt-3 bg-gray-50">
        <Button
          onClick={() => navigate('/register')}
          aria-label="새 구독 추가"
          className="w-full h-14 text-base font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded-2xl"
        >
          + 무료체험 추가
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/ListPage.test.tsx src/test/SubscriptionCard.test.tsx
```

예상: PASS

- [ ] **Step 8: Commit**

```bash
git add src/components/SubscriptionCard.tsx src/pages/ListPage.tsx src/test/
git commit -m "feat: add SubscriptionCard component and ListPage"
```

---

## Task 8: DecisionPage (취소/계속 + 절약 금액)

**파일:**
- 신규: `src/pages/DecisionPage.tsx`

- [ ] **Step 1: 테스트 작성**

`src/test/DecisionPage.test.tsx`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import DecisionPage from '../pages/DecisionPage'

const mockSub = {
  id: 'sub-1',
  user_id: 'u',
  service_name: '노션',
  trial_end_date: '2026-04-01',
  monthly_price: 15000,
  status: 'active' as const,
  saved_amount: null,
  created_at: '2026-03-27T00:00:00Z',
  notification_3d_sent: false,
  notification_0d_sent: false,
  user_decision: 'pending' as const,
}

vi.mock('../hooks/useSubscriptions', () => ({
  useSubscriptions: () => ({ subscriptions: [mockSub], isLoading: false }),
  useUpdateDecision: () => ({ mutate: vi.fn(), isPending: false }),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return React.createElement(
    QueryClientProvider,
    { client: queryClient },
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/decision/sub-1'] },
      React.createElement(Routes, null,
        React.createElement(Route, { path: '/decision/:id', element: children })
      )
    )
  )
}

describe('DecisionPage', () => {
  it('취소 버튼과 계속 버튼이 있다', () => {
    render(<DecisionPage />, { wrapper })
    expect(screen.getByRole('button', { name: /취소했어요/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /계속 쓸게요/i })).toBeInTheDocument()
  })

  it('취소 후 가격이 있으면 절약 금액을 표시한다', () => {
    render(<DecisionPage />, { wrapper })
    fireEvent.click(screen.getByRole('button', { name: /취소했어요/i }))
    expect(screen.getByText(/15,000원 아꼈어요/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

```bash
npm run test -- src/test/DecisionPage.test.tsx
```

예상: FAIL

- [ ] **Step 3: DecisionPage 구현**

`src/pages/DecisionPage.tsx`:

```tsx
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSubscriptions, useUpdateDecision } from '../hooks/useSubscriptions'

export default function DecisionPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { subscriptions } = useSubscriptions()
  const { mutate: updateDecision, isPending } = useUpdateDecision()

  const [decided, setDecided] = useState<'cancel' | 'continue' | null>(null)

  const subscription = subscriptions.find((s) => s.id === id)

  if (!subscription) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400">구독을 찾을 수 없어요</p>
      </div>
    )
  }

  function handleDecision(decision: 'cancel' | 'continue') {
    if (!id) return
    updateDecision(
      { id, decision, monthly_price: subscription?.monthly_price ?? null },
      {
        onSuccess: () => {
          setDecided(decision)
        },
      }
    )
  }

  // 취소 후 결과 화면
  if (decided === 'cancel') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-white">
        <div className="text-5xl mb-6">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-3">잘 하셨어요!</h2>
        {subscription.monthly_price ? (
          <p className="text-xl font-semibold text-blue-500 mb-2">
            {subscription.monthly_price.toLocaleString()}원 아꼈어요
          </p>
        ) : (
          <p className="text-lg text-gray-600 mb-2">구독을 취소했어요</p>
        )}
        <p className="text-sm text-gray-400 mb-10">
          {subscription.service_name} 무료체험을 취소했어요.
        </p>
        <Button
          onClick={() => navigate('/list')}
          className="w-full max-w-sm h-14 text-base font-semibold bg-blue-500 text-white rounded-2xl"
        >
          목록으로
        </Button>
      </div>
    )
  }

  // 계속 후 결과 화면
  if (decided === 'continue') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-white">
        <div className="text-5xl mb-6">✅</div>
        <h2 className="text-xl font-bold text-gray-900 mb-3">계속 사용하기로 했어요</h2>
        <p className="text-sm text-gray-400 mb-10">
          {subscription.service_name} 구독이 이어져요.
        </p>
        <Button
          onClick={() => navigate('/list')}
          className="w-full max-w-sm h-14 text-base font-semibold bg-blue-500 text-white rounded-2xl"
        >
          목록으로
        </Button>
      </div>
    )
  }

  // 결정 선택 화면
  return (
    <div className="flex flex-col min-h-screen px-6 pt-10 pb-8 bg-white">
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        {subscription.service_name}
      </h2>
      <p className="text-sm text-gray-400 mb-10">
        무료체험이 {subscription.trial_end_date}에 종료돼요.
        {subscription.monthly_price &&
          ` 계속 쓰면 월 ${subscription.monthly_price.toLocaleString()}원이 결제돼요.`}
      </p>

      <div className="flex flex-col gap-3 flex-1 justify-end">
        <Button
          onClick={() => handleDecision('cancel')}
          disabled={isPending}
          className="w-full h-14 text-base font-semibold bg-blue-500 text-white rounded-2xl"
        >
          취소했어요
        </Button>
        <Button
          onClick={() => handleDecision('continue')}
          disabled={isPending}
          variant="outline"
          className="w-full h-14 text-base font-semibold border-gray-200 text-gray-700 rounded-2xl"
        >
          계속 쓸게요
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

```bash
npm run test -- src/test/DecisionPage.test.tsx
```

예상: PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/DecisionPage.tsx src/test/DecisionPage.test.tsx
git commit -m "feat: add DecisionPage with cancel/continue flow and savings display"
```

---

## Task 9: App 라우팅 연결 + 전체 통합

**파일:**
- 수정: `src/App.tsx`

- [ ] **Step 1: App.tsx 수정**

`src/App.tsx`:

```tsx
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import IntroPage from './pages/IntroPage'
import ListPage from './pages/ListPage'
import RegisterPage from './pages/RegisterPage'
import DecisionPage from './pages/DecisionPage'
import NotFound from './pages/NotFound'

const queryClient = new QueryClient()

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<IntroPage />} />
          <Route path="/list" element={<ListPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/decision/:id" element={<DecisionPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
)

export default App
```

- [ ] **Step 2: 전체 테스트 실행**

```bash
npm run test
```

예상: 모든 테스트 PASS

- [ ] **Step 3: 개발 서버에서 플로우 수동 테스트**

```bash
npm run dev
```

확인할 것:
- `/` → 인트로 화면, "시작하기" 클릭 시 `/list`로 이동
- `/list` → 빈 목록 화면, "+ 무료체험 추가" 버튼 작동
- `/register` → 폼 입력, 과거 날짜 선택 불가, 등록 후 `/list`로 이동
- `/list` → 카드 표시, "결정하기" 클릭 시 `/decision/:id`로 이동
- `/decision/:id` → 취소/계속 선택, 절약 금액 표시

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: connect all routes — UI flow complete"
```

---

## Task 10: Supabase Edge Function (푸시 알림 스케줄러)

> ⚠️ **선행 조건**: 강사님께 Smart Message 개인 개발자 계정 사용 가능 여부 확인 필수.
> 확인 전에는 이 Task를 건너뛰고 Task 11로 이동.

**파일:**
- 신규: `supabase/functions/notify-expiring/index.ts`

- [ ] **Step 1: Supabase CLI 설치 및 로그인**

```bash
npm install -g supabase
supabase login
supabase link --project-ref [YOUR_PROJECT_REF]
```

`YOUR_PROJECT_REF`는 Supabase 대시보드 > Settings > General > Reference ID.

- [ ] **Step 2: Edge Function 생성**

```bash
supabase functions new notify-expiring
```

- [ ] **Step 3: Edge Function 구현**

`supabase/functions/notify-expiring/index.ts`:

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// 환경변수는 Supabase 대시보드 > Edge Functions > Secrets에 설정
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!  // service role 사용 (서버 전용)
)

// Smart Message API 키 (앱인토스 콘솔에서 발급)
const SMART_MESSAGE_API_KEY = Deno.env.get('SMART_MESSAGE_API_KEY')!

Deno.serve(async () => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // 3일 후 날짜
  const in3Days = new Date(today)
  in3Days.setDate(in3Days.getDate() + 3)
  const in3DaysStr = in3Days.toISOString().split('T')[0]

  // 당일 날짜
  const todayStr = today.toISOString().split('T')[0]

  // 3일 전 알림 대상: 3일 후 종료 + 아직 알림 안 보냄 + active
  const { data: threeDayTargets } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('trial_end_date', in3DaysStr)
    .eq('notification_3d_sent', false)
    .eq('status', 'active')

  // 당일 알림 대상
  const { data: todayTargets } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('trial_end_date', todayStr)
    .eq('notification_0d_sent', false)
    .eq('status', 'active')

  // 3일 전 알림 발송
  for (const sub of threeDayTargets ?? []) {
    await sendSmartMessage({
      userId: sub.user_id,
      title: `${sub.service_name} 무료체험이 3일 후 끝나요`,
      body: '지금 취소하지 않으면 자동 결제돼요. 확인해보세요.',
    })
    await supabase
      .from('subscriptions')
      .update({ notification_3d_sent: true })
      .eq('id', sub.id)
  }

  // 당일 알림 발송
  for (const sub of todayTargets ?? []) {
    await sendSmartMessage({
      userId: sub.user_id,
      title: `오늘이 ${sub.service_name} 마지막 날이에요`,
      body: '지금 결정하세요. 취소할까요, 계속 쓸까요?',
    })
    await supabase
      .from('subscriptions')
      .update({ notification_0d_sent: true, status: 'expired' })
      .eq('id', sub.id)
  }

  return new Response(
    JSON.stringify({
      sent_3d: threeDayTargets?.length ?? 0,
      sent_0d: todayTargets?.length ?? 0,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})

// Smart Message 발송 함수 (앱인토스 API — 실제 엔드포인트 확인 필요)
async function sendSmartMessage({
  userId,
  title,
  body,
}: {
  userId: string
  title: string
  body: string
}) {
  // TODO: 강사님 확인 후 실제 Smart Message API 엔드포인트와 파라미터 업데이트 필요
  const response = await fetch('https://api.toss.im/smart-message/v1/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SMART_MESSAGE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ user_id: userId, title, body }),
  })
  if (!response.ok) {
    console.error('Smart Message 발송 실패:', await response.text())
  }
}
```

- [ ] **Step 4: Edge Function 배포**

```bash
supabase functions deploy notify-expiring
```

- [ ] **Step 5: Supabase 대시보드에서 Cron Job 설정**

Supabase 대시보드 > Database > Extensions에서 `pg_cron` 활성화 후 SQL Editor에서:

```sql
-- 매일 오전 10시에 알림 Edge Function 호출
select cron.schedule(
  'notify-expiring-daily',
  '0 10 * * *',   -- 매일 오전 10시 (UTC 기준 → 한국시간 오후 7시, 조정 필요)
  $$
  select net.http_post(
    url := 'https://[YOUR_PROJECT_REF].supabase.co/functions/v1/notify-expiring',
    headers := '{"Authorization": "Bearer [YOUR_ANON_KEY]"}'::jsonb
  )
  $$
);
```

> 한국 시간 오전 10시 = UTC 01:00 이므로 실제는 `0 1 * * *`로 설정

- [ ] **Step 6: Commit**

```bash
git add supabase/functions/
git commit -m "feat: add notify-expiring Edge Function with Smart Message integration"
```

---

## Task 11: harness-validate + 출시 준비

**파일:**
- 수정: `feature_list.json` (모든 항목 passes: true)
- 수정: `claude-progress.txt`

- [ ] **Step 1: 전체 테스트 실행**

```bash
npm run test
```

예상: 모든 테스트 PASS

- [ ] **Step 2: /harness-validate 실행**

```
/harness-validate
```

NEVER/ALWAYS 규칙 위반 항목 확인 후 수정.

특히 확인:
- `alert()`, `confirm()`, `prompt()` 없음
- 커스텀 헤더/백버튼 없음
- `user-scalable=no` viewport 설정됨
- granite.config.ts에 `withBackButton: true` + `withHomeButton: true`

- [ ] **Step 3: /appintoss-nongame-launch-checklist 실행**

```
/appintoss-nongame-launch-checklist
```

11단계 최종 검수 통과 확인.

- [ ] **Step 4: feature_list.json 업데이트**

```json
{
  "features": [
    { "name": "프로젝트 초기화", "passes": true },
    { "name": "구독 등록 폼", "passes": true },
    { "name": "구독 목록", "passes": true },
    { "name": "취소/계속 + 절약 금액", "passes": true },
    { "name": "푸시 알림 스케줄러", "passes": true }
  ]
}
```

- [ ] **Step 5: 최종 커밋**

```bash
git add .
git commit -m "feat: MVP complete — all features implemented and validated"
```

---

## 검증 체크리스트 (출시 전)

- [ ] 내 폰 앱인토스에서 앱 실행 확인
- [ ] 구독 등록 → 목록에서 카드 확인
- [ ] 종료일 가까운 항목 등록 후 알림 수신 테스트
- [ ] 앱인토스 콘솔 Smart Message 발송 로그 확인
- [ ] 취소 시 "XX원 아꼈어요" 표시 확인
- [ ] `npm run test` 전체 PASS
- [ ] `/harness-validate` 위반 없음
- [ ] `/appintoss-nongame-launch-checklist` 통과

---

## 미확정 사항 리마인드

| 항목 | 현재 상태 | 필요한 것 |
|------|---------|---------|
| Smart Message API | ❓ 확인 필요 | 강사님께 개인 계정 가능 여부 확인 |
| 토스 OAuth2 로그인 | ❓ 확인 필요 | 강사님께 개인 계정 가능 여부 확인 |
| Smart Message API 엔드포인트 | ❓ 미확인 | Task 10 시작 전 문서 확인 |
| Cron 시간 (한국 오전 10시) | UTC 01:00 | Supabase cron 설정 시 적용 |

---

*Seed ID: seed_e2d3e3929229 | Generated: 2026-03-27*
