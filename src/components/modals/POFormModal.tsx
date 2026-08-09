import React, { useState } from 'react';
import { PurchaseOrder, Supplier, POItem, StageNumber } from '../../types';
import { todayStr } from '../../utils/formatters';
import { X, Plus, Trash2, Save } from 'lucide-react';

interface POFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  po?: PurchaseOrder | null;
  suppliers: Supplier[];
  onSave: (po: PurchaseOrder) => void;
}

export const POFormModal: React.FC<POFormModalProps> = ({
  isOpen,
  onClose,
  po,
  suppliers,
  onSave
}) => {
  const [poNumber, setPoNumber] = useState(po?.poNumber || `PO-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [supplierId, setSupplierId] = useState(po?.supplierId || suppliers[0]?.id || '');
  const [issueDate, setIssueDate] = useState(po?.issueDate || todayStr());
  const [startDate, setStartDate] = useState(po?.startDate || todayStr());
  const [finalDeliveryDate, setFinalDeliveryDate] = useState(po?.finalDeliveryDate || '');
  const [deliveryLocation, setDeliveryLocation] = useState(po?.deliveryLocation || 'مخزن اكتوبر الرئيسي');
  const [currentStage, setCurrentStage] = useState<StageNumber>(po?.currentStage || 1);
  const [status, setStatus] = useState<PurchaseOrder['status']>(po?.status || 'مسودة');
  const [notes, setNotes] = useState(po?.notes || '');

  const [items, setItems] = useState<POItem[]>(po?.items?.length ? po.items : [
    {
      id: `poi-${Date.now()}`,
      designCode: 'QUM-ROYAL-99',
      pieceType: 'سجادة حرير فاخرة',
      size: '200 × 300 سم',
      material: '100% حرير طبيعي ممتاز',
      colorPattern: 'ميدالية كاشان كحلي وذهبي',
      qty: 5,
      unitPrice: 40000
    }
  ]);

  if (!isOpen) return null;

  const addItem = () => {
    setItems([
      ...items,
      {
        id: `poi-${Date.now()}`,
        designCode: '',
        pieceType: 'سجادة صوف تراثية',
        size: '200 × 300 سم',
        material: 'صوف مطروحي غزلي يدوي',
        colorPattern: '',
        qty: 1,
        unitPrice: 15000
      }
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof POItem, value: any) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !finalDeliveryDate) {
      alert('برجاء اختيار المورد وتحديد الموعد النهائي للتسليم');
      return;
    }

    const newPO: PurchaseOrder = {
      id: po?.id || `po-${Date.now()}`,
      poNumber,
      supplierId,
      issueDate,
      startDate,
      finalDeliveryDate,
      deliveryLocation,
      items,
      status,
      currentStage,
      notes,
      createdAt: po?.createdAt || todayStr()
    };

    onSave(newPO);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden font-cairo my-8">
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <h3 className="font-bold text-base font-almarai">
            {po ? 'تعديل أمر التوريد' : 'إصدار أمر توريد سجّاد يدوي جديد'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">رقم أمر التوريد *</label>
              <input
                type="text"
                required
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">المورد والورشة المتعاقد معها *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.workshop})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ الإصدار</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">تاريخ بدء النول</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">الموعد النهائي للتسليم *</label>
              <input
                type="date"
                required
                value={finalDeliveryDate}
                onChange={(e) => setFinalDeliveryDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">مرحلة أمر التوريد الحالية (Stage Indicator)</label>
              <select
                value={currentStage}
                onChange={(e) => setCurrentStage(Number(e.target.value) as StageNumber)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7] font-bold text-[#A8452B]"
              >
                <option value={1}>1/5 - عرض السعر (Quote)</option>
                <option value={2}>2/5 - اعتماد العينة الفنية (Sample)</option>
                <option value={3}>3/5 - الفحص والفرز (Inspection)</option>
                <option value={4}>4/5 - الاستلام بالمخازن (GRN)</option>
                <option value={5}>5/5 - تصفية والمدفوعات (Liquidation & Payment)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#5B4E3E] block mb-1">مكان التسليم (المخازن)</label>
              <input
                type="text"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7]"
              />
            </div>
          </div>

          {/* PO Items Editor */}
          <div className="border-t border-[#D9C9A6] pt-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-[#1E2C3D]">بنود وأصناف السجاد اليدوي المطلوبة</h4>
              <button
                type="button"
                onClick={addItem}
                className="text-xs bg-[#2E4057] text-white px-2.5 py-1 rounded-lg font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> إضافة صنف
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="p-3 bg-[#F4ECDA]/60 border border-[#E6DAB9] rounded-xl space-y-2 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="كود التصميم"
                      value={item.designCode}
                      onChange={(e) => updateItem(item.id, 'designCode', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                    <input
                      type="text"
                      placeholder="نوع القطعة (سجادة، تابلوه...)"
                      value={item.pieceType}
                      onChange={(e) => updateItem(item.id, 'pieceType', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                    <input
                      type="text"
                      placeholder="المقاس (سم)"
                      value={item.size}
                      onChange={(e) => updateItem(item.id, 'size', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                    <input
                      type="text"
                      placeholder="نوع الخامة والغزل"
                      value={item.material}
                      onChange={(e) => updateItem(item.id, 'material', e.target.value)}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="النقشة والألوان"
                      value={item.colorPattern}
                      onChange={(e) => updateItem(item.id, 'colorPattern', e.target.value)}
                      className="col-span-2 px-2 py-1 border border-[#D9C9A6] rounded bg-white"
                    />
                    <input
                      type="number"
                      placeholder="الكمية"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                      className="px-2 py-1 border border-[#D9C9A6] rounded bg-white font-bold"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        placeholder="سعر القطعة"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                        className="w-full px-2 py-1 border border-[#D9C9A6] rounded bg-white font-bold text-[#A8452B]"
                      />
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1 text-[#A03A2E] hover:bg-[#F2DAD4] rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#5B4E3E] block mb-1">ملاحظات إضافية</label>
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
              <Save className="w-4 h-4" /> حفظ أمر التوريد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
