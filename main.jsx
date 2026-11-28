import React,{useState,useEffect,createContext,useContext} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,Navigate,useNavigate,useParams} from 'react-router-dom'
import {createClient} from '@supabase/supabase-js'
import './style.css'
const sb=createClient(import.meta.env.VITE_SUPABASE_URL||'http://x',import.meta.env.VITE_SUPABASE_ANON_KEY||'x')
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID')
const Ctx=createContext();const useA=()=>useContext(Ctx)
const up=async f=>{const p=Date.now()+'-'+f.name.replace(/[^\w.]/g,'_');const {error}=await sb.storage.from('media').upload(p,f);if(error){alert(error.message);return null}return sb.storage.from('media').getPublicUrl(p).data.publicUrl}
const useT=(t)=>{const [d,s]=useState([]);useEffect(()=>{sb.from(t).select('*').order('id').then(r=>s(r.data||[]))},[t]);return d}

function Provider({children}){
 const [user,setUser]=useState(null),[profile,setProfile]=useState(null),[cfg,setCfg]=useState({}),[cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.cart||'[]')}catch{return[]}})
 useEffect(()=>{localStorage.cart=JSON.stringify(cart)},[cart])
 useEffect(()=>{sb.auth.getSession().then(({data})=>setUser(data.session?.user||null));const {data:l}=sb.auth.onAuthStateChange((_,s)=>setUser(s?.user||null));return()=>l.subscription.unsubscribe()},[])
 useEffect(()=>{user?sb.from('profiles').select('*').eq('id',user.id).single().then(r=>setProfile(r.data)):setProfile(null)},[user])
 useEffect(()=>{sb.from('settings').select('*').then(r=>setCfg(Object.fromEntries((r.data||[]).map(x=>[x.key,x.value]))))},[])
 return <Ctx.Provider value={{user,profile,cfg,cart,setCart}}>{children}</Ctx.Provider>}

function Nav(){const {user,profile,cart}=useA();return <nav><div className="wrap"><Link className="logo" to="/">🎀 bbyshaea</Link>
 <Link to="/shop">Shop</Link><Link to="/website-ready">Website Ready</Link><Link to="/custom">Custom Website</Link><Link to="/cart">Cart ({cart.length})</Link>
 {profile?.role==='admin'&&<Link to="/admin">Admin</Link>}
 {user?<Link to="/akun">Akun</Link>:<Link className="btn" to="/login">Masuk</Link>}</div></nav>}

function Card({p}){const {cart,setCart}=useA();const add=()=>!cart.find(c=>c.id===p.id)&&setCart([...cart,{id:p.id,name:p.name,price:p.price,image:p.image}])
 return <div className="card"><Link to={'/produk/'+p.id}>{p.image?<img className="p" src={p.image} alt={p.name}/>:<div className="p" style={{aspectRatio:1,background:'var(--pink)',borderRadius:16}}/>}<h3>{p.name}</h3></Link>
 <div className="row"><span className="price">{rp(p.price)}</span><button className="btn" onClick={add}>+ Keranjang</button></div></div>}

