import React from 'react';
import { Supplier, PurchaseOrder } from '../types';
import { Plus, Users, Phone, MapPin, Award, Trash2, Edit } from 'lucide-react';

interface SuppliersViewProps {
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onCreateSupplier: () => void;
  onEditSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  pos,
  onCreateSupplier,
  onEditSupplier,
  onDeleteSupplier
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF7] p-4 border border-[#D9C9A6] rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-[#1E2C3D] font-almarai">الموردون وصناع السجاد اليدوي</h2>
          <p className="text-xs text-[#5B4E3E] mt-0.5">سجل الورش والأنوال المتعاقد معها في مختلف المحافظات المصرية</p>
        </div>
        <button
          onClick={onCreateSupplier}
          className="bg-[#A8452B] hover:bg-[#832F1B] text-white px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> مورد / ورشة جديدة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(s => {
          const supplierPOs = pos.filter(p => p.supplierId === s.id);
          return (
            <div key={s.id} className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-cairo font-bold text-xs bg-[#DCE3EA] text-[#1E2C3D] px-2 py-0.5 rounded-md">
                    {s.code}
                  </span>
                  <span className="text-xs font-bold text-[#B4832C] font-cairo flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> تقييم {s.rating || 5.0} ★
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#1E2C3D] font-almarai mb-1 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#A8452B]" /> {s.name}
                </h3>

                <div className="text-xs space-y-1 text-[#5B4E3E] font-cairo mb-3">
                  <p className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#B4832C]" /> مقر الورشة: {s.workshop}
                  </p>
                  <p className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#B4832C]" /> الهاتف: {s.phone}
                  </p>
                  <p>السجل التجاري/البطاقة: <b>{s.regId}</b></p>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {s.carpetTypes.map((type, idx) => (
                    <span key={idx} className="bg-[#F4ECDA] text-[#5B4E3E] border border-[#E6DAB9] px-2 py-0.5 rounded-md text-[10px] font-bold">
                      {type}
                    </span>
                  ))}
                </div>

                {s.notes && (
                  <p className="text-[11px] text-[#8A7A63] bg-[#F8F6F0] p-2 rounded-lg italic">
                    "{s.notes}"
                  </p>
                )}
              </div>

              <div className="border-t border-[#D9C9A6] pt-3 mt-3 flex items-center justify-between">
                <span className="text-xs font-cairo font-bold text-[#1E2C3D]">
                  أوامر التوريد: {supplierPOs.length} أمر
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEditSupplier(s)}
                    className="p-1.5 bg-[#2E4057] text-white rounded-lg hover:bg-[#1E2C3D]"
                    title="تعديل"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteSupplier(s.id)}
                    className="p-1.5 bg-[#F2DAD4] text-[#A03A2E] rounded-lg hover:bg-[#A03A2E] hover:text-white transition-colors"
                    title="حذف"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
