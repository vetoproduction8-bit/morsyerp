
import React, { useState, useEffect } from 'react';
import { MOCK_SUBCONTRACTORS } from '../constants';
import { Subcontractor } from '../types';

const Subcontractors: React.FC = () => {
  const [subcontractors, setSubcontractors] = useState<Subcontractor[]>(() => {
    const saved = localStorage.getItem('subcontractors_data');
    return saved ? JSON.parse(saved) : MOCK_SUBCONTRACTORS;
  });

  const [showModal, setShowModal] = useState(false);
  const [newPartner, setNewPartner] = useState<Partial<Subcontractor>>({
    name: '', specialty: '', totalContracts: 0, paidAmount: 0, outstandingBalance: 0
  });

  useEffect(() => {
    localStorage.setItem('subcontractors_data', JSON.stringify(subcontractors));
  }, [subcontractors]);

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartner.name || !newPartner.specialty) return;

    const partner: Subcontractor = {
      id: 's' + Math.random().toString(36).substr(2, 5),
      name: newPartner.name || '',
      specialty: newPartner.specialty || '',
      totalContracts: Number(newPartner.totalContracts) || 0,
      paidAmount: Number(newPartner.paidAmount) || 0,
      outstandingBalance: (Number(newPartner.totalContracts) || 0) - (Number(newPartner.paidAmount) || 0)
    };

    setSubcontractors([partner, ...subcontractors]);
    setShowModal(false);
    setNewPartner({ name: '', specialty: '', totalContracts: 0, paidAmount: 0, outstandingBalance: 0 });
  };

  const downloadExcel = () => {
    const headers = "اسم المقاول,التخصص,قيمة العقد,المسدد,المستحق المتبقي\n";
    const rows = subcontractors.map(s => `${s.name},${s.specialty},${s.totalContracts},${s.paidAmount},${s.outstandingBalance}`).join("\n");
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `أرصدة_مقاولي_الباطن_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  const downloadWord = () => {
    const dateStr = new Date().toLocaleDateString('ar-EG');
    let content = `كشف مستحقات مقاولي الباطن والموردين\nالتاريخ: ${dateStr}\n\n`;
    subcontractors.forEach(s => {
      content += `- المقاول: ${s.name} (${s.specialty})\n`;
      content += `  إجمالي العقد: ${s.totalContracts.toLocaleString()} ج.م\n`;
      content += `  تم سداد: ${s.paidAmount.toLocaleString()} ج.م\n`;
      content += `  المتبقي: ${s.outstandingBalance.toLocaleString()} ج.م\n`;
      content += `------------------------------------\n`;
    });
    const blob = new Blob([content], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_المقاولين_${dateStr}.doc`;
    link.click();
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-slate-800">سجل مقاولي الباطن</h3>
        <div className="flex gap-2">
          {/* Action Buttons precisely matching the screenshot layout */}
          <button 
            onClick={() => setShowModal(true)} 
            className="px-6 py-2.5 bg-[#0ea5e9] text-white rounded-xl text-xs font-black shadow-lg shadow-sky-500/20 active:scale-95 transition-all border-2 border-transparent hover:border-white/20"
          >
            + إضافة شريك
          </button>
          <button onClick={downloadWord} className="px-6 py-2.5 bg-[#0f172a] text-white rounded-xl text-xs font-black shadow-lg active:scale-95 transition-all">
            وورد
          </button>
          <button onClick={downloadExcel} className="px-6 py-2.5 bg-[#10b981] text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">
            إكسيل
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 pt-6">
        {subcontractors.map(sc => (
          <div key={sc.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl p-10 relative group hover:shadow-2xl transition-all">
            <h4 className="font-black text-slate-900 text-2xl mb-2">{sc.name}</h4>
            <p className="text-sm text-[#0ea5e9] font-black uppercase tracking-widest">{sc.specialty}</p>
            
            <div className="mt-10 space-y-4">
              <div className="flex justify-between items-center text-sm font-bold border-b border-slate-50 pb-3">
                <span className="text-slate-400">العقد</span>
                <span className="text-slate-900">{sc.totalContracts.toLocaleString()} ج.م</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold border-b border-slate-50 pb-3 text-emerald-600">
                <span className="text-slate-400">المسدد</span>
                <span>{sc.paidAmount.toLocaleString()} ج.م</span>
              </div>
              <div className="flex justify-between items-center text-sm font-black pt-4 text-rose-600">
                <span className="text-slate-400 font-bold">المستحق</span>
                <span className="text-2xl">{sc.outstandingBalance.toLocaleString()} ج.م</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Partner Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-8 border-b border-slate-50 pb-4">
              <h4 className="font-black text-slate-900 text-xl">إضافة مقاول باطن / شريك جديد</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleAddPartner} className="space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mr-1 tracking-widest">اسم الشريك</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500/20" value={newPartner.name} onChange={e => setNewPartner({...newPartner, name: e.target.value})} placeholder="مثال: شركة النيل للكهرباء" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase mr-1 tracking-widest">التخصص</label>
                <input required type="text" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500/20" value={newPartner.specialty} onChange={e => setNewPartner({...newPartner, specialty: e.target.value})} placeholder="مثال: أعمال صحية" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase mr-1 tracking-widest">إجمالي العقد</label>
                  <input required type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500/20" value={newPartner.totalContracts || ''} onChange={e => setNewPartner({...newPartner, totalContracts: Number(e.target.value)})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase mr-1 tracking-widest">المبلغ المسدد</label>
                  <input type="number" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500/20" value={newPartner.paidAmount || ''} onChange={e => setNewPartner({...newPartner, paidAmount: Number(e.target.value)})} />
                </div>
              </div>
              <div className="pt-6 flex gap-4">
                <button type="submit" className="flex-1 py-4 bg-[#0ea5e9] text-white rounded-2xl font-black shadow-lg hover:bg-sky-600 transition-all active:scale-95">حفظ البيانات</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black active:scale-95 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subcontractors;
