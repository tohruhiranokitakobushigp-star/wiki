'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Article = { id:string; title:string; content_md:string; is_published:boolean; author_id:string }

export default function Edit({ params }: { params: { slug: string } }){
  const { slug } = params
  const [a,setA] = useState<Article|null>(null)
  const [content,setContent] = useState(''); const [title,setTitle] = useState('')
  const [published,setPublished] = useState(false)
  const [msg,setMsg] = useState('読み込み中...')

  useEffect(()=>{ (async()=>{
    const { data:{ user } } = await supabase.auth.getUser()
    if(!user){ location.href='/login'; return }
    const { data, error } = await supabase.from('articles').select('*').eq('slug', slug).single()
    if(error){ setMsg('記事が見つかりません'); return }
    if(user.id !== data.author_id){ setMsg('編集権限がありません'); return }
    setA(data as any); setTitle(data.title); setContent(data.content_md); setPublished(data.is_published); setMsg('')
  })() },[slug])

  const save = async()=>{
    if(!a) return
    // 先に履歴を追加（version = 直近+1）
    const { data: last } = await supabase.from('article_versions')
      .select('version').eq('article_id', a.id).order('version', { ascending:false }).limit(1).maybeSingle()
    const ver = (last?.version ?? 0) + 1
    const { error: e1 } = await supabase.from('article_versions')
      .insert({ article_id: a.id, version: ver, content_md: content, editor_id: a.author_id })
    if(e1){ alert(e1.message); return }

    const { error: e2 } = await supabase.from('articles')
      .update({ title, content_md: content, is_published: published, updated_at: new Date().toISOString() })
      .eq('id', a.id)
    if(e2){ alert(e2.message); return }
    setMsg('💾 保存しました')
  }

  if(msg && !a) return <main className="p-6">{msg}</main>
  if(!a) return null

  return (
    <main className="mx-auto max-w-5xl p-6 grid md:grid-cols-2 gap-6">
      <section>
        <h1 className="text-xl font-bold">編集：{a.slug}</h1>
        <input className="border rounded w-full p-2 mt-3" value={title} onChange={e=>setTitle(e.target.value)} placeholder="タイトル" />
        <label className="inline-flex items-center gap-2 mt-3">
          <input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)} />
          公開する
        </label>
        <textarea className="border rounded w-full h-[50vh] p-3 mt-3 font-mono"
                  value={content} onChange={e=>setContent(e.target.value)} />
        <div className="mt-3 flex gap-2">
          <button className="rounded bg-blue-600 text-white px-4 py-2" onClick={save}>保存</button>
          <a className="px-4 py-2 border rounded" href={`/a/${slug}`} target="_blank">表示</a>
        </div>
        <p className="text-sm mt-2">{msg}</p>
      </section>
      <aside>
        <h2 className="font-semibold">プレビュー</h2>
        <article className="prose max-w-none border rounded p-3 mt-2">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </article>
      </aside>
    </main>
  )
}
