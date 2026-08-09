import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  DollarSign, 
  CheckSquare, 
  ClipboardCheck, 
  Warehouse, 
  CreditCard,
  Settings,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenSettings: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  activeCounts: {
    pos: number;
    quotes: number;
    samples: number;
    inspections: number;
    grns: number;
    payments: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenSettings,
  isMobileOpen = false,
  onCloseMobile,
  activeCounts
}) => {
  const navItems = [
    { id: 'dashboard', label: 'لوحة القيادة والتقارير', icon: LayoutDashboard },
    { id: 'suppliers', label: 'الموردون والورش', icon: Users },
    { id: 'pos', label: 'أوامر التوريد (المراحل الخمس)', icon: FileText, badge: activeCounts.pos },
    { id: 'quotes', label: '1/5 عروض الأسعار', icon: DollarSign, badge: activeCounts.quotes },
    { id: 'samples', label: '2/5 اعتماد العينات الفنية', icon: CheckSquare, badge: activeCounts.samples },
    { id: 'inspections', label: '3/5 الفحص والفرز', icon: ClipboardCheck, badge: activeCounts.inspections },
    { id: 'grns', label: '4/5 الاستلام بالمخازن والجرد', icon: Warehouse, badge: activeCounts.grns },
    { id: 'payments', label: '5/5 التصفية والمدفوعات', icon: CreditCard, badge: activeCounts.payments },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden transition-opacity"
        />
      )}

      <aside className={`w-64 bg-gradient-to-b from-[#1C2836] to-[#2E4057] text-[#EDE6D4] flex flex-col min-h-screen fixed lg:static inset-y-0 right-0 z-50 shadow-xl select-none transition-transform duration-300 lg:translate-x-0 ${
        isMobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
      }`}>
        {/* Decorative Traditional Weaving Pattern Accent */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#FFF_1px,transparent_1px)] [background-size:12px_12px]" />

        {/* Brand Header */}
        <div className="p-5 border-b border-white/10 relative">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B4832C]" />
              <span className="text-[11px] font-bold text-[#B4832C] tracking-wider uppercase font-almarai">
                تطوير مصر لإدارة المشروعات
              </span>
            </div>
            {onCloseMobile && (
              <button onClick={onCloseMobile} className="lg:hidden p-1 text-white/70 hover:text-white">
                ✕
              </button>
            )}
          </div>
          <h1 className="text-xl font-extrabold text-white font-almarai leading-tight">
            منظومة توريد السجاد اليدوي
          </h1>
          <p className="text-xs text-[#C9BFA8] mt-1">
            دورة التوريد الخماسية المتتابعة
          </p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-3 space-y-1 relative overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile?.();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#A8452B] text-white shadow-md font-bold'
                    : 'text-[#DCD3BC] hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'scale-110 text-white' : 'text-[#B4832C] group-hover:scale-105'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-[11px] rounded-full font-cairo font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#B4832C]/20 text-[#F1E2C2]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Section with Hidden Settings Gear Icon */}
        <div className="p-3 border-t border-white/10 relative bg-[#1A2431]/80 backdrop-blur-sm flex items-center justify-between">
          <div className="flex flex-col text-[11px] text-[#A39780]">
            <span className="font-bold text-[#DCD3BC]">النظام الذكي v2.5</span>
            <span className="text-emerald-400 font-bold">مزامنة فورية مع المباشر</span>
          </div>

          {/* Discreet Gear Icon for Google Tools & DB Settings */}
          <button
            onClick={() => {
              onOpenSettings();
              onCloseMobile?.();
            }}
            title="إعدادات قاعدة البيانات والربط البوحي مع جوجل"
            className="p-2 rounded-lg bg-white/5 text-[#C9BFA8] hover:text-white hover:bg-[#B4832C] transition-all duration-200 group relative"
          >
            <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>
      </aside>
    </>
  );
};
