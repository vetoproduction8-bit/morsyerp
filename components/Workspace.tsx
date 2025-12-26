
import React, { useState } from 'react';
import { generateDocumentContent } from '../services/geminiService';

const Workspace: React.FC = () => {
  const [mode, setMode] = useState<'SHEET' | 'DOC'>('SHEET');
  
  // Sheet State
  const [sheetData, setSheetData] = useState([
    { id: 1, item: 'توريد حديد عز', qty: 10, price: 45000, total: 450000 },
    { id: 2, item: 'يوميات خرسانة', qty: 50, price: 800, total: 40000 },
    { id: 3, item: 'نقل مخلفات', qty: 5, price: 1200, total: 6000 },
  ]);

  // Doc State
  const [docContent, setDocContent] = useState('');
  const [docTitle, setDocTitle] = useState('تقرير موقع جديد');
  const [loadingAI, setLoadingAI] = useState(false);

  // Excel Actions
  const addRow = () => {
    const newId = sheetData.length + 1;
    setSheetData([...sheetData, { id: newId, item: '', qty: 0, price: 0, total: 0 }]);
  };

  const updateCell = (id: number, field: string, value: any) => {
    setSheetData(sheetData.map(row => {
      if (row.id === id) {
        const updated = { ...row, [field]: value };
        if (field === 'qty' || field === 'price') {
          updated.total = updated.qty * updated.price;
        }
        return updated;
      }
      return row;
    }));
  };

  const downloadCSV = () => {
    const headers = "البند,الكمية,سعر الوحدة,الإجمالي\n";
    const rows = sheetData.map(r => `${r.item},${r.qty},${r.price},${r.total}`).join("\n");
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `جدول_بيانات_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  // Doc Actions
  const handleAIGenerate = async () => {
    setLoadingAI(true);
    const content = await generateDocumentContent(docTitle, "اكتب تقرير مالي لمشروع برج الجوهرة يوضح نسبة الإنجاز وحالة الصرف");
    setDocContent(content);
    setLoadingAI(false);
  };

  const downloadText = () => {
    const element = document.createElement("a");
    const file = new Blob([docContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${docTitle}.doc`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header Selector */}
      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
        <button 
          onClick={() => setMode('SHEET')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'SHEET' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          📊 جداول (إكسيل)
        </button>
        <button 
          onClick={() => setMode('DOC')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'DOC' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          📄 مستندات (وورد)
        </button>
      </div>

      {mode === 'SHEET' ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 className="font-extrabold text-slate-800">محرر الجداول السريع</h3>
              <p className="text-xs text-slate-400 font-bold">قم بإدخال البيانات وسيتم تصديرها كملف إكسيل</p>
            </div>
            <div className="flex gap-2">
              <button onClick={addRow} className="px-4 py-2 bg-sky-50 text-sky-600 rounded-xl text-xs font-bold hover:bg-sky-100">+ إضافة صف</button>
              <button onClick={downloadCSV} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20">📥 تحميل إكسيل</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-right border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">م</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase w-1/2">البند / البيان</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">الكمية</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">سعر الوحدة</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-left">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sheetData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 text-xs font-bold text-slate-300">{row.id}</td>
                    <td className="px-6 py-3">
                      <input 
                        className="w-full bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-800"
                        value={row.item}
                        onChange={(e) => updateCell(row.id, 'item', e.target.value)}
                        placeholder="أدخل اسم البند..."
                      />
                    </td>
                    <td className="px-6 py-3">
                      <input 
                        type="number"
                        className="w-20 bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-600"
                        value={row.qty}
                        onChange={(e) => updateCell(row.id, 'qty', parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td className="px-6 py-3">
                      <input 
                        type="number"
                        className="w-24 bg-transparent border-none focus:ring-0 text-sm font-bold text-slate-600"
                        value={row.price}
                        onChange={(e) => updateCell(row.id, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </td>
                    <td className="px-6 py-3 text-left">
                      <span className="text-sm font-black text-sky-600">{row.total.toLocaleString()} ج.م</span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900 text-white">
                  <td colSpan={4} className="px-6 py-4 text-sm font-bold text-right">إجمالي المجموع</td>
                  <td className="px-6 py-4 text-left font-black text-sky-400">
                    {sheetData.reduce((acc, curr) => acc + curr.total, 0).toLocaleString()} ج.م
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h4 className="font-bold text-slate-800 mb-4 border-b pb-2">قوالب جاهزة</h4>
              <div className="space-y-2">
                {['تقرير موقع يومي', 'عرض سعر مشروع', 'عقد مقاول باطن', 'مذكرة صرف', 'فاتورة ضريبية'].map((template) => (
                  <button 
                    key={template}
                    onClick={() => setDocTitle(template)}
                    className="w-full text-right px-4 py-2.5 text-xs font-bold rounded-xl hover:bg-slate-50 text-slate-600 transition-colors border border-transparent hover:border-slate-100"
                  >
                    📄 {template}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <input 
                  className="bg-transparent border-none focus:ring-0 font-extrabold text-slate-800 w-1/2"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                />
                <div className="flex gap-2">
                  <button 
                    onClick={handleAIGenerate}
                    disabled={loadingAI}
                    className="px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-bold hover:bg-sky-700 flex items-center gap-2"
                  >
                    {loadingAI ? 'جاري الكتابة...' : '✨ صياغة ذكية'}
                  </button>
                  <button onClick={downloadText} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800">📥 تحميل DOC</button>
                </div>
              </div>
              <textarea 
                className="flex-1 p-8 bg-transparent border-none focus:ring-0 text-slate-700 leading-loose text-lg font-medium resize-none"
                placeholder="ابدأ الكتابة هنا أو استخدم الصياغة الذكية..."
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Workspace;
