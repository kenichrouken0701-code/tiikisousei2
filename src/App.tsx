/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  RotateCcw, 
  Save, 
  TrendingUp, 
  Star, 
  Target, 
  Bell,
  MessageSquare,
  Trophy,
  Flame,
  LayoutDashboard,
  Zap,
  User,
  ChevronRight,
  ClipboardList
} from 'lucide-react';

// --- Configuration ---
// Google Apps ScriptのWebアプリURLをここに設定してください
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwbIhRvefyEoXVe0gApjiaeYW8MjNDnlei5X4G60aBimsT9HI64t5vmiVnEZvi0TuHQ/exec"; 

const GOALS = {
  indoor: 15,
  electric: 10,
  tescro: 5,
  toss: 3,
  apo: 1,
};

// --- Types ---

interface AppState {
  name: string;
  // Step 2 Checks
  outPattern: boolean;
  outMemory: boolean;
  yesNo: boolean;
  closingSync: boolean;
  closingFlow: boolean;
  // Step 3 Checks
  hearingListen: boolean;
  hearingOpen: boolean;
  hearingOrder: boolean;
  hearingFb: boolean;
  nextDayMove: boolean;
  whiteListPrep: boolean;
  mindsetBody: boolean;
  // Numerics
  nums: {
    indoor: number;
    electric: number;
    tescro: number;
    toss: number;
    apo: number;
  };
}

const INITIAL_STATE: AppState = {
  name: '',
  outPattern: false,
  outMemory: false,
  yesNo: false,
  closingSync: false,
  closingFlow: false,
  hearingListen: false,
  hearingOpen: false,
  hearingOrder: false,
  hearingFb: false,
  nextDayMove: false,
  whiteListPrep: false,
  mindsetBody: false,
  nums: { 
    indoor: 0, 
    electric: 0, 
    tescro: 0, 
    toss: 0, 
    apo: 0 
  },
};

