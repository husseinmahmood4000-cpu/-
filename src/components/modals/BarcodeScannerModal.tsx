import React, { useState, useEffect, useRef } from 'react';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';
import { PieceItem, PurchaseOrder, Supplier, GRN, SampleReport, InspectionReport, Payment, PieceStatus } from '../../types';
import { poTotalValue } from '../../utils/formatters';
import { X, Search, Camera, Barcode as BarcodeIcon, Tag, CheckCircle2, AlertTriangle, Printer, Layers, RefreshCw } from 'lucide-react';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  grns: GRN[];
  pos: PurchaseOrder[];
  suppliers: Supplier[];
  samples: SampleReport[];
  inspections: InspectionReport[];
  payments: Payment[];
  onUpdatePieceStatus?: (grnId: string, pieceId: string, status: PieceStatus) => void;
  onPrintPiece?: (piece: PieceItem, po?: PurchaseOrder, supplier?: Supplier, grn?: GRN) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  grns,
  pos,
  suppliers,
  samples,
  inspections,
  payments,
  onUpdatePieceStatus,
  onPrintPiece
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto focus input when modal opens for hardware USB Barcode Scanner support
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
      if (grns.length > 0 && grns[0].pieces?.length > 0) {
        // Default select first available piece
        setActiveCode(grns[0].pieces[0].code);
      }
    }
  }, [isOpen, grns]);

  if (!isOpen) return null;

  // Flatten all pieces across all GRNs
  const allPiecesWithContext = grns.flatMap(g => {
    const po = pos.find(p => p.id === g.poId);
    const supplier = suppliers.find(s => s.id === g.supplierId);
    const sample = samples.find(s => s.poId === g.poId);
    const inspection = inspections.find(i => i.poId === g.poId);
    const poPayments = payments.filter(p => p.poId === g.poId);

    return (g.pieces || []).map(p => ({
      piece: p,
      grn: g,
      po,
      supplier,
      sample,
      inspection,
      poPayments
    }));
  });

  // Filter based on barcode or design code
  const filteredPieces = allPiecesWithContext.filter(item => {
    if (!searchInput.trim()) return true;
    const q = searchInput.toLowerCase().trim();
    return (
      item.piece.code.toLowerCase().includes(q) ||
      (item.piece.designCode && item.piece.designCode.toLowerCase().includes(q)) ||
      (item.po?.poNumber && item.po.poNumber.toLowerCase().includes(q)) ||
      (item.supplier?.name && item.supplier.name.toLowerCase().includes(q))
    );
  });

  const selectedMatch = allPiecesWithContext.find(item => item.piece.code === activeCode) || filteredPieces[0];

  const handleSimulateCameraScan = () => {
    setIsCameraActive(true);
    setTimeout(() => {
      // Pick a random piece code to simulate camera barcode detection
      if (allPiecesWithContext.length > 0) {
        const rand = allPiecesWithContext[Math.floor(Math.random() * allPiecesWithContext.length)];
        setActiveCode(rand.piece.code);
        setSearchInput(rand.piece.code);
      }
      setIsCameraActive(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden font-cairo my-6 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <BarcodeIcon className="w-5 h-5 text-[#D9C9A6]" />
            <h3 className="font-bold text-base font-almarai">
              ماسح البار كود والاستعلام الفوري عن تفاصيل السجادة
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Hardware Scanner Zone */}
        <div className="p-4 bg-[#F4ECDA]/80 border-b border-[#D9C9A6] flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#8A7A63] absolute right-3 top-3" />
            <input
              ref={inputRef}
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setActiveCode(e.target.value.trim());
              }}
              placeholder="ضع الماوس هنا وامسح البار كود بالقارئ الضوئي أو اكتب الكود..."
              className="w-full pl-3 pr-9 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-white font-bold text-[#1E2C3D] placeholder-[#8A7A63] focus:outline-none focus:ring-2 focus:ring-[#1E2C3D]"
            />
          </div>

          <button
            onClick={handleSimulateCameraScan}
            disabled={isCameraActive}
            className="px-3 py-2 bg-[#2E4057] hover:bg-[#1E2C3D] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-4 h-4 text-[#D9C9A6]" />
            <span>{isCameraActive ? 'جاري الفحص بالقارئ...' : 'محاكاة قارئ الكاميرا 📷'}</span>
          </button>

          <span className="text-[11px] text-[#5B4E3E] font-bold">
            عدد القطع المسجلة: <span className="text-[#A8452B] font-extrabold">{allPiecesWithContext.length} قطعة</span>
          </span>
        </div>

        {/* Main Split Content View */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* List Sidebar of pieces */}
          <div className="md:col-span-4 border-l border-[#D9C9A6] bg-[#FFFDF7] p-3 overflow-y-auto space-y-2 max-h-[60vh] md:max-h-none">
            <h4 className="text-xs font-extrabold text-[#1E2C3D] mb-2 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#A8452B]" /> قائمة القطع بالمخازن
            </h4>

            {filteredPieces.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#8A7A63] font-bold">
                لا توجد قطة مطابقة للبار كود المدخل
              </div>
            ) : (
              filteredPieces.map(({ piece, po, supplier }) => (
                <div
                  key={piece.id}
                  onClick={() => setActiveCode(piece.code)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    (selectedMatch?.piece.id === piece.id)
                      ? 'bg-[#1E2C3D] text-white border-[#1E2C3D] shadow-md'
                      : 'bg-white border-[#E6DAB9] hover:bg-[#F4ECDA]/50 text-[#1E2C3D]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono font-bold text-xs mb-1">
                    <span>{piece.code}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-sans ${
                      selectedMatch?.piece.id === piece.id ? 'bg-white/20 text-white' : 'bg-[#EADFC4] text-[#5B4E3E]'
                    }`}>
                      {piece.status}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 flex items-center justify-between">
                    <span>{piece.designCode || po?.items?.[0]?.designCode || 'تصميم فاخر'}</span>
                    <span>{supplier?.name.split(' ')[0]}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Detailed Piece Passport Card */}
          <div className="md:col-span-8 p-5 overflow-y-auto bg-[#F8F6F0]/50 space-y-4">
            {selectedMatch ? (
              <>
                {/* Header Passport Card */}
                <div className="bg-[#FFFDF7] border-2 border-[#D9C9A6] rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9C9A6] pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#8A7A63] block">جواز سفر القطعة (Carpet Passport)</span>
                      <h3 className="text-lg font-extrabold text-[#1E2C3D] font-mono flex items-center gap-2">
                        {selectedMatch.piece.code}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onPrintPiece?.(selectedMatch.piece, selectedMatch.po, selectedMatch.supplier, selectedMatch.grn)}
                        className="px-3 py-1.5 bg-[#A8452B] hover:bg-[#832F1B] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> امر طباعة البار كود
                      </button>
                    </div>
                  </div>

                  {/* Visual Barcode Display */}
                  <div className="bg-white p-3 rounded-xl border border-[#E6DAB9] flex items-center justify-around flex-wrap gap-2">
                    <Barcode
                      value={selectedMatch.piece.code}
                      width={1.5}
                      height={45}
                      fontSize={11}
                      background="transparent"
                      lineColor="#1E2C3D"
                    />
                    <QRCodeSVG value={`https://tatweer.eg/carpet/${selectedMatch.piece.code}`} size={55} />
                  </div>

                  {/* Specifications Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">كود التصميم</span>
                      <span className="font-extrabold text-[#1E2C3D]">{selectedMatch.piece.designCode || selectedMatch.po?.items?.[0]?.designCode || '—'}</span>
                    </div>

                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">المقاس والكمية</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.piece.size || selectedMatch.po?.items?.[0]?.size || '—'}</span>
                    </div>

                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">نوع الخامة والغزل</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.po?.items?.[0]?.material || 'حرير طبيعي 100%'}</span>
                    </div>

                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">المورد / الورشة</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.supplier?.name || '—'}</span>
                    </div>

                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">موقع التخزين</span>
                      <span className="font-bold text-[#2E4057]">{selectedMatch.grn.warehouseLocation}</span>
                    </div>

                    <div className="bg-[#F4ECDA]/60 p-2.5 rounded-xl border border-[#E6DAB9]">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">تاريخ الورود بالمخزن</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.piece.receivedDate}</span>
                    </div>
                  </div>

                  {/* Quick Status Updater */}
                  <div className="p-3 bg-[#EADFC4]/40 rounded-xl border border-[#D9C9A6] flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#1E2C3D] block">تعديل حالة السجادة بالمخازن:</span>
                      <span className="text-[10px] text-[#8A7A63]">شاملة مدة التجربة والتصريف (90 يوماً)</span>
                    </div>
                    <select
                      value={selectedMatch.piece.status}
                      onChange={(e) => onUpdatePieceStatus?.(selectedMatch.grn.id, selectedMatch.piece.id, e.target.value as PieceStatus)}
                      className="px-3 py-1.5 text-xs font-bold border border-[#D9C9A6] rounded-xl bg-white text-[#A8452B]"
                    >
                      <option value="تحت التجربة والتصريف">تحت التجربة والتصريف (90 يوماً)</option>
                      <option value="تم البيع">تم البيع ✓</option>
                      <option value="مرتجع للمورد">مرتجع للمورد ↩</option>
                      <option value="مرفوض">مرفوض ❌</option>
                    </select>
                  </div>
                </div>

                {/* Full Lifecycle Tracking Timeline */}
                <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-[#1E2C3D] border-b border-[#D9C9A6] pb-2">
                    سجل المراحل الخمس والتتبع المباشر لهذه السجادة
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-white border border-[#E6DAB9] rounded-xl">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">1/5 أمر التوريد PO</span>
                      <span className="font-bold text-[#2E4057]">{selectedMatch.po?.poNumber || 'PO-2026-001'}</span>
                      <span className="text-[10px] text-[#8A7A63] block">تاريخ الإصدار: {selectedMatch.po?.issueDate}</span>
                    </div>

                    <div className="p-2.5 bg-white border border-[#E6DAB9] rounded-xl">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">2/5 محضر العينة الفنية</span>
                      <span className="font-bold text-[#3E4E32] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {selectedMatch.sample?.saNumber || 'SA-2026-001 (معتمدة)'}
                      </span>
                      <span className="text-[10px] text-[#8A7A63] block">الكثافة: {selectedMatch.sample?.knotDensity || '80x80 عقدة'}</span>
                    </div>

                    <div className="p-2.5 bg-white border border-[#E6DAB9] rounded-xl">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">3/5 محضر الفحص والفرز</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.inspection?.irNumber || 'IR-2026-001'}</span>
                      <span className="text-[10px] text-[#3E4E32] block font-bold">المقبول: {selectedMatch.inspection?.acceptedPieces || 1} قطعة</span>
                    </div>

                    <div className="p-2.5 bg-white border border-[#E6DAB9] rounded-xl">
                      <span className="text-[10px] font-bold text-[#8A7A63] block">4/5 إذن الاستلام GRN</span>
                      <span className="font-bold text-[#1E2C3D]">{selectedMatch.grn.grnNumber}</span>
                      <span className="text-[10px] text-[#8A7A63] block">موقع المخزن: {selectedMatch.grn.warehouseLocation}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-center text-[#8A7A63] space-y-2">
                <BarcodeIcon className="w-12 h-12 mx-auto text-[#D9C9A6]" />
                <p className="font-bold text-sm">اختر سجادة من القائمة أو امسح البار كود للبدء</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
