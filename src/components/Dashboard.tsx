import React from 'react';
import { PurchaseOrder, Supplier, GRN, Payment } from '../types';
import { fmtMoney, fmtDate, poTotalValue, calculateDelayPenalty, getConsignmentDaysRemaining, STAGES } from '../utils/formatters';
import { FileText, Warehouse, CheckCircle2, CreditCard, AlertTriangle, Clock, ArrowLeft, Plus } from 'lucide-react';

interface DashboardProps {
  pos: PurchaseOrder[];
  suppliers: Supplier[];
  grns: GRN[];
  payments: Payment[];
  onOpenPODetail: (poId: string) => void;
  onCreatePO: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  pos,
  suppliers,
  grns,
  payments,
  onOpenPODetail,
  onCreatePO
}) => {
  const activePOs = pos.filter(p => p.status !== 'مكتمل ومُصفى' && p.status !== 'ملغى');
  
  // Total trial consignment pieces (تحت التجربة والتصريف 90 يوم)
  const allPieces = grns.flatMap(g => g.pieces.map(p => ({ ...p, grnDate: g.date })));
  const trialPieces = allPieces.filter(p => p.status === 'تحت التجربة والتصريف');
  const soldPieces = allPieces.filter(p => p.status === 'تم البيع');

  // Nearing 90-day deadline (< 15 days remaining)
  const nearingDeadline = trialPieces.filter(p => getConsignmentDaysRemaining(p.receivedDate || p.grnDate) <= 15);

  // Financials
  const duePayments = payments.filter(p => p.status === 'مستحق');
  const totalDueAmount = duePayments.reduce((s, p) => s + p.amount, 0);

  // Delayed POs
  const delayedPOs = pos.filter(p => calculateDelayPenalty(p).daysLate > 0);

  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير معروف';

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Add */}
      <div className="bg-gradient-to-r from-[#1E2C3D] to-[#2E4057] rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-[#F1E2C2] font-cairo text-xs font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-[#B4832C]" />
            منظومة إدارة التوريد الخماسية
          </div>
          <h2 className="text-2xl font-extrabold font-almarai mb-1">
            لوحة قيادة دورة توريد السجاد اليدوي
          </h2>
          <p className="text-xs text-[#C9BFA8] max-w-xl">
            متابعة دقيقة لكل أمر توريد عبر المراحل الخمس (عرض السعر 1/5، اعتماد العينة 2/5، الفحص والفرز 3/5، الاستلام بالمخازن 4/5، والتصفية والمدفوعات 5/5)
          </p>
        </div>
        <button
          onClick={onCreatePO}
          className="relative z-10 self-start md:self-auto bg-[#A8452B] hover:bg-[#832F1B] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" /> أمر توريد جديد
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 bg-[#DCE3EA] text-[#1E2C3D] rounded-lg">
              <FileText className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#8A7A63] font-cairo">نشط</span>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-cairo text-[#1E2C3D]">
              {activePOs.length}
            </div>
            <div className="text-xs text-[#5B4E3E] font-medium mt-0.5">
              أوامر توريد قيد التنفيذ
            </div>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 bg-[#F1E2C2] text-[#7A5A16] rounded-lg">
              <Warehouse className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#7A5A16] font-cairo">90 يوماً</span>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-cairo text-[#7A5A16]">
              {trialPieces.length}
            </div>
            <div className="text-xs text-[#5B4E3E] font-medium mt-0.5">
              قطع تحت التجربة والتصريف
            </div>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 bg-[#DEE6D6] text-[#3E4E32] rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#3E4E32] font-cairo">مباع</span>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-cairo text-[#3E4E32]">
              {soldPieces.length}
            </div>
            <div className="text-xs text-[#5B4E3E] font-medium mt-0.5">
              قطع تم بيعها وتصفيتها
            </div>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 bg-[#F1DDD3] text-[#832F1B] rounded-lg">
              <CreditCard className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#832F1B] font-cairo">مستحق</span>
          </div>
          <div>
            <div className="text-lg font-extrabold font-cairo text-[#A8452B]">
              {fmtMoney(totalDueAmount)}
            </div>
            <div className="text-xs text-[#5B4E3E] font-medium mt-0.5">
              مستحقات معلقة للموردين
            </div>
          </div>
        </div>

        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 bg-[#F2DAD4] text-[#A03A2E] rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#A03A2E] font-cairo">تأخير</span>
          </div>
          <div>
            <div className="text-2xl font-extrabold font-cairo text-[#A03A2E]">
              {delayedPOs.length}
            </div>
            <div className="text-xs text-[#5B4E3E] font-medium mt-0.5">
              أوامر بها تأخير زمني
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Purchase Orders Table with Indicator Column */}
        <div className="lg:col-span-2 bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#1E2C3D] font-almarai">
                جدول أوامر التوريد ومؤشر المراحل الخمس
              </h3>
              <p className="text-xs text-[#8A7A63]">
                عرض مباشر لمرحلة كل أمر توريد بالرمز التتابعي
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#EADFC4] text-[#5B4E3E] font-bold border-b border-[#D9C9A6]">
                <tr>
                  <th className="p-2.5">رقم الأمر</th>
                  <th className="p-2.5">المورد والورشة</th>
                  <th className="p-2.5 text-center">مرحلة أمر التوريد (Indicator)</th>
                  <th className="p-2.5">موعد التسليم</th>
                  <th className="p-2.5">الإجمالي</th>
                  <th className="p-2.5 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DAB9]">
                {activePOs.length > 0 ? (
                  activePOs.map((po) => {
                    const stage = STAGES.find(s => s.number === po.currentStage);
                    const totalVal = poTotalValue(po);
                    const penalty = calculateDelayPenalty(po);

                    return (
                      <tr key={po.id} className="hover:bg-[#F4ECDA]/50 transition-colors">
                        <td className="p-2.5 font-bold font-cairo text-[#1E2C3D]">
                          {po.poNumber}
                        </td>
                        <td className="p-2.5 text-[#241C15]">
                          {getSupplierName(po.supplierId)}
                        </td>

                        {/* Dedicated Indicator Column showing exact stage code (e.g., 1/5, 2/5, 3/5, 4/5, 5/5) */}
                        <td className="p-2.5 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold font-cairo shadow-xs ${
                            po.currentStage === 1 ? 'bg-[#DCE3EA] text-[#1E2C3D]' :
                            po.currentStage === 2 ? 'bg-[#F1E2C2] text-[#7A5A16]' :
                            po.currentStage === 3 ? 'bg-[#F1DDD3] text-[#832F1B]' :
                            po.currentStage === 4 ? 'bg-[#DEE6D6] text-[#3E4E32]' :
                            'bg-[#2E4057] text-white'
                          }`}>
                            <span className="font-extrabold">{stage?.code}</span>
                            <span>{stage?.label}</span>
                          </span>
                        </td>

                        <td className="p-2.5 font-cairo text-[#5B4E3E]">
                          {fmtDate(po.finalDeliveryDate)}
                          {penalty.daysLate > 0 && (
                            <span className="block text-[10px] text-[#A03A2E] font-bold">
                              تأخير {penalty.daysLate} يوم ({penalty.penaltyPct}%)
                            </span>
                          )}
                        </td>

                        <td className="p-2.5 font-bold font-cairo text-[#1E2C3D]">
                          {fmtMoney(totalVal)}
                        </td>

                        <td className="p-2.5 text-center">
                          <button
                            onClick={() => onOpenPODetail(po.id)}
                            className="bg-[#2E4057] hover:bg-[#1E2C3D] text-white px-3 py-1 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                          >
                            فتح التفاصيل <ArrowLeft className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center p-8 text-[#8A7A63]">
                      لا توجد أوامر توريد نشطة حالياً.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Consignment 90-Day Timer Warnings & Contractual Notes */}
        <div className="space-y-4">
          <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-[#1E2C3D] font-almarai flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#B4832C]" />
              قطع تقترب من انتهاء مهلة التصريف (90 يوماً)
            </h3>

            {nearingDeadline.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto pl-1">
                {nearingDeadline.map((piece) => {
                  const rem = getConsignmentDaysRemaining(piece.receivedDate);
                  return (
                    <div key={piece.id} className="p-2.5 rounded-xl bg-[#F1E2C2]/50 border border-[#B4832C]/30 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold font-cairo text-[#1E2C3D] block">{piece.code}</span>
                        <span className="text-[11px] text-[#5B4E3E]">{piece.designCode} ({piece.size})</span>
                      </div>
                      <span className={`px-2 py-1 rounded-md font-cairo font-bold text-xs ${
                        rem <= 5 ? 'bg-[#A03A2E] text-white' : 'bg-[#B4832C] text-white'
                      }`}>
                        متبقي {rem} يوم
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#8A7A63] py-4 text-center">
                جميع القطع المسجلة ضمن الفترة الزمانية الآمنة للتصريف.
              </p>
            )}
          </div>

          <div className="bg-[#F1E2C2] border border-[#DDC48A] text-[#6E4F14] p-4 rounded-2xl text-xs space-y-1.5 leading-relaxed">
            <h4 className="font-bold flex items-center gap-1.5 text-sm">
              📌 تنبيه البند الخامس والسادس من العقد:
            </h4>
            <p>
              • <b>البند الخامس:</b> تسليم البضاعة للمخزن لا يُعد استلاماً نهائياً وإنما تحت التجربة والتصريف لمدة 90 يوماً، ويحق للطرف الأول إعادة أية قطعة لم تُبَع.
            </p>
            <p>
              • <b>البند السادس:</b> صرف الدفعات يكون بنسبة 30% دفعة مقدمة، 50% دفعة تصفية مبيعات بعد 90 يوماً، و20% دفعة ضمان الجودة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
