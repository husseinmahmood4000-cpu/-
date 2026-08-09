import React, { useState, useEffect } from 'react';
import { 
  Supplier, PurchaseOrder, Quote, SampleReport, InspectionReport, GRN, Payment, PieceStatus, SystemSettings, StageNumber 
} from './types';
import { 
  INITIAL_SUPPLIERS, INITIAL_POS, INITIAL_QUOTES, INITIAL_SAMPLES, INITIAL_INSPECTIONS, INITIAL_GRNS, INITIAL_PAYMENTS, DEFAULT_SETTINGS 
} from './data/initialData';
import { poTotalValue } from './utils/formatters';
import { Sheet, Menu, Wifi, Sparkles, CheckCircle2 } from 'lucide-react';
import { seedFirestoreIfEmpty, subscribeToCollection, saveDocument, removeDocument } from './services/firebaseService';

import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { POsView } from './components/POsView';
import { QuotesView } from './components/QuotesView';
import { SamplesView } from './components/SamplesView';
import { InspectionsView } from './components/InspectionsView';
import { GRNView } from './components/GRNView';
import { PaymentsView } from './components/PaymentsView';
import { SuppliersView } from './components/SuppliersView';
import { SettingsModal } from './components/SettingsModal';

import { POFormModal } from './components/modals/POFormModal';
import { QuoteFormModal } from './components/modals/QuoteFormModal';
import { SampleFormModal } from './components/modals/SampleFormModal';
import { InspectionFormModal } from './components/modals/InspectionFormModal';
import { GRNFormModal } from './components/modals/GRNFormModal';
import { SupplierFormModal } from './components/modals/SupplierFormModal';
import { BarcodePrintModal } from './components/modals/BarcodePrintModal';
import { BarcodeScannerModal } from './components/modals/BarcodeScannerModal';
import { Barcode } from 'lucide-react';

const STORAGE_KEY = 'carpet_erp_v2';