// --- Main App Component ---

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    // Try to recover name from local storage if possible, but default to initial
    return INITIAL_STATE;
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // --- Calculations ---

  const checkKeys: (keyof AppState)[] = [
    'outPattern', 'outMemory', 'yesNo', 'closingSync', 'closingFlow',
    'hearingListen', 'hearingOpen', 'hearingOrder', 'hearingFb', 'nextDayMove', 'whiteListPrep', 'mindsetBody'
  ];

  const checkResults = useMemo(() => {
    const checked = checkKeys.filter(k => state[k] === true).length;
    return { checked, total: checkKeys.length, rate: Math.round((checked / checkKeys.length) * 100) };
  }, [state]);

  const numResults = useMemo(() => {
    const rates = [
      Math.min(state.nums.indoor / GOALS.indoor, 1),
      Math.min(state.nums.electric / GOALS.electric, 1),
      Math.min(state.nums.tescro / GOALS.tescro, 1),
      Math.min(state.nums.toss / GOALS.toss, 1),
      Math.min(state.nums.apo / GOALS.apo, 1),
    ];
    const avgRate = Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 100);
    return { avgRate };
  }, [state.nums]);

  const totalRate = Math.round((checkResults.rate + numResults.avgRate) / 2);

  const rankInfo = useMemo(() => {
    if (totalRate >= 95) return { rank: 'S', color: 'text-orange-500', bg: 'bg-orange-50', message: '完璧！神達成！🔥' };
    if (totalRate >= 80) return { rank: 'A', color: 'text-indigo-600', bg: 'bg-indigo-50', message: 'ナイス！絶好調！✨' };
    if (totalRate >= 50) return { rank: 'B', color: 'text-blue-500', bg: 'bg-blue-50', message: 'いい感じ！コツコツね👍' };
    return { rank: 'C', color: 'text-slate-400', bg: 'bg-slate-100', message: 'あと一歩！明日も💪' };
  }, [totalRate]);

  // --- Handlers ---

  const toggleCheck = (id: keyof AppState) => setState(prev => ({ ...prev, [id]: !prev[id] }));

  const handleNumChange = (field: keyof AppState['nums'], val: string) => {
    const n = parseInt(val) || 0;
    setState(prev => ({ ...prev, nums: { ...prev.nums, [field]: n } }));
  };

  const handleReset = () => {
    // ユーザー名だけを残して他のすべての項目をリセットする
    setState(prev => ({
      ...INITIAL_STATE,
      name: prev.name,
      nums: { ...INITIAL_STATE.nums }
    }));
    setSaveStatus('idle');
  };

  const handleSave = async () => {
    if (!state.name.trim()) {
      alert('名前を入力してください（必須）');
      return;
    }
    if (!GAS_WEB_APP_URL) {
      alert('GAS_WEB_APP_URL が設定されていません。コード上部で設定してください。');
      return;
    }
    setSaveStatus('saving');
    try {
      const payload = {
        timestamp: new Date().toLocaleString('ja-JP'),
        name: state.name,
        checks: checkKeys.reduce((acc, k) => ({ ...acc, [String(k)]: state[k] }), {}),
        numerics: state.nums,
        rates: {
          checkRate: checkResults.rate,
          numRate: numResults.avgRate,
          totalRate: totalRate
        },
        rank: rankInfo.rank
      };

      await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      console.error(e);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  // --- Reusable UI Parts ---

  const Card = ({ title, subtitle, icon: Icon, children, accent = "blue" }: { title: string, subtitle?: string, icon: any, children: React.ReactNode, accent?: string }) => {
    const accents: any = {
      blue: "border-sky-100 bg-white",
      indigo: "border-indigo-100 bg-white",
      slate: "border-slate-100 bg-white"
    };
    return (
      <div className={`rounded-3xl p-4 shadow-sm border ${accents[accent] || accents.blue} h-full flex flex-col`}>
        <div className="flex items-center gap-2 mb-3">
          <div className={`p-1.5 rounded-xl ${accent === 'indigo' ? 'bg-indigo-50 text-indigo-500' : 'bg-sky-50 text-sky-500'}`}>
            <Icon size={16} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-800 leading-tight">{title}</h2>
            {subtitle && <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{subtitle}</p>}
          </div>
        </div>
        <div className="space-y-1.5 flex-1">
          {children}
        </div>
      </div>
    );
  };

  const Checkable = ({ id, label }: { id: keyof AppState, label: string }) => (
    <label className="flex items-center gap-2.5 py-1 px-1 rounded-xl active:bg-slate-50 transition-colors cursor-pointer group">
      <div className="relative flex-shrink-0">
        <input type="checkbox" checked={state[id] as boolean} onChange={() => toggleCheck(id)} className="peer sr-only" />
        <div className={`w-5 h-5 rounded-lg border-2 ${state[id] ? 'bg-sky-500 border-sky-500 shadow-md shadow-sky-100' : 'bg-white border-sky-100'} transition-all flex items-center justify-center`}>
          <CheckCircle2 size={12} className={`text-white transition-opacity ${state[id] ? 'opacity-100' : 'opacity-0'}`} strokeWidth={4} />
        </div>
      </div>
      <span className={`text-[12px] font-bold tracking-tight transition-colors ${state[id] ? 'text-slate-900' : 'text-slate-400'}`}>
        {label}
      </span>
    </label>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFF] font-sans text-slate-800 pb-10 select-none">
      {/* --- Responsive Header Container --- */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-sky-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* App Branding & Stats */}
          <div className="flex items-center justify-between md:justify-start gap-4">
            <div className="flex items-center gap-2.5">
               <div className={`w-10 h-10 ${rankInfo.bg} rounded-2xl flex items-center justify-center border border-white shadow-sm ring-1 ring-sky-50`}>
                  <span className={`text-xl font-black ${rankInfo.color}`}>{rankInfo.rank}</span>
               </div>
               <div>
                  <h1 className="text-[10px] font-black text-sky-400 uppercase tracking-[0.2em] leading-none mb-1">Vol.2 Sales Metrics</h1>
                  <p className="text-[13px] font-black text-slate-900 tracking-tight leading-none">今日の基準達成チェック</p>
               </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end md:items-start">
                <span className="text-[9px] font-bold text-slate-300 uppercase leading-none mb-1">Result</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-slate-900">{totalRate}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* User Input & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 sm:min-w-[200px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-300">
                <User size={14} />
              </span>
              <input 
                type="text"
                placeholder="名前を入力してください"
                value={state.name}
                onChange={(e) => setState(p => ({ ...p, name: e.target.value }))}
                className="w-full bg-slate-50 border border-sky-100 rounded-xl py-2 px-9 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all placeholder:text-slate-300 text-slate-700"
              />
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={handleSave}
                disabled={saveStatus === 'saving'}
                className={`flex-1 sm:flex-none sm:px-6 py-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg ${
                  saveStatus === 'saving' ? 'bg-slate-100 text-slate-400 shadow-none' : 
                  saveStatus === 'success' ? 'bg-green-500 text-white shadow-green-100' :
                  saveStatus === 'error' ? 'bg-red-500 text-white shadow-red-100' :
                  'bg-sky-600 text-white shadow-sky-200'
                }`}
              >
                {saveStatus === 'saving' ? '保存中...' : saveStatus === 'success' ? '保存完了' : saveStatus === 'error' ? '失敗' : (
                  <><Save size={13} /> 保存する</>
                )}
              </button>
              
              <button 
                onClick={handleReset}
                className="w-9 h-9 sm:w-10 sm:h-10 border border-slate-200 bg-white text-slate-300 rounded-xl flex items-center justify-center active:scale-90 transition-all hover:text-slate-500"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>
        {/* Progress Bar under header */}
        <div className="h-1 w-full bg-sky-50 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${totalRate}%` }}
            className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(56,189,248,0.5)]"
          />
        </div>
      </div>

      {/* --- Main Content --- */}
      <main className="max-w-5xl mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          
          {/* STEP 2 COLUMN */}
          <div className="space-y-4">
            <Card title="トス名人への道" subtitle="Step 2" icon={Star}>
              <Label text="① アウト返し" />
              <Checkable id="outPattern" label="パターン化し0.2秒で回答" />
              <Checkable id="outMemory" label="アウト暗記できているか" />
              
              <Label text="② 5-2（ショートストーリー）" />
              <Checkable id="yesNo" label="Yes/Noで答えていたか" />
              
              <Label text="③ 5-5（クローズ）" />
              <Checkable id="closingSync" label="同調してトークに戻せたか" />
              <Checkable id="closingFlow" label="共感→アウト→メリット→クローズ" />

              <div className="mt-4 pt-4 border-t border-slate-50">
                 <Label text="数値目標入力" />
                 <div className="grid grid-cols-2 xs:grid-cols-4 gap-2">
                    <MiniInput label="インドア" goal={15} value={state.nums.indoor} onChange={v => handleNumChange('indoor', v)} />
                    <MiniInput label="電気" goal={10} value={state.nums.electric} onChange={v => handleNumChange('electric', v)} />
                    <MiniInput label="テスクロ" goal={5} value={state.nums.tescro} onChange={v => handleNumChange('tescro', v)} />
                    <MiniInput label="トス" goal={3} value={state.nums.toss} onChange={v => handleNumChange('toss', v)} />
                 </div>
              </div>
            </Card>
          </div>

          {/* STEP 3 & COMMENT COLUMN */}
          <div className="space-y-4">
            <Card title="ベル数・トス数一致フェーズ" subtitle="Step 3" icon={Bell} accent="indigo">
              <Label text="① ヒアリングスキル" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2">
                <Checkable id="hearingListen" label="話をしっかり聞けたか" />
                <Checkable id="hearingOpen" label="C→Oクエスチョン" />
                <Checkable id="hearingOrder" label="順：料金→会社名" />
                <Checkable id="hearingFb" label="FBをもらったか" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div>
                  <Label text="② 準備" />
                  <Checkable id="nextDayMove" label="翌日の動き決定" />
                  <Checkable id="whiteListPrep" label="白地リスト準備" />
                </div>
                <div>
                  <Label text="③ マインド" />
                  <Checkable id="mindsetBody" label="自分×トーク×リスト" />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-indigo-50 flex items-center justify-between">
                <div>
                  <Label text="数値目標" />
                  <div className="max-w-[120px]">
                    <MiniInput label="アポ数" goal={1} value={state.nums.apo} onChange={v => handleNumChange('apo', v)} isAccent />
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end mb-1">
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                    Reset will keep your name
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <footer className="mt-10 py-8 border-t border-slate-100 flex flex-col items-center gap-3">
           <div className="flex items-center gap-2 text-slate-200">
              <LayoutDashboard size={14} />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Metrics Tracker 2.0</span>
           </div>
           <div className="flex gap-4 text-[9px] font-bold text-slate-300 uppercase tracking-widest">
              <span>Cute & Simple</span>
              <span>•</span>
              <span>Daily Check</span>
              <span>•</span>
              <span>Blue Theme</span>
           </div>
        </footer>
      </main>

      {/* --- Success Animation Overlay --- */}
      <AnimatePresence>
        {totalRate === 100 && (
          <motion.div 
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1'2 -translate-x-1/2 z-[60] pointer-events-none md:left-auto md:right-10 md:translate-x-0"
          >
            <div className="bg-orange-500 text-white px-8 py-4 rounded-[2rem] shadow-2xl flex flex-col items-center gap-2 border-4 border-white animate-bounce-slow">
              <Trophy size={40} className="text-yellow-300" />
              <span className="font-black text-sm whitespace-nowrap text-center">目標完全達成！<br/>おめでとうございます！🏅</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helper UI Components ---

const Label = ({ text }: { text: string }) => (
  <p className="text-[9px] font-black text-sky-400 uppercase tracking-widest mb-1 pl-1 flex items-center gap-1.5 mt-2 first:mt-0">
    <ChevronRight size={10} className="text-sky-200" /> {text}
  </p>
);

const MiniInput = ({ label, goal, value, onChange, isAccent }: { label: string, goal: number, value: number, onChange: (v: string) => void, isAccent?: boolean }) => (
  <div className={`rounded-2xl p-2 border transition-all ${value >= goal ? (isAccent ? 'bg-indigo-50 border-indigo-200' : 'bg-sky-50 border-sky-200 shadow-inner shadow-sky-100') : 'bg-slate-50/50 border-slate-100'}`}>
    <div className="flex justify-between items-center mb-1">
       <span className={`text-[7px] font-black uppercase tracking-widest ${value >= goal ? (isAccent ? 'text-indigo-400' : 'text-sky-500') : 'text-slate-300'}`}>{label}</span>
       <span className="text-[7px] font-bold text-slate-300 whitespace-nowrap">G: {goal}</span>
    </div>
    <input 
      type="number"
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-transparent font-black text-slate-800 text-[14px] focus:outline-none placeholder:text-slate-200 pl-0.5"
      placeholder="0"
    />
    {value >= goal && (
       <div className={`absolute -top-1 -right-1 p-0.5 rounded-full ${isAccent ? 'bg-indigo-500' : 'bg-sky-500'} text-white shadow-sm ring-2 ring-white`}>
          <CheckCircle2 size={8} strokeWidth={4} />
       </div>
    )}
  </div>
);
