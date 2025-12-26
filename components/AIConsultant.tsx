
import React, { useState, useEffect } from 'react';
import { analyzeFinancialHealth } from '../services/geminiService';
import { Project, Transaction } from '../types';
import { MOCK_PROJECTS, MOCK_TRANSACTIONS } from '../constants';

const AIConsultant: React.FC = () => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isKeyActive, setIsKeyActive] = useState(false);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (window.aistudio) {
      const active = await window.aistudio.hasSelectedApiKey();
      setIsKeyActive(active);
    }
  };

  const handleActivate = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setIsKeyActive(true);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    const savedProjects = localStorage.getItem('projects_data');
    const savedTransactions = localStorage.getItem('transactions_data');
    const projects: Project[] = savedProjects ? JSON.parse(savedProjects) : MOCK_PROJECTS;
    const transactions: Transaction[] = savedTransactions ? JSON.parse(savedTransactions) : MOCK_TRANSACTIONS;
    
    const result = await analyzeFinancialHealth(projects, transactions);
    
    if (result === "KEY_ERROR") {
      setIsKeyActive(false);
      alert("يرجى تفعيل مفتاح API الخاص بك لاستخدام ميزات الذكاء الاصطناعي.");
    } else {
      setAnalysis(result);
    }
    setLoading(false);
  };

  const exportProfessionalWord = () => {
    if (!analysis) return;
    const dateStr = new Date().toLocaleDateString('ar-EG');
    
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40' lang='ar' dir='rtl'>
      <head>
        <meta charset='utf-8'>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.8; color: #1e293b; padding: 40px; }
          .report-header { text-align: center; border-bottom: 4px solid #0ea5e9; margin-bottom: 40px; padding-bottom: 20px; }
          .report-title { color: #0ea5e9; font-size: 28pt; font-weight: bold; margin: 0; }
          .report-meta { font-size: 11pt; color: #64748b; margin-top: 10px; }
          .report-body { font-size: 13pt; text-align: justify; background: #f8fafc; padding: 30px; border-radius: 15px; border: 1px solid #e2e8f0; }
          .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 10pt; text-align: center; color: #94a3b8; }
        </style>
      </head>
      <body>
        <div class="report-header">
          <h1 class="report-title">تقرير الاستشارة المالية والرقابة</h1>
          <div class="report-meta">صادر عن شركة مرسي للمقاولات | التاريخ: ${dateStr}</div>
        </div>
        <div class="report-body">${analysis.replace(/\n/g, '<br>')}</div>
        <div class="footer">تم إنشاء هذا التقرير الذكي بواسطة محرك Gemini Pro المتطور. جميع الحقوق محفوظة © 2025</div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `تقرير_استراتيجي_مطور_${new Date().toISOString().split('T')[0]}.doc`;
    link.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8" dir="rtl">
      {!isKeyActive ? (
        <div className="bg-white rounded-[2.5rem] p-16 text-center border border-slate-200 shadow-xl animate-in zoom-in-95">
          <div className="w-24 h-24 bg-sky-50 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl shadow-inner">🔑</div>
          <h3 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">تفعيل المستشار المالي الذكي</h3>
          <p className="text-slate-500 max-w-md mx-auto mb-10 font-bold leading-relaxed text-lg">
            أنت على وشك الوصول لأقوى ميزات النظام. يرجى تفعيل مفتاح الـ API الخاص بك للبدء في تحليل البيانات.
          </p>
          <div className="flex flex-col gap-5 max-w-sm mx-auto">
            <button onClick={handleActivate} className="px-10 py-5 bg-sky-600 text-white rounded-2xl font-black shadow-2xl shadow-sky-600/30 active:scale-95 transition-all text-lg">
              تفعيل مفتاح API الآن
            </button>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-sm text-sky-600 font-bold hover:underline italic">تعرف على كيفية الحصول على مفتاح مجاني</a>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-gradient-to-br from-slate-900 to-sky-950 rounded-[3rem] p-12 text-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-[100px]"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-5 mb-8">
                <div className="w-16 h-16 bg-sky-500 rounded-3xl flex items-center justify-center text-3xl shadow-2xl">✨</div>
                <div>
                  <h3 className="text-4xl font-black tracking-tight">المستشار الاستراتيجي</h3>
                  <p className="text-sky-300 font-bold text-sm uppercase tracking-widest mt-1">محرك تحليل البيانات المدعوم بـ Gemini</p>
                </div>
              </div>
              <p className="text-sky-100 text-xl max-w-2xl font-medium leading-relaxed mb-12">
                سيتولى النظام مراجعة كافة مشاريعك وعملياتك المالية، لتزويدك برؤية شاملة ومقترحات لتحسين الأداء وتجنب أي تعثر مالي.
              </p>
              <button 
                onClick={handleAnalyze}
                disabled={loading}
                className="px-12 py-6 bg-sky-500 text-white font-black rounded-3xl shadow-2xl hover:bg-sky-400 transition-all flex items-center gap-5 group"
              >
                {loading ? (
                  <><span className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></span> جاري التحليل المعمق...</>
                ) : (
                  <>توليد التقرير الاستراتيجي <span className="group-hover:translate-x-[-8px] transition-transform">←</span></>
                )}
              </button>
            </div>
          </div>

          {analysis && (
            <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl p-12 animate-in fade-in slide-in-from-bottom-8 duration-700 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-3 h-full bg-sky-500"></div>
              <div className="flex items-center justify-between mb-10 pb-8 border-b border-slate-100">
                <h4 className="font-black text-slate-900 text-2xl flex items-center gap-4">
                  نتائج التحليل والرقابة المالية
                </h4>
                <button onClick={exportProfessionalWord} className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black shadow-xl hover:bg-slate-800 transition-all flex items-center gap-3 active:scale-95">
                  <span>📄</span> تحميل تقرير مجلس الإدارة (Word)
                </button>
              </div>
              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap font-bold bg-slate-50/50 p-10 rounded-[2rem] border border-slate-100 italic text-lg shadow-inner">
                {analysis}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AIConsultant;
