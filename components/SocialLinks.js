const links = [
  {name:'Instagram', href:'https://www.instagram.com/thechinwag.cmb/?hl=en', icon:<><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></>},
  {name:'Facebook', href:'https://www.facebook.com/p/The-Chinwag-61558126616744/', icon:<path d="M14 21v-8h3l.5-3H14V8.5c0-.9.3-1.5 1.6-1.5H18V4.3A19 19 0 0 0 15.7 4C13.4 4 12 5.4 12 8v2H9v3h3v8"/>}
];
export default function SocialLinks(){return <div className="social-links" aria-label="Social media">{links.map(link=><a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`The Chinwag on ${link.name}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{link.icon}</svg></a>)}</div>}
