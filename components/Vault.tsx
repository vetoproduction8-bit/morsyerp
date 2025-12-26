
import React, { useState, useEffect } from 'react';
import { VaultEntry } from '../types';
import { MOCK_VAULT } from '../constants';

interface VaultProps {
  addNotification?: (text: string, type: 'info' | 'warn' | 'error' | 'success') => void;
}

const Vault: React.FC<VaultProps> = ({ addNotification }) => {
  const [entries, setEntries] = useState<VaultEntry[]>(() => {
    const saved = localStorage.getItem('vault_data');
    return saved ? JSON.parse(saved) : MOCK_VAULT;
  });
  
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newEntry, setNewEntry] = useState<Partial<VaultEntry>>({
    type: 'OUT',
    amount: 0,
    description: '',
    category: 'عام',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    localStorage.setItem('vault_data', JSON.stringify(entries));
  }, [entries]);

  const totalIn = entries.filter(e => e.type === 'IN').reduce((acc, curr) => acc + curr.amount, 0);
  const totalOut = entries.filter(e => e.type === 'OUT').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIn - totalOut;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.amount || !newEntry.description) return;
    
    const entry: VaultEntry = {
      id: Math.random().toString(36).substr(2, 9),
      date: newEntry.date || '',
      type: newEntry.type as 'IN' | 'OUT',
      amount: Number(newEntry.amount),
      description: newEntry.description || '',
      category: newEntry.category || 'عام'
    };

    setEntries([entry, ...entries]);
    setShowModal(false);
    
    // إشعار الخزنة
    addNotification?.(`حركة خزنة: تم تسجيل ${entry.type === 'IN' ? 'وارد' : 'منصرف'} بقيمة ${entry.amount.toLocaleString()} ج.م`, "info");
    
    setNewEntry({ type: 'OUT', amount: 0, description: '', category: 'عام', date: new Date().toISOString().split('T')[0] });
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      const updated = entries.filter(e => e.id !== deleteConfirmId);
      setEntries(updated);
      localStorage.setItem('vault_data', JSON.stringify(updated));
      setDeleteConfirmId(null);
      addNotification?.("تم حذف سجل الخزنة", "warn");
    }
  };

  const downloadVaultCSV = () => {
    const headers = "التاريخ,النوع,البيان,التصنيف,القيمة\n";
    const rows = entries.map(e => `${e.date},${e.type === 'IN' ? 'وارد' : 'منصرف'},${e.description},${e.category},${e.amount}`).join("\n");
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_الخزنة_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
          <p className="text-xs font-bold text-slate-400 mb-1">إجمالي الوارد</p>
          <p className="text-2xl font-black text-emerald-600">{totalIn.toLocaleString()} ج.م</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
          <p className="text-xs font-bold text-slate-400 mb-1">إجمالي المنصرف</p>
          <p className="text-2xl font-black text-rose-600">{totalOut.toLocaleString()} ج.م</p>
        </div>
        <div className="bg-sky-600 p-6 rounded-3xl shadow-xl shadow-sky-600/20 text-white text-center">
          <p className="text-xs font-bold text-sky-100 mb-1">الرصيد الفعلي (كاش)</p>
          <p className="text-3xl font-black">{balance.toLocaleString()} ج.م</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-extrabold text-slate-800">حركة الخزنة التفصيلية</h3>
          <div className="flex gap-2">
            <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">إضافة حركة</button>
            <button onClick={downloadVaultCSV} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">📥 إكسيل</button>
          </div>
        </div>
        
        <table className="w-full text-right">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">التاريخ</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">البيان</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-left">القيمة</th>
              <th className="px-6 py-4 text-center">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map(entry => (
              <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4 text-sm font-bold text-slate-900">{entry.date}</td>
                <td className="px-6 py-4">
                  <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase mb-1 ${entry.type === 'IN' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {entry.type === 'IN' ? 'وارد' : 'منصرف'}
                  </span>
                  <p className="text-sm font-medium text-slate-600">{entry.description}</p>
                </td>
                <td className="px-6 py-4 text-left font-black text-slate-800">{entry.amount.toLocaleString()} ج.م</td>
                <td className="px-4 py-4 text-center">
                  <button 
                    onClick={() => setDeleteConfirmId(entry.id)}
                    className="p-2 text-rose-400 hover:text-rose-600 rounded-lg transition-all"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95">
            <h4 className="text-xl font-black text-slate-900 mb-2">تأكيد حذف القيد؟</h4>
            <p className="text-sm text-slate-500 font-bold mb-8">هل أنت متأكد من رغبتك في حذف هذه الحركة النقدية نهائياً؟</p>
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white rounded-xl text-sm font-black shadow-lg">حذف</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h4 className="font-black text-slate-800 text-lg">تسجيل حركة نقدية</h4>
              <button onClick={() => setShowModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleAddEntry} className="p-8 space-y-4">
              <div className="flex gap-2">
                <button type="button" onClick={() => setNewEntry({...newEntry, type: 'IN'})} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${newEntry.type === 'IN' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-100 text-slate-400'}`}>وارد (+)</button>
                <button type="button" onClick={() => setNewEntry({...newEntry, type: 'OUT'})} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${newEntry.type === 'OUT' ? 'bg-rose-50 border-rose-500 text-rose-700' : 'bg-white border-slate-100 text-slate-400'}`}>منصرف (-)</button>
              </div>
              <input type="number" required placeholder="المبلغ" className="w-full px-4 py-2 border rounded-xl text-sm font-bold" value={newEntry.amount || ''} onChange={(e) => setNewEntry({...newEntry, amount: Number(e.target.value)})} />
              <input type="text" required placeholder="البيان" className="w-full px-4 py-2 border rounded-xl text-sm font-bold" value={newEntry.description} onChange={(e) => setNewEntry({...newEntry, description: e.target.value})} />
              <button type="submit" className="w-full py-3 bg-sky-600 text-white rounded-xl text-sm font-black shadow-lg">حفظ العملية</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vault;
