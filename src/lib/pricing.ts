export interface TierItem {
  label: string;
  from: number;
  to: number;
  price: number;
}

export interface TierBreakdown {
  label: string;
  range: string;
  quantity: number;
  price: number;
  amount: number;
}

export interface SingleBill {
  customerName: string;
  consumption: number;
  quota: number; // 1 (Tiêu chuẩn) hoặc 0.5 (Chia đôi hạn mức)
  tiers: TierBreakdown[];
  subtotal: number;
  envFee: number;
  serviceFee: number;
  vat: number;
  total: number;
}

// Bảng giá điện sinh hoạt 5 bậc
export const ELECTRIC_TIERS_BASE: TierItem[] = [
  { label: 'Bậc 1', from: 1, to: 100, price: 1901 },
  { label: 'Bậc 2', from: 101, to: 200, price: 2289 },
  { label: 'Bậc 3', from: 201, to: 400, price: 2894 },
  { label: 'Bậc 4', from: 401, to: 700, price: 3456 },
  { label: 'Bậc 5', from: 701, to: Infinity, price: 3844 },
];

// Bảng giá nước
export const WATER_TIERS: TierItem[] = [
  { label: 'Bậc 1', from: 1, to: 20, price: 6700 },
  { label: 'Bậc 2', from: 21, to: Infinity, price: 21300 },
];

export const ELECTRIC_VAT_RATE = 0.08; 
export const WATER_VAT_RATE = 0.05;    
export const ENV_FEE_RATE = 0.30;      
export const SERVICE_FEE_RATE = 0.08;  

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Math.round(amount));
}

export function formatNumber(val: number): string {
  return new Intl.NumberFormat('vi-VN').format(val);
}

export function calculateElectricBill(kwh: number, quota: number = 1, customerName: string = ''): SingleBill {
  let remaining = kwh;
  let subtotal = 0;
  const breakdown: TierBreakdown[] = [];

  ELECTRIC_TIERS_BASE.forEach((tier) => {
    if (remaining <= 0) return;

    const tierCapacity = tier.to === Infinity 
      ? Infinity 
      : (tier.to - tier.from + 1) * quota;

    const qty = Math.min(remaining, tierCapacity);
    const amount = qty * tier.price;
    subtotal += amount;
    remaining -= qty;

    const startVal = Math.round((tier.from - 1) * quota) + 1;
    const endVal = tier.to === Infinity ? Infinity : Math.round(tier.to * quota);

    const rangeLabel = tier.to === Infinity 
      ? `>${startVal - 1}` 
      : `${startVal}-${endVal}`;

    breakdown.push({
      label: tier.label,
      range: rangeLabel,
      quantity: qty,
      price: tier.price,
      amount,
    });
  });

  const vat = subtotal * ELECTRIC_VAT_RATE;
  const total = subtotal + vat;

  return {
    customerName,
    consumption: kwh,
    quota,
    tiers: breakdown,
    subtotal,
    envFee: 0,
    serviceFee: 0,
    vat,
    total,
  };
}

export function calculateWaterBill(m3: number, customerName: string = ''): SingleBill {
  let remaining = m3;
  let subtotal = 0;
  const breakdown: TierBreakdown[] = [];

  WATER_TIERS.forEach((tier) => {
    if (remaining <= 0) return;

    const tierCapacity = tier.to === Infinity ? Infinity : (tier.to - tier.from + 1);
    const qty = Math.min(remaining, tierCapacity);
    const amount = qty * tier.price;
    subtotal += amount;
    remaining -= qty;

    const rangeLabel = tier.to === Infinity ? `>${tier.from - 1}` : `${tier.from}-${tier.to}`;

    breakdown.push({
      label: tier.label,
      range: rangeLabel,
      quantity: qty,
      price: tier.price,
      amount,
    });
  });

  const envFee = subtotal * ENV_FEE_RATE;
  const serviceFee = envFee * SERVICE_FEE_RATE;
  const vat = subtotal * WATER_VAT_RATE;
  const total = subtotal + envFee + serviceFee + vat;

  return {
    customerName,
    consumption: m3,
    quota: 1,
    tiers: breakdown,
    subtotal,
    envFee,
    serviceFee,
    vat,
    total,
  };
}