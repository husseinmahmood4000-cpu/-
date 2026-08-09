import React, { useState } from 'react';
import { SystemSettings, PurchaseOrder, Supplier, Quote, SampleReport, InspectionReport, GRN, Payment } from '../types';
import { X, Save, RefreshCw, Download, Upload, Sheet, Database, ShieldCheck, Copy, Check, ExternalLink, Send } from 'lucide-react';
import { generateGoogleAppsScriptCode, exportToGoogleSheetsCSV, syncToGoogleSheetsWebhook } from '../utils/googleSheets';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SystemSettings;
  onSaveSettings: (newSettings: SystemSettings) => void;
  onExportJSON: () => void;
  onImportJSON: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onResetData: () => void;
  pos?: PurchaseOrder[];
  suppliers?: Supplier[];
  quotes?: Quote[];
  samples?: SampleReport[];
  inspections?: InspectionReport[];
  grns?: GRN[];
  payments?: Payment[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onExportJSON,
  onImportJSON,
  onResetData,
  pos = [],
  suppliers = [],
  quotes = [],
  samples = [],
  inspections = [],
  grns = [],
  payments = []
}) => {
  const [form, setForm] = useState<SystemSettings>({ ...settings });
  const [activeTab, setActiveTab] = useState<'sheets' | 'backup' | 'contract'>('sheets');
  const [copiedCode, setCopiedCode] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState(form.spreadsheetId || '');
  const [syncStatus, setSyncStatus] = useState<{ loading: boolean; message: string | null; success?: boolean }>({ loading: false, message: null });
  const [showScriptModal, setShowScriptModal] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({ ...form, spreadsheetId: webhookUrl });
    onClose();
  };

  const handleCopyAppsScript = () => {
    const code = generateGoogleAppsScriptCode();
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleLiveSync = async () => {
    setSyncStatus({ loading: true, message: 'جاري مزامنة كافة الجداول مع Google Sheets...' });
    const res = await syncToGoogleSheetsWebhook(
      webhookUrl,
      pos,
      suppliers,
      quotes,
      samples,
      inspections,
      grns,
      payments
    );
    setSyncStatus({ loading: false, message: res.message, success: res.success });
  };

  const handleCSVExport = () => {
    exportToGoogleSheetsCSV(pos, suppliers, quotes, samples, inspections, grns, payments);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#FFFDF7] border border-[#D9C9A6] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden font-cairo">
        {/* Header */}
        <div className="bg-[#1E2C3D] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[#B4832C]" />
            <div>
              <h3 className="font-bold text-base font-almarai">إعدادات قاعدة البيانات والتكامل مع جوجل</h3>
              <p className="text-[11px] text-[#C9BFA8]">إدارة الربط والنسخ الاحتياطي وشروط العقد</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-[#D9C9A6] bg-[#F4ECDA] px-4 pt-2 gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`px-3 py-2 rounded-t-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'sheets' ? 'bg-[#FFFDF7] text-[#1E2C3D] border-t border-x border-[#D9C9A6]' : 'text-[#8A7A63]'
            }`}
          >
            <Sheet className="w-3.5 h-3.5 text-[#5F7350]" /> ربط Google Sheets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup')}
            className={`px-3 py-2 rounded-t-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'backup' ? 'bg-[#FFFDF7] text-[#1E2C3D] border-t border-x border-[#D9C9A6]' : 'text-[#8A7A63]'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-[#B4832C]" /> النسخ والرفع JSON
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('contract')}
            className={`px-3 py-2 rounded-t-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'contract' ? 'bg-[#FFFDF7] text-[#1E2C3D] border-t border-x border-[#D9C9A6]' : 'text-[#8A7A63]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#A8452B]" /> معايير العقد
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {activeTab === 'sheets' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-[#F4ECDA] rounded-xl border border-[#E6DAB9]">
                <div>
                  <label className="text-xs font-bold text-[#1E2C3D] block">تفعيل التزامن التلقائي مع جداول جوجل (Google Sheets)</label>
                  <span className="text-[11px] text-[#5B4E3E]">مزامنة وتخزين كافة الشحنات وأوامر التوريد مباشرة في شيت جوجل</span>
                </div>
                <input
                  type="checkbox"
                  checked={form.googleSheetsEnabled}
                  onChange={(e) => setForm({ ...form, googleSheetsEnabled: e.target.checked })}
                  className="w-5 h-5 accent-[#2E4057] rounded cursor-pointer"
                />
              </div>

              {/* Action Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleCSVExport}
                  className="p-3 bg-[#3E4E32] hover:bg-[#2A3622] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <Sheet className="w-4 h-4 text-[#A9C39B]" /> تصدير جدول Google Sheets (CSV)
                </button>

                <button
                  type="button"
                  onClick={handleCopyAppsScript}
                  className="p-3 bg-[#1E2C3D] hover:bg-[#0F1823] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#D9C9A6]" />}
                  {copiedCode ? 'تم نسخ كود السكريبت!' : 'نسخ كود Apps Script للشيت'}
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#5B4E3E]">رابط Google Sheets Webhook / Apps Script URL:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#2E4057] dir-ltr text-left font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleLiveSync}
                    disabled={syncStatus.loading}
                    className="px-4 py-2 bg-[#A8452B] hover:bg-[#832F1B] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {syncStatus.loading ? 'جاري المزامنة...' : 'مزامنة فورية'}
                  </button>
                </div>
                <span className="text-[10px] text-[#8A7A63] block">
                  أدخل رابط سكريبت جوجل المُنشر لمزامنة كافة الجداول بضغطة زر واحدة تلقائياً.
                </span>
              </div>

              {syncStatus.message && (
                <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  syncStatus.success ? 'bg-[#DEE6D6] text-[#3E4E32] border border-[#5F7350]/30' : 'bg-[#F2DAD4] text-[#A03A2E] border border-[#A03A2E]/30'
                }`}>
                  {syncStatus.message}
                </div>
              )}

              {/* Instructions box */}
              <div className="p-3 bg-[#F4ECDA]/70 border border-[#E6DAB9] rounded-xl text-xs space-y-2 text-[#5B4E3E]">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1E2C3D]">طريقة الربط المباشر مع Google Sheets:</span>
                  <a
                    href="https://docs.google.com/spreadsheets/u/0/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-[#2E4057] hover:underline flex items-center gap-1"
                  >
                    فتح Google Sheets <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px]">
                  <li>افتح شيت جوجل جديد من الرابط أعلاه.</li>
                  <li>اضغط على <b>Extensions (الإضافات)</b> ثم اختر <b>Apps Script</b>.</li>
                  <li>امسح الكود القديم وانقر على زِر <b>"نسخ كود Apps Script للشيت"</b> أعلاه ثم الصقه هناك.</li>
                  <li>اضغط <b>Deploy (نشر)</b> &gt; <b>New Deployment</b> &gt; حدد النوع <b>Web App</b>، واجعل الوصول <b>Anyone (أي شخص)</b>.</li>
                  <li>انسخ رابط الـ Web App المُنشر وضعه في الحقل أعلاه واضغط <b>"مزامنة فورية"</b>.</li>
                </ol>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#5B4E3E]">نوع التخزين الرئيسي:</label>
                <select
                  value={form.databaseType}
                  onChange={(e) => setForm({ ...form, databaseType: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-[#D9C9A6] rounded-xl bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-[#2E4057]"
                >
                  <option value="Local JSON Storage">تخزين محلي آمن في المتصفح (JSON Storage)</option>
                  <option value="Google Sheets Direct">تزامن مباشر مع Google Sheets API</option>
                  <option value="Hybrid Cloud Sync">تخزين هجين (سحابي + محلي)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="p-3 bg-[#DEE6D6] border border-[#5F7350]/30 rounded-xl text-xs space-y-1 text-[#3E4E32]">
                <p className="font-bold">تصدير واستيراد قواعد البيانات:</p>
                <p>يمكنك حفظ نسخة احتياطية كاملة من أوامر التوريد، العروض، العينات، والقطع في ملف JSON محلي واسترجاعها في أي وقت.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onExportJSON}
                  className="p-3 bg-[#2E4057] hover:bg-[#1E2C3D] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <Download className="w-4 h-4" /> تصدير نسخة JSON
                </button>

                <label className="p-3 bg-[#B4832C] hover:bg-[#832F1B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer text-center">
                  <Upload className="w-4 h-4" /> استيراد من ملف JSON
                  <input type="file" accept=".json" onChange={onImportJSON} className="hidden" />
                </label>
              </div>

              <div className="border-t border-[#D9C9A6] pt-3">
                <button
                  type="button"
                  onClick={onResetData}
                  className="w-full p-2.5 bg-[#F2DAD4] text-[#A03A2E] hover:bg-[#A03A2E] hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> استعادة البيانات الأولية الافتراضية
                </button>
              </div>
            </div>
          )}

          {activeTab === 'contract' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5B4E3E]">الدفعة المقدمة (%):</label>
                  <input
                    type="number"
                    value={form.contractTerms.advancePct}
                    onChange={(e) => setForm({ ...form, contractTerms: { ...form.contractTerms, advancePct: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D9C9A6] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5B4E3E]">تصفية المبيعات (%):</label>
                  <input
                    type="number"
                    value={form.contractTerms.salesLiquidationPct}
                    onChange={(e) => setForm({ ...form, contractTerms: { ...form.contractTerms, salesLiquidationPct: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D9C9A6] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5B4E3E]">ضمان الجودة (%):</label>
                  <input
                    type="number"
                    value={form.contractTerms.warrantyPct}
                    onChange={(e) => setForm({ ...form, contractTerms: { ...form.contractTerms, warrantyPct: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D9C9A6] rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5B4E3E]">فترة مهلة التجربة (يوم):</label>
                  <input
                    type="number"
                    value={form.contractTerms.consignmentPeriodDays}
                    onChange={(e) => setForm({ ...form, contractTerms: { ...form.contractTerms, consignmentPeriodDays: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D9C9A6] rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5B4E3E]">نسبة غرامة اليوم (%):</label>
                  <input
                    type="number"
                    value={form.contractTerms.delayPenaltyPerDayPct}
                    onChange={(e) => setForm({ ...form, contractTerms: { ...form.contractTerms, delayPenaltyPerDayPct: Number(e.target.value) } })}
                    className="w-full px-2.5 py-1.5 text-xs border border-[#D9C9A6] rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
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
              <Save className="w-4 h-4" /> حفظ الإعدادات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