function Home(){const ban=useT('banners'),cats=useT('categories'),prods=useT('products'),tes=useT('testimonials'),faq=useT('faqs'),b=ban[0]
 return <><div className="hero" style={b?.image?{backgroundImage:`linear-gradient(#fff7efb0,#fff7efb0),url(${b.image})`}:{}}><div className="wrap"><h1>{b?.title||'bbyshaea'}</h1><p>{b?.subtitle}</p><Link className="btn" to="/shop">Belanja sekarang</Link></div></div>
 <div className="wrap"><div className="sec"><h2>Kategori</h2><div className="chips">{cats.map(c=><Link key={c.id} className="chip" to={'/shop?c='+c.id}>{c.name}</Link>)}</div></div>
 <div className="sec"><h2>Produk terbaru</h2><div className="grid">{prods.filter(p=>p.active).slice(-4).reverse().map(p=><Card key={p.id} p={p}/>)}</div></div>
 <div className="sec"><h2>Kata mereka</h2><div className="grid">{tes.map(t=><div className="card" key={t.id}><p>“{t.text}”</p><b>{t.name}</b></div>)}</div></div>
 <div className="sec"><h2>FAQ</h2>{faq.map(f=><details key={f.id}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div></>}

function Shop({kind='product'}){const prods=useT('products'),cats=useT('categories'),[c,setC]=useState(new URLSearchParams(location.search).get('c')||'')
 return <div className="wrap sec"><h1>{kind==='website'?'Website Ready':'Shop'}</h1>
 <div className="chips"><button className={'chip'+(!c?' on':'')} onClick={()=>setC('')}>Semua</button>{cats.map(x=><button key={x.id} className={'chip'+(c==x.id?' on':'')} onClick={()=>setC(String(x.id))}>{x.name}</button>)}</div>
 <div className="grid">{prods.filter(p=>p.active&&(p.kind||'product')===kind&&(!c||String(p.category_id)===c)).map(p=><Card key={p.id} p={p}/>)}</div></div>}

function Detail(){const {id}=useParams(),prods=useT('products'),p=prods.find(x=>x.id==id);if(!p)return <div className="wrap sec">Memuat…</div>
 return <div className="wrap sec two"><div>{p.image&&<img className="card" src={p.image} alt={p.name}/>}</div><div><h1>{p.name}</h1><p className="price" style={{fontSize:'1.4rem'}}>{rp(p.price)}</p><p style={{whiteSpace:'pre-wrap'}}>{p.description}</p><Card p={p}/></div></div>}

function Cart(){const {cart,setCart}=useA(),total=cart.reduce((s,c)=>s+c.price,0)
 return <div className="wrap sec"><h1>Keranjang</h1>{!cart.length&&<p>Keranjang masih kosong. <Link to="/shop">Lihat produk</Link></p>}
 {cart.map(c=><div className="card row" key={c.id}><span>{c.name}</span><span className="price">{rp(c.price)}</span><button className="btn ghost" onClick={()=>setCart(cart.filter(x=>x.id!==c.id))}>Hapus</button></div>)}
 {!!cart.length&&<><h2>Total {rp(total)}</h2><Link className="btn" to="/checkout">Lanjut checkout</Link></>}</div>}

function Checkout(){const {user,cart,setCart,cfg}=useA(),nav=useNavigate(),[m,setM]=useState('qris'),[f,setF]=useState(null),[busy,setBusy]=useState(false),total=cart.reduce((s,c)=>s+c.price,0)
 if(!user)return <Navigate to="/login"/>;if(!cart.length)return <Navigate to="/cart"/>
 const go=async e=>{e.preventDefault();if(!f)return alert('Upload bukti pembayaran dulu');setBusy(true);const proof=await up(f);if(!proof){setBusy(false);return}
  const {error}=await sb.from('orders').insert({user_id:user.id,items:cart,total,method:m,proof,kind:'shop'});setBusy(false);if(error)return alert(error.message);setCart([]);nav('/akun')}
 return <form className="wrap sec form" onSubmit={go}><h1>Checkout</h1><h2>Total {rp(total)}</h2>
 <div className="chips"><button type="button" className={'chip'+(m==='qris'?' on':'')} onClick={()=>setM('qris')}>QRIS</button><button type="button" className={'chip'+(m==='dana'?' on':'')} onClick={()=>setM('dana')}>DANA</button></div>
 {m==='qris'?(cfg.qris_image?<img className="card" src={cfg.qris_image} alt="QRIS"/>:<p>QRIS belum diatur admin.</p>):<div className="card"><p>Kirim ke DANA a.n. <b>{cfg.dana_name}</b></p><h2>{cfg.dana_number}</h2><button type="button" className="btn ghost" onClick={()=>navigator.clipboard.writeText(cfg.dana_number).then(()=>alert('Nomor DANA disalin'))}>Salin nomor</button></div>}
 <label>Upload bukti pembayaran</label><input type="file" accept="image/*" onChange={e=>setF(e.target.files[0])}/><button className="btn" disabled={busy}>{busy?'Mengirim…':'Kirim pesanan'}</button></form>}

function Auth(){const [reg,setReg]=useState(false),[d,setD]=useState({}),nav=useNavigate(),s=k=>e=>setD({...d,[k]:e.target.value})
 const go=async e=>{e.preventDefault();const r=reg?await sb.auth.signUp({email:d.email,password:d.password,options:{data:{name:d.name,phone:d.phone}}}):await sb.auth.signInWithPassword({email:d.email,password:d.password});if(r.error)return alert(r.error.message);nav('/akun')}
 return <form className="wrap sec form" onSubmit={go}><h1>{reg?'Daftar':'Masuk'}</h1>{reg&&<><input placeholder="Nama" required onChange={s('name')}/><input placeholder="No. WhatsApp" onChange={s('phone')}/></>}
 <input type="email" placeholder="Email" required onChange={s('email')}/><input type="password" placeholder="Password (min. 6 karakter)" minLength={6} required onChange={s('password')}/>
 <button className="btn">{reg?'Daftar':'Masuk'}</button><button type="button" className="chip" onClick={()=>setReg(!reg)}>{reg?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</button></form>}

function Account(){const {user,profile}=useA(),[o,setO]=useState([]),nav=useNavigate()
 useEffect(()=>{user&&sb.from('orders').select('*').order('id',{ascending:false}).then(r=>setO(r.data||[]))},[user])
 if(!user)return <Navigate to="/login"/>
 return <div className="wrap sec"><h1>Halo, {profile?.name||'cantik'} 🎀</h1><p>{user.email}</p><button className="btn ghost" onClick={async()=>{await sb.auth.signOut();nav('/')}}>Keluar</button>
 <h2>Riwayat order</h2>{!o.length&&<p>Belum ada order.</p>}{o.map(x=><div className="card row" key={x.id}><span>#{x.id} · {x.kind==='custom'?'Custom website':(x.items||[]).map(i=>i.name).join(', ')}</span><span className="price">{rp(x.total)}</span><span className="tag">{x.status}</span></div>)}</div>}

function Custom(){const {user,cfg}=useA(),nav=useNavigate(),[d,setD]=useState({paket:'Landing page'}),s=k=>e=>setD({...d,[k]:e.target.value})
 if(!user)return <Navigate to="/login"/>
 const go=async e=>{e.preventDefault();const {error}=await sb.from('orders').insert({user_id:user.id,kind:'custom',items:[{name:'Custom website: '+d.paket}],total:0,method:'-',note:JSON.stringify(d)});if(error)return alert(error.message);alert('Permintaan terkirim! Admin akan menghubungi kamu.');nav('/akun')}
 return <form className="wrap sec form" onSubmit={go}><h1>Custom Website</h1><label>Paket</label><select onChange={s('paket')}><option>Landing page</option><option>Toko online</option><option>Portfolio</option><option>Undangan digital</option></select>
 <input placeholder="Nama bisnis / brand" required onChange={s('brand')}/><input placeholder="Warna favorit" onChange={s('warna')}/><input placeholder="Link referensi" onChange={s('ref')}/><input placeholder="Budget" onChange={s('budget')}/><textarea rows="4" placeholder="Ceritakan website impianmu" required onChange={s('catatan')}/><button className="btn">Kirim permintaan</button></form>}

function Crud({t,f}){const [rows,setRows]=useState([]),[e,setE]=useState(null),cats=useT('categories')
 const load=async()=>setRows((await sb.from(t).select('*').order('id',{ascending:false})).data||[]);useEffect(()=>{load()},[t])
 const save=async ev=>{ev.preventDefault();const {id,created_at,...d}=e;const r=id?await sb.from(t).update(d).eq('id',id):await sb.from(t).insert(d);if(r.error)return alert(r.error.message);setE(null);load()}
 const del=async id=>{if(confirm('Hapus data ini?')){await sb.from(t).delete().eq('id',id);load()}}
 return <div><button className="btn" onClick={()=>setE({})}>+ Tambah</button>
 {e&&<form className="card form" onSubmit={save}>{f.map(([k,l,ty])=><div key={k}><label>{l}</label>
  {ty==='img'?<><input type="file" accept="image/*" onChange={async x=>{const u=await up(x.target.files[0]);u&&setE({...e,[k]:u})}}/>{e[k]&&<img src={e[k]} width="80" alt=""/>}</>
  :ty==='area'?<textarea rows="3" value={e[k]??''} onChange={x=>setE({...e,[k]:x.target.value})}/>
  :ty==='cat'?<select value={e[k]??''} onChange={x=>setE({...e,[k]:x.target.value||null})}><option value="">-</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
  :ty==='kind'?<select value={e[k]??'product'} onChange={x=>setE({...e,[k]:x.target.value})}><option value="product">Produk</option><option value="website">Website ready</option></select>
  :ty==='bool'?<select value={String(e[k]??true)} onChange={x=>setE({...e,[k]:x.target.value==='true'})}><option value="true">Aktif</option><option value="false">Nonaktif</option></select>
  :<input type={ty==='num'?'number':'text'} value={e[k]??''} onChange={x=>setE({...e,[k]:ty==='num'?+x.target.value:x.target.value})}/>}</div>)}
  <div><button className="btn">Simpan</button> <button type="button" className="btn ghost" onClick={()=>setE(null)}>Batal</button></div></form>}
 {rows.map(r=><div className="card row" key={r.id}>{r.image&&<img src={r.image} alt=""/>}<b>{r.name||r.title||r.q}</b>{r.price!=null&&<span className="price">{rp(r.price)}</span>}<span><button className="btn ghost" onClick={()=>setE(r)}>Edit</button> <button className="btn ghost" onClick={()=>del(r.id)}>Hapus</button></span></div>)}</div>}

function Orders(){const [o,setO]=useState([]),[pr,setPr]=useState({});const load=async()=>{setO((await sb.from('orders').select('*').order('id',{ascending:false})).data||[]);setPr(Object.fromEntries(((await sb.from('profiles').select('*')).data||[]).map(p=>[p.id,p])))};useEffect(()=>{load()},[])
 return <div>{o.map(x=><div className="card row" key={x.id}><span>#{x.id} · {pr[x.user_id]?.name} ({pr[x.user_id]?.phone}) · {x.kind==='custom'?x.note:(x.items||[]).map(i=>i.name).join(', ')}</span><span className="price">{rp(x.total)} · {x.method}</span>
 {x.proof&&<a className="tag" href={x.proof} target="_blank" rel="noreferrer">Lihat bukti</a>}
 <select value={x.status} style={{width:'auto'}} onChange={async e=>{await sb.from('orders').update({status:e.target.value}).eq('id',x.id);load()}}>{['pending','paid','processing','done','rejected'].map(s=><option key={s}>{s}</option>)}</select></div>)}</div>}

function Customers(){const p=useT('profiles');return <div>{p.map(x=><div className="card row" key={x.id}><b>{x.name}</b><span>{x.phone}</span><span className="tag">{x.role}</span></div>)}</div>}

function Settings(){const {cfg}=useA(),[d,setD]=useState(cfg);useEffect(()=>setD(cfg),[cfg])
 const save=async e=>{e.preventDefault();const r=await sb.from('settings').upsert(Object.entries(d).map(([key,value])=>({key,value})));alert(r.error?r.error.message:'Tersimpan')}
 return <form className="form card" onSubmit={save}><label>Nomor DANA</label><input value={d.dana_number||''} onChange={e=>setD({...d,dana_number:e.target.value})}/><label>Nama DANA</label><input value={d.dana_name||''} onChange={e=>setD({...d,dana_name:e.target.value})}/>
 <label>Gambar QRIS</label><input type="file" accept="image/*" onChange={async e=>{const u=await up(e.target.files[0]);u&&setD({...d,qris_image:u})}}/>{d.qris_image&&<img src={d.qris_image} width="140" alt="QRIS"/>}<label>WhatsApp</label><input value={d.whatsapp||''} onChange={e=>setD({...d,whatsapp:e.target.value})}/><button className="btn">Simpan pengaturan</button></form>}

const TABS={Order:<Orders/>,Produk:<Crud t="products" f={[['name','Nama'],['description','Deskripsi','area'],['price','Harga','num'],['image','Gambar','img'],['category_id','Kategori','cat'],['kind','Tipe','kind'],['active','Status','bool']]}/>,
 Kategori:<Crud t="categories" f={[['name','Nama']]}/>,Banner:<Crud t="banners" f={[['title','Judul'],['subtitle','Subjudul'],['image','Gambar','img']]}/>,FAQ:<Crud t="faqs" f={[['q','Pertanyaan'],['a','Jawaban','area']]}/>,
 Testimoni:<Crud t="testimonials" f={[['name','Nama'],['text','Testimoni','area']]}/>,Customer:<Customers/>,Pembayaran:<Settings/>}
function Admin(){const {profile,user}=useA(),[t,setT]=useState('Order');if(!user)return <Navigate to="/login"/>;if(!profile)return <div className="wrap sec">Memuat…</div>
 if(profile.role!=='admin')return <div className="wrap sec"><h1>Khusus admin</h1></div>
 return <div className="wrap sec"><h1>Admin Dashboard</h1><div className="tabs">{Object.keys(TABS).map(k=><button key={k} className={'chip'+(t===k?' on':'')} onClick={()=>setT(k)}>{k}</button>)}</div><div key={t}>{TABS[t]}</div></div>}

createRoot(document.getElementById('root')).render(<BrowserRouter><Provider><Nav/><Routes>
 <Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/website-ready" element={<Shop kind="website"/>}/><Route path="/produk/:id" element={<Detail/>}/>
 <Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/login" element={<Auth/>}/><Route path="/akun" element={<Account/>}/><Route path="/custom" element={<Custom/>}/><Route path="/admin" element={<Admin/>}/></Routes>
 <footer>made with 🎀 @bbyshaea</footer></Provider></BrowserRouter>)
