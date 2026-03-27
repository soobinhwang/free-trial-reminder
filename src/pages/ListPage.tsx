import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useSubscriptions, useDeleteSubscription } from '../hooks/useSubscriptions'
import SubscriptionCard from '../components/SubscriptionCard'

export default function ListPage() {
  const navigate = useNavigate()
  const { subscriptions, isLoading } = useSubscriptions()
  const { mutate: deleteSubscription } = useDeleteSubscription()

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen"><p className="text-gray-400">불러오는 중...</p></div>
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-8 pb-24 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">이용 중인 서비스</h2>
        <span className="text-sm text-gray-400">{subscriptions.length}개</span>
      </div>
      {subscriptions.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-20">
          <p className="text-4xl mb-4">🔔</p>
          <p className="text-gray-500 text-base mb-1">아직 등록된 서비스가 없어요</p>
          <p className="text-gray-400 text-sm">서비스 추가하면 종료 3일 전에 미리 알려드려요</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {subscriptions.map((sub) => (
            <SubscriptionCard key={sub.id} subscription={sub} onDelete={deleteSubscription} />
          ))}
        </div>
      )}
      <div className="fixed bottom-0 left-0 right-0 px-6 pb-6 pt-3 bg-gray-50">
        <Button
          onClick={() => navigate('/register')}
          aria-label="새 서비스 추가"
          className="w-full h-14 text-base font-semibold bg-blue-500 hover:bg-blue-600 text-white rounded-2xl"
        >
          + 서비스 추가
        </Button>
      </div>
    </div>
  )
}
