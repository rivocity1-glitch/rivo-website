import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Languages, ShoppingCart, UserRound, Store, Search } from 'lucide-react';
import { useLanguage, type Language } from '../i18n/LanguageContext';
import { readCart } from '../marketplace/cart';

interface NavItem { label: string; path: string; }
const navItems: NavItem[] = [
  { label: 'Shop', path: '/shop' },
  { label: 'Stores', path: '/stores' },
  { label: 'Customers', path: '/customers' },
  { label: 'Vendors', path: '/vendors' },
  { label: 'Cities', path: '/cities' },
  { label: 'About', path: '/about' },
];

const Navbar = () => {
  const [isOpen,setIsOpen]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const [cartCount,setCartCount]=useState(()=>readCart().reduce((sum,item)=>sum+item.quantity,0));
  const location=useLocation();
  const {language,setLanguage,t}=useLanguage();
  const languageOptions:{value:Language;label:string}[]=[{value:'en',label:'English'},{value:'hi',label:'हिन्दी'},{value:'mr',label:'मराठी'}];

  useEffect(()=>{
    let frame=0;
    const handleScroll=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>setScrolled(window.scrollY>16));};
    handleScroll();window.addEventListener('scroll',handleScroll,{passive:true});
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',handleScroll);};
  },[]);
  useEffect(()=>{setIsOpen(false);},[location.pathname]);
  useEffect(()=>{
    const update=()=>setCartCount(readCart().reduce((sum,item)=>sum+item.quantity,0));
    window.addEventListener('rivo-cart-change',update);
    return()=>window.removeEventListener('rivo-cart-change',update);
  },[]);
  const languagePicker=(id:string)=> <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700"><Languages className="h-4 w-4" aria-hidden="true"/><label className="sr-only" htmlFor={id}>{t('nav.language','Language')}</label><select id={id} value={language} onChange={event=>setLanguage(event.target.value as Language)} className="max-w-24 cursor-pointer bg-transparent outline-none" aria-label={t('nav.language','Language')}>{languageOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></div>;

  return <nav aria-label={t('nav.home','Main navigation')} className={'fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 '+(scrolled?'border-neutral-200/80 bg-white/95 shadow-[0_8px_30px_-20px_rgba(0,0,0,0.25)]':'border-transparent bg-white/90')}>
    <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8"><div className="flex h-20 items-center justify-between gap-4">
      <Link to="/" aria-label="RivoCity home" className="group flex shrink-0 items-center gap-2 rounded-full"><span className="text-xl font-extrabold tracking-tight text-black">RivoCity</span></Link>
      <div className="hidden items-center gap-1 lg:flex">{navItems.map(item=>{const active=location.pathname===item.path||location.pathname.startsWith(item.path+'/');return <Link key={item.path} to={item.path} className={'relative rounded-full px-3 py-2 text-xs font-semibold '+(active?'text-black':'text-neutral-600 hover:text-black')}><span className="relative z-10">{item.label}</span>{active&&<motion.span layoutId="activeNavIndicator" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#2ECC71]" transition={{type:'spring',stiffness:420,damping:34}}/>}</Link>;})}</div>
      <div className="hidden items-center gap-2 lg:flex">{languagePicker('language-select-desktop')}<Link to="/account" aria-label="Account" className="rounded-full border border-neutral-200 p-2.5 text-neutral-700 hover:bg-neutral-50"><UserRound size={17}/></Link><Link to="/cart" aria-label={'Cart, '+cartCount+' items'} className="relative rounded-full bg-[#2ECC71] p-2.5 text-neutral-950"><ShoppingCart size={18}/>{cartCount>0&&<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white">{cartCount}</span>}</Link></div>
      <div className="flex items-center gap-2 lg:hidden"><Link to="/cart" aria-label="Cart" className="relative rounded-full bg-[#2ECC71] p-2.5 text-neutral-950"><ShoppingCart size={18}/>{cartCount>0&&<span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white">{cartCount}</span>}</Link><button type="button" onClick={()=>setIsOpen(open=>!open)} className="rounded-full p-2 text-black hover:bg-neutral-100" aria-label={isOpen?'Close navigation menu':'Open navigation menu'} aria-expanded={isOpen}>{isOpen?<X className="h-5 w-5"/>:<Menu className="h-5 w-5"/>}</button></div>
    </div></div>
    <AnimatePresence initial={false}>{isOpen&&<motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} transition={{duration:.24,ease:[.16,1,.3,1]}} className="overflow-hidden border-t border-neutral-100 bg-white lg:hidden"><div className="mx-auto max-w-7xl px-5 py-5 sm:px-6"><div className="grid grid-cols-2 gap-2">{navItems.map(item=><Link key={item.path} to={item.path} className={'rounded-xl px-4 py-3 text-sm font-semibold '+(location.pathname===item.path?'bg-emerald-50 text-emerald-800':'text-neutral-700 hover:bg-neutral-50')}>{item.label}</Link>)}<Link to="/account" className="rounded-xl px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">Account</Link><Link to="/orders" className="rounded-xl px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50">My orders</Link></div><div className="mt-4 flex items-center gap-3 border-t border-neutral-100 pt-4">{languagePicker('language-select-mobile')}</div></div></motion.div>}</AnimatePresence>
  </nav>;
};
export default Navbar;
