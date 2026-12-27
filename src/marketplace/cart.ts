export interface CartLine {
  product_id: string;
  vendor_id: string;
  name: string;
  price: number;
  mrp?: number | null;
  image_url?: string | null;
  stock: number;
  quantity: number;
  brand?: string | null;
  pack_size?: string | null;
  variant_id?: string | null;
  variant_name?: string | null;
}
const KEY = 'rivo_web_cart_v1';
export function readCart(): CartLine[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function persist(items: CartLine[]) { localStorage.setItem(KEY, JSON.stringify(items)); window.dispatchEvent(new Event('rivo-cart-change')); }
export function addCartLine(line: CartLine) {
  const cart = readCart();
  if (cart.some(item => item.vendor_id !== line.vendor_id)) throw new Error('Your cart already contains items from another store. Complete that order first, then shop at another store.');
  const key = line.variant_id || line.product_id;
  const existing = cart.find(item => (item.variant_id || item.product_id) === key);
  if (existing) {
    if (existing.quantity + line.quantity > line.stock) throw new Error('Requested quantity is not available in stock.');
    existing.quantity += line.quantity;
  } else {
    if (line.quantity > line.stock) throw new Error('Requested quantity is not available in stock.');
    cart.push(line);
  }
  persist(cart);
}
export function setCartQuantity(productId: string, quantity: number) {
  const cart = readCart().map(item => item.product_id === productId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) } : item);
  persist(cart);
}
export function removeCartLine(productId: string) { persist(readCart().filter(item => item.product_id !== productId)); }
export function clearWebCart() { persist([]); }
export function cartSubtotal(items = readCart()) { return items.reduce((sum, item) => sum + item.price * item.quantity, 0); }
