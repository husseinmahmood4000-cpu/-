import React from 'react';
import { PurchaseOrder, Quote, SampleReport, InspectionReport, GRN, Payment } from '../types';
import { fmtMoney, fmtDate, poTotalValue } from '../utils/formatters';
import { CheckCircle2, AlertCircle, Clock, ArrowLeft, FileText, CheckSquare, ClipboardCheck, Warehouse, CreditCard } from 'lucide-react';

interface POCardsViewProps {
  po: PurchaseOrder;
  quote?: Quote;
  sample?: SampleReport;
  inspections: InspectionReport[];
  grns: GRN[];
  payments: Payment[];
  onCreateQuote: () => void;
  onCreateSample: () => void;
  onCreateInspection: () => void;
  onCreateGRN: () => void;
  onPayInstallment: (paymentId: string) => void;
}

export const POCardsView: React.FC<POCardsViewProps> = ({
  po,
  quote,
  sample,
  inspections,
  grns,
  payments,
  onCreateQuote,
  onCreateSample,
  onCreateInspection,
  onCreateGRN,
  onPayInstallment
}) => {
  const totalVal = poTotalValue(po);

  // Cards statuses logic
  const isQuoteDone = !!quote && quote.status === 'معتمد';
  const isSampleDone = !!sample && sample.result === 'مقبولة';
  const isInspDone = inspections.length > 0 && inspections.some(i => i.acceptedPieces > 0);
  const isGRNDone = grns.length > 0 && grns.some(g => g.pieces.length > 0);
  const isPaymentDone = payments.length > 0 && payments.every(p => p.status === 'مدفوع');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#D9C9A6] pb-3">
        <div>
          <h3 className="text-base font-bold text-[#1E2C3D] font-almarai">
            بطاقات مراحل ومستندات أمر التوريد ({po.poNumber})
          </h3>
          <p className="text-xs text-[#5B4E3E]">
            البطاقات الخمس لمتابعة وتفعيل كل مرحلة بضغطة زر
          </p>
        </div>
        <span className="font-cairo text-xs font-bold bg-[#2E4057] text-white px-3 py-1 rounded-full">
          إجمالي الأمر: {fmtMoney(totalVal)}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {/* CARD 1: 1/5 عرض السعر */}
        <div className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
          isQuoteDone ? 'bg-[#DEE6D6]/40 border-[#5F7350]' : quote ? 'bg-[#F1E2C2]/40 border-[#B4832C]' : 'bg-[#FFFDF7] border-[#D9C9A6]'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-cairo bg-[#2E4057] text-white px-2 py-0.5 rounded-md">
                1/5
              </span>
              {isQuoteDone ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#3E4E32]">
                  <CheckCircle2 className="w-4 h-4 text-[#5F7350]" /> معتمد ✓
                </span>
              ) : quote ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#7A5A16]">
                  <Clock className="w-4 h-4 text-[#B4832C]" /> قيد الاعتماد
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-[#8A7A63]">
                  <AlertCircle className="w-4 h-4" /> مطلوب
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-[#1E2C3D] font-almarai flex items-center gap-1.5 mb-1">
              <FileText className="w-3.5 h-3.5 text-[#B4832C]" /> عرض السعر
            </h4>
            {quote ? (
              <div className="text-[11px] text-[#5B4E3E] space-y-0.5 font-cairo">
                <p>رقم العرض: <b>{quote.quoteNumber}</b></p>
                <p>التاريخ: {fmtDate(quote.date)}</p>
              </div>
            ) : (
              <p className="text-[11px] text-[#8A7A63] leading-tight">
                تقديم وتوثيق أسعار الغزل والنول ومقاسات السجاد.
              </p>
            )}
          </div>
          <button
            onClick={onCreateQuote}
            className={`mt-3 w-full py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              quote ? 'bg-[#2E4057] text-white hover:bg-[#1E2C3D]' : 'bg-[#A8452B] text-white hover:bg-[#832F1B]'
            }`}
          >
            {quote ? 'عرض التفاصيل' : 'إنشاء عرض سعر'} <ArrowLeft className="w-3 h-3" />
          </button>
        </div>

        {/* CARD 2: 2/5 اعتماد العين الفنية (العينة) */}
        <div className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
          isSampleDone ? 'bg-[#DEE6D6]/40 border-[#5F7350]' : sample ? 'bg-[#F2DAD4]/40 border-[#A03A2E]' : 'bg-[#FFFDF7] border-[#D9C9A6]'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-cairo bg-[#2E4057] text-white px-2 py-0.5 rounded-md">
                2/5
              </span>
              {isSampleDone ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#3E4E32]">
                  <CheckCircle2 className="w-4 h-4 text-[#5F7350]" /> معتمدة ✓
                </span>
              ) : sample ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#A03A2E]">
                  <AlertCircle className="w-4 h-4 text-[#A03A2E]" /> مرفوضة
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-[#8A7A63]">
                  <Clock className="w-4 h-4" /> مطلوب
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-[#1E2C3D] font-almarai flex items-center gap-1.5 mb-1">
              <CheckSquare className="w-3.5 h-3.5 text-[#B4832C]" /> اعتماد العينة الفنية
            </h4>
            {sample ? (
              <div className="text-[11px] text-[#5B4E3E] space-y-0.5 font-cairo">
                <p>محضر: <b>{sample.saNumber}</b></p>
                <p>العُقد: {sample.knotDensity}</p>
              </div>
            ) : (
              <p className="text-[11px] text-[#8A7A63] leading-tight">
                فحص يدوي للغزل والعُقد وتجربة ثبات الصبغات.
              </p>
            )}
          </div>
          <button
            onClick={onCreateSample}
            className={`mt-3 w-full py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              sample ? 'bg-[#2E4057] text-white hover:bg-[#1E2C3D]' : 'bg-[#A8452B] text-white hover:bg-[#832F1B]'
            }`}
          >
            {sample ? 'عرض محضر العينة' : 'اعتماد العينة'} <ArrowLeft className="w-3 h-3" />
          </button>
        </div>

        {/* CARD 3: 3/5 الفحص والفرز */}
        <div className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
          isInspDone ? 'bg-[#DEE6D6]/40 border-[#5F7350]' : inspections.length > 0 ? 'bg-[#F1E2C2]/40 border-[#B4832C]' : 'bg-[#FFFDF7] border-[#D9C9A6]'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-cairo bg-[#2E4057] text-white px-2 py-0.5 rounded-md">
                3/5
              </span>
              {isInspDone ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#3E4E32]">
                  <CheckCircle2 className="w-4 h-4 text-[#5F7350]" /> تم الفحص ✓
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-[#8A7A63]">
                  <Clock className="w-4 h-4" /> مطلوب
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-[#1E2C3D] font-almarai flex items-center gap-1.5 mb-1">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#B4832C]" /> الفحص والفرز
            </h4>
            {inspections.length > 0 ? (
              <div className="text-[11px] text-[#5B4E3E] space-y-0.5 font-cairo">
                <p>عدد المحاضر: <b>{inspections.length}</b></p>
                <p>المقبول: {inspections.reduce((s, i) => s + i.acceptedPieces, 0)} قطعة</p>
              </div>
            ) : (
              <p className="text-[11px] text-[#8A7A63] leading-tight">
                معاينة الشحنة وتحديد المقبولة والمرفوضة ودواعي الرفض.
              </p>
            )}
          </div>
          <button
            onClick={onCreateInspection}
            className="mt-3 w-full py-1.5 px-2 rounded-lg text-xs font-bold bg-[#A8452B] text-white hover:bg-[#832F1B] flex items-center justify-center gap-1 transition-all"
          >
            + محضر فحص فرز <ArrowLeft className="w-3 h-3" />
          </button>
        </div>

        {/* CARD 4: 4/5 الاستلام بالمخازن */}
        <div className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
          isGRNDone ? 'bg-[#DEE6D6]/40 border-[#5F7350]' : grns.length > 0 ? 'bg-[#F1E2C2]/40 border-[#B4832C]' : 'bg-[#FFFDF7] border-[#D9C9A6]'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-cairo bg-[#2E4057] text-white px-2 py-0.5 rounded-md">
                4/5
              </span>
              {isGRNDone ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#3E4E32]">
                  <CheckCircle2 className="w-4 h-4 text-[#5F7350]" /> بالمخزن ✓
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-[#8A7A63]">
                  <Clock className="w-4 h-4" /> مطلوب
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-[#1E2C3D] font-almarai flex items-center gap-1.5 mb-1">
              <Warehouse className="w-3.5 h-3.5 text-[#B4832C]" /> الاستلام بالمخازن
            </h4>
            {grns.length > 0 ? (
              <div className="text-[11px] text-[#5B4E3E] space-y-0.5 font-cairo">
                <p>عدد الأذونات: <b>{grns.length}</b></p>
                <p>قطع تحت التصريف: {grns.reduce((s, g) => s + g.pieces.filter(p => p.status === 'تحت التجربة والتصريف').length, 0)}</p>
              </div>
            ) : (
              <p className="text-[11px] text-[#8A7A63] leading-tight">
                تسجيل القطع بالمخزن تحت التجربة والتصريف (90 يوماً).
              </p>
            )}
          </div>
          <button
            onClick={onCreateGRN}
            className="mt-3 w-full py-1.5 px-2 rounded-lg text-xs font-bold bg-[#A8452B] text-white hover:bg-[#832F1B] flex items-center justify-center gap-1 transition-all"
          >
            + إذن استلام مخزني <ArrowLeft className="w-3 h-3" />
          </button>
        </div>

        {/* CARD 5: 5/5 التصفية والمدفوعات */}
        <div className={`rounded-xl border p-3.5 transition-all flex flex-col justify-between ${
          isPaymentDone ? 'bg-[#DEE6D6]/40 border-[#5F7350]' : 'bg-[#FFFDF7] border-[#D9C9A6]'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-cairo bg-[#2E4057] text-white px-2 py-0.5 rounded-md">
                5/5
              </span>
              {isPaymentDone ? (
                <span className="flex items-center gap-1 text-xs font-bold text-[#3E4E32]">
                  <CheckCircle2 className="w-4 h-4 text-[#5F7350]" /> تم السداد بالكامل ✓
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-bold text-[#7A5A16]">
                  <Clock className="w-4 h-4 text-[#B4832C]" /> جاري التسوية
                </span>
              )}
            </div>
            <h4 className="text-xs font-bold text-[#1E2C3D] font-almarai flex items-center gap-1.5 mb-1">
              <CreditCard className="w-3.5 h-3.5 text-[#B4832C]" /> التصفية والمدفوعات
            </h4>
            <div className="text-[11px] text-[#5B4E3E] space-y-1 font-cairo">
              {payments.map(p => (
                <div key={p.id} className="flex items-center justify-between text-[10px] border-b border-[#E6DAB9]/60 pb-0.5">
                  <span className="truncate">{p.type.split(' ')[0]}</span>
                  <div className="flex items-center gap-1">
                    <span className="font-bold">{fmtMoney(p.amount)}</span>
                    {p.status === 'مدفوع' ? (
                      <span className="text-[#3E4E32] font-bold">✓</span>
                    ) : (
                      <button 
                        onClick={() => onPayInstallment(p.id)}
                        className="text-[9px] bg-[#A8452B] text-white px-1 py-0.5 rounded font-bold hover:bg-[#832F1B]"
                      >
                        سداد
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
