'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

type Article = { id: string; slug: string; title: string; is_published: boolean }

export default function Dashboard(){
  const [me,setMe] = useState<string>('')   // uid
  const [items,setItems] = useState<Article[]>([])
  const [title,setTitle] = useState(''); const [slug,setSlug] = useState('')

  useEffect(()=>{ (async()=>{
    const { data:{ user } } = await supabase.auth.getUser()
    if(!user){ location.href='/login'; return }
    setMe(user.id)
    const { data, error } = await supabase
      .from('articles').select('id,slug,title,is_published')
      .eq('author_id', user.id).order('updated_at', { ascending:false })
    if(!error && data) setItems(data as any)
  })() },[])

  const create = async()=>{
    if(!title || !slug || !me) return
    const { data, error } = await supabase.from('articles').insert({
      title, slug, author_id: me, is_published:false, content_md:'# 新規記事'
    }).select('id,slug,title,is_published').single()
    if(!error && data){ setItems([data as any, ...items]); setTitle(''); setSlug('') }
    if(error) alert(error.message)
  }

  const signOut = async()=>{ await supabase.auth.signOut(); location.href='/login' }

  return (
    <main className="mx-auto max-w-3xl p-6 grid gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">ダッシュボード</h1>
        <button className="px-3 py-1 border rounded" onClick={signOut}>サインアウト</button>
      </header>

      <section className="border rounded p-4">
        <h2 className="font-semibold">新規記事</h2>
        <div className="grid sm:grid-cols-3 gap-2 mt-2">
          <input className="border rounded p-2" placeholder="タイトル" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="border rounded p-2" placeholder="slug（URL名）" value={slug} onChange={e=>setSlug(e.target.value)} />
          <button className="rounded bg-blue-600 text-white" onClick={create}>作成</button>
        </div>
      </section>

      <section className="grid gap-3">
        {items.map(a=>(
          <article key={a.id} className="border rounded p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{a.title}</div>
              <div className="text-sm text-gray-600">/a/{a.slug} {a.is_published ? '（公開）' : '（下書き）'}</div>
            </div>
            <div className="flex gap-2">
              <Link className="px-3 py-1 border rounded" href={`/a/${a.slug}`}>表示</Link>
              <Link className="px-3 py-1 border rounded" href={`/a/${a.slug}/edit`}>編集</Link>
              <Link className="px-3 py-1 border rounded" href={`/a/${a.slug}/history`}>履歴</Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
