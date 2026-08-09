import React from 'react';
import { SampleReport, Supplier, PurchaseOrder } from '../types';
import { fmtDate } from '../utils/formatters';
import { Plus, CheckSquare, CheckCircle2, XCircle } from 'lucide-react';

interface SamplesViewProps {
  samples: SampleReport[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onCreateSample: () => void;
  onEditSample: (sample: SampleReport) => void;
}

export const SamplesView: React.FC<SamplesViewProps> = ({
  samples,
  suppliers,
  pos,
  onCreateSample,
  onEditSample
}) => {
  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير محدد';
  const getPONumber = (id: string) => pos.find(p => p.id === id)?.poNumber || '—';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#2E4057] text-white px-2.5 py-0.5 rounded-md font-cairo text-xs font-bold">المرحلة 2/5</span>
            <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">اعتماد العين الفنية والعينات</h2>
          </div>
          <p className="text-xs text-[#5B4E3E] mt-0.5">فحص يدوي لنموذج النول/العينة للتحقق من جودة الغزل وثبات الصبغات وكثافة العُقد</p>
        </div>
        <button
          onClick={onCreateSample}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> محضر اعتماد عينة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {samples.map(s => (
          <div key={s.id} className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-cairo font-bold text-sm text-[#1E2C3D] flex items-center gap-1">
                  <CheckSquare className="w-4 h-4 text-[#B4832C]" /> {s.saNumber}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 ${
                  s.result === 'مقبولة' ? 'bg-[#DEE6D6] text-[#3E4E32]' : 'bg-[#F2DAD4] text-[#A03A2E]'
                }`}>
                  {s.result === 'مقبولة' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {s.result}
                </span>
              </div>

              <div className="text-xs space-y-1.5 text-[#5B4E3E] font-cairo mb-3">
                <p>أمر التوريد: <b>{getPONumber(s.poId)}</b></p>
                <p>المورد: <b>{getSupplierName(s.supplierId)}</b></p>
                <p>التاريخ: {fmtDate(s.date)}</p>
                <p>كود التصميم: <b>{s.designCode}</b></p>
              </div>

              <div className="bg-[#F4ECDA] p-2.5 rounded-xl text-xs space-y-1 border border-[#E6DAB9] font-cairo">
                <p className="font-bold text-[#1E2C3D]">مواصفات الفحص الفني:</p>
                <p>• المقاس: {s.size}</p>
                <p>• الخامة: {s.material}</p>
                <p>• كثافة العُقد: {s.knotDensity}</p>
                <p>• درجة الألوان: {s.colorGrade}</p>
              </div>

              {s.result === 'مرفوضة' && s.altSampleDays && (
                <p className="mt-2 text-xs font-bold text-[#A03A2E] bg-[#F2DAD4] p-2 rounded-lg font-cairo">
                  ⚠️ مهلة تقديم عينة بديلة: {s.altSampleDays} أيام
                </p>
              )}
            </div>

            <button
              onClick={() => onEditSample(s)}
              className="mt-4 w-full bg-[#2E4057] hover:bg-[#1E2C3D] text-white py-1.5 rounded-xl text-xs font-bold transition-colors"
            >
              عرض / تعديل المحضر
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
