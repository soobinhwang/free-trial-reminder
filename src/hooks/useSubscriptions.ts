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
