'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type V = { id:number; version:number; content_md:string; created_at:string }

export default function History({ params }: { params: { slug: string } }){
  const { slug } = params
  const [articleId,setArticleId] = useState<string>('')
  const [versions,setVersions] = useState<V[]>([])
  const [sel,setSel] = useState<V|null>(null)
  const [msg,setMsg] = useState('読み込み中...')

  useEffect(()=>{ (async()=>{
    const { data:a } = await supabase.from('articles').select('id').eq('slug', slug).single()
    if(!a){ setMsg('記事が見つかりません'); return }
    setArticleId(a.id)
    const { data, error } = await supabase
      .from('article_versions').select('id,version,content_md,created_at')
      .eq('article_id', a.id).order('version', { ascending:false })
    if(error){ setMsg(error.message); return }
    setVersions(data as any); setSel((data as any)[0] || null); setMsg('')
  })() },[slug])

  const restore = async()=>{
    if(!articleId || !sel) return
    const { error } = await supabase.from('articles')
      .update({ content_md: sel.content_md, updated_at: new Date().toISOString() })
      .eq('id', articleId)
    if(error){ alert(error.message); return }
    alert('このバージョンに復元しました')
  }

  if(msg && !versions.length) return <main className="p-6">{msg}</main>

  return (
    <main className="mx-auto max-w-5xl p-6 grid md:grid-cols-2 gap-6">
      <section className="border rounded p-3">
        <h1 className="font-semibold">バージョン一覧</h1>
        <ul className="mt-2 space-y-1">
          {versions.map(v=>(
            <li key={v.id}>
              <button className="underline" onClick={()=>setSel(v)}>v{v.version} - {new Date(v.created_at).toLocaleString()}</button>
            </li>
          ))}
        </ul>
        <button className="mt-3 px-3 py-1 border rounded" onClick={restore}>このバージョンに復元</button>
      </section>
      <aside className="border rounded p-3">
        <h2 className="font-semibold">プレビュー v{sel?.version}</h2>
        <article className="prose max-w-none mt-2">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{sel?.content_md || ''}</ReactMarkdown>
        </article>
      </aside>
    </main>
  )
}
