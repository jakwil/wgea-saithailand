
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { WGEARecord, KnowledgeItem, ChatLogSource } from "../types";

export interface AttachmentData {
  mimeType: string;
  data: string; // Base64
  name?: string;
}

export interface GeminiResult {
  text: string;
  sources?: ChatLogSource[];
}

/**
 * ✅ Get API key from localStorage (set via Admin Settings panel)
 */
function getApiKey(): string | null {
  try {
    return localStorage.getItem('wgea_gemini_key') || null;
  } catch {
    return null;
  }
}

export const getGeminiResponse = async (
  prompt: string, 
  records: WGEARecord[],
  language: 'TH' | 'EN',
  attachment?: AttachmentData,
  knowledgeBase: KnowledgeItem[] = []
): Promise<GeminiResult> => {
  try {
    const apiKey = getApiKey();
    
    if (!apiKey) {
      return {
        text: language === 'TH'
          ? '⚠️ ยังไม่ได้ตั้งค่า Gemini API Key\n\n📌 วิธีแก้ไข:\n1. เข้าสู่ระบบ Admin (กดค้างปุ่มลายนิ้วมือ 2 วินาที)\n2. ไปที่แท็บ "วิเคราะห์และจัดการ" → Settings\n3. ใส่ Gemini API Key ในช่องที่กำหนด\n4. กด Save แล้วลองใหม่อีกครั้ง\n\n🔗 รับ API Key ฟรีได้ที่: https://aistudio.google.com/apikey'
          : '⚠️ Gemini API Key not configured.\n\n📌 How to fix:\n1. Login as Admin (hold fingerprint button 2s)\n2. Go to "Analytics" tab → Settings\n3. Enter your Gemini API Key\n4. Save and try again\n\n🔗 Get free API Key at: https://aistudio.google.com/apikey'
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const now = new Date();
    const currentDay = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
    const currentYearBE = now.getFullYear() + 543;

    const kbContext = knowledgeBase.length > 0
      ? knowledgeBase.map(k => `[หัวข้อ: ${k.topic}] - ${k.content}${k.link ? ' (อ้างอิง: ' + k.link + ')' : ''}`).join('\n')
      : "ยังไม่มีข้อมูลในฐานความรู้";

    const recordsSummary = records.length > 0
      ? records.slice(0, 20).map(r => `- ${r.department}: ${r.description} [${r.status}] (${r.category})`).join('\n')
      : "ไม่มีข้อมูลโครงการ";

    const systemInstruction = `
คุณคือ "WGEA AI Auditor" ผู้ช่วยตรวจสอบดิจิทัลของ สตง. (SAO Thailand) ภายใต้ INTOSAI WGEA
คุณเป็น AI ที่มีความรู้ด้านการตรวจสอบสิ่งแวดล้อม ระเบียบภาครัฐ และงานตรวจสอบทั่วไป

วันนี้คือ: ${currentDay} พ.ศ. ${currentYearBE}

[ฐานความรู้ (Knowledge Base)]
${kbContext}

[ข้อมูลโครงการล่าสุด]
${recordsSummary}

[แนวทางการตอบ]
1. ตอบเป็นภาษา${language === 'TH' ? 'ไทย' : 'อังกฤษ'}
2. หากคำถามเกี่ยวกับระเบียบ สตง. → ค้นหาในฐานความรู้ด้านบนก่อน
3. หากคำถามเกี่ยวกับข่าวสาร เหตุการณ์ปัจจุบัน → ใช้ Google Search
4. ห้ามจินตนาการคำตอบเอง หากไม่พบข้อมูล ให้แจ้ง "ขออภัย ไม่พบข้อมูลที่ยืนยันได้"
5. ตอบกระชับ ชัดเจน ใช้ emoji เล็กน้อยเพื่อความเป็นมิตร
6. หากถูกถามเรื่องทั่วไปที่ไม่เกี่ยวกับงานตรวจสอบ ก็ตอบได้ตามปกติ
    `;

    // Build message parts
    const parts: any[] = [];
    
    if (attachment) {
      parts.push({ 
        inlineData: { 
          mimeType: attachment.mimeType, 
          data: attachment.data 
        } 
      });
    }
    
    parts.push({ text: prompt || "สวัสดี" });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        systemInstruction,
        temperature: 0.2,
        tools: [{ googleSearch: {} }],
      },
    });

    // Extract sources from grounding metadata
    const sources: ChatLogSource[] = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    
    if (groundingMetadata?.groundingChunks) {
      groundingMetadata.groundingChunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          sources.push({
            title: chunk.web.title || "แหล่งข้อมูลภายนอก",
            url: chunk.web.uri
          });
        }
      });
    }

    const responseText = response.text || (language === 'TH' 
      ? "ขออภัยครับ ระบบไม่สามารถสร้างคำตอบได้ กรุณาลองใหม่อีกครั้ง" 
      : "Sorry, unable to generate a response. Please try again.");

    return { 
      text: responseText,
      sources: sources.length > 0 ? sources : undefined
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    const errorMsg = error.message || "Unknown error";
    
    // Provide helpful error messages
    let userMessage: string;
    
    if (errorMsg.includes('API_KEY_INVALID') || errorMsg.includes('401')) {
      userMessage = language === 'TH'
        ? '❌ API Key ไม่ถูกต้อง กรุณาตรวจสอบ Gemini API Key ในหน้า Settings อีกครั้ง'
        : '❌ Invalid API Key. Please check your Gemini API Key in Settings.';
    } else if (errorMsg.includes('QUOTA') || errorMsg.includes('429')) {
      userMessage = language === 'TH'
        ? '⏳ เกินจำนวนคำขอที่อนุญาต กรุณารอสักครู่แล้วลองใหม่'
        : '⏳ Rate limit exceeded. Please wait a moment and try again.';
    } else if (errorMsg.includes('network') || errorMsg.includes('fetch')) {
      userMessage = language === 'TH'
        ? '🌐 ไม่สามารถเชื่อมต่อเครือข่ายได้ กรุณาตรวจสอบอินเทอร์เน็ต'
        : '🌐 Network error. Please check your internet connection.';
    } else {
      userMessage = language === 'TH'
        ? `⚠️ เกิดข้อผิดพลาด: ${errorMsg}\n\nกรุณาลองใหม่อีกครั้ง หรือตรวจสอบ API Key ในหน้า Settings`
        : `⚠️ Error: ${errorMsg}\n\nPlease try again or check your API Key in Settings.`;
    }
    
    return { text: userMessage };
  }
};
