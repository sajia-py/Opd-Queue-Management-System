import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from './lib/firebase';
import { setDoc, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import PatientPortal from './components/PatientPortal';
import ReceptionPortal from './components/ReceptionPortal';
import DoctorPortal from './components/DoctorPortal';
import TVPortal from './components/TVPortal';
import { Globe, User, ShieldCheck, Monitor, Stethoscope, ClipboardCheck } from 'lucide-react';
import './i18n';

type ViewMode = 'patient' | 'reception' | 'doctor' | 'tv';

export default function App() {
  const { t, i18n } = useTranslation();
  const [viewMode, setViewMode] = useState<ViewMode>('patient');
  
  // Seed initial clinic data if it doesn't exist
  useEffect(() => {
    const seedClinics = async () => {
      const clinics = [
        { id: 'clinic1', name: 'General Medicine', urduName: 'جنرل میڈیسن', roomNumber: '04', doctorName: 'Dr. Arsalan Khan', status: 'available', currentNumber: 0 },
        { id: 'clinic2', name: 'Pediatrics', urduName: 'بچوں کا کلینک', roomNumber: '12', doctorName: 'Dr. Fatima Zahra', status: 'available', currentNumber: 0 },
        { id: 'clinic3', name: 'Cardiology', urduName: 'امراض قلب', roomNumber: '08', doctorName: 'Dr. Zaid Ahmed', status: 'available', currentNumber: 0 },
        { id: 'clinic4', name: 'Orthopedics', urduName: 'ہڈیوں کا کلینک', roomNumber: '15', doctorName: 'Dr. Sarah Bilal', status: 'available', currentNumber: 0 }
      ];

      for (const clinic of clinics) {
        const clinicRef = doc(db, 'clinics', clinic.id);
        const docSnap = await getDoc(clinicRef);
        if (!docSnap.exists()) {
          await setDoc(clinicRef, {
            ...clinic,
            lastUpdated: serverTimestamp()
          });
        }
      }
    };
    seedClinics();
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ur' : 'en';
    i18n.changeLanguage(newLang);
  };

  const renderView = () => {
    switch (viewMode) {
      case 'patient': return <PatientPortal />;
      case 'reception': return <ReceptionPortal />;
      case 'doctor': return <DoctorPortal />;
      case 'tv': return <TVPortal />;
      default: return <PatientPortal />;
    }
  };

  return (
    <div className="relative">
      {/* View Switcher & Language Toggle (Floating for Demo) */}
      <div className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-50 flex flex-col gap-3 print:hidden max-w-[calc(100vw-2rem)]">
        <div className="bg-white shadow-2xl rounded-2xl lg:rounded-3xl p-2 lg:p-3 border border-slate-200 flex flex-col gap-2 lg:gap-3 overflow-hidden backdrop-blur-md bg-white/90">
          <div className="grid grid-cols-4 gap-1 lg:gap-2 border-b border-slate-100 pb-2 lg:pb-3">
            <button 
              onClick={() => setViewMode('patient')} 
              className={`flex flex-col items-center gap-0.5 lg:gap-1 p-1.5 lg:p-2 rounded-xl lg:rounded-2xl transition-all ${viewMode === 'patient' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <User size={16} className="lg:w-5 lg:h-5" />
              <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-tighter">Patient</span>
            </button>
            <button 
              onClick={() => setViewMode('reception')} 
              className={`flex flex-col items-center gap-0.5 lg:gap-1 p-1.5 lg:p-2 rounded-xl lg:rounded-2xl transition-all ${viewMode === 'reception' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <ClipboardCheck size={16} className="lg:w-5 lg:h-5" />
              <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-tighter">Reception</span>
            </button>
            <button 
              onClick={() => setViewMode('doctor')} 
              className={`flex flex-col items-center gap-0.5 lg:gap-1 p-1.5 lg:p-2 rounded-xl lg:rounded-2xl transition-all ${viewMode === 'doctor' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Stethoscope size={16} className="lg:w-5 lg:h-5" />
              <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-tighter">Doctor</span>
            </button>
            <button 
              onClick={() => setViewMode('tv')} 
              className={`flex flex-col items-center gap-0.5 lg:gap-1 p-1.5 lg:p-2 rounded-xl lg:rounded-2xl transition-all ${viewMode === 'tv' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Monitor size={16} className="lg:w-5 lg:h-5" />
              <span className="text-[7px] lg:text-[8px] font-black uppercase tracking-tighter">Display</span>
            </button>
          </div>
          <button 
            onClick={toggleLanguage}
            className="flex items-center justify-center gap-2 py-2 lg:py-3 px-3 lg:px-4 bg-slate-900 text-white rounded-xl lg:rounded-2xl font-black text-[9px] lg:text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-md active:scale-95"
          >
            <Globe size={12} className="text-emerald-400 lg:w-3.5 lg:h-3.5" />
            {i18n.language === 'en' ? 'اردو' : 'English'}
          </button>
        </div>
      </div>

      {renderView()}
    </div>
  );
}
