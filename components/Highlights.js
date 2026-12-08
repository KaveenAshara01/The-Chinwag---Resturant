"use client";
import { useRef } from 'react';
const highlights = [
  { title: 'Dumplings with a twist', subtitle: 'The signature favourites', href: '#food', image: 'one' },
  { title: 'Bring your people', subtitle: 'Good food, better company', href: '#booking', image: 'two' },
  { title: 'A little Chinwag', subtitle: 'Find us in Colombo 07', href: '#visit', image: 'three' },
  { title: 'Come say hello', subtitle: 'Follow along on Instagram', href: 'https://www.instagram.com/thechinwag.cmb/?hl=en', image: 'four' },
];
export default function Highlights() {
  const list = useRef(null);
  function move(direction) {
    list.current?.scrollBy({ left: direction * (list.current.querySelector('a')?.offsetWidth || 280) + direction * 20, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  return <section className="highlights" aria-labelledby="highlights-title"><div className="highlights-heading"><div><p className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</p><h2 id="highlights-title">Come on in!</h2></div><div className="highlights-controls"><button type="button" onClick={() => move(-1)} aria-label="Scroll highlights left">&#8592;</button><button type="button" onClick={() => move(1)} aria-label="Scroll highlights right">&#8594;</button></div></div><div className="highlights-list" ref={list} tabIndex="0" aria-label="Chinwag highlights">{highlights.map(item => <a className={`highlight-card highlight-${item.image}`} href={item.href} key={item.title}><span className="highlight-photo" aria-hidden="true"/><span className="highlight-content"><small>{item.subtitle}</small><strong>{item.title}</strong><span className="highlight-cta">EXPLORE <svg className="highlight-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span></span></a>)}</div></section>;
}
