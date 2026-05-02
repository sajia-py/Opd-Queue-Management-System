import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Loader2, Hospital, QrCode, Clock, Users } from 'lucide-react';
import { Clinic, Token } from '../types';

export default function PatientPortal() {
  const { t, i18n } = useTranslation();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [searchToken, setSearchToken] = useState('');
  const [activeToken, setActiveToken] = useState<Token | null>(null);
  const [clinicForToken, setClinicForToken] = useState<Clinic | null>(null);
  const [loading, setLoading] = useState(true);
  const [aheadCount, setAheadCount] = useState(0);

  const isUrdu = i18n.language === 'ur';

  useEffect(() => {
    const q = query(collection(db, 'clinics'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Clinic));
      setClinics(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activeToken) {
      const q = query(
        collection(db, `clinics/${activeToken.clinicId}/tokens`),
        where('status', 'in', ['waiting', 'priority']),
        orderBy('createdAt', 'asc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const waitingList = snapshot.docs.map(d => d.id);
        const pos = waitingList.indexOf(activeToken.id);
        setAheadCount(pos > 0 ? pos : 0);
      });
      return () => unsubscribe();
    }
  }, [activeToken]);

  const handleSearch = () => {
    if (!searchToken) return;
    setLoading(true);
    let found = false;
    
    // In a real app, you'd search by phone or token ID specifically
    // Here we scan all clinic token subcollections for simplicity in demo
    clinics.forEach(clinic => {
      const q = query(collection(db, `clinics/${clinic.id}/tokens`), where('tokenNumber', '==', parseInt(searchToken)));
      onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          const tokenData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Token;
          setActiveToken(tokenData);
          setClinicForToken(clinic);
          found = true;
        }
      });
    });
    
    setTimeout(() => {
      setLoading(false);
      if (!found) {
        // Handle not found
      }
    }, 1500);
  };

  if (loading && clinics.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-hospital-green" />
      </div>
    );
  }

  return (
    <div className={`flex flex-col min-h-screen pb-10 ${isUrdu ? 'urdu' : 'eng'}`}>
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
              <Hospital size={20} />
            </div>
            <div>
              <h1 className="font-black text-lg leading-tight uppercase tracking-tight text-slate-800">{t('hospital_name')}</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">SMART QUEUE • سمارٹ قطار</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-md mx-auto w-full space-y-6">
        {!activeToken ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">{t('track_token')}</h2>
                <p className="text-xs text-slate-400 font-medium">{isUrdu ? 'اپنی پوزیشن جاننے کے لیے ٹوکن نمبر درج کریں' : 'Enter your token number to see live position'}</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] block mb-2">{t('token_number')}</label>
                  <input
                    type="number"
                    placeholder="e.g. 102"
                    className={`w-full p-4 bg-slate-50 rounded-xl border border-slate-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/5 focus:outline-none text-3xl font-black text-center ${isUrdu ? 'placeholder:text-right' : ''}`}
                    value={searchToken}
                    onChange={(e) => setSearchToken(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white p-5 rounded-2xl font-black text-lg transition-all shadow-xl active:scale-95 flex flex-col items-center justify-center"
                >
                  <span>{t('search')}</span>
                  <span className="text-[10px] opacity-75 font-normal uppercase tracking-widest mt-1">تلاش کریں</span>
                </button>
              </div>
            </div>

            {/* Call to Action for New Tokens */}
            <div className="bg-emerald-600 p-8 rounded-3xl text-white shadow-xl shadow-emerald-100 flex flex-col items-center text-center space-y-4">
               <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                 <QrCode size={24} />
               </div>
               <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">{isUrdu ? 'نیا ٹوکن حاصل کریں' : 'New Patient?'}</h3>
                  <p className="text-sm opacity-80 font-medium">
                    {isUrdu ? 'ٹوکن کے لیے استقبالیہ ڈیسک پر تشریف لے جائیں' : 'Please proceed to the Reception Desk to register and get your token.'}
                  </p>
               </div>
               <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  RECEPTION IS OPEN
               </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 text-center space-y-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('token_number')}</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold">ACTIVE</span>
              </div>
              
              <h2 className="text-8xl font-black text-slate-800 font-mono tracking-tighter">
                {activeToken.tokenNumber}
              </h2>
              
              <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-left">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('room')}</p>
                  <p className="font-bold text-xl text-slate-800">{clinicForToken?.roomNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{isUrdu ? 'کلینک' : 'Clinic'}</p>
                  <p className="font-bold text-xl text-slate-800">{isUrdu ? clinicForToken?.urduName : clinicForToken?.name}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col items-center text-center">
                <Users className="text-emerald-600 mb-2 opacity-50" size={20} />
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">{t('your_position')}</p>
                <p className="text-3xl font-black text-slate-800">{aheadCount + 1}</p>
                <div className="mt-1 flex items-center gap-1">
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                   <p className="text-[10px] text-emerald-600 font-bold uppercase">{aheadCount} {t('patients_ahead')}</p>
                </div>
              </div>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col items-center text-center">
                <Clock className="text-emerald-600 mb-2 opacity-50" size={20} />
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">{t('est_wait')}</p>
                <p className="text-3xl font-black text-slate-800">~{aheadCount * 5 + 5}</p>
                <p className="text-[10px] text-slate-500 font-medium">{t('mins')}</p>
              </div>
            </div>

            <div className="bg-emerald-600/5 border border-emerald-600/10 p-4 rounded-xl flex items-start gap-3">
              <div className="w-6 h-6 bg-emerald-600 text-white rounded-full flex shrink-0 items-center justify-center font-black text-[14px]">!</div>
              <p className="text-[11px] leading-tight text-emerald-900">
                We will SMS you when <b>3 patients</b> are left before your turn. Please stay nearby.
              </p>
            </div>

            <button 
              onClick={() => setActiveToken(null)}
              className="w-full py-4 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-widest transition-colors"
            >
              {isUrdu ? 'دوسرا ٹوکن تلاش کریں' : 'Track another token'}
            </button>
          </motion.div>
        )}

        <div className="space-y-4 pt-10">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-bold text-lg uppercase tracking-tight">{isUrdu ? 'دیگر کلینکس' : 'Other Clinics'}</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Live Updates</span>
          </div>
          <div className="space-y-3">
            {clinics.map(clinic => (
              <div key={clinic.id} className="bg-white p-5 rounded-2xl shadow-sm flex items-center justify-between border border-slate-200 hover:border-emerald-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-slate-800">
                    {clinic.roomNumber}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{isUrdu ? clinic.urduName : clinic.name}</h4>
                    <p className="text-[11px] text-slate-500">{clinic.doctorName}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{t('token_number')}</p>
                   <p className="font-mono font-black text-xl text-emerald-600">{clinic.currentNumber || '---'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="mt-auto p-4 text-center">
         <p className="text-xs text-gray-400">© {new Date().getFullYear()} {t('hospital_name')} Smart Queue System</p>
      </footer>
    </div>
  );
}
