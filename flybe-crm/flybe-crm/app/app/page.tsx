'use client'
import {useCallback,useEffect,useState} from 'react'
import Papa from 'papaparse'
import readXlsx from 'read-excel-file'
import {db} from '@/lib/db'
const cols=['full_name','phone','email','city','country','course','intake','source','status']
const statuses=['New','Contacted','Counselling','Applied','Offer','Visa','Enrolled','Converted','Lost']
type Row=Record<string,string>
const label=(c:string)=>c.replace('_',' ').replace(/^./,x=>x.toUpperCase())
export default function App(){
 const [tab,setTab]=useState<'dashboard'|'leads'|'students'>('dashboard')
 const [data,setData]=useState<{leads:Row[],students:Row[]}>({leads:[],students:[]})
 const [q,setQ]=useState(''),[msg,setMsg]=useState('Loading…'),[edit,setEdit]=useState<Row|null>(null)
 const load=useCallback(async()=>{
  const all=async(t:string)=>{let out:Row[]=[];for(let i=0;;i+=1000){const {data,error}=await db().from(t).select('*').order('created_at',{ascending:false}).range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out}}
  try{setData({leads:await all('leads'),students:await all('students')});setMsg('')}catch(e:any){setMsg(e.message)}},[])
 useEffect(()=>{load()},[load])
 const table=tab==='students'?'students':'leads'
 const clean=(r:Row)=>Object.fromEntries(cols.map(c=>[c,String(r[c]??'').trim()||(c==='status'?'New':'')]))
 async function save(e:React.FormEvent){e.preventDefault();const r=clean(edit!)
  const {error}=edit!.id?await db().from(table).update(r).eq('id',edit!.id):await db().from(table).insert(r)
  if(error)return setMsg(error.message);setEdit(null);await load();setMsg('Saved')}
 async function remove(id:string){if(!confirm('Delete this record permanently?'))return
  const {error}=await db().from(table).delete().eq('id',id);await load();setMsg(error?error.message:'Deleted')}
 async function convert(r:Row){const {error}=await db().from('students').insert(clean(r))
  if(error)return setMsg(error.message)
  const u=await db().from('leads').update({status:'Converted'}).eq('id',r.id);await load();setMsg(u.error?u.error.message:'Converted to student')}
 async function importFile(file:File){try{
  let rows:any[][]
  if(file.name.endsWith('.xlsx'))rows=await readXlsx(file)
  else rows=Papa.parse<string[]>(await file.text(),{skipEmptyLines:true}).data
  const head=rows[0].map(h=>String(h).trim().toLowerCase().replace(/ /g,'_'))
  const all=rows.slice(1).map(v=>clean(Object.fromEntries(head.map((h,i)=>[h,v[i]==null?'':String(v[i])]))))
  const good=all.filter(r=>r.full_name&&r.phone)
  const {data:added,error}=await db().from(table).upsert(good,{onConflict:'phone',ignoreDuplicates:true}).select('id')
  if(error)return setMsg(error.message)
  await load();setMsg(`Imported ${added.length}. Skipped ${all.length-added.length} (duplicate phone, or name/phone missing).`)
 }catch(e:any){setMsg('Could not read file: '+e.message)}}
 function exportCsv(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Papa.unparse(data[table].map(clean),{escapeFormulae:true})],{type:'text/csv'}));a.download=table+'.csv';a.click()}
 const shown=data[table].filter(r=>cols.some(c=>(r[c]||'').toLowerCase().includes(q.toLowerCase())))
 const count=(rows:Row[],k:string)=>Object.entries(rows.reduce((m,r)=>(m[r[k]||'Not set']=(m[r[k]||'Not set']||0)+1,m),{} as Record<string,number>)).sort((a,b)=>b[1]-a[1])
 return <div className="min-h-screen md:flex">
 <nav className="flex gap-2 bg-navy p-4 text-white md:w-52 md:flex-col">{(['dashboard','leads','students'] as const).map(t=><button key={t} onClick={()=>{setTab(t);setEdit(null);setQ('');setMsg('')}} className={`rounded-lg px-3 py-2 text-left ${tab===t?'bg-brand':''}`}>{label(t)}</button>)}
 <button className="px-3 py-2 text-left" onClick={async()=>{await db().auth.signOut();location.href='/login'}}>Sign out</button></nav>
 <main className="min-w-0 flex-1 space-y-4 p-5"><h1 className="text-2xl font-semibold">{label(tab)}</h1><p role="status" className="text-sm text-brand">{msg}</p>
 {tab==='dashboard'?<>
  <div className="grid gap-4 sm:grid-cols-3">{[['Total leads',data.leads.length],['Students',data.students.length],['Enrollments',data.students.filter(s=>s.status==='Enrolled').length]].map(([k,v])=><div key={k} className="rounded-xl border bg-white p-4"><p>{k}</p><p className="text-3xl font-bold">{v}</p></div>)}</div>
  <div className="grid gap-4 lg:grid-cols-3">{([['Lead sources',data.leads,'source'],['Student countries',data.students,'country'],['Student status',data.students,'status']] as const).map(([t,rows,k])=><section key={t} className="rounded-xl border bg-white p-4"><h2 className="font-semibold">{t}</h2>{rows.length?count(rows,k).map(([n,v])=><div key={n} className="mt-3 text-sm">{n}: {v}<div className="h-2 rounded bg-brand" style={{width:`${v/rows.length*100}%`}}/></div>):<p className="mt-2 text-sm text-slate-500">Add or import {t==='Lead sources'?'leads':'students'} to see this.</p>}</section>)}</div></>
 :<>
  <div className="flex flex-wrap gap-2"><input className="in max-w-xs" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/>
  <button className="btn" onClick={()=>setEdit({status:'New'})}>Add {table.slice(0,-1)}</button>
  <label className="alt cursor-pointer">Import Excel or CSV<input type="file" accept=".xlsx,.csv" className="sr-only" onChange={e=>{const f=e.target.files?.[0];if(f)importFile(f);e.target.value=''}}/></label>
  <button className="alt" onClick={exportCsv}>Export CSV</button></div>
  {edit&&<form onSubmit={save} className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-3">{cols.map(c=><label key={c} className="text-sm">{label(c)}{c==='status'?<select className="in" value={edit[c]} onChange={e=>setEdit({...edit,[c]:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select>:<input className="in" required={c==='full_name'||c==='phone'} value={edit[c]||''} onChange={e=>setEdit({...edit,[c]:e.target.value})}/>}</label>)}<div className="flex gap-2"><button className="btn">Save</button><button type="button" className="alt" onClick={()=>setEdit(null)}>Cancel</button></div></form>}
  <div className="overflow-x-auto rounded-xl border bg-white"><table className="w-full whitespace-nowrap text-left text-sm"><thead><tr>{cols.map(c=><th key={c} className="p-3">{label(c)}</th>)}<th/></tr></thead><tbody>{shown.map(r=><tr key={r.id} className="border-t">{cols.map(c=><td key={c} className="p-3">{r[c]}</td>)}<td className="space-x-3 p-3"><button onClick={()=>setEdit(r)}>Edit</button>{table==='leads'&&r.status!=='Converted'&&<button onClick={()=>convert(r)}>Convert</button>}<button className="text-red-600" onClick={()=>remove(r.id)}>Delete</button></td></tr>)}</tbody></table>{!shown.length&&<p className="p-6 text-slate-500">No records yet. Add one or import a file.</p>}</div></>}
 </main></div>}
