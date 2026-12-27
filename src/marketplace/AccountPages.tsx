import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth as useSharedAuth } from '../context/AuthContext';
import { cartLineKey, cartSubtotal, clearWebCart, readCart, removeCartLine, setCartQuantity, type CartLine } from './cart';
import { supabaseWeb } from './client';

const money=(value:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value||0);
function useCart(){
 const [items,setItems]=useState<CartLine[]>(readCart);
 useEffect(()=>{const update=()=>setItems(readCart());window.addEventListener('rivo-cart-change',update);return()=>window.removeEventListener('rivo-cart-change',update);},[]);
 return items;
}
function useAuth(){
 const { user, loading, signOut } = useSharedAuth();
 return { user, ready: !loading, signOut };
}
function Intro({title,description}:{title:string;description:string}){
 return <div className="mb-8"><h1 className="text-3xl font-extrabold tracking-tight">{title}</h1><p className="mt-2 text-sm leading-6 text-neutral-600">{description}</p></div>;
}
function Empty({title,body}:{title:string;body:string}){
 return <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-12 text-center"><ShoppingBag className="mx-auto mb-3 text-neutral-400" size={30}/><h2 className="font-bold">{title}</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-neutral-600">{body}</p></div>;
}
export function CartPage(){
 const items=useCart();const subtotal=cartSubtotal(items);
 return <div className="container-custom py-9"><Intro title="Your cart" description="Review your selected items before checkout."/>{!items.length?<><Empty title="Your cart is empty" body="Explore local products and add something to your cart."/><Link to="/shop" className="mt-5 inline-block font-bold text-emerald-700">Continue shopping</Link></>:<div className="grid gap-8 lg:grid-cols-[1fr_340px]"><div className="space-y-3">{items.map(item=><div key={cartLineKey(item)} className="flex gap-4 rounded-2xl border border-neutral-200 p-4"><div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-neutral-50">{item.image_url?<img src={item.image_url} alt="" className="h-full w-full object-contain"/>:<ShoppingBag className="text-neutral-300"/>}</div><div className="min-w-0 flex-1"><p className="font-bold">{item.name}</p><p className="mt-1 text-sm font-extrabold">{money(item.price)}</p><div className="mt-3 flex items-center gap-3"><button aria-label="Decrease quantity" onClick={()=>setCartQuantity(cartLineKey(item),item.quantity-1)} className="rounded-lg border p-1.5"><Minus size={14}/></button><span className="text-sm font-bold">{item.quantity}</span><button aria-label="Increase quantity" onClick={()=>setCartQuantity(cartLineKey(item),item.quantity+1)} className="rounded-lg border p-1.5"><Plus size={14}/></button><button onClick={()=>removeCartLine(cartLineKey(item))} className="ml-auto text-xs font-bold text-red-600" aria-label="Remove item"><Trash2 size={15}/></button></div></div></div>)}</div><aside className="h-fit rounded-2xl border border-neutral-200 p-5"><h2 className="text-lg font-extrabold">Price details</h2><div className="mt-5 flex justify-between text-sm"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="mt-3 text-xs leading-5 text-neutral-500">Delivery and platform fees are calculated from the existing RivoCity configuration. Final fees are not yet available on this website checkout.</p><div className="mt-5 flex justify-between border-t pt-4 font-extrabold"><span>Items total</span><span>{money(subtotal)}</span></div><Link to="/checkout" className="mt-5 block rounded-xl bg-[#2ECC71] px-4 py-3 text-center text-sm font-extrabold text-neutral-950">Continue to checkout</Link><button onClick={clearWebCart} className="mt-3 w-full text-xs font-bold text-neutral-500">Clear cart</button></aside></div>}</div>;
}
export function LoginPage(){
 const navigate=useNavigate();
 useEffect(()=>{
  const next=new URLSearchParams(window.location.search).get('next');
  const redirect=next==='checkout'?'/checkout':next&&next.startsWith('/')&&!next.startsWith('//')?next:'/account';
  navigate('/login?redirect='+encodeURIComponent(redirect),{replace:true});
 },[navigate]);
 return <div className="container-custom py-20 text-center text-sm text-neutral-500">Redirecting to sign in…</div>;
}
export function CheckoutPage(){
 const items=useCart();const {user,ready}=useAuth();const navigate=useNavigate();
 const [addresses,setAddresses]=useState<Record<string,unknown>[]>([]);const [addressId,setAddressId]=useState('');const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{if(!ready)return;if(!user){navigate('/login?redirect=%2Fcheckout');return;}let live=true;(async()=>{try{const customers=await supabaseWeb.get<{id:string}[]>('customers','select=id&auth_user_id=eq.'+user.id+'&limit=1',true);if(!customers[0])throw new Error('Customer profile not found. Complete customer account setup in the RivoCity app or contact support.');const rows=await supabaseWeb.get<Record<string,unknown>[]>('customer_addresses','select=*&customer_id=eq.'+customers[0].id+'&order=is_default.desc,created_at.desc',true);if(live){setAddresses(rows);const preferred=rows.find(a=>a.is_default===true)||rows[0];if(preferred)setAddressId(String(preferred.id));}}catch(e){if(live)setError(e instanceof Error?e.message:'Unable to load saved addresses.');}finally{if(live)setLoading(false);}})();return()=>{live=false;};},[ready,user,navigate]);
 if(loading)return <div className="container-custom py-20 text-center">Preparing checkout…</div>;
 return <div className="container-custom py-9"><Intro title="Checkout" description="Choose a saved delivery address and review your order."/>{error&&<p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">{error}</p>}<div className="grid gap-8 lg:grid-cols-[1fr_360px]"><section><h2 className="mb-3 font-extrabold">Delivery address</h2>{addresses.length?addresses.map(a=><label key={String(a.id)} className="mb-3 flex cursor-pointer gap-3 rounded-xl border p-4"><input type="radio" checked={addressId===String(a.id)} onChange={()=>setAddressId(String(a.id))}/><span className="text-sm leading-6">{String(a.address_line1||'')}{a.address_line2?', '+String(a.address_line2):''}<br/>{String(a.city||'')}, {String(a.state||'')} {String(a.pin_code||'')}</span></label>):<div className="space-y-3"><Empty title="No saved delivery address" body="Add a delivery address to prepare for checkout."/><div className="text-center"><Link to="/account/addresses" className="inline-block font-bold text-emerald-700 hover:underline">Manage saved addresses</Link></div></div>}</section><aside className="h-fit rounded-2xl border p-5"><h2 className="font-extrabold">Order summary</h2>{items.map(i=><div key={cartLineKey(i)} className="mt-3 flex justify-between gap-3 text-sm"><span>{i.name} × {i.quantity}</span><strong>{money(i.price*i.quantity)}</strong></div>)}<div className="mt-4 flex justify-between border-t pt-4 font-extrabold"><span>Subtotal</span><span>{money(cartSubtotal(items))}</span></div><p className="mt-3 text-xs leading-5 text-amber-800">Order placement is disabled until the existing vendor profile, delivery eligibility, current pricing and stock validation can all be read and verified using current RLS permissions. No order will be submitted with incomplete checks.</p><button disabled className="mt-5 w-full cursor-not-allowed rounded-xl bg-neutral-200 p-3 text-sm font-extrabold text-neutral-500">Checkout unavailable</button></aside></div></div>;
}
export function OrdersPage(){
 const {user,ready}=useAuth();const [orders,setOrders]=useState<Record<string,unknown>[]>([]);const [error,setError]=useState('');const [loadedUid,setLoadedUid]=useState<string|null>(null);
 useEffect(()=>{
  if(!ready||!user)return;
  let live=true;
  supabaseWeb.get<Record<string,unknown>[]>('orders','select=id,order_number,total_amount,payment_status,order_status,created_at&order=created_at.desc&limit=50',true)
   .then(rows=>{if(live){setOrders(rows);setError('');}})
   .catch(e=>{if(live)setError(e instanceof Error?e.message:'Unable to load orders.');})
   .finally(()=>{if(live)setLoadedUid(user.id);});
  return()=>{live=false;};
 },[ready,user]);
 const loading=!ready||(Boolean(user)&&loadedUid!==user?.id);
 if(loading)return <div className="container-custom py-20 text-center">Loading orders…</div>;
 if(!user)return <div className="container-custom py-16"><Empty title="Sign in to view your orders" body="Your website and mobile app use the same RivoCity customer account."/><Link to="/login" className="mt-5 inline-block font-bold text-emerald-700">Sign in</Link></div>;
 return <div className="container-custom py-9"><Intro title="Your orders" description="Orders placed through your RivoCity customer account."/>{error?<Empty title="Orders unavailable" body={error}/>:orders.length?<div className="space-y-3">{orders.map(o=><Link key={String(o.id)} to={'/orders/'+o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"><div><p className="font-bold">{String(o.order_number)}</p><p className="mt-1 text-xs text-neutral-500">{new Date(String(o.created_at)).toLocaleString('en-IN')}</p></div><div className="text-right"><p className="font-extrabold">{money(Number(o.total_amount))}</p><p className="mt-1 text-xs capitalize text-emerald-700">{String(o.order_status)}</p></div></Link>)}</div>:<Empty title="No orders yet" body="Orders placed through RivoCity will appear here."/ >}</div>;
}
export function OrderDetailPage(){
 const {id}=useParams();const [order,setOrder]=useState<Record<string,unknown>|null>(null);const [error,setError]=useState('');
 useEffect(()=>{if(!id)return;supabaseWeb.get<Record<string,unknown>[]>('orders','select=*&id=eq.'+encodeURIComponent(id)+'&limit=1',true).then(rows=>setOrder(rows[0]||null)).catch(e=>setError(e instanceof Error?e.message:'Order unavailable.'));},[id]);
 return <div className="container-custom py-9"><Link to="/orders" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-neutral-500"><ArrowLeft size={16}/> Orders</Link>{error?<Empty title="Order unavailable" body={error}/>:!order?<p className="py-16 text-center text-sm text-neutral-500">Loading order…</p>:<><Intro title={String(order.order_number)} description={'Status: '+String(order.order_status)+' · Payment: '+String(order.payment_status)}/><div className="rounded-2xl border p-5"><p className="text-sm text-neutral-500">Total payable</p><p className="mt-1 text-3xl font-extrabold">{money(Number(order.total_amount))}</p><p className="mt-5 text-sm">Tracking details are shown only where the existing order permissions expose them.</p></div></>}</div>;
}
export function AddressesPage(){
 const {user,ready}=useAuth();
 const [customerId,setCustomerId]=useState('');
 const [addresses,setAddresses]=useState<Record<string,unknown>[]>([]);
 const [editing,setEditing]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [form,setForm]=useState({address_line1:'',address_line2:'',landmark:'',city:'Baramati',state:'Maharashtra',pin_code:'',latitude:'',longitude:'',address_type:'home',is_default:false});
 const load=async()=>{
  if(!user)return;
  const customers=await supabaseWeb.get<{id:string}[]>('customers','select=id&auth_user_id=eq.'+user.id+'&limit=1',true);
  if(!customers[0])throw new Error('Customer profile not found. Complete customer account setup in the RivoCity app first.');
  setCustomerId(customers[0].id);
  const rows=await supabaseWeb.get<Record<string,unknown>[]>('customer_addresses','select=*&customer_id=eq.'+customers[0].id+'&order=is_default.desc,created_at.desc',true);
  setAddresses(rows);
 };
 useEffect(()=>{
  if(!ready||!user)return;
  let live=true;
  supabaseWeb.get<{id:string}[]>('customers','select=id&auth_user_id=eq.'+user.id+'&limit=1',true)
   .then(async customers=>{
    if(!customers[0])throw new Error('Customer profile not found. Complete customer account setup in the RivoCity app first.');
    const rows=await supabaseWeb.get<Record<string,unknown>[]>('customer_addresses','select=*&customer_id=eq.'+customers[0].id+'&order=is_default.desc,created_at.desc',true);
    if(live){setCustomerId(customers[0].id);setAddresses(rows);setError('');}
   })
   .catch(e=>{if(live)setError(e instanceof Error?e.message:'Unable to load addresses.');});
  return()=>{live=false;};
 },[ready,user]);
 function reset(){setEditing(null);setForm({address_line1:'',address_line2:'',landmark:'',city:'Baramati',state:'Maharashtra',pin_code:'',latitude:'',longitude:'',address_type:'home',is_default:false});}
 function edit(row:Record<string,unknown>){setEditing(String(row.id));setForm({address_line1:String(row.address_line1||''),address_line2:String(row.address_line2||''),landmark:String(row.landmark||''),city:String(row.city||''),state:String(row.state||''),pin_code:String(row.pin_code||''),latitude:row.latitude==null?'':String(row.latitude),longitude:row.longitude==null?'':String(row.longitude),address_type:String(row.address_type||'home'),is_default:row.is_default===true});}
 async function save(e:FormEvent){e.preventDefault();if(!customerId)return;setBusy(true);setError('');try{
  if(form.is_default)await supabaseWeb.patch('customer_addresses','customer_id=eq.'+customerId,{is_default:false});
  const payload={customer_id:customerId,address_line1:form.address_line1.trim(),address_line2:form.address_line2.trim()||null,landmark:form.landmark.trim()||null,city:form.city.trim(),state:form.state.trim(),pin_code:form.pin_code.trim(),latitude:form.latitude===''?null:Number(form.latitude),longitude:form.longitude===''?null:Number(form.longitude),address_type:form.address_type,is_default:form.is_default};
  if(editing)await supabaseWeb.patch('customer_addresses','id=eq.'+editing+'&customer_id=eq.'+customerId,payload);
  else await supabaseWeb.insert('customer_addresses',payload,true);
  await load();reset();
 }catch(e){setError(e instanceof Error?e.message:'Could not save address.');}finally{setBusy(false);}}
 async function remove(id:string){if(!window.confirm('Delete this saved address?'))return;setBusy(true);setError('');try{await supabaseWeb.delete('customer_addresses','id=eq.'+id+'&customer_id=eq.'+customerId);await load();}catch(e){setError(e instanceof Error?e.message:'Could not delete address.');}finally{setBusy(false);}}
 if(!ready)return <div className="container-custom py-20 text-center">Loading account…</div>;
 if(!user)return <div className="container-custom py-16"><Empty title="Sign in to manage addresses" body="Use your existing RivoCity customer account."/><Link to="/login" className="mt-5 inline-block font-bold text-emerald-700">Sign in</Link></div>;
 const field=(key:Exclude<keyof typeof form,'is_default'>,label:string,required=false)=><label className="block text-xs font-bold text-neutral-600">{label}<input required={required} value={form[key]} onChange={e=>setForm(current=>({...current,[key]:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-normal text-neutral-900"/></label>;
 return <div className="container-custom py-9"><Intro title="Saved addresses" description="Manage delivery addresses linked to your RivoCity customer profile."/>
  {error&&<p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
  <div className="grid gap-8 lg:grid-cols-[1fr_380px]"><section className="space-y-3">{addresses.length?addresses.map(row=><article key={String(row.id)} className="rounded-2xl border border-neutral-200 p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{String(row.address_type||'Address').toUpperCase()} {row.is_default===true&&<span className="ml-2 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">DEFAULT</span>}</p><p className="mt-2 text-sm leading-6 text-neutral-600">{String(row.address_line1)}{row.address_line2?', '+String(row.address_line2):''}<br/>{String(row.city)}, {String(row.state)} {String(row.pin_code)}</p>{row.latitude!=null&&row.longitude!=null&&<p className="mt-1 text-xs text-neutral-400">Coordinates saved</p>}</div><div className="flex gap-2"><button onClick={()=>edit(row)} className="text-xs font-bold text-emerald-700">Edit</button><button onClick={()=>void remove(String(row.id))} disabled={busy} className="text-xs font-bold text-red-600">Delete</button></div></div></article>):<Empty title="No saved addresses" body="Add a delivery address to use during checkout."/ >}</section>
  <form onSubmit={save} className="h-fit rounded-2xl border border-neutral-200 p-5"><h2 className="font-extrabold">{editing?'Edit address':'Add address'}</h2><div className="mt-4 space-y-3">{field('address_line1','Address line 1',true)}{field('address_line2','Address line 2')}{field('landmark','Landmark')}{field('city','City',true)}{field('state','State',true)}{field('pin_code','PIN code',true)}<div className="grid grid-cols-2 gap-3">{field('latitude','Latitude')}{field('longitude','Longitude')}</div><label className="block text-xs font-bold text-neutral-600">Address type<select value={form.address_type} onChange={e=>setForm(v=>({...v,address_type:e.target.value}))} className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-normal"><option value="home">Home</option><option value="work">Work</option><option value="other">Other</option></select></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_default} onChange={e=>setForm(v=>({...v,is_default:e.target.checked}))}/> Set as default address</label></div><button disabled={busy} className="mt-5 w-full rounded-xl bg-[#2ECC71] p-3 text-sm font-extrabold text-neutral-950 disabled:opacity-50">{busy?'Saving…':editing?'Save changes':'Add address'}</button>{editing&&<button type="button" onClick={reset} className="mt-3 w-full text-sm font-bold text-neutral-500">Cancel editing</button>}</form></div>
 </div>;
}

export function AccountPage(){
 const {user,ready,signOut}=useAuth();const navigate=useNavigate();const [busy,setBusy]=useState(false);
 async function logout(){setBusy(true);await signOut();setBusy(false);navigate('/');}
 if(!ready)return <div className="container-custom py-20 text-center">Loading account…</div>;
 if(!user)return <div className="container-custom py-16"><Empty title="Sign in to your account" body="Use your existing RivoCity customer account."/><Link to="/login" className="mt-5 inline-block font-bold text-emerald-700">Sign in</Link></div>;
 return <div className="container-custom py-12"><Intro title="Account" description={user.email||'RivoCity customer'}/><div className="flex flex-wrap gap-3"><Link to="/orders" className="rounded-xl border px-5 py-3 text-sm font-bold">My orders</Link><Link to="/account/addresses" className="rounded-xl border px-5 py-3 text-sm font-bold">Saved addresses</Link><button disabled={busy} onClick={()=>void logout()} className="rounded-xl bg-neutral-900 px-5 py-3 text-sm font-bold text-white">{busy?'Signing out…':'Sign out'}</button></div></div>;
}
