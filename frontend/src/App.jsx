import React from 'react';
import { ArrowRight, Check, Clock3, ShieldCheck, Truck, WashingMachine, Sparkles, PackageCheck, UserRound, LogIn, Plus, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import { api } from './lib/api.js';

const money = n => `₹${Number(n).toLocaleString('en-IN')}`;
const initialUser = () => { try { return JSON.parse(localStorage.getItem('lg6_user')); } catch { return null; } };

export default function App() {
  const [user, setUser] = React.useState(initialUser);
  const [services, setServices] = React.useState([]);
  const [orders, setOrders] = React.useState([]);
  const [view, setView] = React.useState('home');
  const [modal, setModal] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [notice, setNotice] = React.useState('');
  const [error, setError] = React.useState('');
  const [form, setForm] = React.useState({ serviceId: 'wash-fold', quantity: 2, pickupDate: '', address: '', notes: '' });
  const [auth, setAuth] = React.useState({ name: '', email: '', password: '' });
  const [isRegister, setIsRegister] = React.useState(false);

  const message = (text, bad=false) => { setNotice(bad ? '' : text); setError(bad ? text : ''); setTimeout(() => {setNotice('');setError('')}, 4000); };
  React.useEffect(() => { api('/services').then(setServices).catch(e => message(e.message,true)); }, []);
  const loadOrders = async () => { try { setOrders(await api(user?.role === 'admin' ? '/orders' : '/orders/mine')); } catch(e) { message(e.message,true); } };
  React.useEffect(() => { if (user) loadOrders(); }, [user]);
  const logout = () => { localStorage.removeItem('lg6_token'); localStorage.removeItem('lg6_user'); setUser(null); setOrders([]); setView('home'); message('You have signed out.'); };
  const submitAuth = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const result = await api(`/auth/${isRegister ? 'register' : 'login'}`, { method:'POST', body:JSON.stringify(auth) });
      localStorage.setItem('lg6_token', result.token); localStorage.setItem('lg6_user', JSON.stringify(result.user));
      setUser(result.user); setModal(''); setAuth({name:'',email:'',password:''}); message(`Welcome, ${result.user.name}!`);
    } catch(e) { message(e.message,true); } finally { setBusy(false); }
  };
  const submitOrder = async e => {
    e.preventDefault();
    if (!user) { setModal('auth'); return message('Please sign in before placing an order.',true); }
    setBusy(true);
    try {
      const order = await api('/orders', { method:'POST', body:JSON.stringify(form) });
      message(`Order placed successfully. Your total is ${money(order.total)}.`);
      setForm({ serviceId:'wash-fold', quantity:2, pickupDate:'', address:'', notes:'' }); setView('orders'); await loadOrders();
    } catch(e) { message(e.message,true); } finally { setBusy(false); }
  };
  const updateStatus = async (id,status) => {
    try { await api(`/orders/${id}/status`, {method:'PATCH',body:JSON.stringify({status})}); await loadOrders(); message('Order status updated.'); }
    catch(e) { message(e.message,true); }
  };
  const selected = services.find(s => s.id === form.serviceId);
  const total = selected ? selected.price * Number(form.quantity || 0) : 0;
  const statuses = ['Order Placed','Picked Up','Washing','Ready','Out for Delivery','Delivered'];

  return <div className="app-shell">
    <Navbar user={user} onAuth={() => setModal('auth')} onLogout={logout} onNavigate={setView}/>
    {(notice || error) && <div className={error ? 'toast error' : 'toast'}>{error || notice}</div>}
    {view === 'home' && <>
      <main>
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> YOUR CLOTHES, OUR CARE</div>
            <h1>Laundry day,<br/><span>made effortless.</span></h1>
            <p>More time for what matters. Book a pickup, let our laundry experts take care of the rest, and get fresh clothes delivered to your door.</p>
            <div className="hero-actions"><button className="btn btn-primary btn-large" onClick={() => {setView('book'); if(!user)setModal('auth')}}>Book a pickup <ArrowRight size={18}/></button><button className="btn btn-light btn-large" onClick={() => setView('services')}>Explore services</button></div>
            <div className="hero-proof"><span><ShieldCheck size={17}/> Careful fabric care</span><span><Clock3 size={17}/> Convenient pickup</span></div>
          </div>
          <div className="hero-art"><div className="art-circle"></div><div className="laundry-card"><div className="laundry-icon"><WashingMachine size={54}/></div><div className="art-sparkle">✦</div><div className="art-caption"><b>Freshness delivered</b><span>Clean clothes. Clear mind.</span></div><div className="folded-clothes"><i></i><i></i><i></i></div></div><div className="floating-tag"><span className="tag-check"><Check size={15}/></span><span><b>Pickup made easy</b><small>At your doorstep</small></span></div></div>
        </section>
        <section className="trust-strip"><div><b>Simple booking</b><span>Schedule in a few clicks</span></div><div><b>Quality care</b><span>Handled with attention</span></div><div><b>Clear pricing</b><span>Know your estimate upfront</span></div></section>
        <section className="section" id="services"><div className="section-heading"><div><div className="eyebrow">WHAT WE DO</div><h2>Laundry care for every day</h2><p>Choose the service that fits your clothes and your routine.</p></div><button className="text-link" onClick={() => setView('services')}>All services <ArrowRight size={17}/></button></div><ServiceGrid services={services.slice(0,3)} onChoose={id => {setForm(f=>({...f,serviceId:id}));setView('book')}}/></section>
        <section className="how-section" id="how"><div className="section-heading centered"><div className="eyebrow">THREE EASY STEPS</div><h2>Clean clothes, without the chore</h2><p>We make laundry fit around your day.</p></div><div className="steps"><Step icon={<PackageCheck/>} number="01" title="Book a pickup" text="Choose your service and tell us when and where to collect."/><Step icon={<WashingMachine/>} number="02" title="We clean with care" text="Our team handles your garments with the right care."/><Step icon={<Truck/>} number="03" title="Fresh delivery" text="Get your clean clothes back, ready for your day."/></div></section>
        <section className="cta"><div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Give yourself one less thing to do.</h2><p>Schedule your first laundry pickup today.</p></div><button className="btn btn-white btn-large" onClick={() => setView('book')}>Book your laundry <ArrowRight size={18}/></button></section>
      </main><Footer/>
    </>}
    {view === 'services' && <main className="page"><PageTitle eyebrow="OUR SERVICES" title="Find the right care for your clothes" subtitle="Straightforward services and transparent starting prices."/><ServiceGrid services={services} onChoose={id => {setForm(f=>({...f,serviceId:id}));setView('book')}}/></main>}
    {view === 'book' && <main className="page narrow"><PageTitle eyebrow="BOOK A PICKUP" title="Let's get your laundry sorted" subtitle="Share a few details and we'll create your order."/><form className="panel form-grid" onSubmit={submitOrder}>
      <label className="full">Choose a service<select value={form.serviceId} onChange={e=>setForm({...form,serviceId:e.target.value})}>{services.map(s=><option key={s.id} value={s.id}>{s.name} — {money(s.price)}/{s.unit}</option>)}</select></label>
      <label>Quantity ({selected?.unit || 'unit'})<input type="number" min="1" max="1000" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} required/></label>
      <label>Pickup date<input type="date" min={new Date().toISOString().slice(0,10)} value={form.pickupDate} onChange={e=>setForm({...form,pickupDate:e.target.value})} required/></label>
      <label className="full">Pickup address<textarea rows="3" placeholder="House / flat, street, area, city" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} required/></label>
      <label className="full">Special instructions (optional)<textarea rows="2" placeholder="Any fabric care notes?" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
      <div className="total-line full"><span>Estimated total</span><b>{money(total)}</b></div>
      <p className="hint full">Final amount may vary if the measured quantity changes. Demo project: payment is collected offline.</p>
      <button className="btn btn-primary btn-large full" disabled={busy}>{busy?'Placing order…':'Confirm pickup'} <ArrowRight size={18}/></button>
    </form></main>}
    {view === 'orders' && <main className="page"><PageTitle eyebrow="YOUR ACCOUNT" title="Your laundry orders" subtitle="Check the latest progress of your pickups and deliveries."/><div className="order-toolbar"><span>Signed in as {user?.email}</span><button className="btn btn-outline" onClick={loadOrders}><RefreshCw size={16}/> Refresh</button></div><OrderList orders={orders}/></main>}
    {view === 'admin' && <main className="page"><PageTitle eyebrow="MANAGEMENT" title="Admin dashboard" subtitle="Review customer orders and keep each job moving."/><div className="stats"><Stat label="Total orders" value={orders.length}/><Stat label="In progress" value={orders.filter(o=>o.status!=='Delivered').length}/><Stat label="Delivered" value={orders.filter(o=>o.status==='Delivered').length}/></div><div className="panel table-wrap"><table><thead><tr><th>Customer / service</th><th>Pickup</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td><b>{o.customerName}</b><small>{o.serviceName} · {o.quantity} {o.unit}</small></td><td>{o.pickupDate}</td><td>{money(o.total)}</td><td><select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{!orders.length&&<Empty text="No customer orders yet."/>}</div></main>}
    {view !== 'home' && <Footer/>}
    {modal === 'auth' && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="modal"><button className="modal-close" onClick={()=>setModal('')}>×</button><div className="modal-icon"><UserRound/></div><div className="eyebrow">{isRegister?'CREATE ACCOUNT':'WELCOME BACK'}</div><h2>{isRegister?'Join LG-6 Laundry':'Sign in to continue'}</h2><p>Manage pickups and keep track of your laundry.</p><form onSubmit={submitAuth}>{isRegister&&<label>Full name<input value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} required/></label>}<label>Email address<input type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} required/></label><label>Password<input type="password" minLength="6" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} required/></label><button className="btn btn-primary btn-large full" disabled={busy}>{busy?'Please wait…':isRegister?'Create account':'Sign in'} <LogIn size={17}/></button></form><p className="switch-auth">{isRegister?'Already have an account?':'New to LG-6?'} <button onClick={()=>setIsRegister(!isRegister)}>{isRegister?'Sign in':'Create account'}</button></p></div></div>}
  </div>;
}

