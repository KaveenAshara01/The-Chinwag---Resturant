import Image from 'next/image';
import Logo from '../components/Logo';
import Booking from '../components/Booking';
import Motion from '../components/Motion';
import Header from '../components/Header';
import Highlights from '../components/Highlights';
import SocialLinks from '../components/SocialLinks';

export const dynamic = 'force-dynamic';
async function menu() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const options = { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store' };
    const [response, categories] = await Promise.all([fetch(`${url}/rest/v1/menu_items?available=eq.true&featured=eq.true&select=*&order=sort_order.asc,id.asc`, options), fetch(`${url}/rest/v1/menu_categories?select=name,sort_order&order=sort_order.asc,name.asc`, options)]);
    if (!response.ok || !categories.ok) return null;
    const items = await response.json(), order = await categories.json();
    return order.flatMap(category => items.filter(item => item.category === category.name));
  } catch { return null; }
}
function safeImage(url) {
  if (url?.startsWith('/images/')) return true;
  try { const image = new URL(url), base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL); return image.origin === base.origin && image.pathname.startsWith('/storage/v1/object/public/menu-images/'); } catch { return false; }
}
const fallback = [
  {name:'Butter Chicken Dumplings',description:'Steamed chicken dumplings meet a rich, velvety butter chicken sauce, finished with a little chilli oil.',category:'THE SIGNATURE'},
  {name:'Creamy Curried Prawn Dumplings',description:'Prawn dumplings in a fragrant coconut curry, with a bright touch of lemongrass and chilli.',category:'THE FRAGRANT ONE'},
  {name:'Turkish Mutton Dumplings',description:'Mutton dumplings with tomato butter, garlic labneh and a little house chilli oil.',category:'THE BOLD ONE'},
  {name:'Fried Cheese & Chilli Wontons',description:'Crisp golden wontons with a creamy cheese and green chilli filling, made for dipping.',category:'FOR THE TABLE'},
  {image_url:'/images/mango-nacho-bowl.webp',name:'Shrimp & Mango Nacho Bowl',description:'Crunchy wonton chips piled with shrimp and bright mango salsa.',category:'SOMETHING TO SHARE'}
];
export default async function Home() {
  const items = await menu();
  const dishes = items ?? fallback;
  return <>
    <Motion />
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main">
      <div className="announcement">COLOMBO 07 <span className="announcement-spark" aria-hidden="true"></span> FUSION DUMPLINGS <span className="announcement-spark" aria-hidden="true"></span> GOOD CONVERSATION</div>
      <section className="shop-hero" aria-label="Welcome to The Chinwag">
        <div className="shop-hero-image" /><div className="shop-hero-shade" />
        <div className="shop-hero-content"><p className="shop-kicker">A LITTLE PLACE WITH A BIG APPETITE FOR CONVERSATION</p><h1>DUMPLINGS.<br/><em>GOOD TIMES.</em></h1><p>Big flavours, little parcels and a table made for sharing.</p><div className="shop-actions"><a href="#food">EXPLORE THE MENU</a><a href="#booking">BOOK A TABLE</a></div></div><a className="hero-scroll" href="#story">A LITTLE MORE CHINWAG <span aria-hidden="true">&#8595;</span></a>
      </section>
      <Highlights />
      <section className="feature-story" id="story"><div className="feature-photo feature-photo-one" role="img" aria-label="A glimpse of food at The Chinwag"/><div className="feature-copy reveal"><p className="eyebrow">A LITTLE CORNER OF COLOMBO</p><h2>A TABLE FULL<br/><em>OF GOOD TIMES.</em></h2><p>At The Chinwag, a good meal is just the beginning. Pull up a chair, pass the dumplings and make room for another story.</p><p>Butter chicken, curried prawn and Turkish-inspired mutton: familiar flavours take an unexpected turn in our little dumpling house.</p><a className="feature-button" href="#food">MEET THE MENU</a></div></section>
      <section className="destination-intro section" id="visit">
        <div className="destination-story reveal"><p className="eyebrow">COME ON OVER</p><h2>COME FIND<br/><em>YOUR HAPPY PLACE.</em></h2><p className="story-lead">The best tables have one thing in common: nobody is in a hurry to leave.</p><p>Pull up a chair. Order something for the table. Then order something else when the first plate disappears. This is The Chinwag: a cosy Colombo dumpling house made for good food and even better conversation.</p><p>Our dumplings take the scenic route: butter chicken, fragrant prawn curry and Turkish-inspired mutton all find their way into the mix. Add a few crunchy bites, bring your favourite bottle, and let the afternoon turn into evening.</p><a className="editorial-link" href="#food">EXPLORE THE MENU</a></div>
        <aside className="destination-details reveal"><p className="eyebrow">PLAN YOUR VISIT</p><div><h3>Find us</h3><p>27 R G Senanayake Mawatha<br/>Colombo 07, Sri Lanka</p><a href="https://www.google.com/maps/search/?api=1&query=The+Chinwag+27+R+G+Senanayake+Mawatha+Colombo">GET DIRECTIONS</a></div><div><h3>Come by</h3><p>Tuesday - Sunday<br/>Lunch & dinner</p><small>Please call for current opening hours.</small></div><div><h3>Get in touch</h3><p><a className="details-phone" href="tel:+94752629999">+94 75 262 9999</a></p><SocialLinks /></div><a className="destination-button" href="#booking">RESERVE A TABLE</a></aside>
      </section>
      <section className="destination-menu section" id="food"><div className="destination-section-head reveal"><div><p className="eyebrow">MEET YOUR NEW FAVOURITES</p><h2>THE GOOD<br/><em>STUFF.</em></h2></div><p>Start with a favourite, try something unexpected, and always leave room for one more plate.</p></div><div className="destination-grid">{dishes.map((d,i)=><article className="destination-card reveal" key={d.id||d.name}><div className={`destination-card-image${safeImage(d.image_url) ? ' has-image' : !d.id ? ` food-${['one','two','three'][i%3]}` : ''}`}>{safeImage(d.image_url) && <Image src={d.image_url} alt={d.name} fill sizes="(max-width: 800px) 88vw, 30vw" loading="lazy" />}</div><p className="eyebrow">{d.category}</p><h3>{d.name}</h3><p>{d.description}</p>{d.price!=null&&<strong>LKR {Number(d.price).toLocaleString('en-LK')}</strong>}</article>)}</div><a className="feature-button" href="/menu">VIEW THE FULL MENU</a><p className="menu-disclaimer">A selection inspired by dishes previously featured at The Chinwag. Images are illustrative; availability and recipes may change. Please call for the current menu.</p></section>
      <section className="destination-moment"><div className="destination-moment-image"/><div className="destination-moment-copy reveal"><p className="eyebrow">GOOD FOOD, BETTER COMPANY</p><h2>GOOD COMPANY.<br/><em>GREAT STORIES.</em></h2><p>First dates, family lunches and one-more-bite dinners. Whatever brings you together, there is a place for you here.</p><a className="editorial-link" href="#booking">JOIN US</a></div></section>
      <section className="feature-social"><div className="feature-copy reveal"><p className="eyebrow">A LITTLE MORE CHINWAG</p><h2>GOOD TIMES<br/><em>LIVE HERE.</em></h2><p>Find the plates, people and little moments that make a meal at The Chinwag. Follow along and join the conversation.</p><a className="feature-button" href="https://www.instagram.com/thechinwag.cmb/?hl=en" target="_blank" rel="noopener noreferrer">FOLLOW ON INSTAGRAM</a></div><a className="feature-photo feature-photo-two" href="https://www.instagram.com/thechinwag.cmb/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="See The Chinwag on Instagram"><span>@THECHINWAG.CMB</span></a></section>
      <Booking />
    </main>
    <footer><a href="#top"><Logo /></a><p>GOOD FOOD. GOOD COMPANY.<br/>GOOD CONVERSATION.</p><div className="footer-links"><SocialLinks /><a href="/admin">STAFF</a></div><small>© {new Date().getFullYear()} THE CHINWAG</small></footer>
  </>;
}
