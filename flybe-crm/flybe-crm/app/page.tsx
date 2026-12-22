const steps=['Enquiry','Counselling','Application','Offer letter','Visa','Enrollment']
export default function Home(){return <main className="bg-white min-h-screen">
<header className="mx-auto flex max-w-5xl items-center justify-between p-5"><img src="/logo.png" alt="FlyBe Overseas Education" className="h-16"/><a className="btn" href="/login">Staff sign in</a></header>
<section className="mx-auto max-w-5xl px-5 py-20"><h1 className="max-w-2xl text-4xl font-bold sm:text-6xl">From Enquiry to Enrollment.</h1>
<p className="mt-5 max-w-xl text-lg text-slate-600">FlyBe Overseas Education guides students from Guntur to universities abroad.</p>
<a className="btn mt-8 inline-block" href="https://flybeoverseas.com/">Talk to FlyBe</a></section>
<section className="bg-navy text-white"><div className="mx-auto max-w-5xl px-5 py-14"><h2 className="text-2xl font-semibold">Your route abroad</h2>
<ol className="mt-8 grid gap-4 sm:grid-cols-6">{steps.map(s=><li key={s} className="border-t-2 border-sky-500 pt-3">{s}</li>)}</ol></div></section>
<footer className="p-6 text-center text-sm text-slate-500">FlyBe Overseas Education, Guntur</footer></main>}
