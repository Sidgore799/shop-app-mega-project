import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Search, ShoppingBag, Minus, Plus, Trash2, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import './style.css';

function App() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState({});
  const [drawer, setDrawer] = useState(false);
  const [notice, setNotice] = useState('');
  const [customer, setCustomer] = useState({ name: '', email: '' });
  const [busy, setBusy] = useState(false);

  async function loadProducts(search = '') {
    try {
      const response = await fetch(`/api/products?search=${encodeURIComponent(search)}`);
      if (!response.ok) throw new Error('Could not load products');
      setProducts(await response.json());
    } catch { setNotice('Unable to connect to the store API. Check that the services are running.'); }
  }
  useEffect(() => { loadProducts(); }, []);
  const cartItems = useMemo(() => products.filter(p => cart[p.id]).map(p => ({ ...p, quantity: cart[p.id] })), [products, cart]);
  const count = cartItems.reduce((n, p) => n + p.quantity, 0);
  const total = cartItems.reduce((n, p) => n + Number(p.price) * p.quantity, 0);
  const update = (id, delta) => setCart(old => {
    const next = { ...old }, value = (next[id] || 0) + delta;
    if (value <= 0) delete next[id]; else next[id] = Math.min(value, 20);
    return next;
  });
  async function checkout(e) {
    e.preventDefault();
    setBusy(true); setNotice('');
    try {
      const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName: customer.name, customerEmail: customer.email, items: cartItems.map(p => ({ productId: p.id, quantity: p.quantity })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Checkout failed');
      setNotice(`Order ${data.orderId.slice(0, 8)} placed. Total ₹${data.total}. ${data.message}`);
      setCart({}); setDrawer(false); loadProducts(query);
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }
  return <div className="app">
    <div className="topline">Complimentary delivery on orders above ₹2,499</div>
    <header className="header">
      <a className="brand" href="#"><span className="brand-mark">S</span> SHOPSPHERE</a>
      <nav><a href="#catalog">Shop</a><a href="#story">Our story</a><a href="#benefits">Why ShopSphere</a></nav>
      <button className="cart-button" onClick={() => setDrawer(true)}><ShoppingBag size={18}/> Bag <span>{count}</span></button>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow">THE EVERYDAY EDIT · 2026</p><h1>Good things.<br/><em>Better living.</em></h1><p>Thoughtful essentials for work, weekends and everything in between.</p><a className="primary" href="#catalog">Explore collection <ArrowRight size={17}/></a></div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400" alt="Curated fashion and everyday essentials"/></div>
        <div className="hero-note">CURATED FOR YOUR EVERYDAY <span>01 / 04</span></div>
      </section>
      <section id="catalog" className="catalog">
        <div className="section-head"><div><p className="eyebrow">THE COLLECTION</p><h2>Find your next favourite.</h2></div>
          <form className="search" onSubmit={e => {e.preventDefault(); loadProducts(query);}}><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products"/><button>Search</button></form>
        </div>
        <div className="product-grid">{products.map(p => <article className="product" key={p.id}>
          <div className="product-image"><img src={p.image_url} alt={p.name}/><button className="quick-add" onClick={() => update(p.id, 1)}><Plus size={17}/> Add</button></div>
          <div className="product-meta"><span>{p.category}</span><span>{p.stock > 0 ? 'In stock' : 'Sold out'}</span></div>
          <h3>{p.name}</h3><p className="description">{p.description}</p><strong>₹{Number(p.price).toLocaleString('en-IN')}</strong>
        </article>)}</div>
        {products.length === 0 && <p className="empty">No products found. Try another search.</p>}
      </section>
      <section id="story" className="story"><p className="eyebrow">LESS, BUT BETTER</p><h2>Everyday essentials,<br/><em>considered differently.</em></h2><p>Useful design, considered details and products that earn their place in your everyday routine.</p></section>
      <section id="benefits" className="benefits"><div><Truck/><b>Reliable delivery</b><span>Clear updates from order to doorstep.</span></div><div><ShieldCheck/><b>Secure by design</b><span>Responsible handling of your information.</span></div><div><RotateCcw/><b>Easy support</b><span>Help when you need it.</span></div></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-mark">S</span> SHOPSPHERE</a><span>Demo storefront · Built for DevOps learning</span><span>© 2026 ShopSphere</span></footer>
    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
    {drawer && <div className="overlay" onClick={() => setDrawer(false)}><aside className="drawer" onClick={e => e.stopPropagation()}>
      <div className="drawer-head"><h2>Your bag ({count})</h2><button onClick={() => setDrawer(false)}>×</button></div>
      {cartItems.map(p => <div className="cart-row" key={p.id}><img src={p.image_url} alt=""/><div className="cart-info"><b>{p.name}</b><span>₹{Number(p.price).toLocaleString('en-IN')}</span><div className="qty"><button onClick={() => update(p.id,-1)}><Minus size={13}/></button>{p.quantity}<button onClick={() => update(p.id,1)}><Plus size={13}/></button><button onClick={() => setCart(c => {const n={...c};delete n[p.id];return n;})}><Trash2 size={14}/></button></div></div></div>)}
      {cartItems.length === 0 ? <p className="empty">Your bag is waiting for something good.</p> : <><div className="total"><span>Subtotal</span><b>₹{total.toLocaleString('en-IN')}</b></div><form className="checkout" onSubmit={checkout}><input required placeholder="Full name" value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/><input required type="email" placeholder="Email address" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})}/><button className="primary" disabled={busy}>{busy?'Placing order…':'Place demo order'}</button><small>Demo checkout only. No payment is collected.</small></form></>}
    </aside></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
