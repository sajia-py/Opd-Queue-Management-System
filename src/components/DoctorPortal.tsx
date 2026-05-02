import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, serverTimestamp, getDocs, limit } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { Token, Clinic } from '../types';
import { Play, SkipForward, Pause, CheckCircle, Users, LogOut, ArrowRight, UserCheck, User, Loader2, Stethoscope } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DoctorPortal() {
  const { t, i18n } = useTranslation();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinicId, setSelectedClinicId] = useState<string>('clinic1');
  const [activeClinic, setActiveClinic] = useState<Clinic | null>(null);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [currentPatient, setCurrentPatient] = useState<Token | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const isUrdu = i18n.language === 'ur';
  
  // Fetch all available clinics for selection
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'clinics'), (snapshot) => {
      setClinics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Clinic)));
    });
    return () => unsub();
  }, []);

  // Sync with selected clinic
  useEffect(() => {
    if (!selectedClinicId) return;

    const unsubClinic = onSnapshot(doc(db, 'clinics', selectedClinicId), (snapshot) => {
      if (snapshot.exists()) {
        setActiveClinic({ id: snapshot.id, ...snapshot.data() } as Clinic);
      }
    });

    const q = query(
      collection(db, `clinics/${selectedClinicId}/tokens`),
      where('status', 'in', ['waiting', 'priority']),
      orderBy('status', 'desc'), // priority first
      orderBy('createdAt', 'asc')
    );

    const unsubTokens = onSnapshot(q, (snapshot) => {
      setTokens(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Token)));
    });

    return () => {
      unsubClinic();
      unsubTokens();
    };
  }, [selectedClinicId]);

  const callNext = async () => {
    if (tokens.length === 0 || !activeClinic) return;
    setIsLoading(true);
    
    // Complete previous if any
    if (currentPatient) {
      await updateDoc(doc(db, `clinics/${selectedClinicId}/tokens`, currentPatient.id), {
        status: 'finished'
      });
    }

    const nextToken = tokens[0];
    await updateDoc(doc(db, `clinics/${selectedClinicId}/tokens`, nextToken.id), {
      status: 'called',
      calledAt: serverTimestamp()
    });

    await updateDoc(doc(db, 'clinics', activeClinic.id), {
      currentNumber: nextToken.tokenNumber,
      status: 'busy',
      lastUpdated: serverTimestamp()
    });

    setCurrentPatient(nextToken);
    setIsLoading(false);
  };

  const handleSkip = async () => {
    if (!currentPatient || !activeClinic) return;
    await updateDoc(doc(db, `clinics/clinic1/tokens`, currentPatient.id), {
      status: 'absent'
    });
    setCurrentPatient(null);
    await updateDoc(doc(db, 'clinics', activeClinic.id), {
      status: 'available'
    });
  };

  const handleFinish = async () => {
    if (!currentPatient || !activeClinic) return;
    await updateDoc(doc(db, `clinics/clinic1/tokens`, currentPatient.id), {
      status: 'finished'
    });
    setCurrentPatient(null);
    await updateDoc(doc(db, 'clinics', activeClinic.id), {
      status: 'available'
    });
  };

  if (!activeClinic && clinics.length > 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center animate-pulse">
           <Stethoscope size={32} className="text-emerald-600" />
        </div>
        <div>
          <h2 className="text-xl font-black uppercase text-slate-800">Select Doctor Terminal</h2>
          <p className="text-sm text-slate-500">Choose your assigned department to start serving</p>
        </div>
        <select 
          value={selectedClinicId}
          onChange={(e) => setSelectedClinicId(e.target.value)}
          className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm font-bold text-slate-700 outline-none"
        >
          {clinics.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
    );
  }

  if (!activeClinic) return <div className="p-20 text-center flex flex-col items-center gap-4"><Loader2 className="animate-spin text-emerald-600" /> Connecting to Hospital System...</div>;

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${isUrdu ? 'urdu' : 'eng'}`}>
      <header className="bg-white border-b border-slate-200 p-6 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 overflow-hidden border border-slate-200">
             <User size={28} />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-tight">{activeClinic.doctorName}</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Room {activeClinic.roomNumber} • {activeClinic.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-slate-500">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] uppercase font-black opacity-60 tracking-widest block underline underline-offset-4 decoration-emerald-200 decoration-2 mb-1">Active Terminal</span>
            <select 
              value={selectedClinicId}
              onChange={(e) => setSelectedClinicId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-black text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer"
            >
              {clinics.map(c => (
                <option key={c.id} value={c.id}>{isUrdu ? c.urduName : c.name}</option>
              ))}
            </select>
          </div>
          <button className="bg-slate-100 hover:bg-slate-200 p-3 rounded-xl transition-all border border-slate-200">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-8 grid grid-cols-12 gap-8 flex-1 pb-32">
        {/* Main Console */}
        <div className="col-span-12 lg:col-span-8 space-y-8 flex flex-col">
           <AnimatePresence mode="wait">
             {!currentPatient ? (
               <motion.div 
                 key="idle"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -20 }}
                 className="bg-white p-12 rounded-3xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center space-y-8 flex-1"
               >
                 <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 shadow-inner">
                   <Users size={64} className="text-slate-200" />
                 </div>
                 <div className="max-w-xs">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase mb-2">{tokens.length} Patients in Queue</h2>
                    <p className="text-sm text-slate-400 font-medium">Click below to start serving the next person in line.</p>
                 </div>
                <button 
                   onClick={callNext}
                   disabled={tokens.length === 0 || isLoading}
                   className="group relative bg-emerald-600 hover:bg-emerald-700 text-white px-8 lg:px-16 py-4 lg:py-8 rounded-2xl font-black text-lg lg:text-2xl shadow-xl shadow-emerald-100 transition-all flex flex-col items-center gap-1 disabled:opacity-50 disabled:grayscale active:scale-95"
                >
                   <span>CALL NEXT PATIENT</span>
                   <span className="text-xs opacity-75 font-normal uppercase tracking-[0.2em]">اگلا مریض بلائیں</span>
                 </button>
               </motion.div>
             ) : (
               <motion.div 
                 key="active"
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 1.05 }}
                 className="bg-white rounded-3xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden"
               >
                 <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Service in Progress</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Timer: 04:22</span>
                 </div>
                 <div className="p-12 flex flex-col items-center justify-center text-center space-y-8 flex-1">
                    <div className="space-y-1 lg:space-y-2">
                       <p className="text-[8px] lg:text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">{t('token_number')}</p>
                       <h2 className="text-7xl md:text-9xl lg:text-[10rem] font-black text-emerald-600 font-mono tracking-tighter leading-none">{currentPatient.tokenNumber}</h2>
                    </div>
                    <div className="space-y-1">
                       <p className="text-[8px] lg:text-[10px] text-slate-400 font-black uppercase tracking-widest">Confirmed Identity</p>
                       <h3 className="text-2xl lg:text-4xl font-bold text-slate-800 uppercase tracking-tight">{currentPatient.patientName}</h3>
                    </div>

                    <div className="w-full max-w-md pt-8 grid grid-cols-2 gap-4 border-t border-slate-100">
                       <button 
                        onClick={handleFinish}
                        className="col-span-2 bg-emerald-600 text-white py-6 rounded-2xl font-black text-xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 flex flex-col items-center justify-center"
                       >
                         <span>COMPLETE SESSION</span>
                         <span className="text-[10px] opacity-75 font-normal uppercase tracking-widest mt-1">مشاورت مکمل ہو گئی</span>
                       </button>
                       <button onClick={handleSkip} className="bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-500 py-4 rounded-xl font-bold border border-slate-200 transition-all uppercase text-[10px] tracking-widest">
                         Mark Absent
                       </button>
                       <button className="bg-slate-100 hover:bg-amber-50 hover:text-amber-600 text-slate-500 py-4 rounded-xl font-bold border border-slate-200 transition-all uppercase text-[10px] tracking-widest">
                         Pause Queue
                       </button>
                    </div>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>

        {/* Sidebar Status */}
        <div className="col-span-12 lg:col-span-4 space-y-8 pr-2">
           <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 mb-6 flex justify-between items-center">
                 Upcoming Queue
                 <span className="bg-slate-100 px-2 rounded text-slate-500">{tokens.length} LEFT</span>
              </h3>
              <div className="space-y-4">
                 {tokens.slice(0, 8).map((token, idx) => (
                   <div key={token.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                      <div className="flex items-center gap-4">
                         <span className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-slate-400 text-xs">{idx + 1}</span>
                         <div>
                            <span className="font-mono font-black text-xl text-slate-800 block leading-none mb-1">{token.tokenNumber}</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{token.patientName}</span>
                         </div>
                      </div>
                      {token.priority && (
                        <span className="bg-red-50 text-red-600 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter italic">Emergency</span>
                      )}
                   </div>
                 ))}
                 {tokens.length === 0 && <p className="text-center py-10 text-slate-200 font-black italic uppercase tracking-widest">All Clear</p>}
              </div>
           </div>

           <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <Users size={96} />
              </div>
              <h4 className="text-[10px] font-black opacity-40 uppercase tracking-[0.2em] mb-6">OPD STATS (TODAY)</h4>
              <div className="space-y-6">
                 <div>
                    <p className="text-sm font-black text-emerald-400">42 Patients</p>
                    <p className="text-[10px] opacity-50 uppercase tracking-widest">Consultations Finished</p>
                 </div>
                 <div className="h-px bg-white/10" />
                 <div>
                    <p className="text-sm font-black text-white">8.5 Minutes</p>
                    <p className="text-[10px] opacity-50 uppercase tracking-widest">Avg Patient Time</p>
                 </div>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
