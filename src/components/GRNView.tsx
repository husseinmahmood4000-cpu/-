import React, { useState } from 'react';
import { GRN, Supplier, PurchaseOrder, PieceStatus, PieceItem } from '../types';
import { fmtDate, getConsignmentDaysRemaining } from '../utils/formatters';
import { Plus, Warehouse, Clock, CheckCircle2, RotateCcw, AlertOctagon, Printer, Barcode } from 'lucide-react';

interface GRNViewProps {
  grns: GRN[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onCreateGRN: () => void;
  onEditGRN: (grn: GRN) => void;
  onUpdatePieceStatus: (grnId: string, pieceId: string, newStatus: PieceStatus) => void;
  onPrintPiece?: (piece: PieceItem, po?: PurchaseOrder, supplier?: Supplier, grn?: GRN) => void;
}

export const GRNView: React.FC<GRNViewProps> = ({
  grns,
  suppliers,
  pos,
  onCreateGRN,
  onEditGRN,
  onUpdatePieceStatus,
  onPrintPiece
}) => {
  const [activeTab, setActiveTab] = useState<'grns' | 'inventory'>('grns');
  const [invSearch, setInvSearch] = useState('');

  const getSupplierName = (id: string) => suppliers.find(s => s.id === id)?.name || 'غير محدد';
  const getPONumber = (id: string) => pos.find(p => p.id === id)?.poNumber || '—';

  // All pieces flattened for inventory view
  const allPieces = grns.flatMap(g => 
    g.pieces.map(p => ({
      ...p,
      grnId: g.id,
      grnNumber: g.grnNumber,
      poId: g.poId,
      supplierId: g.supplierId,
      warehouse: g.warehouseLocation,
      grnDate: g.date
    }))
  ).filter(p => 
    p.code.toLowerCase().includes(invSearch.toLowerCase()) ||
    (p.designCode || '').toLowerCase().includes(invSearch.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#2E4057] text-white px-2.5 py-0.5 rounded-md font-cairo text-xs font-bold">المرحلة 4/5</span>
            <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">الاستلام الفعلي بالمخازن والجرد</h2>
          </div>
          <p className="text-xs text-[#5B4E3E] mt-0.5">تسجيل القطع بالمخزن تحت الفحص والتجربة والتصريف (90 يوماً) وفقاً للبند الخامس من العقد</p>
        </div>
        <button
          onClick={onCreateGRN}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> إذن استلام جديد
        </button>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-[#D9C9A6] pb-2">
        <button
          onClick={() => setActiveTab('grns')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-cairo transition-all ${
            activeTab === 'grns'
              ? 'bg-[#2E4057] text-white shadow-sm'
              : 'bg-[#EADFC4] text-[#5B4E3E] hover:bg-[#D9C9A6]'
          }`}
        >
          أذونات الاستلام المخزني ({grns.length})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-cairo transition-all ${
            activeTab === 'inventory'
              ? 'bg-[#2E4057] text-white shadow-sm'
              : 'bg-[#EADFC4] text-[#5B4E3E] hover:bg-[#D9C9A6]'
          }`}
        >
          جرد وتتبع قطع السجاد المنفردة ({allPieces.length})
        </button>
      </div>

      {activeTab === 'grns' ? (
        /* GRN Cards List */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {grns.map(g => (
            <div key={g.id} className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-cairo font-bold text-sm text-[#1E2C3D] flex items-center gap-1">
                    <Warehouse className="w-4 h-4 text-[#B4832C]" /> {g.grnNumber}
                  </span>
                  <span className="text-xs font-bold font-cairo bg-[#DEE6D6] text-[#3E4E32] px-2.5 py-0.5 rounded-full">
                    {g.pieces.length} قطعة مستلمة
                  </span>
                </div>

                <div className="text-xs space-y-1 text-[#5B4E3E] font-cairo mb-3">
                  <p>أمر التوريد: <b>{getPONumber(g.poId)}</b></p>
                  <p>المورد: <b>{getSupplierName(g.supplierId)}</b></p>
                  <p>تاريخ الاستلام: {fmtDate(g.date)}</p>
                  <p>المخزن: {g.warehouseLocation}</p>
                </div>

                <div className="bg-[#F4ECDA] p-2.5 rounded-xl text-xs space-y-1 border border-[#E6DAB9] font-cairo">
                  <p className="font-bold text-[#1E2C3D]">حالات القطع بداخل الإذن:</p>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-[#5B4E3E]">
                    <span>• تحت التصريف: {g.pieces.filter(p => p.status === 'تحت التجربة والتصريف').length}</span>
                    <span>• تم البيع: {g.pieces.filter(p => p.status === 'تم البيع').length}</span>
                    <span>• مرتجع للمورد: {g.pieces.filter(p => p.status === 'مرتجع للمورد').length}</span>
                    <span>• مرفوض: {g.pieces.filter(p => p.status === 'مرفوض').length}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onEditGRN(g)}
                className="mt-4 w-full bg-[#2E4057] hover:bg-[#1E2C3D] text-white py-1.5 rounded-xl text-xs font-bold transition-colors"
              >
                تعديل / إضافة قطع
              </button>
            </div>
          ))}
        </div>
      ) : (
        /* Inventory Table */
        <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl shadow-sm p-4 space-y-3">
          <input
            type="text"
            value={invSearch}
            onChange={(e) => setInvSearch(e.target.value)}
            placeholder="بحث بكود القطعة أو كود التصميم..."
            className="w-full max-w-sm px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E4057] font-cairo"
          />

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#EADFC4] text-[#5B4E3E] font-bold border-b border-[#D9C9A6]">
                <tr>
                  <th className="p-2.5">كود القطعة</th>
                  <th className="p-2.5">التصميم والمقاس</th>
                  <th className="p-2.5">أمر التوريد</th>
                  <th className="p-2.5">المخزن</th>
                  <th className="p-2.5">الحالة الحالية</th>
                  <th className="p-2.5">المهلة المتبقية (من 90 يوماً)</th>
                  <th className="p-2.5 text-center">تحديث الحالة</th>
                  <th className="p-2.5 text-center">البار كود والطباعة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DAB9]">
                {allPieces.map((p) => {
                  const remDays = p.status === 'تحت التجربة والتصريف' ? getConsignmentDaysRemaining(p.receivedDate || p.grnDate) : null;
                  const poObj = pos.find(po => po.id === p.poId);
                  const supObj = suppliers.find(s => s.id === p.supplierId);
                  const grnObj = grns.find(g => g.id === p.grnId);

                  return (
                    <tr key={p.id} className="hover:bg-[#F4ECDA]/40 font-cairo">
                      <td className="p-2.5 font-bold text-[#1E2C3D] flex items-center gap-1.5">
                        <Barcode className="w-4 h-4 text-[#A8452B]" />
                        {p.code}
                      </td>
                      <td className="p-2.5">{p.designCode || '—'} ({p.size || '—'})</td>
                      <td className="p-2.5 font-bold">{getPONumber(p.poId)}</td>
                      <td className="p-2.5">{p.warehouse}</td>
                      <td className="p-2.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 w-fit ${
                          p.status === 'تم البيع' ? 'bg-[#DEE6D6] text-[#3E4E32]' :
                          p.status === 'تحت التجربة والتصريف' ? 'bg-[#F1E2C2] text-[#7A5A16]' :
                          'bg-[#F2DAD4] text-[#A03A2E]'
                        }`}>
                          {p.status === 'تم البيع' ? <CheckCircle2 className="w-3 h-3" /> :
                           p.status === 'تحت التجربة والتصريف' ? <Clock className="w-3 h-3" /> :
                           p.status === 'مرتجع للمورد' ? <RotateCcw className="w-3 h-3" /> :
                           <AlertOctagon className="w-3 h-3" />}
                          {p.status}
                        </span>
                      </td>
                      <td className="p-2.5 font-bold">
                        {remDays !== null ? (
                          <span className={`px-2 py-0.5 rounded font-cairo text-xs ${
                            remDays <= 15 ? 'bg-[#A03A2E] text-white animate-pulse' : 'bg-[#B4832C] text-white'
                          }`}>
                            متبقي {remDays} يوم
                          </span>
                        ) : '—'}
                      </td>
                      <td className="p-2.5 text-center">
                        <select
                          value={p.status}
                          onChange={(e) => onUpdatePieceStatus(p.grnId, p.id, e.target.value as PieceStatus)}
                          className="px-2 py-1 border border-[#D9C9A6] rounded-lg text-xs bg-[#FFFDF7] font-bold focus:outline-none focus:ring-1 focus:ring-[#2E4057]"
                        >
                          <option value="تحت التجربة والتصريف">تحت التجربة والتصريف</option>
                          <option value="تم البيع">تم البيع (تسوية)</option>
                          <option value="مرتجع للمورد">مرتجع للمورد (بعد 90 يوم)</option>
                          <option value="مرفوض">مرفوض</option>
                        </select>
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          onClick={() => onPrintPiece?.(p, poObj, supObj, grnObj)}
                          className="px-2.5 py-1 bg-[#1E2C3D] hover:bg-[#0F1823] text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#D9C9A6]" /> طباعة الملصق
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
