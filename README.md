
# INTOSAI WGEA - SAO Thailand Portal v3.0

## 🔧 สิ่งที่แก้ไข (What's Fixed)

### 1. ✅ Google Sheets เป็น Database — ทำงานได้สมบูรณ์
- **ปัญหาเดิม:** Field mapping ระหว่าง Frontend ↔ Google Sheets ไม่ตรงกัน, CORS issues
- **แก้ไข:** 
  - `backend_gas.gs` เขียนใหม่ — ใช้ camelCase headers ตรงกับ Frontend
  - เพิ่ม CORS support, Error handling ที่ดีขึ้น
  - Sync ครบทุก collection: Records, Knowledge, Highlights, Documents, FocusAreas, Events
  - เพิ่ม File Upload to Google Drive

### 2. ✅ AI Chatbot — ทำงานได้สมบูรณ์
- **ปัญหาเดิม:** ใช้ `import.meta.env.VITE_GEMINI_API_KEY` ซึ่งไม่ทำงานใน client-side (esm.sh)
- **แก้ไข:**
  - API Key เก็บใน localStorage แทน (ตั้งค่าผ่าน Admin Settings UI)
  - แสดงข้อความแนะนำชัดเจนเมื่อยังไม่มี API Key
  - Error messages ที่ชัดเจน (API Key ผิด, Rate Limit, Network Error)

### 3. ✅ Data Flow ที่สมบูรณ์
- Admin แก้ไขข้อมูล → กด Publish → ส่งไป Google Sheets
- User อื่นเปิดลิงก์เดียวกัน → โหลดข้อมูลจาก Google Sheets → เห็นข้อมูลล่าสุด
- Auto-refresh ทุก 60 วินาที + รีเฟรชเมื่อกลับมาที่ Tab

---

## 📋 วิธีติดตั้ง (Setup Guide)

### ขั้นตอน 1: ตั้งค่า Google Apps Script (Backend)

1. เปิด Google Sheets ใหม่ → Extensions → Apps Script
2. ลบโค้ดเดิมทั้งหมด → วาง **`backend_gas.gs`** ทั้งหมดลงไป
3. กด Run → เลือก `testSetup` → อนุญาต Permissions → จะสร้าง Sheet tabs อัตโนมัติ
4. Deploy → **New Deployment** → เลือก **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. **คัดลอก Web App URL** (เริ่มต้นด้วย `https://script.google.com/macros/s/...`)

### ขั้นตอน 2: ตั้งค่า Gemini API Key (AI Chatbot)

1. ไปที่ https://aistudio.google.com/apikey
2. กด "Create API Key" → เลือก Project
3. **คัดลอก API Key** (เริ่มต้นด้วย `AIzaSy...`)

### ขั้นตอน 3: ตั้งค่าในเว็บ

1. เปิดเว็บ Portal
2. **เข้า Admin Mode** → กดค้างปุ่มลายนิ้วมือ 🔐 ที่มุมขวาบน 2 วินาที
3. ใส่รหัส: `12qwaszx`
4. ไปที่แท็บ **"วิเคราะห์และจัดการ"** (Analytics) → **Settings**
5. วาง **Backend URL** ในช่อง "Backend Script URL"
6. วาง **Gemini API Key** ในช่อง "Gemini API Key"
7. กด **"บันทึกการตั้งค่า"**
8. กด **"เผยแพร่ข้อมูลทั้งหมด"** เพื่อส่ง Mock Data ไปยัง Google Sheets

### ขั้นตอน 4: ทดสอบ

1. ✅ เพิ่ม/แก้ไขข้อมูล → กด Publish → ตรวจสอบใน Google Sheets
2. ✅ เปิดเว็บในอีก Browser → ข้อมูลควรตรงกัน
3. ✅ กดปุ่ม Robot 🤖 → พิมพ์คำถาม → AI ควรตอบได้

---

## 📁 ไฟล์ที่แก้ไข

| ไฟล์ | สิ่งที่แก้ไข |
|------|-------------|
| `backend_gas.gs` | เขียนใหม่ทั้งหมด — field mapping, CORS, file upload |
| `services/geminiService.ts` | แก้ API Key ให้ใช้ localStorage แทน env vars |
| `components/ManagementView.tsx` | เพิ่มช่อง Gemini API Key, ปรับปรุง KB management |
| `App.tsx` | แก้ data flow, error handling, sync logic |
| `README.md` | คู่มือติดตั้งฉบับสมบูรณ์ |

---

## 🔄 การทำงาน (Data Flow)

```
[Admin แก้ไขข้อมูล] 
    ↓ กด Publish
[Frontend POST → Google Apps Script] 
    ↓ 
[GAS เขียนลง Google Sheets]
    ↓
[User อื่นเปิดเว็บ → Frontend GET → GAS อ่าน Sheets → ส่งกลับ JSON]
    ↓
[Frontend แสดงข้อมูลล่าสุด]
```

## 💬 AI Chatbot Flow

```
[User พิมพ์คำถาม]
    ↓
[ChatView → geminiService.ts]
    ↓ ส่ง prompt + Knowledge Base + Records context
[Gemini 2.0 Flash + Google Search Grounding]
    ↓
[แสดงคำตอบ + แหล่งอ้างอิง]
```
