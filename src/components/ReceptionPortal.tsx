import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { Token, Clinic } from '../types';
import { PlusCircle, Users, ClipboardList, CheckCircle2, History, UserPlus } from 'lucide-react';

export default function ReceptionPortal() {
  const { t, i18n } = useTranslation();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinic, setSelectedClinic] = useState<string>('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [isPriority, setIsPriority] = useState(false);
  const [lastToken, setLastToken] = useState<Token | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isUrdu = i18n.language === 'ur';

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'clinics'), (snapshot) => {
      setClinics(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Clinic)));
    });
    return () => unsubscribe();
  }, []);

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClinic) return;
    setIsSubmitting(true);

    try {
      const clinic = clinics.find(c => c.id === selectedClinic);
      const nextNumber = (clinic?.currentNumber || 0) + 101; // Simulation for demo

      const tokenData = {
        clinicId: selectedClinic,
        tokenNumber: Math.floor(Math.random() * 900) + 100, // In real app, this is sequential
        patientName,
        patientPhone,
        status: isPriority ? 'priority' : 'waiting',
        createdAt: serverTimestamp(),
        priority: isPriority
      };

      const docRef = await addDoc(collection(db, `clinics/${selectedClinic}/tokens`), tokenData);
      setLastToken({ id: docRef.id, ...tokenData } as Token);
      
      // Update clinic current number count if needed (simplified)
      await updateDoc(doc(db, 'clinics', selectedClinic), {
        lastUpdated: serverTimestamp()
      });

      // Reset form
      setPatientName('');
      setPatientPhone('');
      setIsPriority(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`p-6 max-w-7xl mx-auto min-h-screen flex flex-col gap-6 pb-32 ${isUrdu ? 'urdu' : 'eng'}`}>
      <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
            <ClipboardList size={28} />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight">{t('reception_view')}</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">{t('hospital_name')} • OPD Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-[10px] font-bold uppercase tracking-widest">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            SYSTEM ONLINE
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Registration Form */}
        <div className="col-span-12 lg:col-span-4 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2 uppercase tracking-tighter">
              <PlusCircle className="text-emerald-600" size={18} />
              {isUrdu ? 'نئی رجسٹریشن' : 'Reception Terminal'}
            </h2>
            <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold uppercase">v2.0.4</span>
          </div>
          
          <form onSubmit={handleCreateToken} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest block">{t('select_clinic')}</label>
              <select 
                required
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/5 outline-none transition-all text-sm font-medium"
                value={selectedClinic}
                onChange={(e) => setSelectedClinic(e.target.value)}
              >
                <option value="">{isUrdu ? 'کلینک منتخب کریں' : 'Choose department'}</option>
                {clinics.map(c => (
                  <option key={c.id} value={c.id}>{isUrdu ? c.urduName : c.name} (Room {c.roomNumber})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest block">{t('name')}</label>
              <input 
                type="text"
                required
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/5 outline-none text-sm font-medium"
                placeholder="Full Name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-black tracking-widest block">{t('phone')}</label>
              <input 
                type="tel"
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/5 outline-none text-sm font-medium"
                placeholder="03xxxxxxxxx"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
              />
            </div>

            <div className={`p-4 rounded-xl border border-dashed transition-colors cursor-pointer flex items-center gap-3 ${isPriority ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`} onClick={() => setIsPriority(!isPriority)}>
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isPriority ? 'bg-amber-600 border-amber-600' : 'bg-white border-slate-300'}`}>
                {isPriority && <CheckCircle2 size={12} className="text-white" />}
              </div>
              <div>
                <p className={`text-xs font-bold uppercase tracking-tight ${isPriority ? 'text-amber-800' : 'text-slate-600'}`}>{t('emergency')}</p>
                <p className={`text-[10px] font-medium ${isPriority ? 'text-amber-600' : 'text-slate-400'}`}>{isUrdu ? 'یہ ٹوکن قطار میں سب سے اوپر ہوگا' : 'High-priority routing'}</p>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-100 active:scale-95 transition-all flex flex-col items-center justify-center disabled:opacity-50"
            >
              <span>{t('get_token')}</span>
              <span className="text-[10px] opacity-75 font-normal uppercase tracking-widest mt-1">ٹوکن جاری کریں</span>
            </button>
          </form>

          {lastToken && (
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
               <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                 <CheckCircle2 size={24} />
               </div>
               <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{t('token_number')}</p>
               <h3 className="text-5xl font-black text-slate-800 font-mono tracking-tighter">{lastToken.tokenNumber}</h3>
               <p className="text-xs text-slate-500 mt-2 font-bold uppercase">{lastToken.patientName}</p>
               <div className="w-full mt-4 flex gap-2">
                  <button className="flex-1 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-bold uppercase text-slate-600 shadow-sm">Print</button>
                  <button className="flex-1 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-bold uppercase text-slate-600 shadow-sm">SMS</button>
               </div>
            </div>
          )}
        </div>

        {/* Live Status Table */}
        <div className="col-span-12 lg:col-span-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
           <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
              <h3 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2">
                <History className="text-emerald-600" size={20} />
                Live Queue Monitor
              </h3>
              <div className="flex gap-4">
                 <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-slate-400">Total Issued</p>
                    <p className="text-lg font-black text-slate-800">142</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-slate-400">Avg Wait</p>
                    <p className="text-lg font-black text-emerald-600">18M</p>
                 </div>
              </div>
           </div>
           
           <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
              {clinics.map(clinic => (
                 <div key={clinic.id} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors group">
                    <div className="flex justify-between items-start mb-4">
                       <div>
                          <h4 className="font-bold text-sm uppercase tracking-tight">{isUrdu ? clinic.urduName : clinic.name}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Room {clinic.roomNumber}</p>
                       </div>
                       <span className={`text-[10px] uppercase font-black px-3 py-1 rounded-full border ${
                          clinic.status === 'available' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
                       }`}>
                         {clinic.status}
                       </span>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-200/50">
                       <div className="text-center">
                         <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Serving</p>
                         <p className="text-4xl font-black text-slate-800 font-mono tracking-tighter">{clinic.currentNumber || '---'}</p>
                       </div>
                       <div className="h-10 w-px bg-slate-200" />
                       <div className="text-center">
                         <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Waiting</p>
                         <p className="text-2xl font-black text-slate-600 font-mono">12</p>
                       </div>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
}
