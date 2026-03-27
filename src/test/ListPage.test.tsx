import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ListPage from '../pages/ListPage'

vi.mock('../hooks/useSubscriptions', () => ({
  useSubscriptions: () => ({
    subscriptions: [{
      id: 'sub-1', user_id: 'u', service_name: '클로드',
      trial_end_date: '2026-04-10', monthly_price: 25000,
      status: 'active', saved_amount: null,
      created_at: '2026-03-27T00:00:00Z',
      notification_3d_sent: false, notification_0d_sent: false,
      user_decision: 'pending',
    }],
    isLoading: false,
    error: null,
  }),
  useDeleteSubscription: () => ({ mutate: vi.fn(), isPending: false }),
}))

describe('ListPage', () => {
  it('구독 카드가 표시된다', () => {
    render(<MemoryRouter><ListPage /></MemoryRouter>)
    expect(screen.getByText('클로드')).toBeInTheDocument()
  })

  it('"새 구독 추가" 버튼이 있다', () => {
    render(<MemoryRouter><ListPage /></MemoryRouter>)
    expect(screen.getByRole('button', { name: /추가/i })).toBeInTheDocument()
  })
})
