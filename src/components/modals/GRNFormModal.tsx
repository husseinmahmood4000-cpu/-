import React, { useState } from 'react';
import { GRN, Supplier, PurchaseOrder, PieceItem, PieceStatus } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Save, Plus, Trash2 } from 'lucide-react';

interface GRNFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  grn?: GRN | null;
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  defaultPOId?: string;
  onSave: (grn: GRN) => void;
}

export const GRNFormModal: React.FC<GRNFormModalProps> = ({
  isOpen,
  onClose,
  grn,
  suppliers,
  pos,
  defaultPOId,
  onSave
}) => {
  const [grnNumber, setGrnNumber] = useState(grn?.grnNumber || `GRN-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [poId, setPoId] = useState(grn?.poId || defaultPOId || pos[0]?.id || '');
  const [supplierId, setSupplierId] = useState(grn?.supplierId || suppliers[0]?.id || '');
  const [date, setDate] = useState(grn?.date || todayStr());
  const [warehouseLocation, setWarehouseLocation] = useState(grn?.warehouseLocation || 'مخزن اكتوبر الرئيسي - جناح السجاد اليدوي');
  const [notes, setNotes] = useState(grn?.notes || '');

  const [pieces, setPieces] = useState<PieceItem[]>(grn?.pieces?.length ? grn.pieces : [
    { id: `p-${Date.now()}`, code: 'CARPET-QUM-101', designCode: 'QUM-ROYAL-88', size: '200 × 300 سم', status: 'تحت التجربة والتصريف', receivedDate: todayStr() }
  ]);

  if (!isOpen) return null;

  const addPiece = () => {
    setPieces([
      ...pieces,
      {
        id: `p-${Date.now() + Math.random()}`,
        code: `CARPET-${Math.floor(100 + Math.random() * 900)}`,
        designCode: 'QUM-ROYAL-88',
        size: '200 × 300 سم',
        status: 'تحت التجربة والتصريف',
        receivedDate: todayStr()
      }
    ]);
  };

  const removePiece = (id: string) => {
    if (pieces.length <= 1) return;
    setPieces(pieces.filter(p => p.id !== id));
  };

  const updatePiece = (id: string, field: keyof PieceItem, value: any) => {
    setPieces(pieces.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newGRN: GRN = {
      id: grn?.id || `grn-${Date.now()}`,
      grnNumber,
      poId,
      supplierId,
      date,
      warehouseLocation,
      pieces,
      notes
    };
    onSave(newGRN);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden font-cairo">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {grn ? 'تعديل إذن الاستلام بالمخزن (4/5)' : 'إصدار إذن استلام مخزني جديد (4/5)'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم إذن الاستلام</label>
              <input
                type="text"
                required
                value={grnNumber}
                onChange={(e) => setGrnNumber(e.target.value)}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ الورود بالمخزن</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">موقع المخزن والتخزين</label>
              <input
                type="text"
                value={warehouseLocation}
                onChange={(e) => setWarehouseLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          {/* Piece-Level Tracking Editor */}
          <div className="border-t border-[#D9C9A6] pt-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-[#1E2C3D]">قطع السجاد المنفردة (وحدة المحاسبة: القطعة)</h4>
              <button
                type="button"
                onClick={addPiece}
                className="text-xs bg-[#2E4057] text-white px-2.5 py-1 rounded-lg font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة قطعة
              </button>
            </div>

            <div className="space-y-2">
              {pieces.map((p) => (
                <div key={p.id} className="p-2.5 bg-[#F4ECDA]/60 border border-[#E6DAB9] rounded-xl flex flex-wrap items-center gap-2 text-xs font-cairo">
                  <input
                    type="text"
                    placeholder="كود القطعة"
                    value={p.code}
                    onChange={(e) => updatePiece(p.id, 'code', e.target.value)}
                    className="px-2 py-1 border border-[#D9C9A6] rounded bg-white w-28 font-bold"
                  />
                  <input
                    type="text"
                    placeholder="التصميم"
                    value={p.designCode || ''}
                    onChange={(e) => updatePiece(p.id, 'designCode', e.target.value)}
                    className="px-2 py-1 border border-[#D9C9A6] rounded bg-white w-28"
                  />
                  <input
                    type="text"
                    placeholder="المقاس"
                    value={p.size || ''}
                    onChange={(e) => updatePiece(p.id, 'size', e.target.value)}
                    className="px-2 py-1 border border-[#D9C9A6] rounded bg-white w-24"
                  />
                  <select
                    value={p.status}
                    onChange={(e) => updatePiece(p.id, 'status', e.target.value as PieceStatus)}
                    className="px-2 py-1 border border-[#D9C9A6] rounded bg-white font-bold"
                  >
                    <option value="تحت التجربة والتصريف">تحت التجربة والتصريف (90 يوماً)</option>
                    <option value="تم البيع">تم البيع</option>
                    <option value="مرتجع للمورد">مرتجع للمورد</option>
                    <option value="مرفوض">مرفوض</option>
                  </select>
                  {pieces.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePiece(p.id)}
                      className="p-1 text-[#A03A2E] hover:bg-[#F2DAD4] rounded mr-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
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
              <Save className="w-4 h-4" /> حفظ إذن الاستلام
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
