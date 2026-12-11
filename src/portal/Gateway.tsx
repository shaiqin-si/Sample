import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Building2, Check, ChevronDown, Eye, EyeOff, FlaskConical, GraduationCap, KeyRound, Layers3, LockKeyhole, Mail, Monitor, Presentation, School, ShieldCheck, X } from 'lucide-react'
import { Orb } from '../brix/Orb'
import { adminAccount, deskIds, staffFor, useDocuments, useDocument, readDocument, type School as SchoolRecord } from '../state/labStore'
import { identityFor, pairedSchool, pairedDesk, type Identity } from './session'

const roles = [
  { id: 'teacher', label: 'Teacher', Icon: Presentation },
  { id: 'student', label: 'Student PC', Icon: Monitor },
  { id: 'principal', label: 'Principal', Icon: GraduationCap },
  { id: 'admin', label: 'Super Admin', Icon: ShieldCheck }
] as const
export function Brand() {
  return <div className="brand"><img src="/brand/logo.webp" alt="" /><span>Oathwell<small>ACADEMY</small></span></div>
}

function FeaturedLab() {
  return <section className="feature" aria-labelledby="feature-title">
    <img className="feature-photo" src="/images/scene-hello.webp" alt="Two students working together on the AI Club’s laptop" />
    <span className="feature-tag"><FlaskConical size={15} /> Featured lab</span>
    <div className="feature-caption">
      <p className="chapter-label"><span /> COMPUTATIONAL THINKING &amp; AI</p>
      <h2 id="feature-title">AI Project<br /><em>Lifecycle</em></h2>
      <p className="feature-desc">Build, test, and refine a score predictor with the school AI Club.</p>
      <div className="feature-meta"><span><BookOpen /> Class 8 · Chapter 1</span><span><Layers3 /> 11 missions</span></div>
    </div>
  </section>
}

type Props = { enter: (identity: Identity) => void }
export function Gateway({ enter, studentRoute }: Props & { studentRoute: boolean }) {
  const schools = useDocuments('schools').filter(s=>s.status!=='deleted')
  const school = schools.find(s=>s.id===pairedSchool()) ?? schools[0]
  const [role, setRole] = useState<Identity['role']>(studentRoute ? 'student' : 'teacher')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [desk, setDesk] = useState(deskIds[0]!)
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [demo, setDemo] = useState(false)
  const [savedDesk, setSavedDesk] = useState(pairedDesk)
  const student = role === 'student'
  function selectRole(next: Identity['role']) {
    setRole(next); setEmail(''); setPassword(''); setCode(''); setError(''); setVisible(false)
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    const login=email.trim().toLowerCase()
    if(!student && role==='admin' && login===adminAccount.email && password===adminAccount.password) {
      enter(identityFor(login)!); return
    }
    for(const s of schools) {
      const account=staffFor(s).find(a=>a.role===role && a.email===login && a.password===password)
      const paired=student && (savedDesk ? s.id===pairedSchool() : readDocument('labs','Lab-1',s.id)?.pairingCode===code.trim().toUpperCase())
      if(!account && !paired) continue
      if(s.status==='paused') {setError('This school is paused. Contact your school administrator.');return}
      if(account?.grade && !s.grades.includes(account.grade)){setError('Access for this grade is switched off.');return}
      enter(identityFor(account?.email ?? savedDesk ?? desk,s.id)!);return
    }
    setError(student ? 'Check the pairing code for this lab.' : 'Check your role, school email, and password.')
  }
  const roleLabel = roles.find(r => r.id === role)!.label
  return <div className="gateway">
    <header className="gateway-bar"><div className="bar-inner">
      <Brand /><span className="brand-rule" /><span className="portal-label">School portal</span>
      <button type="button" className="demo-trigger" onClick={() => setDemo(true)}><KeyRound size={16} /> Demo access <ArrowUpRight size={15} /></button>
    </div></header>
    <main className="gateway-main">
      <FeaturedLab />
      <section className="access" aria-labelledby="sign-in">
        <div className="school-line"><School size={16} /> {school?.name ?? 'School workspace'}</div>
        <h1 id="sign-in">Welcome back<span>.</span></h1>
        <p className="intro">Choose your role to sign in to your workspace.</p>
        <form onSubmit={submit}>
          <fieldset><legend>Your role</legend><div className="roles">{roles.map(({ id, label, Icon }) =>
            <button type="button" key={id} aria-pressed={role === id} onClick={() => selectRole(id)}>
              <Icon size={19} />{label}{role === id && <Check size={14} className="role-check" />}
            </button>
          )}</div></fieldset>
          {student && savedDesk ? <div className="paired-line"><Monitor size={18} /><strong>Lab-1 · {savedDesk}</strong><button type="button" onClick={() => setSavedDesk(undefined)}>Change desk</button></div> : student ? <>
            <label htmlFor="code">Lab pairing code</label>
            <div className="field"><KeyRound /><input id="code" required value={code} onChange={e => setCode(e.target.value)} placeholder="Enter pairing code" /></div>
            <label htmlFor="desk">Computer desk</label>
            <div className="field"><Monitor /><select id="desk" value={desk} onChange={e => setDesk(e.target.value)}>{deskIds.map(id => <option key={id}>{id}</option>)}</select><ChevronDown size={15} /></div>
          </> : <>
            <label htmlFor="email">School email</label>
            <div className="field"><Mail /><input type="email" id="email" autoComplete="username" required placeholder="Enter your school email" value={email} onChange={e => setEmail(e.target.value)} /></div>
            <label htmlFor="password">Password</label>
            <div className="field"><LockKeyhole /><input id="password" type={visible ? 'text' : 'password'} autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} /><button type="button" className="eye" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</button></div>
          </>}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary sign-in" type="submit">{student ? 'Enter student workspace' : 'Sign in as ' + roleLabel}<ArrowRight size={18} /></button>
        </form>
        <div className="brix-note"><Orb size={54} state={error ? 'confused' : password ? 'curious' : 'hello'} decorative /><p><strong>Exploring Oathwell?</strong><button onClick={() => setDemo(true)}>Try a demo account <ArrowRight size={13} /></button></p></div>
      </section>
    </main>
    <footer className="gateway-foot"><span>© {new Date().getFullYear()} Oathwell Academy</span><span><Building2 size={15} /> CBSE school workspace</span></footer>
    {demo && <DemoDrawer enter={enter} close={() => setDemo(false)} schools={schools} />}
  </div>
}

