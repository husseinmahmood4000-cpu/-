import { Supplier, PurchaseOrder, Quote, SampleReport, InspectionReport, GRN, Payment, SystemSettings } from '../types';

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    code: 'SUP-2026-001',
    name: 'ورشة أسطى محمود السجاد الفاخر',
    regId: '298471/القاهرة',
    workshop: 'مدينة الحرانية - الجيزة',
    phone: '01001234567',
    carpetTypes: ['حرير طبيعي', 'صوف ممتاز', 'كليم حرير'],
    rating: 4.9,
    notes: 'متخصص في عقد قُم وإسفاهان الدقيقة 80x80 عقدة.',
    createdAt: '2026-01-10'
  },
  {
    id: 'sup-2',
    code: 'SUP-2026-002',
    name: 'شركة أنوال أخميم للتراث اليدوي',
    regId: '104820/سوهاج',
    workshop: 'أخميم - سوهاج',
    phone: '01123456789',
    carpetTypes: ['صوف أخميمي', 'كليم يدوي قطني'],
    rating: 4.7,
    notes: 'متخصصون في السجاد الصوفي والتصاميم الهندسية التراثية.',
    createdAt: '2026-01-15'
  },
  {
    id: 'sup-3',
    code: 'SUP-2026-003',
    name: 'ورشة بيت النول للنسيج اليدوي',
    regId: '381920/الفيوم',
    workshop: 'قرية دسيا - الفيوم',
    phone: '01298765432',
    carpetTypes: ['صوف ومزيج حرير', 'تابلوهات جوبلان'],
    rating: 4.8,
    notes: 'قدرة إنتاجية عالية ونول عريض للمقاسات الكبيرة (3x4 متر).',
    createdAt: '2026-02-01'
  }
];

export const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-001',
    supplierId: 'sup-1',
    issueDate: '2026-01-20',
    startDate: '2026-01-25',
    finalDeliveryDate: '2026-04-30',
    deliveryLocation: 'مخزن اكتوبر الرئيسي - الرف A3',
    status: 'قيد التصنيع',
    currentStage: 3, // 3/5 الفحص والفرز
    items: [
      {
        id: 'poi-101',
        designCode: 'QUM-ROYAL-88',
        pieceType: 'سجادة حرير فاخرة',
        size: '200 × 300 سم',
        material: '100% حرير طبيعي على سدى حرير',
        colorPattern: 'ميدالية كاشان مع أرضية كحلي وذهبي',
        qty: 10,
        unitPrice: 45000
      },
      {
        id: 'poi-102',
        designCode: 'TAB-NILE-04',
        pieceType: 'تابلوه جداري يدوي',
        size: '120 × 180 سم',
        material: 'حرير وصوف ممتاز',
        colorPattern: 'منظر طبيعي على الضفاف المصرية',
        qty: 5,
        unitPrice: 18000
      }
    ],
    notes: 'طلبية خاصة بمعرض الصيف 2026 - العقد مشدود على نول صلب.',
    createdAt: '2026-01-20'
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-002',
    supplierId: 'sup-2',
    issueDate: '2026-02-01',
    startDate: '2026-02-05',
    finalDeliveryDate: '2026-03-25',
    deliveryLocation: 'مخزن المعادي الفرعي - جناح الكليم',
    status: 'تم التسليم بالكامل',
    currentStage: 5, // 5/5 تصفية والمدفوعات المالية
    items: [
      {
        id: 'poi-201',
        designCode: 'AKHMIM-GEO-12',
        pieceType: 'سجادة صوف تراثية',
        size: '250 × 350 سم',
        material: 'صوف مرسى مطروح غزلي يدوي',
        colorPattern: 'أشكال هندسية حمراء ونبيتي وأوف وايت',
        qty: 15,
        unitPrice: 22000
      }
    ],
    notes: 'تمت مرحلة الفحص بنجاح وبدأت فترة التجربة والتصريف 90 يوماً.',
    createdAt: '2026-02-01'
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-003',
    supplierId: 'sup-3',
    issueDate: '2026-02-15',
    startDate: '2026-02-20',
    finalDeliveryDate: '2026-05-15',
    deliveryLocation: 'مخزن اكتوبر الرئيسي - قسم التابلوهات',
    status: 'مسودة',
    currentStage: 1, // 1/5 عرض السعر
    items: [
      {
        id: 'poi-301',
        designCode: 'DESIA-FLORA-09',
        pieceType: 'مشاية حرير وصوف',
        size: '100 × 300 سم',
        material: 'مزيج صوف وحرير',
        colorPattern: 'ورد ونباتات زيتوني مع عاجي',
        qty: 12,
        unitPrice: 15000
      }
    ],
    notes: 'في انتظار تقديم واعتماد عرض السعر النهائي من الورشة.',
    createdAt: '2026-02-15'
  }
];

