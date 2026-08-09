export type StageNumber = 1 | 2 | 3 | 4 | 5;

export interface StageInfo {
  number: StageNumber;
  label: string;
  code: string; // e.g. '1/5 عرض السعر'
  description: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  regId: string; // السجل التجاري / البطاقة الشخصية
  workshop: string; // مقر الورشة / المحافظة
  phone: string;
  carpetTypes: string[]; // أنواع السجاد (حرير، صوف، قطن...)
  rating?: number;
  notes?: string;
  createdAt: string;
}

export interface POItem {
  id: string;
  designCode: string; // كود التصميم
  pieceType: string; // نوع القطعة (سجادة، مفرش، تابلوه)
  size: string; // المقاس (سم) e.g., 200x300
  material: string; // الخامة / الغزل (صوف صافي، حرير طبيعي...)
  colorPattern: string; // الألوان والنقشة
  qty: number; // الكمية بالقطع
  unitPrice: number; // سعر القطعة (ج.م)
}

export interface PurchaseOrder {
  id: string;
  poNumber: string; // e.g., PO-2026-001
  supplierId: string;
  issueDate: string; // تاريخ الإصدار
  startDate: string; // تاريخ بدء التنفيذ
  finalDeliveryDate: string; // الموعد النهائي للتسليم
  deliveryLocation: string; // مقر المخازن
  items: POItem[];
  status: 'مسودة' | 'مرسل للمورد' | 'قيد التصنيع' | 'تم التسليم جزئياً' | 'تم التسليم بالكامل' | 'مكتمل ومُصفى' | 'ملغى';
  currentStage: StageNumber; // 1 | 2 | 3 | 4 | 5
  notes?: string;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  desc: string;
  size: string;
  type: string;
  qty: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  quoteNumber: string; // QUO-2026-001
  poId?: string; // أمر التوريد المرتبط إن وجد
  supplierId: string;
  date: string;
  items: QuoteItem[];
  status: 'مقدم' | 'معتمد' | 'مرفوض';
  notes?: string;
}

export interface SampleReport {
  id: string;
  saNumber: string; // SA-2026-001
  poId: string;
  supplierId: string;
  date: string;
  designCode: string;
  size: string;
  material: string;
  knotDensity: string; // كثافة العُقد (الداير / العقدة في الديسيمتر)
  colorGrade: string; // درجات الألوان وثبات الصبغة
  result: 'مقبولة' | 'مرفوضة';
  altSampleDays?: number; // مهلة تقديم عينة بديلة بالأيام
  notes?: string;
}

export interface RejectedPieceDetail {
  id: string;
  code: string;
  reason: string; // سبب الرفض (عيوب غزل، انحراف ألوان...)
}

export interface InspectionReport {
  id: string;
  irNumber: string; // IR-2026-001
  poId: string;
  supplierId: string;
  shipmentNo: string;
  inspectionDate: string;
  totalPieces: number;
  acceptedPieces: number;
  rejectedPieces: number;
  rejectedDetails: RejectedPieceDetail[];
  repairDeadlineDays: number; // مهلة إصلاح العيوب (default 7 days)
  notes?: string;
}

export type PieceStatus = 'تحت التجربة والتصريف' | 'تم البيع' | 'مرتجع للمورد' | 'مرفوض';

export interface PieceItem {
  id: string;
  code: string; // كود/باركو أون المفرود
  designCode?: string;
  size?: string;
  status: PieceStatus;
  receivedDate: string;
  soldDate?: string;
  salePrice?: number;
}

export interface GRN {
  id: string;
  grnNumber: string; // GRN-2026-001
  poId: string;
  supplierId: string;
  irId?: string;
  date: string;
  warehouseLocation: string;
  pieces: PieceItem[];
  notes?: string;
}

export interface Payment {
  id: string;
  poId: string;
  type: 'دفعة مقدمة (30%)' | 'دفعة تصفية مبيعات (50%)' | 'دفعة ضمان الجودة النهائية (20%)';
  pct: number;
  amount: number;
  status: 'مستحق' | 'مدفوع';
  paidDate?: string;
  notes?: string;
}

export interface SystemSettings {
  googleSheetsEnabled: boolean;
  spreadsheetId: string;
  autoSync: boolean;
  lastSyncTime?: string;
  databaseType: 'Local JSON Storage' | 'Google Sheets Direct' | 'Hybrid Cloud Sync';
  contractTerms: {
    advancePct: number; // 30
    salesLiquidationPct: number; // 50
    warrantyPct: number; // 20
    consignmentPeriodDays: number; // 90
    delayPenaltyPerDayPct: number; // 1%
    maxDelayPenaltyPct: number; // 15%
  };
}
