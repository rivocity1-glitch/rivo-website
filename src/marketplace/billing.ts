export interface DeliveryConfig {
  base_customer_fee: number;
  customer_increment: number;
  base_rider_earning: number;
  rider_increment: number;
  base_distance: number;
  max_auto_distance: number;
}
export interface BillingInput {
  cartItems: { price: number; quantity: number; quantity_unit?: string | null; allow_loose_quantity?: boolean }[];
  distanceKm: number | null;
  platformFee: number;
  commissionPercent: number;
  deliveryConfig: DeliveryConfig | null;
}
export interface BillingBreakdown {
  itemsTotal: number; deliveryFee: number; platformFee: number; vendorCommission: number;
  vendorEarning: number; riderEarning: number; rivoDeliveryMargin: number;
  actualDistanceKm: number; chargeableDistanceKm: number; grandTotal: number;
}
/** Port of the customer app billing formula. Configuration must come from live platform_settings. */
export function calculateBilling(input: BillingInput): BillingBreakdown {
  const { cartItems, distanceKm, platformFee, commissionPercent, deliveryConfig } = input;
  const itemsTotal = (cartItems || []).reduce((sum, item) => {
    const unit = String(item.quantity_unit || '').toLowerCase();
    const conversion = unit === 'gm' || unit === 'ml' ? 0.001 : 1;
    const multiplier = item.allow_loose_quantity ? item.quantity * conversion : item.quantity;
    return sum + item.price * multiplier;
  }, 0);
  const actualDistanceKm = distanceKm ?? 0;
  const baseCustomerFee = deliveryConfig?.base_customer_fee ?? 0;
  const customerIncrement = deliveryConfig?.customer_increment ?? 0;
  const baseRiderEarning = deliveryConfig?.base_rider_earning ?? 0;
  const riderIncrement = deliveryConfig?.rider_increment ?? 0;
  const baseDistance = deliveryConfig?.base_distance ?? 0;
  const maxAutoDistance = deliveryConfig?.max_auto_distance ?? 0;
  const chargeableDistanceKm = Math.max(baseDistance, Math.min(Math.ceil(actualDistanceKm), maxAutoDistance));
  const deliveryFee = distanceKm === null ? 0 : baseCustomerFee + (chargeableDistanceKm - baseDistance) * customerIncrement;
  const riderEarning = distanceKm === null ? 0 : baseRiderEarning + (chargeableDistanceKm - baseDistance) * riderIncrement;
  const rivoDeliveryMargin = deliveryFee - riderEarning;
  const vendorCommission = itemsTotal * commissionPercent / 100;
  const vendorEarning = itemsTotal - vendorCommission;
  const grandTotal = itemsTotal + deliveryFee + platformFee;
  return { itemsTotal, deliveryFee, platformFee, vendorCommission, vendorEarning, riderEarning, rivoDeliveryMargin, actualDistanceKm, chargeableDistanceKm, grandTotal };
}
export function calculateDistance(lat1:number,lon1:number,lat2:number,lon2:number):number {
  const earthRadiusKm=6371;
  const dLat=(lat2-lat1)*Math.PI/180;
  const dLon=(lon2-lon1)*Math.PI/180;
  const rLat1=lat1*Math.PI/180;
  const rLat2=lat2*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(rLat1)*Math.cos(rLat2)*Math.sin(dLon/2)**2;
  return earthRadiusKm*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
