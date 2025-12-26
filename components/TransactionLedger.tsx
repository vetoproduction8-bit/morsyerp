
import React, { useState, useEffect } from 'react';
import { MOCK_TRANSACTIONS, MOCK_PROJECTS } from '../constants';
import { Transaction, TransactionType, Project } from '../types';

interface TransactionLedgerProps {
  addNotification?: (text: string, type: 'info' | 'warn' | 'error' | 'success') => void;
}

const TransactionLedger: React.FC<TransactionLedgerProps> = ({ addNotification }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions_data');
    return saved ? JSON.parse(saved) : MOCK_TRANSACTIONS;
  });

  const [projects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('projects_data');
    return saved ? JSON.parse(saved) : MOCK_PROJECTS;
  });

  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [newTx, setNewTx] = useState<Partial<Transaction>>({
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    type: TransactionType.EXPENSE,
    category: 'عام',
    description: '',
    entity: '',
    projectId: ''
  });

  useEffect(() => {
    localStorage.setItem('transactions_data', JSON.stringify(transactions));
  }, [transactions]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.amount || !newTx.description || !newTx.entity) {
      addNotification?.("يرجى إكمال كافة الحقول المطلوبة", "error");
      return;
    }

    const transaction: Transaction = {
      id: 't' + Math.random().toString(36).substr(2, 9),
      date: newTx.date || new Date().toISOString().split('T')[0],
      amount: Number(newTx.amount),
      type: newTx.type as TransactionType,
      category: newTx.category || 'عام',
      description: newTx.description || '',
      entity: newTx.entity || '',
      projectId: newTx.projectId || 'p1'
    };

    setTransactions([transaction, ...transactions]);
    setShowModal(false);
    addNotification?.(`تم تسجيل عملية ${transaction.type === TransactionType.INCOME ? 'إيراد' : 'مصروف'} جديدة بنجاح`, "success");
    setNewTx({
      date: new Date().toISOString().split('T')[0],
      amount: 0,
      type: TransactionType.EXPENSE,
      category: 'عام',
      description: '',
      entity: '',
      projectId: ''
    });
  };

  const downloadProfessionalExcel = () => {
    const headerTitle = "كشف عمليات دفتر الأستاذ - MORSY ERP\n";
    const subTitle = `الفترة: حتى تاريخ ${new Date().toLocaleDateString('ar-EG')}\n\n`;
    const headers = "التاريخ,البيان التفصيلي,الجهة/الطرف الآخر,الحساب,النوع,القيمة المالية\n";
    const rows = transactions.map(t => 
      `${t.date},"${t.description}","${t.entity}","${t.category}","${t.type === TransactionType.INCOME ? 'إيراد' : 'مصروف'}",${t.amount}`
    ).join("\n");
    
    const blob = new Blob(["\ufeff" + headerTitle + subTitle + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `كشف_حساب_عام_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    addNotification?.("تم تصدير ملف الإكسيل بنجاح", "success");
  };

  const downloadProfessionalWord = () => {
    const dateStr = new Date().toLocaleDateString('ar-EG');
    const tableRows = transactions.map((t, idx) => `
      <tr>
        <td style="border:1px solid #ddd; padding:8px;">${t.date}</td>
        <td style="border:1px solid #ddd; padding:8px; font-weight:bold;">${t.description}</td>
        <td style="border:1px solid #ddd; padding:8px;">${t.entity}</td>
        <td style="border:1px solid #ddd; padding:8px; color:${t.type === TransactionType.INCOME ? '#10b981' : '#ef4444'}; font-weight:bold;">
          ${t.type === TransactionType.INCOME ? '+' : '-'}${t.amount.toLocaleString()} ج.م
        </td>
      </tr>
    `).join('');

    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' lang='ar' dir='rtl'>
      <head><meta charset='utf-8'><style>body{font-family:'Arial';} table{width:100%; border-collapse:collapse; margin-top:20px;} th{background:#334155; color:white; padding:12px; border:1px solid #ddd;}</style></head>
      <body>
        <h2 style="text-align:center;">كشف حساب تفصيلي - دفتر الأستاذ</h2>
        <p style="text-align:center; color:#666;">التاريخ: ${dateStr}</p>
        <table>
          <thead>
            <tr><th>التاريخ</th><th>البيان</th><th>الجهة</th><th>القيمة</th></tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `دفتر_أستاذ_رسمي_${dateStr}.doc`;
    link.click();
    addNotification?.("تم تصدير التقرير الرسمي بنجاح", "success");
  };

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'ALL') return true;
    if (filter === 'INCOME') return t.type === TransactionType.INCOME;
    if (filter === 'EXPENSE') return t.type === TransactionType.EXPENSE;
    return true;
  });

  return (
    <div className="space-y-10" dir="rtl">
      {/* Top Bar - Functional "Add" button */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-white/50 backdrop-blur-xl p-10 rounded-[3.5rem] border border-white shadow-2xl">
        <button 
          onClick={() => setShowModal(true)}
          className="px-12 py-5 bg-[#0ea5e9] text-white text-sm font-black rounded-[2rem] shadow-xl shadow-[#0ea5e9]/30 active:scale-95 transition-all flex items-center gap-3"
        >
          <span className="text-xl">+</span> تسجيل قيد مالي جديد
        </button>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button onClick={downloadProfessionalWord} className="px-10 py-5 bg-slate-900 text-white rounded-[1.5rem] text-[11px] font-black shadow-xl active:scale-95 transition-all flex items-center gap-2">
            <span>📄</span> وورد رسمي
          </button>
          <button onClick={downloadProfessionalExcel} className="px-10 py-5 bg-emerald-600 text-white rounded-[1.5rem] text-[11px] font-black shadow-xl shadow-emerald-600/20 active:scale-95 transition-all flex items-center gap-2">
            <span>📊</span> إكسيل مطور
          </button>
          
          <div className="flex items-center gap-1 p-2 bg-slate-100/80 backdrop-blur-sm rounded-[2rem] border border-slate-200/50">
             <button onClick={() => setFilter('EXPENSE')} className="px-8 py-3 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">الفلاتر المتقدمة</button>
             <button onClick={() => setFilter('ALL')} className="px-10 py-3 text-xs font-black rounded-[1.5rem] bg-white text-sky-600 shadow-md transition-all">عرض كافة العمليات</button>
          </div>
        </div>
      </div>

      {/* Ledger Entries - With blue border frame as shown in screenshot highlight */}
      <div className="bg-white rounded-[3.5rem] border-2 border-[#0ea5e9]/30 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 left-0 h-2 bg-gradient-to-r from-sky-500/10 via-sky-500/30 to-sky-500/10"></div>
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">تاريخ القيد</th>
              <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">البيان والطرف الآخر</th>
              <th className="px-12 py-8 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-left">القيمة المالية</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredTransactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-sky-50/40 transition-all group cursor-pointer border-r-4 border-r-transparent hover:border-r-sky-500">
                <td className="px-12 py-8 text-sm font-black text-slate-900 tracking-tight">{tx.date}</td>
                <td className="px-12 py-8">
                  <p className="text-2xl text-slate-800 font-black mb-3 tracking-tight group-hover:text-sky-600 transition-colors">{tx.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] px-4 py-2 bg-slate-100 text-slate-500 rounded-xl font-black uppercase tracking-tighter border border-slate-200/40 group-hover:bg-white">{tx.category}</span>
                    <span className="text-[11px] text-sky-600 font-extrabold flex items-center gap-2">
                       <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse"></span>
                       {tx.entity}
                    </span>
                  </div>
                </td>
                <td className="px-12 py-8 text-left font-black text-4xl">
                  <div className={`flex flex-col items-start ${tx.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>
                    <span>{tx.type === TransactionType.INCOME ? '+' : '-'}{tx.amount.toLocaleString()}</span>
                    <span className="text-[11px] font-bold text-slate-400 -mt-2 mr-1">ج.م</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* New Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-50">
                <h3 className="text-2xl font-black text-slate-900">تسجيل قيد مالي جديد</h3>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-slate-400 hover:bg-slate-100 transition-colors">✕</button>
            </div>
            <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <div className="flex gap-2">
                  <button type="button" onClick={() => setNewTx({...newTx, type: TransactionType.EXPENSE})} className={`flex-1 py-4 rounded-2xl text-xs font-black border transition-all ${newTx.type === TransactionType.EXPENSE ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>مصروف (-)</button>
                  <button type="button" onClick={() => setNewTx({...newTx, type: TransactionType.INCOME})} className={`flex-1 py-4 rounded-2xl text-xs font-black border transition-all ${newTx.type === TransactionType.INCOME ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>إيراد (+)</button>
                </div>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">وصف العملية (البيان)</label>
                <input required type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newTx.description} onChange={e => setNewTx({...newTx, description: e.target.value})} placeholder="مثال: توريد حديد تسليح..." />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">القيمة المالية</label>
                <input required type="number" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newTx.amount || ''} onChange={e => setNewTx({...newTx, amount: Number(e.target.value)})} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">تاريخ القيد</label>
                <input required type="date" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newTx.date} onChange={e => setNewTx({...newTx, date: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">الطرف الآخر (المورد/العميل)</label>
                <input required type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newTx.entity} onChange={e => setNewTx({...newTx, entity: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">التصنيف المحاسبي</label>
                <select className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-sky-500/20 outline-none appearance-none" value={newTx.category} onChange={e => setNewTx({...newTx, category: e.target.value})}>
                  <option value="توريدات">توريدات ومواد</option>
                  <option value="عمالة">أجور وعمالة</option>
                  <option value="مقاول باطن">مقاولي باطن</option>
                  <option value="معدات">إيجار وصيانة معدات</option>
                  <option value="إيراد مستخلص">إيراد مستخلصات</option>
                  <option value="عام">مصاريف عامة</option>
                </select>
              </div>
              <div className="md:col-span-2 flex gap-4 mt-8">
                <button type="submit" className="flex-1 py-5 bg-[#0ea5e9] text-white rounded-[1.5rem] font-black shadow-xl shadow-[#0ea5e9]/20 hover:bg-[#0284c7] active:scale-95 transition-all">حفظ القيد المالي</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-[1.5rem] font-black hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionLedger;
