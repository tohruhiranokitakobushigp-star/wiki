'use client'
import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Callback(){
  const r = useRouter()
  useEffect(()=>{ (async()=>{
    // ここでセッションが確立される（メールリンクから遷移）
    const { data: { session } } = await supabase.auth.getSession()
    r.replace(session ? '/dashboard' : '/login')
  })() },[r])
  return <main className="p-6">ログイン処理中...</main>
}
