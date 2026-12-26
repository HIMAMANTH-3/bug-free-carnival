import React from 'react';
import { Droplets, Menu, X } from 'lucide-react';

export default function Navbar({ user, onAuth, onLogout, onNavigate }) {
  const [open, setOpen] = React.useState(false);
  return <header className="navbar"><a className="brand" href="#" onClick={e => {e.preventDefault();onNavigate('home')}}><span className="brand-icon"><Droplets size={22}/></span><span>LG-6 <b>LAUNDRY</b></span></a>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links show' : 'nav-links'}>
      <a href="#services" onClick={() => {onNavigate('services');setOpen(false)}}>Services</a>
      <a href="#how" onClick={() => {onNavigate('how');setOpen(false)}}>How it works</a>
      {user && <a href="#orders" onClick={() => {onNavigate(user.role === 'admin' ? 'admin' : 'orders');setOpen(false)}}>{user.role === 'admin' ? 'Admin dashboard' : 'My orders'}</a>}
      {user ? <button className="btn btn-outline nav-action" onClick={onLogout}>Sign out</button> : <button className="btn btn-primary nav-action" onClick={onAuth}>Sign in</button>}
    </nav>
  </header>;
}
