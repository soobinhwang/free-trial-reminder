import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function IntroPage() {
  const navigate = useNavigate()

  useEffect(() => {
    if (localStorage.getItem('hasVisited')) {
      navigate('/list', { replace: true })
    }
  }, [navigate])

  function handleStart() {
    localStorage.setItem('hasVisited', 'true')
    navigate('/list')
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-gray-50">
      <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center mb-8">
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
        onClick={handleStart}
        className="w-full max-w-sm h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-white rounded-2xl"
      >
        시작하기
      </Button>
    </div>
  )
}
