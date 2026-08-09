import React, { useState } from 'react';
import { Quote, Supplier, PurchaseOrder, QuoteItem } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Save, Plus, Trash2 } from 'lucide-react';

interface QuoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote?: Quote | null;
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  defaultPOId?: string;
  onSave: (quote: Quote) => void;
}

export const QuoteFormModal: React.FC<QuoteFormModalProps> = ({
  isOpen,
  onClose,
  quote,
  suppliers,
  pos,
  defaultPOId,
  onSave
}) => {
  const [quoteNumber, setQuoteNumber] = useState(quote?.quoteNumber || `QUO-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [poId, setPoId] = useState(quote?.poId || defaultPOId || pos[0]?.id || '');
  const [supplierId, setSupplierId] = useState(quote?.supplierId || suppliers[0]?.id || '');
  const [date, setDate] = useState(quote?.date || todayStr());
  const [status, setStatus] = useState<Quote['status']>(quote?.status || 'معتمد');
  const [notes, setNotes] = useState(quote?.notes || '');

  const [items, setItems] = useState<QuoteItem[]>(quote?.items?.length ? quote.items : [
    { id: `qi-${Date.now()}`, desc: 'سجادة حرير فاخرة QUM-ROYAL', size: '200 × 300 سم', type: 'حرير طبيعي 80x80 عقدة', qty: 5, unitPrice: 40000 }
  ]);

  if (!isOpen) return null;

  const addItem = () => {
    setItems([...items, { id: `qi-${Date.now()}`, desc: 'سجادة صوف', size: '200 × 300 سم', type: 'صوف مطروحي', qty: 1, unitPrice: 15000 }]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof QuoteItem, value: any) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newQuote: Quote = {
      id: quote?.id || `quo-${Date.now()}`,
      quoteNumber,
      poId,
      supplierId,
      date,
      items,
      status,
      notes
    };
    onSave(newQuote);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden font-cairo">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {quote ? 'تعديل عرض السعر (1/5)' : 'إصدار عرض سعر جديد (1/5)'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم عرض السعر</label>
              <input
                type="text"
                required
                value={quoteNumber}
                onChange={(e) => setQuoteNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">أمر التوريد المرتبط</label>
              <select
                value={poId}
                onChange={(e) => setPoId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              >
                <option value="">— بدون ربط مباشر —</option>
                {pos.map(p => (
                  <option key={p.id} value={p.id}>{p.poNumber}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ العرض</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">حالة العرض</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              >
                <option value="مقدم">مقدم</option>
                <option value="معتمد">معتمد ✓</option>
                <option value="مرفوض">مرفوض</option>
              </select>
            </div>
          </div>

          <div className="border-t border-[#D9C9A6] pt-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-[#1E2C3D]">بنود وأسعار الأصناف</h4>
              <button
                type="button"
                onClick={addItem}
                className="text-xs bg-[#2E4057] text-white px-2.5 py-1 rounded-lg font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة صنف
              </button>
            </div>

            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className="p-2.5 bg-[#F4ECDA]/60 border border-[#E6DAB9] rounded-xl space-y-2 text-xs">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="وصف القطعة"
                      value={item.desc}
                      onChange={(e) => updateItem(item.id, 'desc', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="المقاس"
                      value={item.size}
                      onChange={(e) => updateItem(item.id, 'size', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <input
                      type="number"
                      placeholder="الكمية"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white font-bold"
                    />
                    <input
                      type="number"
                      placeholder="السعر"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white font-bold text-[#A8452B]"
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-1 text-[#A03A2E] hover:bg-[#F2DAD4] rounded w-fit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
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
              <Save className="w-4 h-4" /> حفظ عرض السعر
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
