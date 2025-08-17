'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Article = { id:string; title:string; content_md:string; is_published:boolean; author_id:string }

export default function View({ params }: { params: { slug: string } }){
  const { slug } = params
  const [a,setA] = useState<Article|null>(null)
  const [msg,setMsg] = useState('読み込み中...')

  useEffect(()=>{ (async()=>{
    const { data, error } = await supabase
      .from('articles').select('*').eq('slug', slug).single()
    if(error){ setMsg('記事が見つかりません'); return }
    if(!data.is_published){
      // 未公開は本人以外は見えない（RLSでも拒否されるが文言を優しく）
      const { data:{ user } } = await supabase.auth.getUser()
      if(!user || user.id !== data.author_id){ setMsg('この記事は公開されていません'); return }
    }
    setA(data as any); setMsg('')
  })() },[slug])

  if(!a) return <main className="p-6">{msg}</main>
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold mb-4">{a.title}</h1>
      <article className="prose max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{a.content_md}</ReactMarkdown>
      </article>
    </main>
  )
}
