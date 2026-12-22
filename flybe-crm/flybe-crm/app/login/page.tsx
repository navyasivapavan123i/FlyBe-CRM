'use client'
import {useState} from 'react'
import {db} from '@/lib/db'
export default function Login(){
 const [signup,setSignup]=useState(false),[show,setShow]=useState(false),[msg,setMsg]=useState('')
 async function go(e:React.FormEvent<HTMLFormElement>){e.preventDefault()
  const f=new FormData(e.currentTarget),c={email:String(f.get('email')),password:String(f.get('password'))}
  const {data,error}=signup?await db().auth.signUp(c):await db().auth.signInWithPassword(c)
  if(error)return setMsg(error.message)
  if(!data.session)return setMsg('Check your email to confirm, then sign in.')
  location.href='/app'}
 return <main className="grid min-h-screen md:grid-cols-2">
 <section className="flex items-end bg-navy p-10 text-white"><h1 className="text-4xl font-semibold">Manage every student’s journey in one place.</h1></section>
 <form onSubmit={go} className="m-auto w-full max-w-sm space-y-4 p-6"><img src="/logo.png" alt="FlyBe" className="h-24"/>
 <input className="in" name="email" type="email" placeholder="Email" required/>
 <input className="in" name="password" type={show?'text':'password'} placeholder="Password" minLength={8} required/>
 <label className="block text-sm"><input type="checkbox" onChange={e=>setShow(e.target.checked)}/> Show password</label>
 <button className="btn w-full">{signup?'Create admin account':'Sign in'}</button>
 <button type="button" className="text-brand" onClick={()=>setSignup(!signup)}>{signup?'I already have an account':'First time? Create the admin account'}</button>
 <p role="status" className="text-sm text-red-600">{msg}</p></form></main>}