function PageTitle({eyebrow,title,subtitle}) { return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>; }
function ServiceGrid({services,onChoose}) { return <div className="service-grid">{services.map((s,i)=><article className="service-card" key={s.id}><div className={`service-icon tint-${i%4}`}>{s.icon}</div><h3>{s.name}</h3><p>{s.description}</p><div className="service-bottom"><b>{money(s.price)} <small>/{s.unit}</small></b><button aria-label={`Choose ${s.name}`} onClick={()=>onChoose(s.id)}><ArrowRight size={18}/></button></div></article>)}</div>; }
function Step({icon,number,title,text}) { return <div className="step"><div className="step-icon">{icon}</div><span>{number}</span><h3>{title}</h3><p>{text}</p></div>; }
function OrderList({orders}) { return <div className="order-list">{orders.map(o=><article className="panel order-card" key={o.id}><div className="order-top"><div><span className="order-id">ORDER #{o.id.slice(0,8).toUpperCase()}</span><h3>{o.serviceName}</h3><p>{o.pickupDate} · {o.quantity} {o.unit}</p></div><b className="order-price">{money(o.total)}</b></div><div className="status-line"><span className="status-pill">{o.status}</span><span>{o.paymentStatus}</span></div><div className="progress-track"><i style={{width:`${(['Order Placed','Picked Up','Washing','Ready','Out for Delivery','Delivered'].indexOf(o.status)+1)/6*100}%`}}/></div></article>)}{!orders.length&&<Empty text="You don't have any orders yet. Book a pickup to get started."/>}</div>; }
function Empty({text}) { return <div className="empty"><div>🧺</div><b>Nothing here yet</b><p>{text}</p></div>; }
function Stat({label,value}) { return <div className="stat-card"><span>{label}</span><b>{value}</b></div>; }
function Footer() { return <footer className="footer"><a className="brand" href="#"><span className="brand-icon"><WashingMachine size={20}/></span><span>LG-6 <b>LAUNDRY</b></span></a><span>Freshness, delivered. · Laundry service management demo</span><span>© {new Date().getFullYear()} LG-6</span></footer>; }
