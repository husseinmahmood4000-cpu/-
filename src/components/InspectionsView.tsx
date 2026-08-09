import React from 'react';
import { InspectionReport, Supplier, PurchaseOrder } from '../types';
import { fmtDate } from '../utils/formatters';
import { Plus, ClipboardCheck, AlertTriangle } from 'lucide-react';

interface InspectionsViewProps {
  inspections: InspectionReport[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onCreateInspection: () => void;
  onEditInspection: (inspection: InspectionReport) => void;
}

export const InspectionsView: React.FC<InspectionsViewProps> = ({
  inspections,
  suppliers,
  pos,
  onCreateInspection,
  onEditInspection
}) => {
  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير محدد';
  const getPONumber = (id: string) => pos.find(p => p.id === id)?.poNumber || '—';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#2E4057] text-white px-2.5 py-0.5 rounded-md font-cairo text-xs font-bold">المرحلة 3/5</span>
            <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">محاضر الفحص والفرز والتصنيف</h2>
          </div>
          <p className="text-xs text-[#5B4E3E] mt-0.5">معاينة الشحنات الواردة وتحديد القطع المقبولة والمرفوضة وأسباب الرفض</p>
        </div>
        <button
          onClick={onCreateInspection}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> محضر فحص جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {inspections.map(i => (
          <div key={i.id} className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-cairo font-bold text-sm text-[#1E2C3D] flex items-center gap-1">
                  <ClipboardCheck className="w-4 h-4 text-[#B4832C]" /> {i.irNumber}
                </span>
                <span className="text-xs font-bold font-cairo bg-[#DCE3EA] text-[#1E2C3D] px-2.5 py-0.5 rounded-full">
                  شحنة: {i.shipmentNo}
                </span>
              </div>

              <div className="text-xs space-y-1 text-[#5B4E3E] font-cairo mb-3">
                <p>أمر التوريد: <b>{getPONumber(i.poId)}</b></p>
                <p>المورد: <b>{getSupplierName(i.supplierId)}</b></p>
                <p>تاريخ الفحص: {fmtDate(i.inspectionDate)}</p>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-2 text-center p-2 rounded-xl bg-[#F4ECDA] border border-[#E6DAB9] mb-3 font-cairo">
                <div>
                  <span className="text-[10px] text-[#8A7A63] block">الإجمالي</span>
                  <span className="text-sm font-bold text-[#1E2C3D]">{i.totalPieces}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#3E4E32] block">مقبول</span>
                  <span className="text-sm font-bold text-[#3E4E32]">{i.acceptedPieces}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#A03A2E] block">مرفوض</span>
                  <span className="text-sm font-bold text-[#A03A2E]">{i.rejectedPieces}</span>
                </div>
              </div>

              {/* Rejected Details List */}
              {i.rejectedDetails && i.rejectedDetails.length > 0 && (
                <div className="bg-[#F2DAD4]/50 border border-[#A03A2E]/30 p-2.5 rounded-xl text-xs space-y-1 font-cairo">
                  <p className="font-bold text-[#A03A2E] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> بيان الأسباب والدواعي المرفوضة:
                  </p>
                  {i.rejectedDetails.map((rj, idx) => (
                    <p key={idx} className="text-[#832F1B] text-[11px]">
                      • قطعة <b>{rj.code}</b>: {rj.reason}
                    </p>
                  ))}
                  {i.repairDeadlineDays > 0 && (
                    <p className="text-[10px] text-[#A03A2E] font-bold mt-1">
                      مهلة إصلاح العيوب بالورشة: {i.repairDeadlineDays} أيام
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => onEditInspection(i)}
              className="mt-4 w-full bg-[#2E4057] hover:bg-[#1E2C3D] text-white py-1.5 rounded-xl text-xs font-bold transition-colors"
            >
              عرض / تعديل المحضر
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
