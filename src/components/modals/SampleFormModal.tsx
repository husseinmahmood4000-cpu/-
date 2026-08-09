import React, { useState } from 'react';
import { SampleReport, Supplier, PurchaseOrder } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Save } from 'lucide-react';

interface SampleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  sample?: SampleReport | null;
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  defaultPOId?: string;
  onSave: (sample: SampleReport) => void;
}

export const SampleFormModal: React.FC<SampleFormModalProps> = ({
  isOpen,
  onClose,
  sample,
  suppliers,
  pos,
  defaultPOId,
  onSave
}) => {
  const [saNumber, setSaNumber] = useState(sample?.saNumber || `SA-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [poId, setPoId] = useState(sample?.poId || defaultPOId || pos[0]?.id || '');
  const [supplierId, setSupplierId] = useState(sample?.supplierId || suppliers[0]?.id || '');
  const [date, setDate] = useState(sample?.date || todayStr());
  const [designCode, setDesignCode] = useState(sample?.designCode || 'QUM-ROYAL-88');
  const [size, setSize] = useState(sample?.size || '50 × 50 سم (عينة نول)');
  const [material, setMaterial] = useState(sample?.material || '100% حرير طبيعي ممتاز');
  const [knotDensity, setKnotDensity] = useState(sample?.knotDensity || '80 × 80 عقدة / 10 سم');
  const [colorGrade, setColorGrade] = useState(sample?.colorGrade || 'درجات ثابتة واختبار الغسيل ناجح');
  const [result, setResult] = useState<'مقبولة' | 'مرفوضة'>(sample?.result || 'مقبولة');
  const [altSampleDays, setAltSampleDays] = useState(sample?.altSampleDays || 7);
  const [notes, setNotes] = useState(sample?.notes || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSample: SampleReport = {
      id: sample?.id || `sa-${Date.now()}`,
      saNumber,
      poId,
      supplierId,
      date,
      designCode,
      size,
      material,
      knotDensity,
      colorGrade,
      result,
      altSampleDays,
      notes
    };
    onSave(newSample);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden font-cairo">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {sample ? 'تعديل محضر اعتماد العين الفنية (2/5)' : 'إصدار محضر اعتماد عينة فنية جديد (2/5)'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم المحضر</label>
              <input
                type="text"
                required
                value={saNumber}
                onChange={(e) => setSaNumber(e.target.value)}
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
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">المورد</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ الفحص</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">كود التصميم</label>
              <input
                type="text"
                value={designCode}
                onChange={(e) => setDesignCode(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">مقاس العينة</label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">كثافة العُقد/الداير</label>
              <input
                type="text"
                value={knotDensity}
                onChange={(e) => setKnotDensity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">ثبات الألوان والصبغة</label>
              <input
                type="text"
                value={colorGrade}
                onChange={(e) => setColorGrade(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">نتيجة الاعتماد *</label>
              <select
                value={result}
                onChange={(e) => setResult(e.target.value as any)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7] font-bold"
              >
                <option value="مقبولة">مقبولة معتمدة ✓</option>
                <option value="مرفوضة">مرفوضة ❌</option>
              </select>
            </div>

            {result === 'مرفوضة' && (
              <div>
                <label className="text-xs font-bold text-[#A03A2E] block mb-1">مهلة عينة بديلة (يوم)</label>
                <input
                  type="number"
                  value={altSampleDays}
                  onChange={(e) => setAltSampleDays(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-[#A03A2E] rounded-xl bg-[#F2DAD4]"
                />
              </div>
            )}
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
              <Save className="w-4 h-4" /> حفظ محضر العينة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