function DemoDrawer({ enter, close, schools }: Props & { close: () => void; schools: SchoolRecord[] }) {
  const [selected,setSelected]=useState(schools[0]?.id ?? '')
  const school=schools.find(s=>s.id===selected) ?? schools[0]
  const code=useDocument('labs','Lab-1',school?.id ?? '')?.pairingCode
  const accounts=school ? staffFor(school) : []
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  function row(id: string, title: string, detail: string, credential: string, disabled=false) {
    return <button key={id} className="demo-row" disabled={disabled} onClick={() => enter(identityFor(id,school?.id)!)}>
      <span><strong>{title}</strong><span>{detail}</span><code>{credential}</code></span><ArrowUpRight size={17} />
    </button>
  }
  return <dialog className="drawer" ref={ref} aria-labelledby="demo-title" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div className="drawer-inner"><div className="drawer-head"><KeyRound /><button className="icon-btn" onClick={close} aria-label="Close demo access"><X /></button></div>
      <h2 id="demo-title">Demo access</h2><p>Select an account to open its workspace.</p>
      {schools.length>1 && <label className="class-label">School<select value={school?.id} onChange={e=>setSelected(e.target.value)}>{schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}
      <h3>{school ? 'School staff' : 'Academy administration'}</h3>
      {row(adminAccount.email,adminAccount.name,adminAccount.email,adminAccount.password)}
      {accounts.filter(a => a.role !== 'teacher').map(a => row(a.email, a.name, a.email, a.password,school?.status==='paused' || (!!a.grade && !school?.grades.includes(a.grade))))}
      {school && <h3>Grade teachers</h3>}
      {accounts.filter(a => a.role === 'teacher').map(a => row(a.email, a.name, a.email, a.password,school?.status==='paused' || (!!a.grade && !school?.grades.includes(a.grade))))}
      {school && <h3>Shared computer</h3>}{school && code && row('PC-01', 'Student PC', 'Lab-1 · Desk PC-01', 'Pairing code ' + code,school.status==='paused')}
    </div>
  </dialog>
}
