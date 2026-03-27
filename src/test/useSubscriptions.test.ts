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
