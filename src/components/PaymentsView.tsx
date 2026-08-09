import React from 'react';
import { Payment, Supplier, PurchaseOrder } from '../types';
import { fmtMoney, fmtDate, poTotalValue } from '../utils/formatters';
import { CreditCard, CheckCircle2, Clock } from 'lucide-react';

interface PaymentsViewProps {
  payments: Payment[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onPayInstallment: (paymentId: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  payments,
  suppliers,
  pos,
  onPayInstallment
}) => {
  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير محدد';
  const getPO = (poId: string) => pos.find(p => p.id === poId);

  const totalPaid = payments.filter(p => p.status === 'مدفوع').reduce((s, p) => s + p.amount, 0);
  const totalDue = payments.filter(p => p.status === 'مستحق').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#2E4057] text-white px-2.5 py-0.5 rounded-md font-cairo text-xs font-bold">المرحلة 5/5</span>
            <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">جدول التصفية والمدفوعات المالية</h2>
          </div>
          <p className="text-xs text-[#5B4E3E] mt-0.5">آلية السداد التعاقدية الثلاثية: 30% دفعة مقدمة، 50% دفعة تصفية مبيعات خلال 90 يوماً، و20% دفعة ضمان الجودة</p>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-[#DEE6D6] text-[#3E4E32] rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-[#5B4E3E] font-medium block">إجمالي المسدد للموردين</span>
            <span className="text-xl font-extrabold font-cairo text-[#3E4E32]">{fmtMoney(totalPaid)}</span>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-[#F1E2C2] text-[#7A5A16] rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-[#5B4E3E] font-medium block">إجمالي المستحق للتصفية</span>
            <span className="text-xl font-extrabold font-cairo text-[#7A5A16]">{fmtMoney(totalDue)}</span>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-[#DCE3EA] text-[#1E2C3D] rounded-xl">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-[#5B4E3E] font-medium block">عدد الأقساط المستحقة</span>
            <span className="text-xl font-extrabold font-cairo text-[#1E2C3D]">
              {payments.filter(p => p.status === 'مستحق').length} قسط
            </span>
          </div>
        </div>
      </div>

      {/* Contract Terms Box */}
      <div className="bg-[#F4ECDA] border border-[#D9C9A6] p-4 rounded-2xl text-xs space-y-1.5 leading-relaxed text-[#5B4E3E]">
        <h4 className="font-bold text-[#1E2C3D] flex items-center gap-1.5 text-sm">
          📜 قواعد التصفية المالية والمدفوعات (البند السادس):
        </h4>
        <p>
          1. <b>الدفعة الأولى (30% دفعة مقدمة):</b> تُصرف فور تعميد أمر التوريد وقبول عرض السعر لبدء إنتاج الورشة.
        </p>
        <p>
          2. <b>الدفعة الثانية (50% دفعة تصفية المبيعات):</b> تُحسب بناءً على القطع المباعة فعلياً خلال مهلة الـ 90 يوماً من تاريخ ورود البضاعة للمخزن.
        </p>
        <p>
          3. <b>الدفعة الثالثة (20% دفعة ضمان الجودة):</b> تُصرف بعد 30 يوماً من إتمام التسوية والتصفية النهائية للطلبية.
        </p>
      </div>

      {/* Payments Table */}
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#EADFC4] text-[#5B4E3E] font-bold border-b border-[#D9C9A6]">
              <tr>
                <th className="p-3">أمر التوريد</th>
                <th className="p-3">المورد والورشة</th>
                <th className="p-3">نوع الدفعة المستحقة</th>
                <th className="p-3">النسبة (%)</th>
                <th className="p-3">المبلغ المستحق</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">تاريخ السداد</th>
                <th className="p-3 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DAB9]">
              {payments.map(p => {
                const po = getPO(p.poId);
                const supplierName = po ? getSupplierName(po.supplierId) : '—';

                return (
                  <tr key={p.id} className="hover:bg-[#F4ECDA]/40 transition-colors font-cairo">
                    <td className="p-3 font-bold text-[#1E2C3D]">
                      {po?.poNumber || '—'}
                    </td>
                    <td className="p-3 text-[#241C15]">
                      {supplierName}
                    </td>
                    <td className="p-3 font-bold text-[#1E2C3D]">
                      {p.type}
                    </td>
                    <td className="p-3 font-bold">
                      {p.pct}%
                    </td>
                    <td className="p-3 font-extrabold text-[#A8452B]">
                      {fmtMoney(p.amount)}
                    </td>
                    <td className="p-3 font-bold">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs inline-flex items-center gap-1 ${
                        p.status === 'مدفوع' ? 'bg-[#DEE6D6] text-[#3E4E32]' : 'bg-[#F1E2C2] text-[#7A5A16]'
                      }`}>
                        {p.status === 'مدفوع' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3">
                      {p.paidDate ? fmtDate(p.paidDate) : '—'}
                    </td>
                    <td className="p-3 text-center">
                      {p.status !== 'مدفوع' ? (
                        <button
                          onClick={() => onPayInstallment(p.id)}
                          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-3 py-1 rounded-lg text-xs font-bold transition-all shadow-xs"
                        >
                          تسجيل السداد
                        </button>
                      ) : (
                        <span className="text-[#3E4E32] font-bold text-xs">تم السداد ✓</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
