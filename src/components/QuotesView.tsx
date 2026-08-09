import React from 'react';
import { Quote, Supplier, PurchaseOrder } from '../types';
import { fmtMoney, fmtDate } from '../utils/formatters';
import { Plus, DollarSign, CheckCircle2, Clock, XCircle } from 'lucide-react';

interface QuotesViewProps {
  quotes: Quote[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onCreateQuote: () => void;
  onEditQuote: (quote: Quote) => void;
}

export const QuotesView: React.FC<QuotesViewProps> = ({
  quotes,
  suppliers,
  pos,
  onCreateQuote,
  onEditQuote
}) => {
  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير محدد';
  const getPONumber = (id?: string) => pos.find(p => p.id === id)?.poNumber || '—';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#2E4057] text-white px-2.5 py-0.5 rounded-md font-cairo text-xs font-bold">المرحلة 1/5</span>
            <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">عروض الأسعار من الموردين</h2>
          </div>
          <p className="text-xs text-[#5B4E3E] mt-0.5">تقديم وتوثيق واعتماد عرض السعر المالي والفني الأولي لكل طلبية</p>
        </div>
        <button
          onClick={onCreateQuote}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> عرض سعر جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quotes.map(q => {
          const totalVal = q.items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0);
          return (
            <div key={q.id} className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-cairo font-bold text-sm text-[#1E2C3D] flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-[#B4832C]" /> {q.quoteNumber}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 ${
                    q.status === 'معتمد' ? 'bg-[#DEE6D6] text-[#3E4E32]' :
                    q.status === 'مرفوض' ? 'bg-[#F2DAD4] text-[#A03A2E]' :
                    'bg-[#F1E2C2] text-[#7A5A16]'
                  }`}>
                    {q.status === 'معتمد' ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                     q.status === 'مرفوض' ? <XCircle className="w-3.5 h-3.5" /> :
                     <Clock className="w-3.5 h-3.5" />}
                    {q.status}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-[#5B4E3E] font-cairo mb-3">
                  <p>المورد: <b>{getSupplierName(q.supplierId)}</b></p>
                  <p>أمر التوريد المرتبط: <b>{getPONumber(q.poId)}</b></p>
                  <p>التاريخ: {fmtDate(q.date)}</p>
                </div>

                <div className="border-t border-[#E6DAB9] pt-2 space-y-1">
                  <p className="text-[11px] font-bold text-[#1E2C3D] mb-1">تفاصيل الأصناف:</p>
                  {q.items.map((it, idx) => (
                    <div key={idx} className="text-[11px] text-[#5B4E3E] flex justify-between font-cairo">
                      <span>{it.desc} ({it.qty} قطعة)</span>
                      <span className="font-bold">{fmtMoney(it.qty * it.unitPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#D9C9A6] pt-3 mt-3 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#8A7A63] block">الإجمالي:</span>
                  <span className="text-sm font-extrabold font-cairo text-[#A8452B]">{fmtMoney(totalVal)}</span>
                </div>
                <button
                  onClick={() => onEditQuote(q)}
                  className="bg-[#2E4057] hover:bg-[#1E2C3D] text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                >
                  تعديل / عرض
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