export default function App() {
  const [view, setView] = useState<string>('dashboard');
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  // Core Data Stores
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_suppliers`);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [pos, setPOs] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_pos`);
    return saved ? JSON.parse(saved) : INITIAL_POS;
  });

  const [quotes, setQuotes] = useState<Quote[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_quotes`);
    return saved ? JSON.parse(saved) : INITIAL_QUOTES;
  });

  const [samples, setSamples] = useState<SampleReport[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_samples`);
    return saved ? JSON.parse(saved) : INITIAL_SAMPLES;
  });

  const [inspections, setInspections] = useState<InspectionReport[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_inspections`);
    return saved ? JSON.parse(saved) : INITIAL_INSPECTIONS;
  });

  const [grns, setGRNs] = useState<GRN[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_grns`);
    return saved ? JSON.parse(saved) : INITIAL_GRNS;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_payments`);
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_settings`);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Real-time Firestore sync setup on mount
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const initFirebase = async () => {
      await seedFirestoreIfEmpty();
      setIsCloudConnected(true);

      unsubs.push(subscribeToCollection<Supplier>('suppliers', (data) => data.length > 0 && setSuppliers(data)));
      unsubs.push(subscribeToCollection<PurchaseOrder>('pos', (data) => data.length > 0 && setPOs(data)));
      unsubs.push(subscribeToCollection<Quote>('quotes', (data) => data.length > 0 && setQuotes(data)));
      unsubs.push(subscribeToCollection<SampleReport>('samples', (data) => data.length > 0 && setSamples(data)));
      unsubs.push(subscribeToCollection<InspectionReport>('inspections', (data) => data.length > 0 && setInspections(data)));
      unsubs.push(subscribeToCollection<GRN>('grns', (data) => data.length > 0 && setGRNs(data)));
      unsubs.push(subscribeToCollection<Payment>('payments', (data) => data.length > 0 && setPayments(data)));
      unsubs.push(subscribeToCollection<SystemSettings>('settings', (data) => {
        if (data.length > 0) {
          const cfg = data.find((d: any) => d.id === 'system_config') || data[0];
          setSettings(cfg);
        }
      }));
    };

    initFirebase();

    return () => {
      unsubs.forEach(u => u());
    };
  }, []);

  // Modal States
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);

  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [defaultPOForModal, setDefaultPOForModal] = useState<string>('');

  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [editingSample, setEditingSample] = useState<SampleReport | null>(null);

  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [editingInspection, setEditingInspection] = useState<InspectionReport | null>(null);

  const [isGRNModalOpen, setIsGRNModalOpen] = useState(false);
  const [editingGRN, setEditingGRN] = useState<GRN | null>(null);

  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Barcode & Print Modal States
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printTarget, setPrintTarget] = useState<{ piece: any; po?: any; supplier?: any; grn?: any } | null>(null);

  const handlePrintPiece = (piece: any, po?: any, supplier?: any, grn?: any) => {
    setPrintTarget({ piece, po, supplier, grn });
    setIsPrintModalOpen(true);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_suppliers`, JSON.stringify(suppliers));
    localStorage.setItem(`${STORAGE_KEY}_pos`, JSON.stringify(pos));
    localStorage.setItem(`${STORAGE_KEY}_quotes`, JSON.stringify(quotes));
    localStorage.setItem(`${STORAGE_KEY}_samples`, JSON.stringify(samples));
    localStorage.setItem(`${STORAGE_KEY}_inspections`, JSON.stringify(inspections));
    localStorage.setItem(`${STORAGE_KEY}_grns`, JSON.stringify(grns));
    localStorage.setItem(`${STORAGE_KEY}_payments`, JSON.stringify(payments));
    localStorage.setItem(`${STORAGE_KEY}_settings`, JSON.stringify(settings));
  }, [suppliers, pos, quotes, samples, inspections, grns, payments, settings]);

  // Ensure default payments (30% / 50% / 20%) exist for each PO
  const ensurePOPayments = (po: PurchaseOrder) => {
    const total = poTotalValue(po);
    const existing = payments.filter(p => p.poId === po.id);
    const kinds = [
      { type: 'دفعة مقدمة (30%)' as const, pct: 30 },
      { type: 'دفعة تصفية مبيعات (50%)' as const, pct: 50 },
      { type: 'دفعة ضمان الجودة النهائية (20%)' as const, pct: 20 },
    ];

    let updatedPayments = [...payments];
    kinds.forEach(k => {
      if (!existing.find(e => e.type === k.type)) {
        const newP = {
          id: `pay-${po.id}-${k.pct}`,
          poId: po.id,
          type: k.type,
          pct: k.pct,
          amount: (total * k.pct) / 100,
          status: 'مستحق' as const
        };
        updatedPayments.push(newP);
        saveDocument('payments', newP.id, newP);
      }
    });
    setPayments(updatedPayments);
  };

  // Automatically update PO Stage (1/5, 2/5, 3/5, 4/5, 5/5) based on attached sub-documents
  const recalculatePOStage = (poId: string, currentPOs = pos) => {
    const targetPO = currentPOs.find(p => p.id === poId);
    if (!targetPO) return;

    let stage: StageNumber = 1;
    const poQuote = quotes.find(q => q.poId === poId);
    const poSample = samples.find(s => s.poId === poId);
    const poInsps = inspections.filter(i => i.poId === poId);
    const poGRNs = grns.filter(g => g.poId === poId);
    const poPays = payments.filter(p => p.poId === poId);

    if (poQuote && poQuote.status === 'معتمد') stage = 2;
    if (poSample && poSample.result === 'مقبولة') stage = 3;
    if (poInsps.length > 0 && poInsps.some(i => i.acceptedPieces > 0)) stage = 4;
    if (poGRNs.length > 0) stage = 4;
    if (poPays.length > 0 && poPays.every(p => p.status === 'مدفوع')) stage = 5;

    if (targetPO.currentStage !== stage) {
      setPOs(prev => prev.map(p => p.id === poId ? { ...p, currentStage: stage } : p));
    }
  };

  // Handlers
  const handleSavePO = (newPO: PurchaseOrder) => {
    if (pos.some(p => p.id === newPO.id)) {
      setPOs(pos.map(p => p.id === newPO.id ? newPO : p));
    } else {
      setPOs([newPO, ...pos]);
    }
    saveDocument('pos', newPO.id, newPO);
    ensurePOPayments(newPO);
  };

  const handleDeletePO = (id: string) => {
    if (window.confirm('هل أنت تأكد من حذف أمر التوريد وكافة المستندات المرتفقة به؟')) {
      setPOs(pos.filter(p => p.id !== id));
      setQuotes(quotes.filter(q => q.poId !== id));
      setSamples(samples.filter(s => s.poId !== id));
      setInspections(inspections.filter(i => i.poId !== id));
      setGRNs(grns.filter(g => g.poId !== id));
      setPayments(payments.filter(p => p.poId !== id));
      setSelectedPOId(null);

      removeDocument('pos', id);
    }
  };

  const handleSaveQuote = (newQuote: Quote) => {
    if (quotes.some(q => q.id === newQuote.id)) {
      setQuotes(quotes.map(q => q.id === newQuote.id ? newQuote : q));
    } else {
      setQuotes([newQuote, ...quotes]);
    }
    saveDocument('quotes', newQuote.id, newQuote);
    if (newQuote.poId) recalculatePOStage(newQuote.poId);
  };

  const handleSaveSample = (newSample: SampleReport) => {
    if (samples.some(s => s.id === newSample.id)) {
      setSamples(samples.map(s => s.id === newSample.id ? newSample : s));
    } else {
      setSamples([newSample, ...samples]);
    }
    saveDocument('samples', newSample.id, newSample);
    if (newSample.poId) recalculatePOStage(newSample.poId);
  };

  const handleSaveInspection = (newInspection: InspectionReport) => {
    if (inspections.some(i => i.id === newInspection.id)) {
      setInspections(inspections.map(i => i.id === newInspection.id ? newInspection : i));
    } else {
      setInspections([newInspection, ...inspections]);
    }
    saveDocument('inspections', newInspection.id, newInspection);
    if (newInspection.poId) recalculatePOStage(newInspection.poId);
  };

  const handleSaveGRN = (newGRN: GRN) => {
    if (grns.some(g => g.id === newGRN.id)) {
      setGRNs(grns.map(g => g.id === newGRN.id ? newGRN : g));
    } else {
      setGRNs([newGRN, ...grns]);
    }
    saveDocument('grns', newGRN.id, newGRN);
    if (newGRN.poId) recalculatePOStage(newGRN.poId);
  };

  const handleUpdatePieceStatus = (grnId: string, pieceId: string, newStatus: PieceStatus) => {
    const updatedGRNs = grns.map(g => {
      if (g.id !== grnId) return g;
      const updatedGRN = {
        ...g,
        pieces: g.pieces.map(p => {
          if (p.id !== pieceId) return p;
          return {
            ...p,
            status: newStatus,
            soldDate: newStatus === 'تم البيع' ? new Date().toISOString().split('T')[0] : p.soldDate
          };
        })
      };
      saveDocument('grns', grnId, updatedGRN);
      return updatedGRN;
    });
    setGRNs(updatedGRNs);
  };

  const handlePayInstallment = (paymentId: string) => {
    const updatedPayments = payments.map(p => {
      if (p.id !== paymentId) return p;
      const updatedP = {
        ...p,
        status: 'مدفوع' as const,
        paidDate: new Date().toISOString().split('T')[0]
      };
      saveDocument('payments', paymentId, updatedP);
      return updatedP;
    });
    setPayments(updatedPayments);
  };

  const handleSaveSupplier = (newSupplier: Supplier) => {
    if (suppliers.some(s => s.id === newSupplier.id)) {
      setSuppliers(suppliers.map(s => s.id === newSupplier.id ? newSupplier : s));
    } else {
      setSuppliers([newSupplier, ...suppliers]);
    }
    saveDocument('suppliers', newSupplier.id, newSupplier);
  };

  const handleDeleteSupplier = (id: string) => {
    if (pos.some(p => p.supplierId === id)) {
      alert('لا يمكن حذف مورد مرتبك بأوامر توريد قائمة!');
      return;
    }
    if (window.confirm('هل أنت متاكد من حذف المورد؟')) {
      setSuppliers(suppliers.filter(s => s.id !== id));
      removeDocument('suppliers', id);
    }
  };

  // Export / Import Database JSON
  const handleExportJSON = () => {
    const data = {
      suppliers,
      pos,
      quotes,
      samples,
      inspections,
      grns,
      payments,
      settings,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carpet_erp_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.suppliers && parsed.pos) {
          setSuppliers(parsed.suppliers);
          setPOs(parsed.pos);
          setQuotes(parsed.quotes || []);
          setSamples(parsed.samples || []);
          setInspections(parsed.inspections || []);
          setGRNs(parsed.grns || []);
          setPayments(parsed.payments || []);
          if (parsed.settings) setSettings(parsed.settings);
          alert('تم استيراد قاعدة البيانات بنجاح!');
        } else {
          alert('تنسيق ملف JSON غير متوافق!');
        }
      } catch (err) {
        alert('حدث خطأ أثناء قراءة ملف JSON!');
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (window.confirm('تنبيه: سيتم استعادة كافة البيانات الأولية الافتراضية وإلغاء التعديلات الحالية. هل تريد الاستمرار؟')) {
      setSuppliers(INITIAL_SUPPLIERS);
      setPOs(INITIAL_POS);
      setQuotes(INITIAL_QUOTES);
      setSamples(INITIAL_SAMPLES);
      setInspections(INITIAL_INSPECTIONS);
      setGRNs(INITIAL_GRNS);
      setPayments(INITIAL_PAYMENTS);
      setSettings(DEFAULT_SETTINGS);
      localStorage.clear();
      alert('تمت استعادة البيانات الافتراضية.');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F6F0] text-[#241C15] font-['Tajawal',sans-serif]">
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={view}
        onNavigate={(v) => { setView(v); setSelectedPOId(null); }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        activeCounts={{
          pos: pos.filter(p => p.status !== 'مكتمل ومُصفى').length,
          quotes: quotes.filter(q => q.status === 'مقدم').length,
          samples: samples.filter(s => s.result === 'مقبولة').length,
          inspections: inspections.length,
          grns: grns.length,
          payments: payments.filter(p => p.status === 'مستحق').length,
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#FFFDF7] border-b border-[#D9C9A6] px-4 sm:px-6 py-3.5 sticky top-0 z-20 shadow-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 bg-[#1C2836] hover:bg-[#2E4057] text-white rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
              title="فتح القائمة الجانبية"
            >
              <Menu className="w-5 h-5 text-[#D9C9A6]" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-[#1E2C3D] font-almarai truncate">
                  {view === 'dashboard' && 'لوحة القيادة والمؤشرات العامة'}
                  {view === 'suppliers' && 'سجل الموردين وصناع السجاد اليدوي'}
                  {view === 'pos' && 'أوامر التوريد ومتابعة المراحل الخمس'}
                  {view === 'quotes' && 'المرحلة 1/5: عروض الأسعار'}
                  {view === 'samples' && 'المرحلة 2/5: اعتماد العينات الفنية'}
                  {view === 'inspections' && 'المرحلة 3/5: الفحص والفرز والتصنيف'}
                  {view === 'grns' && 'المرحلة 4/5: الاستلام الفعلي بالمخازن والجرد'}
                  {view === 'payments' && 'المرحلة 5/5: التصفية والمدفوعات المالية'}
                </h1>

                {/* Cloud Sync Status Badge */}
                <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>مزامنة سحابية فورية (للمدير)</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#8A7A63] hidden sm:block">
                شركة تطوير مصر لإدارة المشروعات — منظومة توريد السجاد اليدوي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setIsScannerOpen(true)}
              className="px-2.5 sm:px-3 py-1.5 bg-[#1E2C3D] hover:bg-[#0F1823] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Barcode className="w-4 h-4 text-[#D9C9A6]" />
              <span className="hidden sm:inline">ماسح البار كود والاستعلام 🔍</span>
              <span className="sm:hidden">مسح 🔍</span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-2.5 sm:px-3 py-1.5 bg-[#3E4E32] hover:bg-[#2A3622] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Sheet className="w-4 h-4 text-[#A9C39B]" />
              <span className="hidden sm:inline">Google Sheets</span>
              <span className="sm:hidden">جوجل</span>
            </button>
          </div>
        </header>

        <div className="p-3 sm:p-6 max-w-7xl w-full mx-auto space-y-4 sm:space-y-6">
          {view === 'dashboard' && (
            <Dashboard
              pos={pos}
              suppliers={suppliers}
              grns={grns}
              payments={payments}
              onOpenPODetail={(id) => { setSelectedPOId(id); setView('pos'); }}
              onCreatePO={() => { setEditingPO(null); setIsPOModalOpen(true); }}
            />
          )}

          {view === 'pos' && (
            <POsView
              pos={pos}
              suppliers={suppliers}
              quotes={quotes}
              samples={samples}
              inspections={inspections}
              grns={grns}
              payments={payments}
              selectedPOId={selectedPOId}
              onSelectPO={setSelectedPOId}
              onCreatePO={() => { setEditingPO(null); setIsPOModalOpen(true); }}
              onEditPO={(po) => { setEditingPO(po); setIsPOModalOpen(true); }}
              onDeletePO={handleDeletePO}
              onCreateQuote={(poId) => { setDefaultPOForModal(poId); setEditingQuote(null); setIsQuoteModalOpen(true); }}
              onCreateSample={(poId) => { setDefaultPOForModal(poId); setEditingSample(null); setIsSampleModalOpen(true); }}
              onCreateInspection={(poId) => { setDefaultPOForModal(poId); setEditingInspection(null); setIsInspectionModalOpen(true); }}
              onCreateGRN={(poId) => { setDefaultPOForModal(poId); setEditingGRN(null); setIsGRNModalOpen(true); }}
              onPayInstallment={handlePayInstallment}
            />
          )}

          {view === 'quotes' && (
            <QuotesView
              quotes={quotes}
              suppliers={suppliers}
              pos={pos}
              onCreateQuote={() => { setEditingQuote(null); setIsQuoteModalOpen(true); }}
              onEditQuote={(q) => { setEditingQuote(q); setIsQuoteModalOpen(true); }}
            />
          )}

          {view === 'samples' && (
            <SamplesView
              samples={samples}
              suppliers={suppliers}
              pos={pos}
              onCreateSample={() => { setEditingSample(null); setIsSampleModalOpen(true); }}
              onEditSample={(s) => { setEditingSample(s); setIsSampleModalOpen(true); }}
            />
          )}

          {view === 'inspections' && (
            <InspectionsView
              inspections={inspections}
              suppliers={suppliers}
              pos={pos}
              onCreateInspection={() => { setEditingInspection(null); setIsInspectionModalOpen(true); }}
              onEditInspection={(i) => { setEditingInspection(i); setIsInspectionModalOpen(true); }}
            />
          )}

          {view === 'grns' && (
            <GRNView
              grns={grns}
              suppliers={suppliers}
              pos={pos}
              onCreateGRN={() => { setEditingGRN(null); setIsGRNModalOpen(true); }}
              onEditGRN={(g) => { setEditingGRN(g); setIsGRNModalOpen(true); }}
              onUpdatePieceStatus={handleUpdatePieceStatus}
              onPrintPiece={handlePrintPiece}
            />
          )}

          {view === 'payments' && (
            <PaymentsView
              payments={payments}
              suppliers={suppliers}
              pos={pos}
              onPayInstallment={handlePayInstallment}
            />
          )}

          {view === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              pos={pos}
              onCreateSupplier={() => { setEditingSupplier(null); setIsSupplierModalOpen(true); }}
              onEditSupplier={(s) => { setEditingSupplier(s); setIsSupplierModalOpen(true); }}
              onDeleteSupplier={handleDeleteSupplier}
            />
          )}
        </div>
      </main>

      {/* Hidden Settings & Google Tools Drawer / Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onResetData={handleResetData}
        pos={pos}
        suppliers={suppliers}
        quotes={quotes}
        samples={samples}
        inspections={inspections}
        grns={grns}
        payments={payments}
      />

      {/* Input Modals */}
      <POFormModal
        isOpen={isPOModalOpen}
        onClose={() => setIsPOModalOpen(false)}
        po={editingPO}
        suppliers={suppliers}
        onSave={handleSavePO}
      />

      <QuoteFormModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        quote={editingQuote}
        suppliers={suppliers}
        pos={pos}
        defaultPOId={defaultPOForModal}
        onSave={handleSaveQuote}
      />

      <SampleFormModal
        isOpen={isSampleModalOpen}
        onClose={() => setIsSampleModalOpen(false)}
        sample={editingSample}
        suppliers={suppliers}
        pos={pos}
        defaultPOId={defaultPOForModal}
        onSave={handleSaveSample}
      />

      <InspectionFormModal
        isOpen={isInspectionModalOpen}
        onClose={() => setIsInspectionModalOpen(false)}
        inspection={editingInspection}
        suppliers={suppliers}
        pos={pos}
        defaultPOId={defaultPOForModal}
        onSave={handleSaveInspection}
      />

      <GRNFormModal
        isOpen={isGRNModalOpen}
        onClose={() => setIsGRNModalOpen(false)}
        grn={editingGRN}
        suppliers={suppliers}
        pos={pos}
        defaultPOId={defaultPOForModal}
        onSave={handleSaveGRN}
      />

      <SupplierFormModal
        isOpen={isSupplierModalOpen}
        onClose={() => setIsSupplierModalOpen(false)}
        supplier={editingSupplier}
        onSave={handleSaveSupplier}
      />

      {/* Barcode Scanner & Lookup Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        grns={grns}
        pos={pos}
        suppliers={suppliers}
        samples={samples}
        inspections={inspections}
        payments={payments}
        onUpdatePieceStatus={handleUpdatePieceStatus}
        onPrintPiece={(piece, po, supplier, grn) => {
          handlePrintPiece(piece, po, supplier, grn);
        }}
      />

      {/* Barcode Label Print Modal */}
      <BarcodePrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        piece={printTarget?.piece}
        po={printTarget?.po}
        supplier={printTarget?.supplier}
        grn={printTarget?.grn}
      />
    </div>
  );
}
