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
