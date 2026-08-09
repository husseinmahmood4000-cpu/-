import React from 'react';
import Barcode from 'react-barcode';
import { QRCodeSVG } from 'qrcode.react';
import { PieceItem, PurchaseOrder, Supplier, GRN } from '../../types';
import { X, Printer, QrCode, Tag, CheckCircle2 } from 'lucide-react';

interface BarcodePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  piece?: PieceItem | null;
  po?: PurchaseOrder | null;
  supplier?: Supplier | null;
  grn?: GRN | null;
}

export const BarcodePrintModal: React.FC<BarcodePrintModalProps> = ({
  isOpen,
  onClose,
  piece,
  po,
  supplier,
  grn
}) => {
  if (!isOpen || !piece) return null;

  const handlePrint = () => {
    window.print();
  };

  const barcodeValue = piece.code || 'CARPET-001';
  const designCode = piece.designCode || po?.items?.[0]?.designCode || 'QUM-ROYAL';
  const size = piece.size || po?.items?.[0]?.size || '200 × 300 سم';
  const material = po?.items?.[0]?.material || '100% حرير طبيعي فاخر';
  const supplierName = supplier?.name || 'ورشة الحرير الطبيعي والتراث';
  const workshopLoc = supplier?.workshop || 'الحرانية - الجيزة';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-carpet-tag, #printable-carpet-tag * {
            visibility: visible;
          }
          #printable-carpet-tag {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 20px;
            box-shadow: none !important;
            border: 2px solid #000 !important;
            background: #fff !important;
            color: #000 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden font-cairo">
        {/* Modal Header */}
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between no-print">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#D9C9A6]" />
            <h3 className="font-bold text-base font-almarai">
              بطاقة التعريف والبار كود للقطعة
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div className="p-6 space-y-4">
          <div
            id="printable-carpet-tag"
            className="border-2 border-[#1E2C3D] rounded-2xl p-5 bg-white text-[#1E2C3D] space-y-4 shadow-sm relative overflow-hidden"
          >
            {/* Header / Brand */}
            <div className="border-b border-[#D9C9A6] pb-3 flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm font-almarai text-[#1E2C3D]">
                  تطوير مصر — بطاقة سجادة يدوي
                </h4>
                <p className="text-[10px] text-[#8A7A63] font-bold">
                  منظومة الحوكمة وتتبع السجاد اليدوي للتراث
                </p>
              </div>
              <div className="text-left font-mono font-bold text-xs px-2 py-1 bg-[#1E2C3D] text-white rounded-lg">
                {piece.code}
              </div>
            </div>

            {/* Barcode & QR code graphic */}
            <div className="bg-[#F8F6F0] p-4 rounded-xl border border-[#E6DAB9] flex flex-col items-center justify-center gap-2">
              <Barcode
                value={barcodeValue}
                width={1.6}
                height={55}
                fontSize={12}
                background="transparent"
                lineColor="#1E2C3D"
              />
              <div className="flex items-center justify-between w-full pt-2 border-t border-[#D9C9A6]/60 text-[11px] font-bold text-[#5B4E3E]">
                <span>مسح الرمز للتحقق الفوري</span>
                <QRCodeSVG value={`https://tatweer.eg/carpet/${piece.code}`} size={42} />
              </div>
            </div>

            {/* Details Table Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">كود التصميم</span>
                <span className="font-extrabold text-[#1E2C3D]">{designCode}</span>
              </div>
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">المقاس والكمية</span>
                <span className="font-extrabold text-[#1E2C3D]">{size}</span>
              </div>
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">نوع الخامة والغزل</span>
                <span className="font-bold text-[#1E2C3D]">{material}</span>
              </div>
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">المورد / الورشة</span>
                <span className="font-bold text-[#1E2C3D]">{supplierName} ({workshopLoc})</span>
              </div>
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">أمر التوريد</span>
                <span className="font-bold text-[#2E4057]">{po?.poNumber || 'PO-2026-001'}</span>
              </div>
              <div className="bg-[#FFFDF7] p-2 rounded-lg border border-[#D9C9A6]">
                <span className="text-[10px] font-bold text-[#8A7A63] block">حالة القطعة الحالية</span>
                <span className="font-bold text-[#A8452B]">{piece.status}</span>
              </div>
            </div>

            {/* Footer watermark */}
            <div className="flex items-center justify-between text-[10px] text-[#8A7A63] pt-1">
              <span>تاريخ الورود: {piece.receivedDate}</span>
              <span className="flex items-center gap-1 font-bold text-emerald-800">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> موثق ومفحوص بالمخزن
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 no-print border-t border-[#D9C9A6] pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5B4E3E] bg-[#EADFC4] hover:bg-[#D9C9A6]"
            >
              إغلاق
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#A8452B] hover:bg-[#832F1B] shadow flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> امر طباعة الملصق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
