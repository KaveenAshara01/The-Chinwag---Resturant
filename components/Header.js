"use client";
import { useState } from 'react';
import Logo from './Logo';
export default function Header() {
  const [open, setOpen] = useState(false);
  function close() { setOpen(false); }
  return <header className="editorial-header" id="top">
    <a className="editorial-logo" href="#top" onClick={close}><Logo /></a>
    <button className="mobile-menu-button" type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? 'CLOSE' : 'MENU'} <span aria-hidden="true">{open ? '×' : '☰'}</span></button>
    <nav id="main-nav" className={open ? 'mobile-open' : ''} aria-label="Main navigation" onClick={close}><a href="/#story">Our story</a><a href="/menu">The menu</a><a href="/#visit">Visit us</a><a className="editorial-book" href="/#booking">Book a table</a></nav>
  </header>;
}
