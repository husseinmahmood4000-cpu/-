import React, { useState } from 'react';
import { InspectionReport, Supplier, PurchaseOrder, RejectedPieceDetail } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Save, Plus, Trash2 } from 'lucide-react';

interface InspectionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  inspection?: InspectionReport | null;
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  defaultPOId?: string;
  onSave: (inspection: InspectionReport) => void;
}

export const InspectionFormModal: React.FC<InspectionFormModalProps> = ({
  isOpen,
  onClose,
  inspection,
  suppliers,
  pos,
  defaultPOId,
  onSave
}) => {
  const [irNumber, setIrNumber] = useState(inspection?.irNumber || `IR-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [poId, setPoId] = useState(inspection?.poId || defaultPOId || pos[0]?.id || '');
  const [supplierId, setSupplierId] = useState(inspection?.supplierId || suppliers[0]?.id || '');
  const [shipmentNo, setShipmentNo] = useState(inspection?.shipmentNo || 'شحنة 1');
  const [inspectionDate, setInspectionDate] = useState(inspection?.inspectionDate || todayStr());
  const [totalPieces, setTotalPieces] = useState(inspection?.totalPieces || 10);
  const [acceptedPieces, setAcceptedPieces] = useState(inspection?.acceptedPieces || 9);
  const [rejectedPieces, setRejectedPieces] = useState(inspection?.rejectedPieces || 1);
  const [repairDeadlineDays, setRepairDeadlineDays] = useState(inspection?.repairDeadlineDays || 7);

  const [rejectedDetails, setRejectedDetails] = useState<RejectedPieceDetail[]>(inspection?.rejectedDetails?.length ? inspection.rejectedDetails : [
    { id: `rj-${Date.now()}`, code: 'CARPET-002', reason: 'اختلاف بسيط في درجة لون الإطار' }
  ]);

  if (!isOpen) return null;

  const addRejectedDetail = () => {
    setRejectedDetails([...rejectedDetails, { id: `rj-${Date.now()}`, code: '', reason: '' }]);
  };

  const removeRejectedDetail = (id: string) => {
    setRejectedDetails(rejectedDetails.filter(r => r.id !== id));
  };

  const updateRejectedDetail = (id: string, field: keyof RejectedPieceDetail, value: string) => {
    setRejectedDetails(rejectedDetails.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newInsp: InspectionReport = {
      id: inspection?.id || `ir-${Date.now()}`,
      irNumber,
      poId,
      supplierId,
      shipmentNo,
      inspectionDate,
      totalPieces,
      acceptedPieces,
      rejectedPieces,
      rejectedDetails,
      repairDeadlineDays
    };
    onSave(newInsp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden font-cairo">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {inspection ? 'تعديل محضر الفحص والفرز (3/5)' : 'إصدار محضر فحص وفرز جديد (3/5)'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم محضر الفحص</label>
              <input
                type="text"
                required
                value={irNumber}
                onChange={(e) => setIrNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">أمر التوريد المرتبط *</label>
              <select
                required
                value={poId}
                onChange={(e) => setPoId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              >
                {pos.map(p => (
                  <option key={p.id} value={p.id}>{p.poNumber}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم الشحنة</label>
              <input
                type="text"
                value={shipmentNo}
                onChange={(e) => setShipmentNo(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ الفحص</label>
              <input
                type="date"
                value={inspectionDate}
                onChange={(e) => setInspectionDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">مهلة الإصلاح (أيام)</label>
              <input
                type="number"
                value={repairDeadlineDays}
                onChange={(e) => setRepairDeadlineDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-[#F4ECDA] p-3 rounded-xl border border-[#E6DAB9]">
            <div>
              <label className="text-[11px] font-bold text-[#1E2C3D] block mb-1">إجمالي القطع</label>
              <input
                type="number"
                value={totalPieces}
                onChange={(e) => setTotalPieces(Number(e.target.value))}
                className="w-full px-2 py-1 text-xs border border-[#D9C9A6] rounded bg-white font-bold"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#3E4E32] block mb-1">القطع المقبولة</label>
              <input
                type="number"
                value={acceptedPieces}
                onChange={(e) => setAcceptedPieces(Number(e.target.value))}
                className="w-full px-2 py-1 text-xs border border-[#5F7350] rounded bg-white font-bold text-[#3E4E32]"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#A03A2E] block mb-1">القطع المرفوضة</label>
              <input
                type="number"
                value={rejectedPieces}
                onChange={(e) => setRejectedPieces(Number(e.target.value))}
                className="w-full px-2 py-1 text-xs border border-[#A03A2E] rounded bg-white font-bold text-[#A03A2E]"
              />
            </div>
          </div>

          {/* Rejected Details List */}
          <div className="border-t border-[#D9C9A6] pt-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-[#A03A2E]">دواعي وأسباب الرفض للقطع</h4>
              <button
                type="button"
                onClick={addRejectedDetail}
                className="text-xs bg-[#A03A2E] text-white px-2 py-1 rounded font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة سبب
              </button>
            </div>

            <div className="space-y-2">
              {rejectedDetails.map(rj => (
                <div key={rj.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="كود القطعة"
                    value={rj.code}
                    onChange={(e) => updateRejectedDetail(rj.id, 'code', e.target.value)}
                    className="w-1/3 px-2 py-1 text-xs border border-[#D9C9A6] rounded"
                  />
                  <input
                    type="text"
                    placeholder="سبب الرفض (انحراف مقاس، لون، عيب غزل...)"
                    value={rj.reason}
                    onChange={(e) => updateRejectedDetail(rj.id, 'reason', e.target.value)}
                    className="w-2/3 px-2 py-1 text-xs border border-[#D9C9A6] rounded"
                  />
                  <button
                    type="button"
                    onClick={() => removeRejectedDetail(rj.id)}
                    className="p-1 text-[#A03A2E]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#D9C9A6] pt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#5B4E3E] bg-[#EADFC4] hover:bg-[#D9C9A6]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#A8452B] hover:bg-[#832F1B] shadow flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" /> حفظ محضر الفحص
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
