
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (username: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const storedUsers = JSON.parse(localStorage.getItem('morsy_users') || '[]');

    if (isRegister) {
      // التحقق من وجود المستخدم مسبقاً
      if (storedUsers.find((u: any) => u.username === username)) {
        setError('اسم المستخدم موجود بالفعل');
        return;
      }
      
      const newUser = { username, password, fullName, role: 'محاسب مالي' };
      storedUsers.push(newUser);
      localStorage.setItem('morsy_users', JSON.stringify(storedUsers));
      setIsRegister(false);
      setError('');
      alert('تم إنشاء الحساب بنجاح، يمكنك الآن تسجيل الدخول');
    } else {
      // عملية الدخول الافتراضية للآدمن
      if (username === 'admin' && password === 'morsy2025') {
        onLogin('مدير النظام');
        return;
      }

      // التحقق من المستخدمين المسجلين
      const user = storedUsers.find((u: any) => u.username === username && u.password === password);
      if (user) {
        onLogin(user.fullName || user.username);
      } else {
        setError('بيانات الدخول غير صحيحة');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-['Cairo']" dir="rtl">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/10 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10 border border-white/20 animate-in fade-in zoom-in-95 duration-500">
        <div className="p-8 pt-12 text-center bg-slate-50 border-b border-slate-100">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">
            MORSY <span className="text-sky-600">ERP</span>
          </h1>
          <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">
            {isRegister ? 'إنشاء حساب محاسب جديد' : 'بوابة الإدارة المتكاملة'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-5">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-2xl animate-pulse">
              ⚠️ {error}
            </div>
          )}

          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase mr-1">الاسم الكامل</label>
              <input 
                type="text" required
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none transition-all"
                placeholder="أدخل اسمك الثلاثي"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase mr-1">اسم المستخدم</label>
            <input 
              type="text" required
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none transition-all"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase mr-1">كلمة المرور</label>
            <input 
              type="password" required
              className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-sky-500/20 outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all transform active:scale-[0.98] mt-4"
          >
            {isRegister ? 'تأكيد إنشاء الحساب' : 'تسجيل الدخول للنظام'}
          </button>

          <div className="pt-4 text-center">
            <button 
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
              className="text-[11px] font-bold text-sky-600 hover:underline"
            >
              {isRegister ? 'لديك حساب بالفعل؟ سجل دخولك' : 'ليس لديك حساب؟ اطلب صلاحية وصول'}
            </button>
          </div>

          <div className="pt-6 text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase">شركة مرسي لنظم المعلومات © 2025</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
