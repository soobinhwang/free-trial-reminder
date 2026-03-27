import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import DecisionPage from '../pages/DecisionPage'

const mockSub = {
  id: 'sub-1', user_id: 'u', service_name: '노션',
  trial_end_date: '2026-04-01', monthly_price: 15000,
  status: 'active' as const, saved_amount: null,
  created_at: '2026-03-27T00:00:00Z',
  notification_3d_sent: false, notification_0d_sent: false,
  user_decision: 'pending' as const,
}

vi.mock('../hooks/useSubscriptions', () => ({
  useSubscriptions: () => ({ subscriptions: [mockSub], isLoading: false }),
  useUpdateDecision: () => ({ mutate: vi.fn(), isPending: false }),
}))

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient()
  return React.createElement(
    QueryClientProvider, { client: queryClient },
    React.createElement(MemoryRouter, { initialEntries: ['/decision/sub-1'] },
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

  it('취소 버튼 클릭 시 오류 없이 동작한다', () => {
    render(<DecisionPage />, { wrapper })
    const cancelButton = screen.getByRole('button', { name: /취소했어요/i })
    fireEvent.click(cancelButton)
    // mutate is called (vi.fn does nothing), page stays on initial view
    expect(cancelButton).toBeInTheDocument()
  })
})