export const INITIAL_QUOTES: Quote[] = [
  {
    id: 'quo-1',
    quoteNumber: 'QUO-2026-001',
    poId: 'po-1',
    supplierId: 'sup-1',
    date: '2026-01-22',
    status: 'معتمد',
    items: [
      {
        id: 'qi-1',
        desc: 'سجادة حرير فاخرة QUM-ROYAL-88',
        size: '200 × 300 سم',
        type: 'حرير طبيعي 80x80 عقدة',
        qty: 10,
        unitPrice: 45000
      },
      {
        id: 'qi-2',
        desc: 'تابلوه جداري TAB-NILE-04',
        size: '120 × 180 سم',
        type: 'مزيج حرير وصوف 70x70',
        qty: 5,
        unitPrice: 18000
      }
    ],
    notes: 'تشمل الأسعار تكاليف الغزل والصبغة التباتية والتوصيل لمخازن اكتوبر.'
  },
  {
    id: 'quo-2',
    quoteNumber: 'QUO-2026-002',
    poId: 'po-2',
    supplierId: 'sup-2',
    date: '2026-02-03',
    status: 'معتمد',
    items: [
      {
        id: 'qi-3',
        desc: 'سجادة صوف تراثية AKHMIM-GEO-12',
        size: '250 × 350 سم',
        type: 'صوف مطروحي غزلي يدوي',
        qty: 15,
        unitPrice: 22000
      }
    ],
    notes: 'شاملة غسيل الصوف وتجهيز الشراشيب اليدوية.'
  }
];

export const INITIAL_SAMPLES: SampleReport[] = [
  {
    id: 'sa-1',
    saNumber: 'SA-2026-001',
    poId: 'po-1',
    supplierId: 'sup-1',
    date: '2026-01-28',
    designCode: 'QUM-ROYAL-88',
    size: '50 × 50 سم (عينة فنية)',
    material: 'حرير طبيعي 100% مستورد',
    knotDensity: '85 × 85 عقدة / 10 سم (ممتازة)',
    colorGrade: 'درجات الكحلي والذهبي ثابتة واختبار الغسيل ناجح',
    result: 'مقبولة',
    altSampleDays: 0,
    notes: 'تمت مطابقة ألوان الغزل مع البانتون المطلوب واعتمدها الاستشاري.'
  },
  {
    id: 'sa-2',
    saNumber: 'SA-2026-002',
    poId: 'po-2',
    supplierId: 'sup-2',
    date: '2026-02-08',
    designCode: 'AKHMIM-GEO-12',
    size: '60 × 90 سم (نموذج نول)',
    material: 'صوف طبيعي غزلي يدوي',
    knotDensity: '50 × 50 عقدة / 10 سم',
    colorGrade: 'صبغات نباتية ثابتة ضد الضوء والغسيل',
    result: 'مقبولة',
    notes: 'نموذج العينة ممتاز وموافق لمواصفات الهيئة العامة للتراث.'
  }
];

export const INITIAL_INSPECTIONS: InspectionReport[] = [
  {
    id: 'ir-1',
    irNumber: 'IR-2026-001',
    poId: 'po-1',
    supplierId: 'sup-1',
    shipmentNo: 'دفعة 1 - سجاد الحرير',
    inspectionDate: '2026-03-01',
    totalPieces: 6,
    acceptedPieces: 5,
    rejectedPieces: 1,
    rejectedDetails: [
      {
        id: 'rj-1',
        code: 'CARPET-QUM-006',
        reason: 'وجود اختلاف بسيط في درجة اللون الذهبي بالإطار الخارجي نتيجة نول ثانوي.'
      }
    ],
    repairDeadlineDays: 7,
    notes: 'تم قبول 5 قطع وإرسال قطعة واحدة للورشة لتصحيح غزل الإطار خلال 7 أيام.'
  },
  {
    id: 'ir-2',
    irNumber: 'IR-2026-002',
    poId: 'po-2',
    supplierId: 'sup-2',
    shipmentNo: 'دفعة كاملة - صوف أخميم',
    inspectionDate: '2026-02-28',
    totalPieces: 15,
    acceptedPieces: 15,
    rejectedPieces: 0,
    rejectedDetails: [],
    repairDeadlineDays: 0,
    notes: 'تم فحص كامل الشحنة والموافقة عليها بنسبة 100% دون أية ملاحظات.'
  }
];

