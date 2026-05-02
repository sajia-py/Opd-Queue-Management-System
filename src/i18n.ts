import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          "app_name": "Nishaan",
          "hospital_name": "Civil Hospital Karachi",
          "tagline": "Smart Token System",
          "patient_view": "Patient Portal",
          "reception_view": "Reception Desk",
          "doctor_view": "Doctor Panel",
          "tv_view": "Waiting Area Display",
          "get_token": "Get Token",
          "track_token": "Track Token",
          "search": "Search Status",
          "token_number": "Token Number",
          "your_position": "Your Position",
          "patients_ahead": "patients ahead of you",
          "est_wait": "Estimated Wait",
          "mins": "mins",
          "status_waiting": "Waiting",
          "status_called": "Being Called",
          "status_busy": "Busy",
          "status_break": "On Break",
          "next_patient": "Next Patient",
          "skip": "Skip",
          "pause": "Pause Queue",
          "resume": "Resume Queue",
          "emergency": "Emergency / Priority",
          "name": "Name",
          "phone": "Phone Number",
          "select_clinic": "Select Clinic",
          "room": "Room",
          "no_tokens": "No active tokens in queue",
          "now_calling": "Now Calling",
          "please_proceed": "Please proceed to"
        }
      },
      ur: {
        translation: {
          "app_name": "نشان",
          "hospital_name": "سول ہسپتال کراچی",
          "tagline": "سمارٹ ٹوکن سسٹم",
          "patient_view": "مریض کا پورٹل",
          "reception_view": "استقبالیہ ڈیسک",
          "doctor_view": "ڈاکٹر کا پینل",
          "tv_view": "انتظار گاہ ڈسپلے",
          "get_token": "ٹوکن حاصل کریں",
          "track_token": "ٹوکن تلاش کریں",
          "search": "تلاش کریں",
          "token_number": "ٹوکن نمبر",
          "your_position": "آپ کی پوزیشن",
          "patients_ahead": "مریض آپ سے آگے ہیں",
          "est_wait": "متوقع وقت",
          "mins": "منٹ",
          "status_waiting": "انتظار",
          "status_called": "بلایا جا رہا ہے",
          "status_busy": "مصروف",
          "status_break": "وقفہ",
          "next_patient": "اگلا مریض",
          "skip": "چھوڑ دیں",
          "pause": "قطار روک دیں",
          "resume": "قطار بحال کریں",
          "emergency": "ہنگامی / ترجیح",
          "name": "نام",
          "phone": "فون نمبر",
          "select_clinic": "کلینک منتخب کریں",
          "room": "کمرہ",
          "no_tokens": "قطار میں کوئی ٹوکن نہیں ہے",
          "now_calling": "اب بلایا جا رہا ہے",
          "please_proceed": "براہ کرم تشریف لائیں"
        }
      }
    },
    fallbackLng: "ur",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
