
import React, { useState, useEffect } from 'react';
import { MOCK_EMPLOYEES, MOCK_ATTENDANCE } from '../constants';
import { Employee, AttendanceRecord } from '../types';

interface HumanResourcesProps {
  addNotification?: (text: string, type: 'info' | 'warn' | 'error' | 'success') => void;
}

const HumanResources: React.FC<HumanResourcesProps> = ({ addNotification }) => {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('employees_data');
    return saved ? JSON.parse(saved) : MOCK_EMPLOYEES;
  });
  
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('attendance_data');
    return saved ? JSON.parse(saved) : MOCK_ATTENDANCE;
  });

  const [view, setView] = useState<'DATA' | 'ATTENDANCE'>('DATA');
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [newEmp, setNewEmp] = useState<Partial<Employee>>({ 
    name: '', position: '', salary: 0, phone: '',
    nationalId: '', contractStart: '', contractEnd: '', emergencyContact: ''
  });

  useEffect(() => {
    localStorage.setItem('employees_data', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('attendance_data', JSON.stringify(attendance));
  }, [attendance]);

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.position) return;
    
    const emp: Employee = {
      id: Math.random().toString(36).substr(2, 9),
      name: newEmp.name || '',
      position: newEmp.position || '',
      salary: Number(newEmp.salary),
      phone: newEmp.phone || '',
      nationalId: newEmp.nationalId || '',
      contractStart: newEmp.contractStart || '',
      contractEnd: newEmp.contractEnd || '',
      emergencyContact: newEmp.emergencyContact || ''
    };

    setEmployees([...employees, emp]);
    setShowModal(false);
    setNewEmp({ 
      name: '', position: '', salary: 0, phone: '',
      nationalId: '', contractStart: '', contractEnd: '', emergencyContact: ''
    });
    addNotification?.(`تم إضافة الموظف "${emp.name}" بنجاح`, "success");
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      const updated = employees.filter(e => e.id !== deleteConfirmId);
      setEmployees(updated);
      setAttendance(attendance.filter(a => a.employeeId !== deleteConfirmId));
      localStorage.setItem('employees_data', JSON.stringify(updated));
      setDeleteConfirmId(null);
      addNotification?.("تم حذف ملف الموظف بنجاح", "warn");
    }
  };

  const updateAttendance = (empId: string, status: 'حضور' | 'غياب' | 'تأخير' | 'إجازة') => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendance.findIndex(a => a.employeeId === empId && a.date === today);
    
    let newAttendance = [...attendance];
    if (existing >= 0) {
      newAttendance[existing] = { ...newAttendance[existing], status };
    } else {
      newAttendance.push({ id: Math.random().toString(36).substr(2, 9), employeeId: empId, date: today, status });
    }
    setAttendance(newAttendance);
    addNotification?.(`تم رصد حالة ${status} للموظف`, "info");
  };

  const downloadExcel = () => {
    const today = new Date().toISOString().split('T')[0];
    const headers = "الاسم بالكامل,الوظيفة,حالة الحضور اليوم,الرقم القومي,الراتب الشهري,رقم الهاتف,تاريخ بداية العقد,تاريخ نهاية العقد,جهة الطوارئ\n";
    const rows = employees.map(emp => {
      const record = attendance.find(a => a.employeeId === emp.id && a.date === today);
      const status = record ? record.status : "لم يرصد";
      return `${emp.name},${emp.position},${status},'${emp.nationalId || ""},${emp.salary},${emp.phone},${emp.contractStart || ""},${emp.contractEnd || ""},${emp.emergencyContact || ""}`;
    }).join("\n");
    
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `سجل_الموظفين_والحضور_${today}.csv`;
    link.click();
    addNotification?.("تم تحميل ملف الموظفين والحضور المدمج", "success");
  };

  const downloadAttendanceOnlyExcel = () => {
    const today = new Date().toISOString().split('T')[0];
    const headers = "اسم الموظف,الوظيفة,التاريخ,حالة الحضور\n";
    const rows = employees.map(emp => {
      const record = attendance.find(a => a.employeeId === emp.id && a.date === today);
      const status = record ? record.status : "لم يرصد";
      return `${emp.name},${emp.position},${today},${status}`;
    }).join("\n");
    
    const blob = new Blob(["\ufeff" + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `شيت_الحضور_اليومي_${today}.csv`;
    link.click();
    addNotification?.("تم تحميل شيت الحضور اليومي", "success");
  };

  const downloadDoc = () => {
    const dateStr = new Date().toLocaleDateString('ar-EG');
    let docContent = `
      تقرير شؤون العاملين - نظام مرسي
      التاريخ: ${dateStr}
      ====================================
      إجمالي عدد الموظفين بالمؤسسة: ${employees.length}
      إجمالي ميزانية الرواتب الشهرية: ${employees.reduce((acc, emp) => acc + emp.salary, 0).toLocaleString()} ج.م
      ====================================

      قائمة الموظفين التفصيلية:
      -----------------------
    `;

    employees.forEach((emp, index) => {
      docContent += `
      ${index + 1}- ${emp.name}
      الوظيفة: ${emp.position}
      الرقم القومي: ${emp.nationalId || "غير مسجل"}
      الراتب: ${emp.salary.toLocaleString()} ج.م
      الهاتف: ${emp.phone}
      بداية التعاقد: ${emp.contractStart || "---"}
      -----------------------
      `;
    });

    const blob = new Blob([docContent], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_الموظفين_${new Date().toISOString().split('T')[0]}.doc`;
    link.click();
    addNotification?.("تم تحميل التقرير الإداري بصيغة Word", "success");
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header with Title and Status */}
      <div className="flex justify-between items-center mb-4">
         <h2 className="text-2xl font-black text-slate-800 tracking-tight">شؤون الموظفين</h2>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
          <button onClick={() => setView('DATA')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${view === 'DATA' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500'}`}>👤 قاعدة الموظفين</button>
          <button onClick={() => setView('ATTENDANCE')} className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${view === 'ATTENDANCE' ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500'}`}>📅 التحضير</button>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={downloadAttendanceOnlyExcel} 
            title="تحميل شيت الحضور فقط"
            className="flex-1 md:flex-none px-4 py-2 bg-sky-50 text-sky-600 border border-sky-100 rounded-xl text-xs font-black hover:bg-sky-100 transition-all flex items-center gap-2"
          >
            <span>🗓️</span> شيت الحضور
          </button>
          <button onClick={downloadExcel} className="flex-1 md:flex-none px-4 py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl text-xs font-black hover:bg-emerald-100 transition-all flex items-center gap-2">
            <span>📊</span> إكسيل (فلتر)
          </button>
          <button onClick={downloadDoc} className="flex-1 md:flex-none px-4 py-2 bg-slate-50 text-slate-600 border border-slate-200 rounded-xl text-xs font-black hover:bg-slate-100 transition-all flex items-center gap-2">
            <span>📄</span> تقرير وورد
          </button>
        </div>
      </div>

      {view === 'DATA' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div>
              <h3 className="font-extrabold text-slate-800 text-lg tracking-tight">سجل القوى العاملة</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">إدارة الملفات الشخصية والرواتب</p>
            </div>
            <button onClick={() => setShowModal(true)} className="px-6 py-3 bg-[#0ea5e9] text-white rounded-2xl text-xs font-black shadow-lg shadow-[#0ea5e9]/20 transition-all active:scale-95">+ إضافة موظف</button>
          </div>
          <table className="w-full text-right">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">الموظف</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">التواصل والتعاقد</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">الراتب</th>
                <th className="px-6 py-4 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">{emp.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{emp.position}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-1">ID: {emp.nationalId || '---'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <span>📞</span> {emp.phone || '---'}
                      </p>
                      <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                        <span>🚨</span> {emp.emergencyContact || '---'}
                      </p>
                      <p className="text-[9px] text-slate-400 font-bold">
                        📅 {emp.contractStart || '---'} | {emp.contractEnd || 'مفتوح'}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-left font-black text-sky-600">{emp.salary.toLocaleString()} ج.م</td>
                  <td className="px-4 py-4 text-center">
                    <button onClick={() => setDeleteConfirmId(emp.id)} className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {employees.length === 0 && (
            <div className="p-20 text-center text-slate-400">
              <span className="text-4xl block mb-4">👥</span>
              <p className="text-sm font-bold tracking-tight">لا يوجد موظفون مسجلون حالياً</p>
            </div>
          )}
        </div>
      )}

      {view === 'ATTENDANCE' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
           <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-extrabold text-slate-800 text-lg tracking-tight">دفتر التحضير اليومي</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">رصد الحضور والغياب لتاريخ اليوم: {new Date().toLocaleDateString('ar-EG')}</p>
           </div>
           <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">الموظف</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">الحالة اليومية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map(emp => {
                  const today = new Date().toISOString().split('T')[0];
                  const record = attendance.find(a => a.employeeId === emp.id && a.date === today);
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-900">{emp.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold tracking-tight">{emp.position}</p>
                      </td>
                      <td className="px-6 py-4 flex gap-2 justify-center">
                        {(['حضور', 'غياب', 'تأخير', 'إجازة'] as const).map(s => (
                          <button 
                            key={s} 
                            onClick={() => updateAttendance(emp.id, s)} 
                            className={`px-6 py-2 rounded-xl text-[10px] font-black transition-all transform active:scale-95 ${record?.status === s ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                          >
                            {s}
                          </button>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
           </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95">
            <h4 className="text-xl font-black text-slate-900 mb-2">حذف ملف الموظف؟</h4>
            <p className="text-sm text-slate-500 font-bold mb-8 leading-relaxed">أنت على وشك حذف بيانات هذا الموظف وسجلاته بالكامل. هل أنت متأكد؟</p>
            <div className="flex gap-3">
              <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white rounded-xl text-sm font-black shadow-lg shadow-rose-600/20 active:scale-95 transition-transform">نعم، حذف الموظف</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold active:scale-95 transition-transform">إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
           <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-300 my-8">
              <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <h4 className="font-black text-slate-800 text-xl tracking-tight">إضافة موظف جديد للمؤسسة</h4>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>

              <form onSubmit={handleAddEmployee} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-sky-600 uppercase tracking-widest mb-1 border-r-2 border-sky-600 pr-2">البيانات الأساسية</p>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">الاسم الكامل</label>
                      <input type="text" required className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.name} onChange={(e) => setNewEmp({...newEmp, name: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">الوظيفة / التخصص</label>
                      <input type="text" required className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.position} onChange={(e) => setNewEmp({...newEmp, position: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">الرقم القومي (14 رقم)</label>
                      <input type="text" maxLength={14} className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold font-mono focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.nationalId} onChange={(e) => setNewEmp({...newEmp, nationalId: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">الراتب الشهري (ج.م)</label>
                      <input type="number" required className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.salary || ''} onChange={(e) => setNewEmp({...newEmp, salary: Number(e.target.value)})} />
                    </div>
                  </div>

                  {/* Contact & Contract */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-sky-600 uppercase tracking-widest mb-1 border-r-2 border-sky-600 pr-2">بيانات التواصل والتعاقد</p>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">رقم الهاتف الشخصي</label>
                      <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.phone} onChange={(e) => setNewEmp({...newEmp, phone: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase text-rose-500">جهة اتصال الطوارئ</label>
                      <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none" value={newEmp.emergencyContact} onChange={(e) => setNewEmp({...newEmp, emergencyContact: e.target.value})} placeholder="الاسم أو الهاتف للطوارئ" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">بداية العقد</label>
                        <input type="date" className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold" value={newEmp.contractStart} onChange={(e) => setNewEmp({...newEmp, contractStart: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 mr-1 uppercase">نهاية العقد</label>
                        <input type="date" className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold" value={newEmp.contractEnd} onChange={(e) => setNewEmp({...newEmp, contractEnd: e.target.value})} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex gap-4">
                  <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all transform active:scale-[0.98]">حفظ ملف الموظف</button>
                  <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-200 transition-all transform active:scale-[0.98]">إلغاء</button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default HumanResources;
