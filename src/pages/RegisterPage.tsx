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
      { onSuccess: () => navigate('/list') }
    )
  }

  return (
    <div className="flex flex-col min-h-screen px-6 pt-8 pb-6 bg-white">
      <h2 className="text-xl font-bold text-gray-900 mb-8">무료체험 등록</h2>
      <div className="flex flex-col gap-6 flex-1">
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">서비스 이름</Label>
          <Input
            placeholder="서비스 이름 (예: 넷플릭스)"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="h-12 text-base"
          />
        </div>
        <div>
          <Label htmlFor="trial-end-date" className="text-sm font-medium text-gray-700 mb-2 block">종료일</Label>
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
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-1 block">
            월 구독 가격 <span className="text-gray-400 font-normal">(선택)</span>
          </Label>
          <p className="text-xs text-blue-500 mb-2">입력하면 총 얼마나 아꼈는지 알려드려요!</p>
          <div className="relative">
            <Input
              type="number"
              placeholder="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-12 text-base pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">원</span>
          </div>
        </div>
      </div>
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
