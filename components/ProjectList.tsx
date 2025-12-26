
import React, { useState, useEffect } from 'react';
import { MOCK_PROJECTS } from '../constants';
import { Project, ProjectStatus } from '../types';

interface ProjectListProps {
  addNotification?: (text: string, type: 'info' | 'warn' | 'error' | 'success') => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ addNotification }) => {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('projects_data');
    return saved ? JSON.parse(saved) : MOCK_PROJECTS;
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  
  const [formState, setFormState] = useState<Partial<Project>>({
    name: '', budget: 0, manager: '', progress: 0, status: ProjectStatus.PLANNING,
    startDate: new Date().toISOString().split('T')[0], spent: 0
  });

  useEffect(() => {
    localStorage.setItem('projects_data', JSON.stringify(projects));
  }, [projects]);

  const handleOpenModal = (p?: Project) => {
    if (p) {
      setEditingProject(p);
      setFormState(p);
    } else {
      setEditingProject(null);
      setFormState({
        name: '', budget: 0, manager: '', progress: 0, status: ProjectStatus.PLANNING,
        startDate: new Date().toISOString().split('T')[0], spent: 0
      });
    }
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.budget) return;

    if (editingProject) {
      setProjects(projects.map(p => p.id === editingProject.id ? { ...p, ...formState } as Project : p));
      addNotification?.(`تم تحديث بيانات مشروع "${formState.name}" بنجاح`, "success");
    } else {
      const newProject: Project = {
        id: 'p' + Math.random().toString(36).substr(2, 5),
        ...formState as Project,
        spent: formState.spent || 0,
        endDate: ''
      };
      setProjects([newProject, ...projects]);
      addNotification?.(`تم إضافة مشروع جديد: ${formState.name}`, "success");
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذا المشروع نهائياً؟ سيتم مسح كافة البيانات المرتبطة به.")) {
      setProjects(projects.filter(p => p.id !== id));
      addNotification?.("تم حذف المشروع بنجاح", "warn");
    }
  };

  const downloadProfessionalExcel = () => {
    const title = "سجل متابعة المشاريع التنفيذي - شركة مرسي للمقاولات\n";
    const date = `تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG')}\n\n`;
    const headers = "اسم المشروع,الميزانية المخصصة,إجمالي المنصرف,المتبقي من الميزانية,نسبة الإنجاز الفعلي,المدير المسؤول,تاريخ البدء\n";
    const rows = projects.map(p => 
      `"${p.name}",${p.budget},${p.spent},${p.budget - p.spent},${p.progress}%,"${p.manager}",${p.startDate}`
    ).join("\n");
    
    const blob = new Blob(["\ufeff" + title + date + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `كشف_متابعة_المشاريع_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    addNotification?.("تم تصدير سجل المشاريع كملف إكسيل", "success");
  };

  const downloadProfessionalWord = () => {
    const dateStr = new Date().toLocaleDateString('ar-EG');
    const tableRows = projects.map((p, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:12px;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:12px; font-weight:bold;">${p.name}</td>
        <td style="border:1px solid #cbd5e1; padding:12px;">${p.budget.toLocaleString()} ج.م</td>
        <td style="border:1px solid #cbd5e1; padding:12px; color:#ef4444;">${p.spent.toLocaleString()} ج.م</td>
        <td style="border:1px solid #cbd5e1; padding:12px; font-weight:bold; color:#0ea5e9;">${p.progress}%</td>
        <td style="border:1px solid #cbd5e1; padding:12px;">${p.manager}</td>
      </tr>
    `).join('');

    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' lang='ar' dir='rtl'>
      <head><meta charset='utf-8'><style>
        body{font-family:'Segoe UI', Arial, sans-serif; line-height: 1.6;} 
        .header{text-align:center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 15px;}
        table{width:100%; border-collapse:collapse; margin-top:20px; font-size:11pt; text-align:right;} 
        th{background:#f1f5f9; color:#1e293b; padding:12px; border:1px solid #cbd5e1; font-weight:bold;}
        .footer{margin-top:40px; text-align:center; font-size:9pt; color:#64748b;}
      </style></head>
      <body>
        <div class="header">
          <h1 style="color:#0ea5e9; margin:0;">MORSY ERP - تقرير متابعة المشاريع</h1>
          <p>تاريخ استخراج التقرير: ${dateStr}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>#</th><th>المشروع</th><th>الميزانية</th><th>المنصرف</th><th>نسبة الإنجاز</th><th>المهندس المسؤول</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
        <div class="footer">صادر عن نظام مرسي الإداري المتكامل © ${new Date().getFullYear()}</div>
      </body>
      </html>
    `;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_مشاريع_رسمي_${dateStr}.doc`;
    link.click();
    addNotification?.("تم توليد التقرير الرسمي للمشاريع", "success");
  };

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.manager.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10" dir="rtl">
      {/* Search and Action Bar */}
      <div className="flex flex-col xl:flex-row items-center justify-between gap-6 bg-white/40 backdrop-blur-md p-8 rounded-[3.5rem] border border-white shadow-xl">
        <div className="w-full xl:w-1/3 order-last xl:order-first">
          <div className="relative group">
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#0ea5e9] transition-colors">🔍</span>
            <input 
              type="text" 
              placeholder="ابحث عن مشروع محدد..." 
              className="w-full pr-14 pl-8 py-5 bg-white border border-slate-100 rounded-[2.5rem] text-sm font-black shadow-inner focus:ring-4 focus:ring-[#0ea5e9]/10 outline-none transition-all placeholder:text-slate-300"
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button onClick={downloadProfessionalExcel} className="px-10 py-5 bg-[#f0fdf4] text-emerald-600 border border-emerald-100 rounded-[2rem] text-[11px] font-black hover:bg-emerald-100 transition-all flex items-center gap-2 shadow-sm active:scale-95">
            <span className="text-base">📊</span> تصدير إكسيل مطور
          </button>
          <button onClick={downloadProfessionalWord} className="px-10 py-5 bg-white text-slate-600 border border-slate-200 rounded-[2rem] text-[11px] font-black hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm active:scale-95">
            <span className="text-base">📄</span> تقرير وورد رسمي
          </button>
          <div className="w-px h-10 bg-slate-100 mx-2 hidden xl:block"></div>
          <button onClick={() => handleOpenModal()} className="px-12 py-5 bg-gradient-to-r from-[#0ea5e9] to-sky-600 text-white text-sm font-black rounded-[2rem] shadow-2xl shadow-[#0ea5e9]/30 active:scale-95 transition-all flex items-center justify-center gap-3">
            <span className="text-lg">+</span> إضافة مشروع جديد
          </button>
        </div>
      </div>

      {/* Grid of Projects Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredProjects.map((project) => (
          <div key={project.id} className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl p-10 relative hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] transition-all group overflow-hidden">
            {/* Update: Square Delete Button with Border as per screenshot highlight */}
            <button 
              onClick={() => handleDelete(project.id)} 
              className="absolute top-8 left-8 w-12 h-12 border-2 border-slate-100 rounded-2xl flex items-center justify-center text-slate-300 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm"
            >
              🗑️
            </button>
            
            <h4 className="text-3xl font-black text-slate-900 tracking-tight leading-snug mb-2 group-hover:text-[#0ea5e9] transition-colors pr-10">{project.name}</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mb-12">المهندس المسؤول: {project.manager}</p>
            
            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">حالة الإنجاز الميداني</span>
                  <span className="text-[#0ea5e9] text-xl font-black">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-50 h-4 rounded-full overflow-hidden border border-slate-100 p-0.5">
                  <div className="h-full bg-gradient-to-r from-sky-400 to-[#0ea5e9] rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(14,165,233,0.3)]" style={{ width: `${project.progress}%` }}></div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-5">
                <div className="bg-[#f8fafc] p-7 rounded-[2.5rem] border border-slate-100 text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">الميزانية</p>
                  <p className="text-2xl font-black text-slate-900">{project.budget.toLocaleString()} <span className="text-[10px] text-slate-400 font-bold">ج.م</span></p>
                </div>
                <div className="bg-[#f0f9ff] p-7 rounded-[2.5rem] border border-sky-50 text-center">
                  <p className="text-[10px] font-black text-[#0ea5e9] uppercase tracking-widest mb-3">المنصرف</p>
                  <p className="text-2xl font-black text-[#0ea5e9]">{project.spent.toLocaleString()} <span className="text-[10px] text-[#0ea5e9] font-bold">ج.م</span></p>
                </div>
              </div>
              
              <button 
                onClick={() => handleOpenModal(project)}
                className="w-full py-6 text-xs font-black text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-[2.5rem] transition-all border border-slate-100 hover:border-slate-200 bg-white shadow-sm flex items-center justify-center gap-3 active:scale-95"
              >
                <span>📁</span> إدارة التفاصيل الفنية
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-slate-50">
                <h3 className="text-2xl font-black text-slate-900">{editingProject ? 'تحديث بيانات المشروع' : 'إضافة مشروع جديد'}</h3>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-slate-400 hover:bg-slate-100 transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">اسم المشروع</label>
                <input required type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none" value={formState.name} onChange={e => setFormState({...formState, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">الميزانية التقديرية</label>
                <input required type="number" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none" value={formState.budget} onChange={e => setFormState({...formState, budget: Number(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">المنصرف الحالي</label>
                <input type="number" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none" value={formState.spent} onChange={e => setFormState({...formState, spent: Number(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">المهندس المسؤول</label>
                <input required type="text" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none" value={formState.manager} onChange={e => setFormState({...formState, manager: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">تاريخ البدء</label>
                <input required type="date" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none" value={formState.startDate} onChange={e => setFormState({...formState, startDate: e.target.value})} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-black text-slate-400 uppercase mr-2">نسبة الإنجاز الفعلي ({formState.progress}%)</label>
                <input type="range" min="0" max="100" className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#0ea5e9]" value={formState.progress} onChange={e => setFormState({...formState, progress: Number(e.target.value)})} />
              </div>
              <div className="md:col-span-2 flex gap-4 mt-8">
                <button type="submit" className="flex-1 py-5 bg-[#0ea5e9] text-white rounded-[1.5rem] font-black shadow-xl shadow-[#0ea5e9]/20 hover:bg-[#0284c7] active:scale-95 transition-all">حفظ المشروع</button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-[1.5rem] font-black hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectList;
