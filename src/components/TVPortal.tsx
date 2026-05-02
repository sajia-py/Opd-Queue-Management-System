import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { Clinic, Token } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, ChevronRight, Hospital, Clock } from 'lucide-react';

export default function TVPortal() {
  const { t, i18n } = useTranslation();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [callingToken, setCallingToken] = useState<Token | null>(null);
  
  const isUrdu = i18n.language === 'ur';

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'clinics'), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Clinic));
      setClinics(docs);

      // Check if any clinic just updated their calling number
      const busyClinic = docs.find(c => c.status === 'busy');
      if (busyClinic) {
          // In real app, we'd trigger audio announcement here
      }
    });

    return () => unsub();
  }, []);

  return (
    <div className={`min-h-screen bg-slate-900 text-white flex flex-col font-sans ${isUrdu ? 'urdu' : 'eng'}`}>
      {/* Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-6 lg:px-10 flex items-center justify-between shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 lg:w-12 lg:h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl lg:text-2xl shadow-lg shadow-emerald-100 shrink-0">N</div>
          <div className="min-w-0">
            <h1 className="text-sm lg:text-xl font-black text-slate-800 leading-tight tracking-tight uppercase truncate">{t('hospital_name')}</h1>
            <p className="text-[8px] lg:text-[10px] text-slate-500 uppercase tracking-widest font-bold truncate">LIVE QUEUE STATUS • براہ راست صورتحال</p>
          </div>
        </div>
        <div className="flex items-center gap-4 lg:gap-6 shrink-0">
           <div className="px-3 py-1.5 lg:px-4 lg:py-2 bg-slate-100 rounded-full text-slate-800 flex items-center gap-2 border border-slate-200">
              <span className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm lg:text-2xl font-mono font-black">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
           </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 p-6 lg:p-12 pb-32">
        {/* Main "Now Calling" Announcement Area */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-6 lg:gap-10">
           <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 min-h-[400px]">
              {clinics.filter(c => c.status === 'busy').map((c) => (
                <motion.div 
                  key={c.id} 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white/10 rounded-[2rem] lg:rounded-[3rem] p-6 lg:p-10 border border-white/10 flex flex-col items-center justify-center text-center space-y-4 lg:space-y-6 relative overflow-hidden group"
                >
                   <div className="absolute top-0 right-0 p-4 lg:p-6 opacity-20">
                      <Volume2 size={32} className="animate-pulse lg:hidden block" />
                      <Volume2 size={48} className="animate-pulse hidden lg:block" />
                   </div>
                   <p className="text-emerald-400 font-black text-lg lg:text-2xl tracking-[0.2em] uppercase">{isUrdu ? c.urduName : c.name}</p>
                   <h3 className="text-8xl lg:text-[14rem] leading-none font-black font-mono tracking-tighter text-white drop-shadow-2xl">
                     {c.currentNumber}
                   </h3>
                   <div className="bg-emerald-600/20 w-full p-4 lg:p-6 rounded-2xl lg:rounded-3xl border border-emerald-500/30 flex flex-col gap-1 lg:gap-2 items-center">
                      <span className="text-[10px] lg:text-xs font-bold text-emerald-400 uppercase tracking-widest">{t('please_proceed')}</span>
                      <span className="text-2xl lg:text-5xl font-black text-white uppercase">Room {c.roomNumber}</span>
                   </div>
                </motion.div>
              ))}
              {clinics.filter(c => c.status === 'busy').length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center text-white/20 space-y-6 border-2 border-dashed border-white/5 rounded-[2rem] lg:rounded-[3rem] py-20">
                   <Hospital size={80} strokeWidth={0.5} className="lg:hidden" />
                   <Hospital size={160} strokeWidth={0.5} className="hidden lg:block" />
                   <p className="text-xl lg:text-3xl font-black tracking-widest uppercase italic">Waiting for Dispatch</p>
                </div>
              )}
           </div>
        </div>

        {/* Sidebar Status */}
        <div className="col-span-1 lg:col-span-4 flex flex-col">
           <div className="bg-white/5 rounded-[2rem] lg:rounded-[3rem] p-6 lg:p-10 border border-white/5 shadow-2xl flex flex-col flex-1">
              <h3 className="text-xl lg:text-2xl font-black mb-6 lg:mb-10 lg:border-b border-white/10 pb-4 lg:pb-6 text-emerald-400 tracking-tighter uppercase">Clinic Summary</h3>
              <div className="space-y-4 lg:space-y-8 flex-1">
                {clinics.map(c => (
                   <div key={c.id} className="flex justify-between items-center p-4 lg:p-6 bg-white/5 rounded-2xl lg:rounded-3xl border border-white/5">
                      <div className="space-y-1 overflow-hidden">
                        <p className="font-black text-base lg:text-xl text-white uppercase tracking-tight truncate">{isUrdu ? c.urduName : c.name}</p>
                        <p className="text-[8px] lg:text-[10px] text-white/40 uppercase font-bold tracking-widest leading-none">ROOM {c.roomNumber} • DR. {c.doctorName.split(' ').pop()}</p>
                      </div>
                      <div className="text-right shrink-0">
                         <span className="text-[8px] lg:text-[10px] font-black text-white/20 block uppercase tracking-widest mb-1">Serving</span>
                         <span className="text-2xl lg:text-4xl font-mono font-black text-emerald-400">{c.currentNumber || '---'}</span>
                      </div>
                   </div>
                ))}
              </div>
              <div className="mt-8 lg:mt-10 bg-amber-400/10 p-4 lg:p-6 rounded-2xl lg:rounded-3xl border border-amber-400/20">
                 <p className="text-xs lg:text-sm text-amber-400 font-bold text-center leading-relaxed">
                   Please keep your token nearby. <br />
                   <span className="urdu text-base lg:text-lg mt-2 block tracking-normal">براہ کرم اپنا ٹوکن سنبھال کر رکھیں اور اپنی باری کا انتظار کریں</span>
                 </p>
              </div>
           </div>
        </div>
      </div>

      {/* Ticker Tape */}
      <footer className="h-14 bg-emerald-600 flex items-center overflow-hidden whitespace-nowrap">
         <div className="animate-marquee flex gap-20">
            {[1,2,3,4].map(i => (
              <p key={i} className="text-lg font-black uppercase tracking-widest text-emerald-50 leading-none">
                 SERVICE NOTICE: OPD HOURS 08:00 AM TO 02:00 PM • PLEASE MAINTAIN SOCIAL DISTANCING • صابن سے ہاتھ دھوئیں • THANK YOU
              </p>
            ))}
         </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: inline-flex;
          animation: marquee 40s linear infinite;
        }
      `}} />
    </div>
  );
}