export const INITIAL_GRNS: GRN[] = [
  {
    id: 'grn-1',
    grnNumber: 'GRN-2026-001',
    poId: 'po-1',
    supplierId: 'sup-1',
    irId: 'ir-1',
    date: '2026-03-02',
    warehouseLocation: 'مخزن اكتوبر - قسم الحرير الفاخر',
    pieces: [
      { id: 'p-101', code: 'QUM-001', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تحت التجربة والتصريف', receivedDate: '2026-03-02' },
      { id: 'p-102', code: 'QUM-002', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تم البيع', receivedDate: '2026-03-02', soldDate: '2026-03-15', salePrice: 52000 },
      { id: 'p-103', code: 'QUM-003', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تحت التجربة والتصريف', receivedDate: '2026-03-02' },
      { id: 'p-104', code: 'QUM-004', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تحت التجربة والتصريف', receivedDate: '2026-03-02' },
      { id: 'p-105', code: 'QUM-005', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تم البيع', receivedDate: '2026-03-02', soldDate: '2026-03-20', salePrice: 54000 }
    ],
    notes: 'استلام "تحت الفحص والتجربة والتصريف" لمدة 90 يوماً طبقاً للبند الخامس من العقد.'
  },
  {
    id: 'grn-2',
    grnNumber: 'GRN-2026-002',
    poId: 'po-2',
    supplierId: 'sup-2',
    irId: 'ir-2',
    date: '2026-03-01',
    warehouseLocation: 'مخزن المعادي - صالة العرض الكبرى',
    pieces: Array.from({ length: 15 }, (_, i) => ({
      id: `p-20${i+1}`,
      code: `AKHMIM-${String(i+1).padStart(3,'0')}`,
      designCode: 'AKHMIM-GEO-12',
      size: '250 × 350 سم',
      status: i < 8 ? 'تم البيع' : 'تحت التجربة والتصريف',
      receivedDate: '2026-03-01',
      soldDate: i < 8 ? `2026-03-${10 + i}` : undefined,
      salePrice: i < 8 ? 26000 : undefined
    })),
    notes: 'تسليم شحنة أخميم كاملة متضمنة 15 سجادة صوف.'
  }
];

export const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'pay-101',
    poId: 'po-1',
    type: 'دفعة مقدمة (30%)',
    pct: 30,
    amount: 162000,
    status: 'مدفوع',
    paidDate: '2026-01-25',
    notes: 'تم تحويل الدفعة المقدمة فور تعميد أمر التوريد وقبول عرض السعر.'
  },
  {
    id: 'pay-102',
    poId: 'po-1',
    type: 'دفعة تصفية مبيعات (50%)',
    pct: 50,
    amount: 270000,
    status: 'مستحق',
    notes: 'تستحق بعد تصفية المبيعات خلال مهلة 90 يوماً من الاستلام.'
  },
  {
    id: 'pay-103',
    poId: 'po-1',
    type: 'دفعة ضمان الجودة النهائية (20%)',
    pct: 20,
    amount: 108000,
    status: 'مستحق',
    notes: 'تستحق بعد 30 يوماً من إتمام التسوية والتصفية النهائية للطلبية.'
  },
  {
    id: 'pay-201',
    poId: 'po-2',
    type: 'دفعة مقدمة (30%)',
    pct: 30,
    amount: 99000,
    status: 'مدفوع',
    paidDate: '2026-02-05',
    notes: 'دفعة بدء الإنتاج لأمر توريد أخميم.'
  },
  {
    id: 'pay-202',
    poId: 'po-2',
    type: 'دفعة تصفية مبيعات (50%)',
    pct: 50,
    amount: 165000,
    status: 'مدفوع',
    paidDate: '2026-03-25',
    notes: 'تم تسوية 8 قطع مباعة وإعفاء باقي القطع بالتصريف المستمر.'
  },
  {
    id: 'pay-203',
    poId: 'po-2',
    type: 'دفعة ضمان الجودة النهائية (20%)',
    pct: 20,
    amount: 66000,
    status: 'مستحق',
    notes: 'مستحقة في نهاية فترة الضمان.'
  }
];

export const DEFAULT_SETTINGS: SystemSettings = {
  googleSheetsEnabled: false,
  spreadsheetId: '',
  autoSync: false,
  databaseType: 'Local JSON Storage',
  contractTerms: {
    advancePct: 30,
    salesLiquidationPct: 50,
    warrantyPct: 20,
    consignmentPeriodDays: 90,
    delayPenaltyPerDayPct: 1,
    maxDelayPenaltyPct: 15
  }
};
