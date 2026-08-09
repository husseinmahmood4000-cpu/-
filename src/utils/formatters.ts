import { PurchaseOrder, StageInfo, StageNumber } from '../types';

export const STAGES: StageInfo[] = [
  {
    number: 1,
    code: '1/5',
    label: 'عرض السعر',
    description: 'تقديم واعتماد عرض السعر الفني والمالي من المورد'
  },
  {
    number: 2,
    code: '2/5',
    label: 'اعتماد العينة الفنية',
    description: 'فحص يدوي لنموذج/عينة السجادة واعتماد الغزل والعُقد والألوان'
  },
  {
    number: 3,
    code: '3/5',
    label: 'الفحص والفرز',
    description: 'معاينة الشحنة الواردة وتحديد المقبولة والمرفوضة ودواعي الرفض'
  },
  {
    number: 4,
    code: '4/5',
    label: 'الاستلام بالمخازن',
    description: 'إصدار صلاحيات الاستلام وتسجيل القطع بالمخزن تحت التجربة والتصريف'
  },
  {
    number: 5,
    code: '5/5',
    label: 'تصفية والمدفوعات',
    description: 'تصفية المبيعات خلال 90 يوماً وصرف الدفعات (30% / 50% / 20%)'
  }
];

export function fmtMoney(amount: number): string {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('ar-EG', { maximumFractionDigits: 0 })} ج.م`;
}

export function fmtDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

export function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function daysBetween(dateA?: string, dateB?: string): number | null {
  if (!dateA || !dateB) return null;
  const a = new Date(dateA);
  const b = new Date(dateB);
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return null;
  const diffTime = b.getTime() - a.getTime();
  return Math.round(diffTime / (1000 * 3600 * 24));
}

export function poTotalValue(po: PurchaseOrder): number {
  return (po.items || []).reduce((sum, item) => sum + (item.qty || 0) * (item.unitPrice || 0), 0);
}

export function poTotalQty(po: PurchaseOrder): number {
  return (po.items || []).reduce((sum, item) => sum + (item.qty || 0), 0);
}

// Penalty Rule (البند السابع): 1% per day late, max 15%
export function calculateDelayPenalty(po: PurchaseOrder): { daysLate: number; penaltyPct: number; penaltyAmount: number } {
  if (!po.finalDeliveryDate) {
    return { daysLate: 0, penaltyPct: 0, penaltyAmount: 0 };
  }
  
  const targetDate = new Date(po.finalDeliveryDate);
  const checkDate = new Date();
  
  if (checkDate <= targetDate) {
    return { daysLate: 0, penaltyPct: 0, penaltyAmount: 0 };
  }
  
  const diffTime = checkDate.getTime() - targetDate.getTime();
  const daysLate = Math.floor(diffTime / (1000 * 3600 * 24));
  
  if (daysLate <= 0) {
    return { daysLate: 0, penaltyPct: 0, penaltyAmount: 0 };
  }
  
  const penaltyPct = Math.min(daysLate * 1, 15); // max 15%
  const totalVal = poTotalValue(po);
  const penaltyAmount = (totalVal * penaltyPct) / 100;
  
  return { daysLate, penaltyPct, penaltyAmount };
}

// 90-day Consignment Countdown for Stage 4/5 items
export function getConsignmentDaysRemaining(receivedDate: string, maxDays = 90): number {
  const start = new Date(receivedDate);
  const now = new Date();
  const elapsed = Math.floor((now.getTime() - start.getTime()) / (1000 * 3600 * 24));
  return Math.max(0, maxDays - elapsed);
}
