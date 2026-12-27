import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, PackageSearch, Plus, Search, ShoppingBag, Store } from 'lucide-react';
import SEO from '../components/SEO';
import { addCartLine } from './cart';
import { supabaseWeb } from './client';

type Product = { id: string; vendor_id: string; name: string; description?: string | null; category_id?: string | null; price: number; stock: number; image_url?: string | null; status: string; mrp?: number | null; manufacturer?: string | null; brand?: string | null; pack_size?: string | null; };
type Vendor = { id: string; shop_name: string; status: string; avatar_url?: string | null; };
type Category = { id: string; name: string; slug: string; icon?: string | null; image_url?: string | null; };
type Profile = { vendor_id: string; tagline?: string | null; banner_url?: string | null; address?: string | null; store_status?: string | null; store_name?: string | null; };
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
const PRODUCT_QUERY = 'select=id,vendor_id,name,description,category_id,price,stock,image_url,status,mrp,manufacturer,brand,pack_size&status=eq.active&stock=gt.0&order=name.asc&limit=100';
const CATEGORY_QUERY = 'select=id,name,slug,icon,image_url&status=eq.active&is_visible_in_storefront=eq.true&order=display_order.asc.nullslast,name.asc&limit=100';

function Intro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-8"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-emerald-700">{eyebrow}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">{description}</p></div>;
}
function Empty({ title, body, retry }: { title: string; body: string; retry?: () => void }) {
  return <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center"><PackageSearch className="mx-auto mb-3 text-neutral-400" size={30}/><h2 className="font-bold text-neutral-900">{title}</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-neutral-600">{body}</p>{retry && <button onClick={retry} className="mt-5 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-bold text-white">Try again</button>}</div>;
}
function useCategories() {
  const [categories,setCategories]=useState<Category[]>([]);
  useEffect(()=>{supabaseWeb.get<Category[]>('product_categories',CATEGORY_QUERY).then(setCategories).catch(()=>setCategories([]));},[]);
  return categories;
}
function useProducts() {
  const [products,setProducts]=useState<Product[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const load=async()=>{setLoading(true);setError('');try{setProducts(await supabaseWeb.get<Product[]>('products',PRODUCT_QUERY));}catch(e){setError(e instanceof Error?e.message:'Could not load products.');}finally{setLoading(false);}};
  useEffect(()=>{
    let live=true;
    supabaseWeb.get<Product[]>('products',PRODUCT_QUERY)
      .then(rows=>{if(live){setProducts(rows);setError('');}})
      .catch(e=>{if(live)setError(e instanceof Error?e.message:'Could not load products.');})
      .finally(()=>{if(live)setLoading(false);});
    return()=>{live=false;};
  },[]);
  return {products,loading,error,reload:load};
}
function ProductCard({ product }: { product: Product }) {
  const [added,setAdded]=useState(false);
  const discount=product.mrp&&product.mrp>product.price?Math.round((1-product.price/product.mrp)*100):0;
  return <article className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
    <Link to={'/product/'+product.id} className="block bg-neutral-50"><div className="flex aspect-[4/3] items-center justify-center overflow-hidden p-4">{product.image_url?<img src={product.image_url} alt={product.name} loading="lazy" className="h-full w-full object-contain transition duration-300 group-hover:scale-105"/>:<ShoppingBag className="text-neutral-300" size={42}/>}</div></Link>
    <div className="p-4"><p className="truncate text-[11px] font-bold uppercase tracking-wide text-neutral-400">{product.brand||product.manufacturer||'Local product'}</p><Link to={'/product/'+product.id} className="mt-1 line-clamp-2 min-h-10 text-sm font-bold text-neutral-900 hover:text-emerald-700">{product.name}</Link><div className="mt-3 flex items-baseline gap-2"><span className="text-lg font-extrabold">{money(Number(product.price))}</span>{product.mrp&&product.mrp>product.price&&<span className="text-xs text-neutral-400 line-through">{money(Number(product.mrp))}</span>}</div>{discount>0&&<p className="mt-1 text-xs font-bold text-emerald-700">{discount}% off</p>}<button onClick={()=>{try{addCartLine({product_id:product.id,vendor_id:product.vendor_id,name:product.name,price:Number(product.price),mrp:product.mrp,image_url:product.image_url,stock:Number(product.stock),quantity:1,brand:product.brand,pack_size:product.pack_size});setAdded(true);window.setTimeout(()=>setAdded(false),1200);}catch(e){window.alert(e instanceof Error?e.message:'Unable to add item');}}} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2ECC71] px-3 py-2.5 text-sm font-extrabold text-neutral-950 hover:bg-[#a8e63a]"><Plus size={16}/>{added?'Added':'Add to cart'}</button></div>
  </article>;
}
export function ShopPage() {
  const {products,loading,error,reload}=useProducts();
  const [search,setSearch]=useState(()=>new URLSearchParams(window.location.search).get('q')||'');
  const [sort,setSort]=useState('relevance');
  const [category,setCategory]=useState(()=>new URLSearchParams(window.location.search).get('category')||'all');
  const categories=useCategories();
  const visible=useMemo(()=>products.filter(p=>(category==='all'||p.category_id===category)&&(p.name.toLowerCase().includes(search.toLowerCase())||(p.brand||'').toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>sort==='price-low'?a.price-b.price:sort==='price-high'?b.price-a.price:a.name.localeCompare(b.name)),[products,search,sort,category]);
  return <div className="container-custom py-9"><SEO title="Shop local products | RivoCity" description="Discover products from RivoCity partner businesses."/><Intro eyebrow="RivoCity marketplace · Baramati" title="Shop local" description="Browse active products listed by RivoCity partner businesses."/><div className="mb-6 grid gap-3 sm:grid-cols-[1fr_190px_190px]"><label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3"><Search size={18} className="text-neutral-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or brands" className="w-full bg-transparent text-sm outline-none"/></label><select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-xl border border-neutral-200 bg-white px-3 py-3 text-sm"><option value="all">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-xl border border-neutral-200 bg-white px-3 py-3 text-sm"><option value="relevance">Sort: relevance</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div>{loading?<p className="py-16 text-center text-sm text-neutral-500">Loading live catalogue…</p>:error?<Empty title="Catalogue could not be loaded" body={error} retry={()=>void reload()}/>:visible.length?<><p className="mb-4 text-xs text-neutral-500">{visible.length} products available</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">{visible.map(p=><ProductCard key={p.id} product={p}/>)}</div></>:<Empty title="No matching products" body="Try a different search or category. Only active, in-stock listings are shown."/ >}</div>;
}
export function StoresPage() {
  const [stores,setStores]=useState<Vendor[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');
  useEffect(()=>{supabaseWeb.rpc<Vendor[]>('get_customer_stores',{},false).then(rows=>setStores((rows||[]).filter(s=>s.status==='approved'))).catch(e=>setError(e instanceof Error?e.message:'Store directory unavailable.')).finally(()=>setLoading(false));},[]);
  const visible=stores.filter(s=>s.shop_name.toLowerCase().includes(search.toLowerCase()));
  return <div className="container-custom py-9"><SEO title="Local stores in Baramati | RivoCity"/><Intro eyebrow="Discover local businesses" title="Stores in your city" description="Find approved RivoCity partner stores across Baramati."/><label className="mb-6 flex max-w-xl items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3"><Search size={18} className="text-neutral-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search stores" className="w-full bg-transparent text-sm outline-none"/></label>{loading?<p className="py-16 text-center text-sm text-neutral-500">Loading stores…</p>:error?<Empty title="Store directory is restricted" body={'The current Supabase RLS policies do not permit public store-directory reads. No database changes will be made. '+error}/>:visible.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(s=><Link key={s.id} to={'/store/'+s.id} className="rounded-2xl border border-neutral-200 p-5 hover:border-emerald-400"><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Store/></div><h2 className="font-extrabold">{s.shop_name}</h2><p className="mt-1 text-xs text-neutral-500">Approved RivoCity partner</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-700">View store <ArrowRight size={14}/></span></Link>)}</div>:<Empty title="No stores found" body="No publicly visible approved stores are available."/ >}</div>;
}
export function StorePage() {
  const {id}=useParams(); const {products,loading,error,reload}=useProducts();
  const [profile,setProfile]=useState<Profile|null>(null);
  const [profileError,setProfileError]=useState('');
  useEffect(()=>{if(!id)return;supabaseWeb.get<Profile[]>('vendor_profiles','select=*&vendor_id=eq.'+encodeURIComponent(id)+'&limit=1').then(rows=>setProfile(rows[0]||null)).catch(e=>setProfileError(e instanceof Error?e.message:'Store profile unavailable.'));},[id]);
  const items=products.filter(p=>p.vendor_id===id);
  return <div className="container-custom py-9"><Link to="/stores" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-neutral-500"><ArrowLeft size={16}/> All stores</Link>{profile?.banner_url&&<img src={profile.banner_url} alt="" className="mb-6 h-48 w-full rounded-2xl object-cover"/>}<Intro eyebrow="Local store" title={profile?.store_name||'Store catalogue'} description={profile?.tagline||profile?.address||'Browse available products from this RivoCity partner.'}/>{profileError&&<p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Store profile details are restricted by current database policies. {profileError}</p>}{loading?<p className="py-12 text-center">Loading products…</p>:error?<Empty title="Products unavailable" body={error} retry={()=>void reload()}/>:items.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{items.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<Empty title="No products available" body="This store has no publicly visible active, in-stock products."/ >}</div>;
}
export function ProductPage() {
  const {id}=useParams();
  const [product,setProduct]=useState<Product|null>(null);
  const [loadedId,setLoadedId]=useState<string|null>(null);
  const [error,setError]=useState('');
  useEffect(()=>{
    if(!id)return;
    let live=true;
    supabaseWeb.get<Product[]>('products','select=id,vendor_id,name,description,category_id,price,stock,image_url,status,mrp,manufacturer,brand,pack_size&id=eq.'+encodeURIComponent(id)+'&status=eq.active&stock=gt.0&limit=1')
      .then(rows=>{if(live){setProduct(rows[0]||null);setError('');}})
      .catch(e=>{if(live){setProduct(null);setError(e instanceof Error?e.message:'Product unavailable.');}})
      .finally(()=>{if(live)setLoadedId(id);});
    return()=>{live=false;};
  },[id]);
  const loading=Boolean(id)&&loadedId!==id;
  if(loading)return <div className="container-custom py-20 text-center text-sm text-neutral-500">Loading product…</div>;
  if(error||!product)return <div className="container-custom py-16"><Empty title="Product unavailable" body={error||'This product is inactive, out of stock or no longer listed.'}/></div>;
  return <div className="container-custom py-9"><Link to="/shop" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-neutral-500"><ArrowLeft size={16}/> Back to shop</Link><div className="grid gap-8 md:grid-cols-2"><div className="flex aspect-square items-center justify-center rounded-3xl bg-neutral-50 p-8">{product.image_url?<img src={product.image_url} alt={product.name} className="h-full w-full object-contain"/>:<ShoppingBag size={64} className="text-neutral-300"/>}</div><div className="py-4"><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{product.brand||product.manufacturer||'RivoCity product'}</p><h1 className="mt-3 text-3xl font-extrabold">{product.name}</h1><p className="mt-3 text-sm text-neutral-500">{product.pack_size||''}</p><div className="mt-6 flex items-center gap-3"><span className="text-3xl font-extrabold">{money(Number(product.price))}</span>{product.mrp&&product.mrp>product.price&&<span className="text-neutral-400 line-through">{money(Number(product.mrp))}</span>}</div><p className="mt-3 text-sm text-emerald-700">{product.stock} available</p><p className="mt-6 text-sm leading-7 text-neutral-600">{product.description||'Product details have not been provided by the store.'}</p><button onClick={()=>{try{addCartLine({product_id:product.id,vendor_id:product.vendor_id,name:product.name,price:Number(product.price),mrp:product.mrp,image_url:product.image_url,stock:Number(product.stock),quantity:1,brand:product.brand,pack_size:product.pack_size});window.alert('Added to cart');}catch(e){window.alert(e instanceof Error?e.message:'Unable to add product');}}} className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#2ECC71] px-7 py-3 font-extrabold text-neutral-950"><Plus size={18}/> Add to cart</button></div></div></div>;
}
export function MarketplaceHomePage() {
  const navigate=useNavigate();
  const {products,loading,error,reload}=useProducts();
  const categories=useCategories();
  return <div className="container-custom py-8"><SEO title="Shop Baramati local stores | RivoCity" description="Discover and shop local businesses across Baramati with RivoCity."/><section className="overflow-hidden rounded-[2rem] bg-[#0D0D0D] text-white"><div className="grid items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_.8fr] lg:px-14 lg:py-14"><div><p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[#A8E63A]"><MapPin size={13}/> BARAMATI, MAHARASHTRA</p><h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Your city. Your stores. <span className="text-[#2ECC71]">One marketplace.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-neutral-300">Shop across local businesses — from everyday essentials to fashion, electronics, beauty and more.</p><form onSubmit={e=>{e.preventDefault();const value=(e.currentTarget.elements.namedItem('q') as HTMLInputElement).value;navigate('/shop?q='+encodeURIComponent(value));}} className="mt-7 flex max-w-xl gap-2 rounded-2xl bg-white p-2"><Search className="my-auto ml-2 text-neutral-500"/><input name="q" placeholder="Search stores and products" className="min-w-0 flex-1 text-sm text-neutral-900 outline-none"/><button className="rounded-xl bg-[#2ECC71] px-5 py-3 text-sm font-extrabold text-neutral-950">Search</button></form></div><div className="hidden grid-cols-2 gap-3 lg:grid"><div className="rounded-3xl bg-[#2ECC71] p-6 text-neutral-950"><Store size={30}/><p className="mt-10 text-2xl font-extrabold">Local</p><p className="mt-1 text-sm">Businesses first</p></div><div className="mt-8 rounded-3xl bg-[#A8E63A] p-6 text-neutral-950"><ShoppingBag size={30}/><p className="mt-10 text-2xl font-extrabold">One city</p><p className="mt-1 text-sm">Infinite possibilities</p></div></div></div></section><section className="py-10"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Explore</p><h2 className="mt-1 text-2xl font-extrabold">Shop by category</h2></div><Link to="/stores" className="text-sm font-bold text-emerald-700">All stores <ArrowRight className="inline" size={14}/></Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">{categories.map(category=><Link key={category.id} to={'/shop?category='+encodeURIComponent(category.id)} className="rounded-2xl border border-neutral-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-sm font-extrabold text-emerald-800">{category.icon && !/^[a-z0-9_-]+$/i.test(category.icon.trim()) ? category.icon : category.name.slice(0,1)}</span><p className="mt-3 text-sm font-extrabold">{category.name}</p></Link>)}</div></section><section className="pb-12"><div className="mb-5 flex items-end justify-between"><div><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">Marketplace</p><h2 className="mt-1 text-2xl font-extrabold">Popular products</h2></div><Link to="/shop" className="text-sm font-bold text-emerald-700">View all <ArrowRight className="inline" size={14}/></Link></div>{loading?<p className="py-10 text-center text-sm text-neutral-500">Loading live products…</p>:error?<Empty title="Marketplace catalogue unavailable" body={error} retry={()=>void reload()}/>:products.length?<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{products.slice(0,10).map(p=><ProductCard key={p.id} product={p}/>)}</div>:<Empty title="Products will appear here" body="No active in-stock products are currently visible through the existing public catalogue permissions."/ >}</section><section className="mb-10 rounded-3xl border border-emerald-100 bg-emerald-50 p-6 sm:p-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-extrabold uppercase tracking-widest text-emerald-800">One city. Infinite possibilities.</p><h2 className="mt-2 text-2xl font-extrabold">Discover the businesses around you.</h2><p className="mt-2 text-sm text-neutral-600">A city-wide marketplace for local commerce.</p></div><Link to="/stores" className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-bold text-white">Explore stores <ArrowRight size={16}/></Link></div></section></div>;
}
