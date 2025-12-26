
import { GoogleGenAI } from "@google/genai";
import { Project, Transaction } from "../types";

export const analyzeFinancialHealth = async (projects: Project[], transactions: Transaction[]) => {
  // إنشاء نسخة جديدة من المحرك لضمان الحصول على أحدث مفتاح API تم اختياره من المتصفح
  const API_KEY = process.env.API_KEY;
  if (!API_KEY) return "KEY_ERROR";

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const projectContext = projects.map(p => ({
    الاسم: p.name,
    الميزانية: p.budget,
    المنصرف: p.spent,
    الإنجاز: p.progress + "%",
    الحالة: p.status,
    الكفاءة: ((p.spent / p.budget) * 100).toFixed(1) + "%"
  }));

  const transactionContext = transactions.slice(0, 10).map(t => ({
    التاريخ: t.date,
    المبلغ: t.amount,
    النوع: t.type,
    البيان: t.description
  }));

  const prompt = `
    بصفتك كبير المستشارين الماليين لشركة مقاولات (MORSY ERP):
    حلل البيانات التالية وقدم تقريراً استراتيجياً لمجلس الإدارة يتضمن:
    
    1. ملخص تنفيذي (Executive Summary) للموقف المالي الحالي.
    2. مؤشرات الأداء الرئيسي (KPIs): تحليل كفاءة الصرف مقابل الإنجاز الفعلي.
    3. رصد المخاطر: تحديد المشاريع التي تحتاج تدخل عاجل.
    4. التوصيات المالية: 3 خطوات عملية لتحسين الربحية وتقليل الهالك.

    البيانات:
    المشاريع: ${JSON.stringify(projectContext)}
    آخر العمليات: ${JSON.stringify(transactionContext)}
    
    اكتب التقرير بلغة عربية رسمية فصحى ومنسقة بشكل ممتاز.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
        thinkingConfig: { thinkingBudget: 24000 }
      }
    });
    return response.text || "فشل النظام في صياغة التقرير. حاول مرة أخرى.";
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    if (error.message?.includes("Requested entity was not found") || error.message?.includes("API_KEY")) {
      return "KEY_ERROR";
    }
    return "حدث خطأ أثناء الاتصال بالمستشار الذكي. يرجى التحقق من مفتاح API والاتصال بالإنترنت.";
  }
};

export const generateDocumentContent = async (type: string, description: string) => {
  const API_KEY = process.env.API_KEY;
  if (!API_KEY) return "يرجى تفعيل مفتاح API أولاً.";
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const prompt = `أنت خبير صياغة قانونية وإدارية لشركات المقاولات. قم بصياغة مستند رسمي نوعه: ${type}. التفاصيل المطلوبة: ${description}. التزم بالصيغة الرسمية والقانونية المعمول بها في شركات المقاولات الكبرى.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "فشل توليد المستند.";
  } catch (error) {
    return "خطأ في الاتصال بالذكاء الاصطناعي.";
  }
};
