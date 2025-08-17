'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Login(){
  const [email,setEmail] = useState('')
  const [msg,setMsg] = useState('')

  const sendLink = async()=>{
    setMsg('送信中...')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
    })
    setMsg(error ? `失敗: ${error.message}` : '📩 メールを送りました。リンクを開いてください。')
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-xl font-bold">ログイン</h1>
      <input className="border rounded w-full p-2 mt-3" placeholder="you@example.com"
             value={email} onChange={e=>setEmail(e.target.value)} />
      <button className="mt-3 px-4 py-2 rounded bg-blue-600 text-white"
              onClick={sendLink}>リンクを送る</button>
      <p className="mt-2 text-sm">{msg}</p>
    </main>
  )
}
