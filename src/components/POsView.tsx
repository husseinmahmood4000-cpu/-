import React, { useState } from 'react';
import { PurchaseOrder, Supplier, Quote, SampleReport, InspectionReport, GRN, Payment, StageNumber } from '../types';
import { fmtMoney, fmtDate, poTotalValue, calculateDelayPenalty, STAGES } from '../utils/formatters';
import { StageTimeline } from './StageTimeline';
import { POCardsView } from './POCardsView';
import { Plus, Search, Filter, Eye, Edit, Trash2, ArrowRight } from 'lucide-react';

interface POsViewProps {
  pos: PurchaseOrder[];
  suppliers: Supplier[];
  quotes: Quote[];
  samples: SampleReport[];
  inspections: InspectionReport[];
  grns: GRN[];
  payments: Payment[];
  selectedPOId?: string | null;
  onSelectPO: (id: string | null) => void;
  onCreatePO: () => void;
  onEditPO: (po: PurchaseOrder) => void;
  onDeletePO: (id: string) => void;
  onCreateQuote: (poId: string) => void;
  onCreateSample: (poId: string) => void;
  onCreateInspection: (poId: string) => void;
  onCreateGRN: (poId: string) => void;
  onPayInstallment: (paymentId: string) => void;
}

export const POsView: React.FC<POsViewProps> = ({
  pos,
  suppliers,
  quotes,
  samples,
  inspections,
  grns,
  payments,
  selectedPOId,
  onSelectPO,
  onCreatePO,
  onEditPO,
  onDeletePO,
  onCreateQuote,
  onCreateSample,
  onCreateInspection,
  onCreateGRN,
  onPayInstallment
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<number | 'all'>('all');

  const selectedPO = pos.find(p => p.id === selectedPOId);

  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير معروف';

  const filteredPOs = pos.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getSupplierName(po.supplierId).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = selectedStageFilter === 'all' || po.currentStage === selectedStageFilter;
    return matchesSearch && matchesStage;
  });

  // If a specific PO is selected, render its detailed 5-stage card & timeline view
  if (selectedPO) {
    const poQuote = quotes.find(q => q.poId === selectedPO.id);
    const poSample = samples.find(s => s.poId === selectedPO.id);
    const poInspections = inspections.filter(i => i.poId === selectedPO.id);
    const poGRNs = grns.filter(g => g.poId === selectedPO.id);
    const poPayments = payments.filter(p => p.poId === selectedPO.id);
    const penalty = calculateDelayPenalty(selectedPO);
    const totalVal = poTotalValue(selectedPO);

    return (
      <div className="space-y-6">
        {/* Back Button & PO Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSelectPO(null)}
              className="bg-[#2E4057] text-white p-2 rounded-xl hover:bg-[#1E2C3D] transition-colors"
              title="العودة لقائمة أوامر التوريد"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">
                  أمر التوريد {selectedPO.poNumber}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold font-cairo bg-[#F1E2C2] text-[#7A5A16]">
                  {selectedPO.status}
                </span>
              </div>
              <p className="text-xs text-[#5B4E3E] font-cairo">
                المورد: <b>{getSupplierName(selectedPO.supplierId)}</b> · تاريخ الإصدار: {fmtDate(selectedPO.issueDate)} · التسليم النهائي: {fmtDate(selectedPO.finalDeliveryDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={() => onEditPO(selectedPO)}
              className="bg-[#2E4057] text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-[#1E2C3D] flex items-center gap-1"
            >
              <Edit className="w-3.5 h-3.5" /> تعديل الأمر
            </button>
            <button
              onClick={() => onDeletePO(selectedPO.id)}
              className="bg-[#F2DAD4] text-[#A03A2E] px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-[#A03A2E] hover:text-white flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> حذف
            </button>
          </div>
        </div>

        {/* 5-Step Timeline Bar */}
        <StageTimeline
          currentStage={selectedPO.currentStage}
          completedStages={Array.from({ length: selectedPO.currentStage - 1 }, (_, i) => (i + 1) as StageNumber)}
        />

        {/* Delay Penalty Warning Banner if applicable */}
        {penalty.daysLate > 0 && (
          <div className="bg-[#F2DAD4] border border-[#A03A2E] text-[#832F1B] p-3.5 rounded-xl text-xs flex items-center justify-between font-cairo">
            <span className="font-bold">
              ⚠️ غرامة تأخير وفق البند السابع (1% عن كل يوم تأخير بحد أقصى 15%): تأخير {penalty.daysLate} يوم ({penalty.penaltyPct}%)
            </span>
            <span className="font-extrabold text-sm">
              خصم مستحق: {fmtMoney(penalty.penaltyAmount)}
            </span>
          </div>
        )}

        {/* 5 Cards Grid Section */}
        <POCardsView
          po={selectedPO}
          quote={poQuote}
          sample={poSample}
          inspections={poInspections}
          grns={poGRNs}
          payments={poPayments}
          onCreateQuote={() => onCreateQuote(selectedPO.id)}
          onCreateSample={() => onCreateSample(selectedPO.id)}
          onCreateInspection={() => onCreateInspection(selectedPO.id)}
          onCreateGRN={() => onCreateGRN(selectedPO.id)}
          onPayInstallment={onPayInstallment}
        />

        {/* PO Items Table Details */}
        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-[#1E2C3D] font-almarai mb-3">
            بنود وتفاصيل أصناف السجاد اليدوي بداخل الأمر
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#EADFC4] text-[#5B4E3E] font-bold border-b border-[#D9C9A6]">
                <tr>
                  <th className="p-2.5">كود التصميم</th>
                  <th className="p-2.5">نوع القطعة</th>
                  <th className="p-2.5">المقاس (سم)</th>
                  <th className="p-2.5">نوع الخامة والغزل</th>
                  <th className="p-2.5">النقشة والألوان</th>
                  <th className="p-2.5 text-center">الكمية</th>
                  <th className="p-2.5">سعر القطعة</th>
                  <th className="p-2.5">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DAB9]">
                {selectedPO.items.map(item => (
                  <tr key={item.id} className="hover:bg-[#F4ECDA]/40 font-cairo">
                    <td className="p-2.5 font-bold text-[#1E2C3D]">{item.designCode}</td>
                    <td className="p-2.5">{item.pieceType}</td>
                    <td className="p-2.5">{item.size}</td>
                    <td className="p-2.5">{item.material}</td>
                    <td className="p-2.5">{item.colorPattern}</td>
                    <td className="p-2.5 text-center font-bold">{item.qty}</td>
                    <td className="p-2.5 font-bold">{fmtMoney(item.unitPrice)}</td>
                    <td className="p-2.5 font-bold text-[#A8452B]">{fmtMoney(item.qty * item.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#F4ECDA] font-bold font-cairo border-t border-[#D9C9A6]">
                <tr>
                  <td colSpan={5} className="p-2.5 text-left font-almarai">الإجمالي الكلي لأمر التوريد:</td>
                  <td className="p-2.5 text-center">{selectedPO.items.reduce((s, i) => s + i.qty, 0)} قطعة</td>
                  <td colSpan={2} className="p-2.5 text-[#A8452B] text-sm">{fmtMoney(totalVal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // List View of All Purchase Orders
  return (
    <div className="space-y-5">
      {/* Search & Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8A7A63] absolute right-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث برقم أمر التوريد أو اسم المورد..."
            className="w-full pr-9 pl-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#2E4057]"
          />
        </div>

        <button
          onClick={onCreatePO}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> أمر توريد جديد
        </button>
      </div>

      {/* Stage Tabs Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedStageFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold font-cairo transition-all whitespace-nowrap ${
            selectedStageFilter === 'all'
              ? 'bg-[#2E4057] text-white shadow-sm'
              : 'bg-[#EADFC4] text-[#5B4E3E] hover:bg-[#D9C9A6]'
          }`}
        >
          الكل ({pos.length})
        </button>
        {STAGES.map(stage => {
          const count = pos.filter(p => p.currentStage === stage.number).length;
          return (
            <button
              key={stage.number}
              onClick={() => setSelectedStageFilter(stage.number)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold font-cairo transition-all whitespace-nowrap flex items-center gap-1.5 ${
                selectedStageFilter === stage.number
                  ? 'bg-[#A8452B] text-white shadow-sm'
                  : 'bg-[#EADFC4] text-[#5B4E3E] hover:bg-[#D9C9A6]'
              }`}
            >
              <span>{stage.code}</span>
              <span>{stage.label}</span>
              <span className="bg-black/10 px-1.5 py-0.2 rounded-full text-[10px]">{count}</span>
            </button>
          );
        })}
      </div>

      {/* POs Table */}
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#EADFC4] text-[#5B4E3E] font-bold border-b border-[#D9C9A6]">
              <tr>
                <th className="p-3">رقم أمر التوريد</th>
                <th className="p-3">المورد والورشة</th>
                <th className="p-3 text-center">مرحلة أمر التوريد (Indicator)</th>
                <th className="p-3">تاريخ الإصدار</th>
                <th className="p-3">موعد التسليم</th>
                <th className="p-3">إجمالي القيمة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DAB9]">
              {filteredPOs.length > 0 ? (
                filteredPOs.map((po) => {
                  const stage = STAGES.find(s => s.number === po.currentStage);
                  const totalVal = poTotalValue(po);
                  const penalty = calculateDelayPenalty(po);

                  return (
                    <tr key={po.id} className="hover:bg-[#F4ECDA]/50 transition-colors">
                      <td className="p-3 font-bold font-cairo text-[#1E2C3D]">
                        {po.poNumber}
                      </td>
                      <td className="p-3 text-[#241C15]">
                        {getSupplierName(po.supplierId)}
                      </td>

                      {/* Dedicated Stage Indicator Column (1/5, 2/5, 3/5, 4/5, 5/5) */}
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold font-cairo ${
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

                      <td className="p-3 font-cairo text-[#5B4E3E]">
                        {fmtDate(po.issueDate)}
                      </td>

                      <td className="p-3 font-cairo text-[#5B4E3E]">
                        {fmtDate(po.finalDeliveryDate)}
                        {penalty.daysLate > 0 && (
                          <span className="block text-[10px] text-[#A03A2E] font-bold">
                            تأخير {penalty.daysLate} يوم ({penalty.penaltyPct}%)
                          </span>
                        )}
                      </td>

                      <td className="p-3 font-bold font-cairo text-[#1E2C3D]">
                        {fmtMoney(totalVal)}
                      </td>

                      <td className="p-3 font-cairo">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F4ECDA] text-[#5B4E3E]">
                          {po.status}
                        </span>
                      </td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => onSelectPO(po.id)}
                          className="bg-[#2E4057] hover:bg-[#1E2C3D] text-white px-3 py-1 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> التفاصيل والمراحل
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-[#8A7A63]">
                    لا توجد نتائج مطابقة للبحث أو الفلتر المحدد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
