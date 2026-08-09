import React, { useState } from 'react';
import { Supplier } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Save } from 'lucide-react';

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  supplier?: Supplier | null;
  onSave: (supplier: Supplier) => void;
}

export const SupplierFormModal: React.FC<SupplierFormModalProps> = ({
  isOpen,
  onClose,
  supplier,
  onSave
}) => {
  const [code, setCode] = useState(supplier?.code || `SUP-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState(supplier?.name || '');
  const [regId, setRegId] = useState(supplier?.regId || '');
  const [workshop, setWorkshop] = useState(supplier?.workshop || '');
  const [phone, setPhone] = useState(supplier?.phone || '');
  const [carpetTypesStr, setCarpetTypesStr] = useState(supplier?.carpetTypes ? supplier.carpetTypes.join(', ') : 'حرير طبيعي, صوف ممتاز');
  const [notes, setNotes] = useState(supplier?.notes || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newSupplier: Supplier = {
      id: supplier?.id || `sup-${Date.now()}`,
      code,
      name,
      regId,
      workshop,
      phone,
      carpetTypes: carpetTypesStr.split(',').map(s => s.trim()).filter(Boolean),
      rating: supplier?.rating || 5.0,
      notes,
      createdAt: supplier?.createdAt || todayStr()
    };

    onSave(newSupplier);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden font-cairo">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {supplier ? 'تعديل بيانات المورد / الورشة' : 'تسجيل مورد / ورشة سجاد جديدة'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">اسم المورد / الورشة *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ورشة أسطى..."
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">كود المورد</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">مقر الورشة / المحافظة</label>
              <input
                type="text"
                value={workshop}
                onChange={(e) => setWorkshop(e.target.value)}
                placeholder="الحرانية - الجيزة"
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم الهاتف</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم السجل التجاري / البطاقة الشخصية</label>
            <input
              type="text"
              value={regId}
              onChange={(e) => setRegId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#5B4E3E] block mb-1">أنواع وخامات السجاد المصنعة (مفصولة بفواصل)</label>
            <input
              type="text"
              value={carpetTypesStr}
              onChange={(e) => setCarpetTypesStr(e.target.value)}
              placeholder="حرير طبيعي, صوف, كليم يدوي"
              className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#5B4E3E] block mb-1">ملاحظات وقدرات النول</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
            />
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
              <Save className="w-4 h-4" /> حفظ بيانات المورد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
