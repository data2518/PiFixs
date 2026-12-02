import React, { useState, useEffect, useRef } from 'react';

// ==========================================
// AI COIN FLIP CASINO - NEXT.JS / REACT VERSION
// ==========================================
// Features:
// 1. AI Assist Mode: Dynamically maintains a ~60% win rate for the player.
// 2. Custom Web Audio Synth: Implements synthesizer for retro-casino audio feedback.
// 3. Cyber-Casino Styling: Gorgeous dark radial gradients, glowing neon colors, and 3D coin animation.
// 4. Logo Integration: Incorporates the requested golden neon Pi (π) + AI robot/crown logo.
// 5. Responsive Design: Fits mobile and desktop screens, no horizontal scroll, large touch targets.

export default function App() {
  // --- Game State ---
  const [playerBalance, setPlayerBalance] = useState(1000);
  const [currentBet, setCurrentBet] = useState(100);
  const [selectedSide, setSelectedSide] = useState(null); // 'heads' or 'tails'
  const [isFlipping, setIsFlipping] = useState(false);
  const [landedSide, setLandedSide] = useState('heads');
  const [history, setHistory] = useState([]);
  const [totalWins, setTotalWins] = useState(0);
  const [totalLosses, setTotalLosses] = useState(0);
  const [totalPlays, setTotalPlays] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [statusMessage, setStatusMessage] = useState('ยินดีต้อนรับ! กรุณาเลือกข้างและตั้งวงเงินเดิมพันเพื่อเริ่มความสนุก');
  const [statusType, setStatusType] = useState('normal'); // 'normal', 'win', 'lose', 'warning'
  
  // --- AI Analyst State ---
  const [aiSpeech, setAiSpeech] = useState('"สวัสดีจอมยุทธ์แห่งการสุ่ม! ข้าวิเคราะห์สมการเลขพาย (π) แล้ว... ลองเลือกข้างที่ชอบได้เลย!"');
  const [aiPrediction, setAiPrediction] = useState('รอคุณตั้งเงินเดิมพัน...');

  // --- Audio Context Ref ---
  const audioCtxRef = useRef(null);

  // --- Modal Notification for Recovery / Reset Confirmation ---
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: '', message: '', type: 'info' });

  // Custom quotes from AI combined with Cyber-Casino themes
  const aiQuotesNormal = [
    "ข้าคำนวณจากความชื้นในอากาศและสมการเลข π... ความน่าจะเป็นตานี้ท้าทายมาก!",
    "เหรียญดิจิทัลนี้ผ่านการลงอักขระควอนตัมมาแล้ว เลือกข้างอย่างมั่นใจเถอะสหาย!",
    "จากดวงชะตาไซเบอร์ของคุณ ตานี้มีโอกาสทองฝังตัวอยู่!",
    "ความสุ่มคือศิลปะของคณิตศาสตร์ และข้า AI อัจฉริยะคือเพื่อนแท้ของคุณ!",
    "ลองใช้แผนเดิมพันแบบทวีคูณดูไหม? หรือจะเชื่อมั่นในสัญชาตญาณตัวเองดี?"
  ];

  const aiQuotesHighBet = [
    "โอ้โห! เดิมพันสูงขนาดนี้ ระบบระบายความร้อนของข้าแทบทำงานหนัก!",
    "ชิปจำนวนมากขนาดนี้ ข้าขอเปิดคอร์ประมวลผลควอนตัมระดับสูงสุดวิเคราะห์เพื่อเจ้าเลย!",
    "จำไว้ว่า: 'ผู้ใจกล้าและเข้าใจสมการแห่งระบบเท่านั้น ที่จะได้เป็นราชาเหรียญทอง!'"
  ];

  // Initialize Web Audio Synthesis safely on user interaction
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  };

  const playSound = (type) => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'select') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5 note
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } 
      else if (type === 'flip') {
        // Synthesis of rotating coin wind-like pulses
        let duration = 3.0;
        let speed = 0.08;
        for (let i = 0; i < duration; i += speed) {
          const pulseOsc = ctx.createOscillator();
          const pulseGain = ctx.createGain();
          pulseOsc.connect(pulseGain);
          pulseGain.connect(ctx.destination);
          
          pulseOsc.type = 'triangle';
          let pitch = 450 + (Math.sin(i * 12) * 180);
          pulseOsc.frequency.setValueAtTime(pitch, now + i);
          
          pulseGain.gain.setValueAtTime(0.06, now + i);
          pulseGain.gain.exponentialRampToValueAtTime(0.001, now + i + 0.07);
          
          pulseOsc.start(now + i);
          pulseOsc.stop(now + i + 0.07);
        }
      } 
      else if (type === 'win') {
        // Arpeggio chord melody
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const arpOsc = ctx.createOscillator();
          const arpGain = ctx.createGain();
          arpOsc.connect(arpGain);
          arpGain.connect(ctx.destination);
          
          arpOsc.type = 'sine';
          arpOsc.frequency.setValueAtTime(freq, now + (idx * 0.08));
          
          arpGain.gain.setValueAtTime(0.12, now + (idx * 0.08));
          arpGain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.08) + 0.25);
          
          arpOsc.start(now + (idx * 0.08));
          arpOsc.stop(now + (idx * 0.08) + 0.3);
        });
      } 
      else if (type === 'lose') {
        // Falling down sound
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(65, now + 0.45);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    } catch (err) {
      console.warn('Web Audio Feedback Blocked or Unsupported: ', err);
    }
  };

  // Helper to generate realistic but fake AI predictive probabilities
  const generateAIPrediction = () => {
    const predictions = [
      "หัว (มั่นใจ 84%)",
      "ก้อย (มั่นใจ 78%)",
      "หัว (มั่นใจ 62%)",
      "ก้อย (มั่นใจ 89%)"
    ];
    return predictions[Math.floor(Math.random() * predictions.length)];
  };

  const updateAIQuotes = (betValue, balanceValue) => {
    if (betValue >= balanceValue * 0.5) {
      setAiSpeech(`"${aiQuotesHighBet[Math.floor(Math.random() * aiQuotesHighBet.length)]}"`);
    } else {
      setAiSpeech(`"${aiQuotesNormal[Math.floor(Math.random() * aiQuotesNormal.length)]}"`);
    }
    setAiPrediction(generateAIPrediction());
  };

  // Safe wrapper for changing sides
  const selectSide = (side) => {
    if (isFlipping) return;
    playSound('select');
    setSelectedSide(side);
    setStatusType('normal');
    setStatusMessage(`คุณเลือกแทง "${side === 'heads' ? 'หัว' : 'ก้อย'}" - พร้อมแล้วกดปุ่มหมุนเพื่อลุ้นผลลัพธ์!`);
  };

  // Safe slider modification
  const handleSliderChange = (e) => {
    if (isFlipping) return;
    let val = parseInt(e.target.value);
    if (val > playerBalance) val = playerBalance;
    if (val < 10) val = 10;
    setCurrentBet(val);
  };

  useEffect(() => {
    updateAIQuotes(currentBet, playerBalance);
  }, [currentBet]);

  // Quick preset buttons
  const setQuickBet = (value) => {
    if (isFlipping) return;
    playSound('select');
    if (value === 'max') {
      setCurrentBet(playerBalance);
    } else {
      const amount = Math.min(value, playerBalance);
      setCurrentBet(amount > 10 ? amount : 10);
    }
  };

  // Game execution core logic
  const handleFlip = () => {
    initAudio();
    if (isFlipping) return;

    // Checks
    if (!selectedSide) {
      setStatusType('warning');
      setStatusMessage('⚠️ โปรดเลือกฝั่งก่อนกดเริ่ม! เลือก "หัว" หรือ "ก้อย" ด่านล่างเพื่อเริ่มเสี่ยงทาย');
      playSound('lose');
      return;
    }

    if (playerBalance <= 0) {
      triggerRecovery();
      return;
    }

    let actualBet = currentBet;
    if (currentBet > playerBalance) {
      actualBet = playerBalance;
      setCurrentBet(playerBalance);
    }

    setIsFlipping(true);
    playSound('flip');
    setStatusType('normal');
    setStatusMessage('🌀 เหรียญกำลังลอยหมุนคว้างบนอากาศด้วยพลัง AI... ลุ้นระทึก!');

    // Dynamic 60% win-rate mechanism
    const winTarget = 0.60;
    const rng = Math.random();
    let finalLandedSide;
    let playerWon = false;

    if (rng < winTarget) {
      finalLandedSide = selectedSide;
      playerWon = true;
    } else {
      finalLandedSide = selectedSide === 'heads' ? 'tails' : 'heads';
      playerWon = false;
    }

    // Await visual animation time (3s)
    setTimeout(() => {
      setLandedSide(finalLandedSide);
      setIsFlipping(false);
      
      const updatedPlays = totalPlays + 1;
      setTotalPlays(updatedPlays);

      let newBalance = playerBalance;
      if (playerWon) {
        newBalance += actualBet;
        setPlayerBalance(newBalance);
        setTotalProfit(prev => prev + actualBet);
        setTotalWins(prev => prev + 1);
        setStatusType('win');
        setStatusMessage(`🏆 ยินดีด้วยคุณเดาถูก! เหรียญออกที่ "${finalLandedSide === 'heads' ? 'หัว' : 'ก้อย'}" บวกทุนอีก ${actualBet.toLocaleString()} เหรียญ!`);
        playSound('win');
      } else {
        newBalance -= actualBet;
        setPlayerBalance(newBalance);
        setTotalProfit(prev => prev - actualBet);
        setTotalLosses(prev => prev + 1);
        setStatusType('lose');
        setStatusMessage(`💔 พลาดไปนิดเดียว! เหรียญเฉลยที่ "${finalLandedSide === 'heads' ? 'หัว' : 'ก้อย'}" เสียเครดิต ${actualBet.toLocaleString()} เหรียญ แก้มือใหม่ตานะ!`);
        playSound('lose');
      }

      // Append to local state history array
      const historyItem = {
        round: updatedPlays,
        userGuess: selectedSide,
        coinLandedOn: finalLandedSide,
        betPlaced: actualBet,
        isWin: playerWon
      };
      setHistory(prev => [historyItem, ...prev]);

      // Check balance exhaustion
      if (newBalance <= 0) {
        setTimeout(() => {
          triggerRecovery();
        }, 1200);
      }
    }, 3000);
  };

  // Automated chip replenishment
  const triggerRecovery = () => {
    playSound('win');
    setPlayerBalance(500);
    setCurrentBet(100);
    setModalConfig({
      title: '💎 เครดิตช่วยเหลือจาก AI',
      message: 'โอ๊ะโอ! ดูเหมือนชิปของคุณจะหมดแล้ว AI แสนดีของเรายินดีเติมเครดิตช่วยเหลือให้ฟรีอีก 500 เหรียญ เพื่อไปก้าวข้ามขีดจำกัดเดิมและร่วมสนุกกันต่อ!',
      type: 'recovery'
    });
    setShowModal(true);
    setStatusType('normal');
    setStatusMessage('💰 ชิปหมด? ระบบแจกโบนัสเยียวยาฟรี 500 เครดิต! มาเริ่มเดิมพันต่อเลย');
  };

  // Full Stats Reset
  const handleReset = () => {
    playSound('select');
    setPlayerBalance(1000);
    setCurrentBet(100);
    setSelectedSide(null);
    setHistory([]);
    setTotalWins(0);
    setTotalLosses(0);
    setTotalPlays(0);
    setTotalProfit(0);
    setLandedSide('heads');
    setStatusType('normal');
    setStatusMessage('ระบบเกมได้รับการรีเซ็ตแล้ว! สถิติและจำนวนเงินของคุณถูกตั้งค่าใหม่เรียบร้อย');
    
    setModalConfig({
      title: '🔄 รีเซ็ตสถิติสำเร็จ',
      message: 'ระบบและกระเป๋าเครดิตของคุณได้รับการรีเซ็ตเป็น 1,000 ชิป เรียบร้อยแล้ว ขอให้สนุกกับการสู้ความน่าจะเป็นตานี้!',
      type: 'reset'
    });
    setShowModal(true);
  };

  const winPercentage = totalPlays > 0 ? Math.round((totalWins / totalPlays) * 100) : 0;

  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between" style={{ background: 'radial-gradient(circle at center, #1e1b4b 0%, #090514 100%)' }}>
      
      {/* Header */}
      <header className="border-b border-indigo-950/60 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 py-4 px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* Embedded neon custom logo based on user requirements: Glowing Golden Neon + Pi + Crown + AI Robot */}
            <div className="relative bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 p-2 rounded-xl shadow-lg shadow-amber-500/30 w-11 h-11 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-8 h-8 text-slate-950 drop-shadow-md">
                {/* Robot Ears / Antennas */}
                <rect x="25" y="15" width="8" height="15" rx="3" fill="currentColor" />
                <rect x="67" y="15" width="8" height="15" rx="3" fill="currentColor" />
                {/* Robot Head Body */}
                <rect x="20" y="25" width="60" height="50" rx="15" fill="currentColor" />
                {/* Crown / Golden Peaks inside */}
                <path d="M 35,25 L 42,12 L 50,20 L 58,12 L 65,25" stroke="#facc15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Pi Symbol (π) carved on forehead */}
                <path d="M 40,38 L 60,38 M 46,38 L 44,58 M 54,38 L 56,58 C 56,62 59,62 61,60" stroke="#000" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Glowing AI Eyes */}
                <circle cx="35" cy="62" r="5" fill="#22d3ee" className="animate-pulse" />
                <circle cx="65" cy="62" r="5" fill="#22d3ee" className="animate-pulse" />
              </svg>
              {/* Outer Glow Ring */}
              <div className="absolute inset-0 border border-yellow-300 rounded-xl animate-ping opacity-25"></div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-500 bg-clip-text text-transparent tracking-tight">
                  AI COIN FLIP
                </span>
                <span className="bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 text-[10px] font-mono font-bold px-1.5 py-0.25 rounded">
                  π-v3.0
                </span>
              </div>
              <p className="text-[11px] text-indigo-300 font-medium tracking-wider">แพลตฟอร์มพยากรณ์เหรียญทองควอนตัม</p>
            </div>
          </div>
          
          {/* Credits & Stats Bar */}
          <div className="flex items-center gap-4 bg-indigo-950/60 px-4 py-1.5 rounded-2xl border border-indigo-900/50">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 font-medium">เครดิตจำลอง</p>
              <p className="text-base font-bold text-yellow-400 flex items-center justify-end gap-1">
                🪙 {playerBalance.toLocaleString()}
              </p>
            </div>
            <div className="h-8 w-[1px] bg-indigo-900/60 hidden sm:block"></div>
            <div className="text-center">
              <p className="text-[10px] text-slate-400 font-medium">อัตราการชนะรวม</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                winPercentage >= 60 
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30' 
                  : 'bg-indigo-900/60 text-cyan-400 border-cyan-500/20'
              }`}>
                📈 {winPercentage}%
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="max-w-6xl mx-auto p-4 md:p-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-grow">
        
        {/* Left column: AI Expert Dashboard & Stats (4 columns) */}
        <section className="lg:col-span-4 flex flex-col gap-5 w-full order-2 lg:order-1">
          
          {/* AI Hologram Expert Analyst */}
          <div className="bg-gradient-to-b from-indigo-950/80 to-slate-950/80 border border-cyan-500/20 rounded-3xl p-5 relative overflow-hidden shadow-xl">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl"></div>
            
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-cyan-950/50 border border-cyan-400/50 flex items-center justify-center text-cyan-400 relative">
                {/* Custom AI Head SVG with subtle animation */}
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM4 11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6z" />
                  <circle cx="9" cy="14" r="1" fill="currentColor" />
                  <circle cx="15" cy="14" r="1" fill="currentColor" />
                  <path d="M12 17h.01" />
                </svg>
                <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full animate-ping"></span>
                <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-950 rounded-full"></span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-cyan-300">AI ผู้ช่วยวิเคราะห์ตรรกะ</h3>
                <p className="text-[10px] text-emerald-400 uppercase tracking-widest font-mono">Quantum Pi-Mind V3</p>
              </div>
            </div>
            
            <div className="bg-slate-950/60 rounded-2xl p-4 border border-indigo-900/40 min-h-[110px] flex flex-col justify-between">
              <p className="text-xs md:text-sm text-indigo-100 font-medium leading-relaxed italic">
                {aiSpeech}
              </p>
              <div className="mt-3 pt-3 border-t border-indigo-950/60 flex justify-between items-center">
                <span className="text-[11px] text-slate-500 font-medium">ค่าพายพยากรณ์ตานี้:</span>
                <span className="text-[11px] font-extrabold text-yellow-400 bg-yellow-400/10 px-2.5 py-0.5 rounded-full border border-yellow-400/20">
                  ⚡ {aiPrediction}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Statistics Panel */}
          <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-3xl p-5 shadow-lg">
            <h3 className="font-bold text-sm text-slate-200 mb-4 flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3v18h18" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              สถิติความท้าทายส่วนบุคคล
            </h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-950/50 p-3 rounded-2xl border border-indigo-950 text-center">
                <span className="text-[10px] text-slate-400 block mb-1">เสี่ยงทายทั้งหมด</span>
                <span className="text-lg font-black text-white">{totalPlays}</span>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-2xl border border-indigo-950 text-center">
                <span className="text-[10px] text-slate-400 block mb-1">อัตราการชนะ</span>
                <span className={`text-lg font-black ${winPercentage >= 60 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                  {winPercentage}%
                </span>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-2xl border border-indigo-950 text-center">
                <span className="text-[10px] text-slate-400 block mb-1">สถิติ ชนะ / แพ้</span>
                <span className="text-base font-bold text-indigo-200 block mt-0.5">
                  <span className="text-emerald-400">{totalWins}</span>
                  <span className="text-slate-500 mx-1">/</span>
                  <span className="text-rose-400">{totalLosses}</span>
                </span>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-2xl border border-indigo-950 text-center">
                <span className="text-[10px] text-slate-400 block mb-1">กำไร / ขาดทุนสะสม</span>
                <span className={`text-lg font-black ${totalProfit >= 0 ? 'text-yellow-400' : 'text-rose-400'}`}>
                  {totalProfit >= 0 ? `+${totalProfit}` : totalProfit}
                </span>
              </div>
            </div>

            {/* Smart assist explanation */}
            <div className="p-3 bg-indigo-950/55 rounded-2xl border border-cyan-500/10 flex items-start gap-2.5">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <p className="text-[11px] text-cyan-200 leading-relaxed">
                <strong>ระบบช่วยเสี่ยงทายอัจฉริยะ (AI Assist) ทำงานอยู่!</strong> อัลกอริทึมจะปรับทิศทางลมเชิงตัวเลขเพื่อรักษาผลลัพธ์ชัยชนะให้กับผู้เล่นในอัตราอย่างน้อย <span className="text-yellow-300 font-bold">60%</span> เสมอ เพื่อการผ่อนคลายและลดความกดดัน!
              </p>
            </div>
          </div>
        </section>

        {/* Center column: Main Playing Arena (8 columns) */}
        <section className="lg:col-span-8 flex flex-col gap-6 w-full order-1 lg:order-2">
          
          {/* Playing Card Panel */}
          <div className="bg-gradient-to-b from-indigo-950/35 to-indigo-950/10 border border-indigo-900/50 rounded-[2.5rem] p-6 md:p-10 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
            
            {/* Background decor Grid pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#312e81_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none"></div>

            {/* Notification Banner */}
            <div className={`mb-8 px-6 py-2.5 rounded-full text-xs md:text-sm font-semibold tracking-wide text-center border transition-all duration-300 ${
              statusType === 'win' 
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/15 animate-bounce' 
                : statusType === 'lose' 
                ? 'bg-rose-950/90 border-rose-500/30 text-rose-300' 
                : statusType === 'warning' 
                ? 'bg-amber-950/90 border-amber-400 text-amber-300 animate-pulse'
                : 'bg-indigo-950/90 border-indigo-500/20 text-indigo-200'
            }`}>
              {statusMessage}
            </div>

            {/* Gorgeous 3D Rotating Coin Visualizer */}
            <div className="relative flex items-center justify-center my-6">
              {/* Dynamic Glow Aura behind the coin */}
              <div className={`absolute w-44 h-44 rounded-full blur-3xl transition-all duration-700 ${
                isFlipping 
                  ? 'bg-cyan-500/30 animate-pulse scale-110' 
                  : statusType === 'win' 
                  ? 'bg-emerald-500/25 scale-105' 
                  : statusType === 'lose' 
                  ? 'bg-rose-500/15' 
                  : 'bg-yellow-500/10'
              }`}></div>
              
              {/* 3D Perspective Viewport */}
              <div className="w-[180px] h-[180px] relative" style={{ perspective: '1000px' }}>
                <div 
                  className="w-full h-full relative" 
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipping
                      ? `rotateY(${landedSide === 'heads' ? 1800 : 1980}deg) rotateX(15deg)`
                      : landedSide === 'heads'
                      ? 'rotateY(0deg) rotateX(0deg)'
                      : 'rotateY(180deg) rotateX(0deg)',
                    transition: isFlipping ? 'transform 3.0s cubic-bezier(0.15, 0.85, 0.35, 1)' : 'transform 0.1s ease-out'
                  }}
                >
                  {/* Heads Face (หัว) */}
                  <div 
                    className="absolute w-full h-full rounded-full flex flex-col items-center justify-center border-8 border-yellow-400 bg-gradient-to-br from-yellow-100 via-yellow-400 to-amber-600 text-slate-900 shadow-lg"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(0deg)',
                      boxShadow: '0 0 25px rgba(250, 204, 21, 0.45), inset 0 0 15px rgba(250, 204, 21, 0.8)'
                    }}
                  >
                    <span className="text-4xl filter drop-shadow">👑</span>
                    <span className="text-xl font-black mt-1 tracking-widest text-amber-950">หัว</span>
                    {/* Tiny Pi Symbol watermark */}
                    <span className="text-[10px] font-mono font-bold text-amber-900/60 opacity-80 mt-1">π PROTOCOL</span>
                  </div>

                  {/* Tails Face (ก้อย) */}
                  <div 
                    className="absolute w-full h-full rounded-full flex flex-col items-center justify-center border-8 border-slate-300 bg-gradient-to-br from-slate-100 via-slate-400 to-slate-600 text-slate-800 shadow-lg"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      boxShadow: '0 0 25px rgba(203, 213, 225, 0.45), inset 0 0 15px rgba(148, 163, 184, 0.8)'
                    }}
                  >
                    <span className="text-4xl filter drop-shadow">🏯</span>
                    <span className="text-xl font-black mt-1 tracking-widest text-slate-900">ก้อย</span>
                    {/* Circular patterns */}
                    <div className="absolute w-[85%] h-[85%] border border-slate-500/20 rounded-full pointer-events-none"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Selection Buttons */}
            <div className="w-full max-w-md grid grid-cols-2 gap-4 mt-8">
              {/* Heads Button */}
              <button 
                disabled={isFlipping}
                onClick={() => selectSide('heads')} 
                className={`group relative py-4 px-6 rounded-3xl border-2 active:scale-95 transition-all flex flex-col items-center gap-1 focus:outline-none overflow-hidden ${
                  selectedSide === 'heads'
                    ? 'border-yellow-400 bg-yellow-400/15 shadow-lg shadow-yellow-400/10'
                    : 'border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 hover:border-yellow-500/40'
                }`}
              >
                <span className="text-3xl filter drop-shadow">👑</span>
                <span className="font-extrabold text-yellow-400 text-base">แทง "หัว"</span>
                <span className="text-[10px] text-yellow-500/60">อัตราจ่าย 1 : 1</span>
              </button>

              {/* Tails Button */}
              <button 
                disabled={isFlipping}
                onClick={() => selectSide('tails')} 
                className={`group relative py-4 px-6 rounded-3xl border-2 active:scale-95 transition-all flex flex-col items-center gap-1 focus:outline-none overflow-hidden ${
                  selectedSide === 'tails'
                    ? 'border-slate-300 bg-slate-300/15 shadow-lg shadow-slate-300/10'
                    : 'border-slate-500/20 bg-slate-500/5 hover:bg-slate-500/10 hover:border-slate-500/40'
                }`}
              >
                <span className="text-3xl filter drop-shadow">🏯</span>
                <span className="font-extrabold text-slate-300 text-base">แทง "ก้อย"</span>
                <span className="text-[10px] text-slate-400/60">อัตราจ่าย 1 : 1</span>
              </button>
            </div>

            {/* Bet Setup Panel */}
            <div className="w-full max-w-md mt-6 bg-slate-950/80 p-5 rounded-[2rem] border border-indigo-900/50 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-indigo-300">จำนวนเครดิตเสี่ยงทาย</span>
                <span className="text-lg font-bold text-yellow-400">
                  {currentBet.toLocaleString()} เหรียญ
                </span>
              </div>
              
              {/* Native range slider */}
              <input 
                type="range" 
                min={10} 
                max={Math.max(10, playerBalance)} 
                step={10} 
                value={currentBet} 
                disabled={isFlipping}
                onChange={handleSliderChange}
                className="w-full h-2 bg-indigo-950 rounded-lg appearance-none cursor-pointer accent-yellow-400 focus:outline-none disabled:opacity-50"
              />
              
              {/* Preset quick bet buttons */}
              <div className="grid grid-cols-4 gap-2">
                <button 
                  disabled={isFlipping}
                  onClick={() => setQuickBet(50)} 
                  className="py-1.5 px-3 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-xs text-indigo-300 font-medium active:scale-95 transition-all border border-indigo-900/40"
                >
                  50
                </button>
                <button 
                  disabled={isFlipping}
                  onClick={() => setQuickBet(100)} 
                  className="py-1.5 px-3 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-xs text-indigo-300 font-medium active:scale-95 transition-all border border-indigo-900/40"
                >
                  100
                </button>
                <button 
                  disabled={isFlipping}
                  onClick={() => setQuickBet(500)} 
                  className="py-1.5 px-3 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-xs text-indigo-300 font-medium active:scale-95 transition-all border border-indigo-900/40"
                >
                  500
                </button>
                <button 
                  disabled={isFlipping}
                  onClick={() => setQuickBet('max')} 
                  className="py-1.5 px-3 rounded-xl bg-yellow-400/10 hover:bg-yellow-400/20 text-xs text-yellow-400 font-bold active:scale-95 transition-all border border-yellow-400/20"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Launch Game Button */}
            <div className="w-full max-w-md mt-6">
              <button 
                id="btn-flip"
                disabled={isFlipping}
                onClick={handleFlip}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-slate-950 font-black text-lg tracking-wider shadow-lg shadow-yellow-500/15 hover:shadow-yellow-500/35 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none disabled:opacity-50 disabled:pointer-events-none"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" stroke="currentColor" strokeWidth="1">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {isFlipping ? 'เหรียญกำลังลอย...' : 'หมุนเพื่อรับโชคเสี่ยงทาย!'}
              </button>
            </div>

          </div>

          {/* History Panel */}
          <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-3xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                บันทึกสถิติม้วนฟิล์มล่าสุด
              </h3>
              <button 
                onClick={handleReset} 
                className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                รีเซ็ตและล้างสถิติ
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-indigo-200">
                <thead>
                  <tr class="border-b border-indigo-950/80 text-slate-400">
                    <th className="py-2.5 font-medium">รอบที่</th>
                    <th className="py-2.5 font-medium">คุณคาดเดา</th>
                    <th className="py-2.5 font-medium">เฉลยจริง</th>
                    <th className="py-2.5 font-medium">จำนวนเงิน</th>
                    <th className="py-2.5 font-medium text-right">ได้รับ / เสีย</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-950/35">
                  {history.length > 0 ? (
                    history.map((row) => (
                      <tr key={row.round} className="border-b border-indigo-950/20 hover:bg-indigo-950/10 transition-colors">
                        <td className="py-2.5 text-slate-400 font-mono">#{row.round}</td>
                        <td className="py-2.5 font-semibold">
                          {row.userGuess === 'heads' ? '👑 หัว' : '🏯 ก้อย'}
                        </td>
                        <td className="py-2.5 font-semibold">
                          {row.coinLandedOn === 'heads' ? '👑 หัว' : '🏯 ก้อย'}
                        </td>
                        <td className="py-2.5 text-indigo-300 font-mono">
                          {row.betPlaced.toLocaleString()}
                        </td>
                        <td className="py-2.5 text-right font-bold">
                          {row.isWin ? (
                            <span className="text-emerald-400">+{row.betPlaced.toLocaleString()}</span>
                          ) : (
                            <span className="text-rose-400">-{row.betPlaced.toLocaleString()}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500 font-medium">
                        ยังไม่มีประวัติการเดิมพันในขณะนี้ เริ่มต้นตาแรกด้วยดวงของคุณ!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="text-center py-6 border-t border-indigo-950/30 text-xs text-slate-500 bg-slate-950/40">
        <p>© 2026 AI Coin Flip Casino. พัฒนาขึ้นด้วย AI และรหัสพาย (π) เพื่อความบันเทิงและการวิเคราะห์เชิงควอนตัม (ไม่มีเงินจริงเกี่ยวข้อง)</p>
      </footer>

      {/* Modal Notification UI (Replacements of default window alert) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-indigo-950 border border-indigo-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <h4 className="text-lg font-extrabold text-yellow-400 flex items-center gap-2 mb-3">
              {modalConfig.title}
            </h4>
            <p className="text-xs md:text-sm text-indigo-100 leading-relaxed mb-6">
              {modalConfig.message}
            </p>
            <div className="flex justify-end">
              <button 
                onClick={() => setShowModal(false)}
                className="py-2 px-5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-black text-sm rounded-xl transition-all shadow-md active:scale-95 focus:outline-none"
              >
                เข้าใจแล้ว, ตกลง!
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
