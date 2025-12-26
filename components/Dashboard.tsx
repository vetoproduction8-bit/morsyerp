
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { MOCK_PROJECTS, MOCK_TRANSACTIONS } from '../constants';

const Dashboard: React.FC = () => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('dashboard_settings');
    return saved ? JSON.parse(saved) : {
      showKpis: true,
      showBudgetChart: true,
      showConsumptionChart: true,
      showRecentActivity: true,
      visibleKpis: { portfolio: true, spent: true, subcontractors: true, invoices: true }
    };
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const totalBudget = MOCK_PROJECTS.reduce((acc, curr) => acc + curr.budget, 0);
  const totalSpent = MOCK_PROJECTS.reduce((acc, curr) => acc + curr.spent, 0);
  
  const chartData = MOCK_PROJECTS.map(p => ({
    name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
    budget: p.budget,
    spent: p.spent
  }));

  const pieData = [
    { name: 'المنصرف', value: totalSpent },
    { name: 'المتبقي', value: totalBudget - totalSpent }
  ];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(val);
  };

  const downloadExcel = () => {
    const headers = "اسم المشروع,الميزانية,المنصرف,نسبة الاستهلاك\n";
    const rows = MOCK_PROJECTS.map(p => `${p.name},${p.budget},${p.spent},${((p.spent/p.budget)*100).toFixed(2)}%`).join("\n");
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `إحصائيات_المشاريع_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  const downloadWord = () => {
    const dateStr = new Date().toLocaleDateString('ar-EG');
    const content = `
      تقرير الأداء المالي الشامل - MORSY ERP
      التاريخ: ${dateStr}
      ------------------------------------
      إجمالي ميزانية المحفظة: ${totalBudget.toLocaleString()} ج.م
      إجمالي المنصرف الفعلي: ${totalSpent.toLocaleString()} ج.م
      نسبة الصرف الإجمالية: ${Math.round((totalSpent/totalBudget)*100)}%
      عدد المشاريع النشطة: ${MOCK_PROJECTS.length}
      ------------------------------------
      ملخص المشاريع:
      ${MOCK_PROJECTS.map(p => `- ${p.name}: صرف ${p.spent.toLocaleString()} من ${p.budget.toLocaleString()}`).join('\n')}
    `;
    const blob = new Blob([content], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_الأداء_${dateStr}.doc`;
    link.click();
  };

  return (
    <div className="space-y-8 relative" dir="rtl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800">نظرة عامة على الأعمال</h2>
          <p className="text-sm text-slate-500 font-medium">متابعة حية للأداء المالي للمشاريع</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={downloadExcel} className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/20">📥 إكسيل</button>
          <button onClick={downloadWord} className="flex-1 md:flex-none px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black">📄 تقرير وورد</button>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-white border border-slate-200 rounded-xl text-xs shadow-sm">⚙️</button>
        </div>
      </div>

      {settings.showKpis && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">إجمالي الميزانيات</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{formatCurrency(totalBudget)}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">المنصرف الفعلي</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{formatCurrency(totalSpent)}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">شركاء النجاح</p>
            <p className="text-3xl font-black text-slate-900 mt-1">24</p>
          </div>
          <div className="bg-sky-600 p-6 rounded-3xl shadow-xl shadow-sky-600/20 text-white">
            <p className="text-[10px] font-bold text-sky-100 uppercase tracking-widest">مستحقات معلقة</p>
            <p className="text-3xl font-black mt-1">{formatCurrency(45200)}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-8">تحليل الميزانية مقابل المنصرف</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} tick={{ fill: '#94a3b8' }} />
                <YAxis orientation="right" fontSize={10} tick={{ fill: '#94a3b8' }} />
                <Tooltip />
                <Bar dataKey="budget" name="الميزانية" fill="#f1f5f9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="spent" name="المنصرف" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black text-slate-800 mb-2">توزيع المحفظة</h3>
          <div className="h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={70} outerRadius={95} paddingAngle={8} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={index === 0 ? '#0ea5e9' : '#e2e8f0'} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-slate-800">{Math.round((totalSpent/totalBudget)*100)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
