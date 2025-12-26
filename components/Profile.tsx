
import React from 'react';

const Profile: React.FC = () => {
  const currentUser = localStorage.getItem('current_user') || 'مستخدم مجهول';
  const role = currentUser === 'مدير النظام' ? 'Admin' : 'Accountant';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500" dir="rtl">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-sky-500 to-indigo-600"></div>
        <div className="px-10 pb-10">
          <div className="relative flex justify-between items-end -mt-12 mb-8">
            <div className="w-24 h-24 rounded-[2rem] bg-white p-1.5 shadow-xl">
              <div className="w-full h-full rounded-[1.8rem] bg-slate-900 flex items-center justify-center text-3xl">👤</div>
            </div>
            <button className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors">تعديل البيانات</button>
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900">{currentUser}</h3>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{role} - MORSY ERP System</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 pt-10 border-t border-slate-100">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">العمليات المسجلة</p>
              <p className="text-2xl font-black text-slate-800">124</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">المشاريع المتابعة</p>
              <p className="text-2xl font-black text-slate-800">8</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">آخر دخول</p>
              <p className="text-sm font-black text-sky-600">اليوم، 10:45 ص</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-slate-800 mb-6">إعدادات الأمان</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-600">تغيير كلمة المرور</span>
              <button className="text-xs font-black text-sky-600 uppercase tracking-wider">تغيير</button>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-slate-50">
              <span className="text-sm font-bold text-slate-600">المصادقة الثنائية (2FA)</span>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded-md text-[10px] font-black">معطلة</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-slate-800 mb-6">سجل النشاط</h4>
          <div className="space-y-4">
            {[
              { act: 'تسجيل قيد مالي', time: 'منذ ساعتين' },
              { act: 'إنشاء تقرير ذكي', time: 'أمس' },
              { act: 'تعديل بيانات مشروع', time: 'منذ 3 أيام' }
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2 text-sm font-medium">
                <span className="text-slate-600">{item.act}</span>
                <span className="text-[10px] text-slate-400">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
