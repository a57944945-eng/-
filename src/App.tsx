/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  Volume2, 
  RotateCcw, 
  GraduationCap,
  Sparkles,
  Eraser,
  Trophy,
  ArrowRight
} from 'lucide-react';
import { analyzeWord, WordAnalysis } from './services/ai';

type AppStep = 'INPUT' | 'FIND_VOWELS' | 'SPLIT' | 'PRONOUNCE' | 'TEST' | 'RESULT';

const SUGGESTED_WORDS = ['eraser', 'banana', 'student', 'computer', 'hospital'];

export default function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>('INPUT');
  const [inputText, setInputText] = useState('');
  const [wordData, setWordData] = useState<WordAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Interaction states
  const [selectedVowelIndices, setSelectedVowelIndices] = useState<number[]>([]);
  const [selectedSplitIndices, setSelectedSplitIndices] = useState<number[]>([]);
  const [testInput, setTestInput] = useState('');
  const [testResult, setTestResult] = useState<'success' | 'fail' | null>(null);

  const vowels = ['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U'];

  const wordChars = useMemo(() => wordData?.word.split('') || [], [wordData]);
  const correctVowelIndices = useMemo(() => {
    return wordChars.map((char, index) => vowels.includes(char) ? index : -1).filter(i => i !== -1);
  }, [wordChars]);

  const correctSplitIndices = useMemo(() => {
    if (!wordData) return [];
    let cumulative = 0;
    const indices: number[] = [];
    for (let i = 0; i < wordData.syllables.length - 1; i++) {
      cumulative += wordData.syllables[i].text.length;
      indices.push(cumulative - 1); // Index is the character AFTER which the split occurs
    }
    return indices;
  }, [wordData]);

  useEffect(() => {
    if (currentStep === 'PRONOUNCE' && wordData) {
      speak(wordData.word);
    }
  }, [currentStep, wordData]);

  const speak = (text: string) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  const startAnalysis = async (word: string) => {
    if (!word) return;
    setIsLoading(true);
    try {
      const data = await analyzeWord(word.toLowerCase().trim());
      setWordData(data);
      setCurrentStep('FIND_VOWELS');
      setSelectedVowelIndices([]);
      setSelectedSplitIndices([]);
      setTestInput('');
      setTestResult(null);
    } catch (error) {
      console.error(error);
      alert('Failed to analyze word. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVowelClick = (index: number) => {
    if (selectedVowelIndices.includes(index)) {
      setSelectedVowelIndices(selectedVowelIndices.filter(i => i !== index));
    } else {
      setSelectedVowelIndices([...selectedVowelIndices, index]);
    }
  };

  const checkVowels = () => {
    const isCorrect = selectedVowelIndices.length === correctVowelIndices.length &&
      correctVowelIndices.every(v => selectedVowelIndices.includes(v));
    
    if (isCorrect) {
      setCurrentStep('SPLIT');
    } else {
      // Small shake or hint?
    }
  };

  const handleSplitClick = (index: number) => {
    if (selectedSplitIndices.includes(index)) {
      setSelectedSplitIndices(selectedSplitIndices.filter(i => i !== index));
    } else {
      setSelectedSplitIndices([...selectedSplitIndices, index]);
    }
  };

  const checkSplits = () => {
    const isCorrect = selectedSplitIndices.length === correctSplitIndices.length &&
      correctSplitIndices.every(s => selectedSplitIndices.includes(s));
    
    if (isCorrect) {
      setCurrentStep('PRONOUNCE');
    }
  };

  const submitTest = () => {
    if (testInput.toLowerCase().trim() === wordData?.word.toLowerCase()) {
      setTestResult('success');
      setTimeout(() => setCurrentStep('RESULT'), 1000);
    } else {
      setTestResult('fail');
    }
  };

  const reset = () => {
    setCurrentStep('INPUT');
    setInputText('');
    setWordData(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-[#1E293B] font-sans overflow-x-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <div className="absolute top-10 left-10 w-64 h-64 border-8 border-[#FDE68A] rounded-[60px] rotate-6" />
        <div className="absolute bottom-20 right-10 w-96 h-96 border-8 border-[#FEF3C7] rounded-[80px] -rotate-12" />
      </div>

      <main className="relative z-10 max-w-4xl mx-auto px-6 pt-12 pb-24">
        <header className="flex items-center justify-between mb-12 bg-white p-6 rounded-[32px] border-4 border-[#FDE68A] shadow-[8px_8px_0px_0px_#FEF3C7]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#F59E0B] rounded-2xl flex items-center justify-center text-white shadow-lg">
              <GraduationCap size={28} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-[#92400E]">WordSlice<span className="text-[#F59E0B]">Edu</span></h1>
              <p className="text-[10px] text-[#B45309] uppercase tracking-widest font-black">Find • Cut • Sound</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {currentStep !== 'INPUT' && (
              <div className="bg-[#FEF3C7] px-4 py-2 rounded-xl border-2 border-[#FDE68A] flex items-center gap-2">
                <Trophy size={18} className="text-[#F59E0B]" />
                <span className="font-black text-[#92400E]">Mastery Mode</span>
              </div>
            )}
            {currentStep !== 'INPUT' && (
              <button 
                onClick={reset}
                className="p-2 hover:bg-[#FEF3C7] rounded-xl transition-colors border-2 border-transparent hover:border-[#FDE68A]"
              >
                <RotateCcw size={20} className="text-[#92400E]" />
              </button>
            )}
          </div>
        </header>

        <AnimatePresence mode="wait">
          {currentStep === 'INPUT' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-10"
            >
              <div className="space-y-4 text-center">
                <h2 className="text-5xl md:text-7xl font-black leading-[0.9] text-[#92400E] tracking-tighter">
                  LEARN WORDS <br />
                  <span className="text-[#F59E0B]">BIT BY BIT.</span>
                </h2>
                <p className="text-xl text-[#92400E]/70 font-bold max-w-lg mx-auto">
                  Type a word and we'll help you slice it into easy-to-remember sounds.
                </p>
              </div>

              <div className="relative max-w-xl mx-auto">
                <input
                  type="text"
                  placeholder="Type a word..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && startAnalysis(inputText)}
                  className="w-full text-3xl p-8 bg-white border-4 border-[#FDE68A] rounded-[40px] focus:outline-none shadow-[12px_12px_0px_0px_#FEF3C7] transition-all placeholder:text-[#FEF3C7]"
                  autoFocus
                />
                <button
                  onClick={() => startAnalysis(inputText)}
                  disabled={isLoading || !inputText}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 bg-[#10B981] text-white rounded-3xl flex items-center justify-center disabled:opacity-50 hover:bg-[#059669] transition-all shadow-[0_6px_0px_0px_#047857] active:shadow-none active:translate-y-[-14px]"
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <ChevronRight size={32} strokeWidth={3} />
                  )}
                </button>
              </div>

              <div className="flex flex-col items-center gap-4">
                <p className="text-xs font-black text-[#F59E0B] uppercase tracking-[0.2em]">Try these words</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {SUGGESTED_WORDS.map(word => (
                    <button
                      key={word}
                      onClick={() => {
                        setInputText(word);
                        startAnalysis(word);
                      }}
                      className="px-6 py-3 bg-white border-2 border-[#FDE68A] hover:bg-[#FEF3C7] rounded-2xl text-[#92400E] font-black transition-all shadow-[4px_4px_0px_0px_#FEF3C7] hover:translate-x-[-2px] hover:translate-y-[-2px] active:translate-x-0 active:translate-y-0 active:shadow-none"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {(currentStep === 'FIND_VOWELS' || currentStep === 'SPLIT') && wordData && (
            <motion.div
              key="interaction"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-center gap-4">
                <div className={`px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest transition-all ${currentStep === 'FIND_VOWELS' ? 'bg-[#F59E0B] text-white' : 'bg-[#FEF3C7] text-[#92400E]'}`}>1. Find Vowels</div>
                <div className="w-12 h-1 bg-[#FDE68A] rounded-full" />
                <div className={`px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest transition-all ${currentStep === 'SPLIT' ? 'bg-[#F59E0B] text-white' : 'bg-[#FEF3C7] text-[#92400E]'}`}>2. Split Syllables</div>
              </div>

              <div className="bg-white rounded-[48px] border-4 border-[#FDE68A] shadow-[16px_16px_0px_0px_#FEF3C7] p-12 flex flex-col items-center min-h-[400px] justify-center relative">
                <div className="absolute top-6 left-10 bg-[#FEF3C7] text-[#92400E] px-4 py-1 rounded-full text-xs font-black uppercase tracking-tight">
                  CURRENT WORD: {wordData.word} ({wordData.meaning})
                </div>

                <div className="flex flex-wrap justify-center items-center gap-3 select-none uppercase">
                  {wordChars.map((char, index) => (
                    <div key={index} className="flex items-center">
                      <div className="flex flex-col items-center gap-4 relative">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => currentStep === 'FIND_VOWELS' && handleVowelClick(index)}
                          className={`w-20 h-24 md:w-24 md:h-28 flex items-center justify-center text-5xl md:text-6xl font-black rounded-2xl border-b-[8px] transition-all cursor-pointer ${
                            selectedVowelIndices.includes(index)
                              ? 'bg-[#F59E0B] text-white border-[#B45309]'
                              : 'bg-[#F1F5F9] text-[#1E293B] border-gray-300'
                          }`}
                        >
                          {char}
                        </motion.div>
                        
                        {/* Vowel Indicator Underline */}
                        {selectedVowelIndices.includes(index) && (
                          <motion.div
                            layoutId="vowel-underline"
                            className="absolute -bottom-2 left-0 right-0 h-2 bg-[#F59E0B] rounded-full shadow-[0_4px_10px_#F59E0B]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                          />
                        )}
                        {!selectedVowelIndices.includes(index) && <div className="h-4" />}
                      </div>

                      {/* Split Point Interaction */}
                      {index < wordChars.length - 1 && (
                        <div 
                          className="h-32 w-8 flex items-center justify-center cursor-pointer group/split"
                          onClick={() => currentStep === 'SPLIT' && handleSplitClick(index)}
                        >
                          <div className={`w-2 h-full rounded-full transition-all ${
                            currentStep === 'SPLIT' && selectedSplitIndices.includes(index) 
                              ? 'bg-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
                              : currentStep === 'SPLIT' ? 'bg-[#FDE68A]/30 group-hover/split:bg-[#FDE68A]' : 'bg-transparent'
                          }`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Soundboard during interaction */}
                <div className="mt-12 flex flex-col items-center gap-4">
                  <p className="text-[10px] font-black text-[#F59E0B] uppercase tracking-[0.2em]">語音導讀</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <button 
                      onClick={() => speak(wordData.word)}
                      className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-[#FDE68A] rounded-xl text-[#92400E] font-black shadow-[4px_4px_0px_0px_#FEF3C7] hover:bg-[#FEF3C7] transition-all"
                    >
                      <Volume2 size={16} />
                      全音
                    </button>
                    {wordData.syllables.map((s, i) => (
                      <button 
                        key={i}
                        onClick={() => speak(s.text)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-[#10B981] rounded-xl text-[#047857] font-black shadow-[4px_4px_0px_0px_#A7F3D0] hover:bg-[#ECFDF5] transition-all"
                      >
                        <Volume2 size={14} />
                        {s.text.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-4 bg-white/50 p-4 rounded-3xl border-2 border-dashed border-[#FDE68A]">
                  <div className="w-10 h-10 bg-[#FEF3C7] rounded-full flex items-center justify-center text-xl">💡</div>
                  <div className="flex flex-col">
                    <p className="text-sm text-[#92400E] font-bold">
                      {currentStep === 'FIND_VOWELS' 
                        ? "第一步：找元音 (A, E, I, O, U)" 
                        : "第二步：切音節 (從後往前，「一元一輔切」)"}
                    </p>
                    <p className="text-xs text-[#92400E]/70">
                      {currentStep === 'FIND_VOWELS' 
                        ? "找出單字中所有的元音字母" 
                        : "找到「一個元音 + 一個輔音」的結構就切一刀"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={currentStep === 'FIND_VOWELS' ? checkVowels : checkSplits}
                  className="px-12 py-6 bg-[#10B981] text-white text-2xl font-black rounded-[32px] hover:bg-[#059669] transition-all shadow-[0_8px_0px_0px_#047857] active:shadow-none active:translate-y-2 uppercase tracking-tighter"
                >
                  NEXT STEP: {currentStep === 'FIND_VOWELS' ? 'CUT IT' : 'SOUND IT'}
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 'PRONOUNCE' && wordData && (
            <motion.div
              key="pronounce"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="space-y-10 text-center"
            >
              <div className="bg-white rounded-[48px] border-4 border-[#FDE68A] shadow-[16px_16px_0px_0px_#FEF3C7] p-12 space-y-8">
                <div className="space-y-2">
                  <span className="text-[#F59E0B] font-black uppercase tracking-[0.3em] text-xs">Step 3: Pronounce</span>
                  <h1 className="text-7xl font-black uppercase text-[#1E293B] tracking-tighter">
                    {wordData.word}
                  </h1>
                </div>

                <div className="flex items-center justify-center gap-4">
                  <div className="px-8 py-4 bg-[#ECFDF5] border-3 border-[#10B981] rounded-3xl text-3xl text-[#047857] font-black shadow-[6px_6px_0px_0px_#A7F3D0]">
                    [{wordData.phonetic}]
                  </div>
                  <button 
                    onClick={() => speak(wordData.word)}
                    className="w-16 h-16 bg-[#F59E0B] rounded-2xl flex items-center justify-center text-white shadow-[0_6px_0px_0px_#B45309] hover:bg-[#D97706] active:shadow-none active:translate-y-1 transition-all"
                  >
                    <Volume2 size={32} strokeWidth={3} />
                  </button>
                </div>

                <p className="text-3xl font-black text-[#92400E] bg-[#FEF3C7] inline-block px-8 py-3 rounded-2xl">{wordData.meaning}</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                  {wordData.syllables.map((syl, i) => (
                    <button 
                      key={i} 
                      onClick={() => speak(syl.text)}
                      className="p-8 bg-[#F1F5F9] border-b-8 border-gray-300 rounded-[32px] transform transition-transform hover:scale-105 group text-center focus:outline-none"
                    >
                      <div className="text-5xl font-black mb-2 text-[#1E293B] group-hover:text-[#F59E0B] transition-colors">{syl.text}</div>
                      <div className="text-xl font-bold text-[#F59E0B] uppercase tracking-widest flex items-center justify-center gap-2">
                        [{syl.phonetic}]
                        <Volume2 size={16} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setCurrentStep('TEST')}
                className="w-full p-8 bg-[#10B981] text-white text-3xl font-black rounded-[40px] hover:bg-[#059669] transition-all shadow-[0_12px_0px_0px_#047857] active:shadow-none active:translate-y-3 flex items-center justify-center gap-4 uppercase tracking-tighter"
              >
                I CAN SPELL IT!
                <Sparkles size={32} />
              </button>
            </motion.div>
          )}

          {currentStep === 'TEST' && wordData && (
            <motion.div
              key="test"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10 text-center"
            >
              <div className="bg-white rounded-[48px] border-4 border-[#FDE68A] shadow-[16px_16px_0px_0px_#FEF3C7] p-12">
                <div className="space-y-6">
                  <div className="w-24 h-24 bg-[#FEF3C7] rounded-full mx-auto flex items-center justify-center">
                    <Eraser size={48} className="text-[#F59E0B]" strokeWidth={2.5} />
                  </div>
                  <h2 className="text-3xl font-black text-[#92400E] uppercase tracking-tighter">Spell from Memory</h2>
                  <div className="flex flex-wrap justify-center gap-3">
                    {wordData.syllables.map((s, i) => (
                      <span key={i} className="bg-[#F1F5F9] px-4 py-2 rounded-xl text-lg font-black text-[#1E293B]">[{s.phonetic}]</span>
                    ))}
                  </div>
                </div>

                <div className="mt-12 space-y-6">
                  <input
                    type="text"
                    placeholder="..."
                    value={testInput}
                    onChange={(e) => setTestInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && submitTest()}
                    className={`w-full text-6xl p-10 text-center bg-white border-4 rounded-[40px] focus:outline-none transition-all font-black uppercase tracking-widest ${
                      testResult === 'fail' ? 'border-rose-500 animate-shake shadow-[12px_12px_0px_0px_#FFE4E6]' : 
                      testResult === 'success' ? 'border-[#10B981] shadow-[12px_12px_0px_0px_#DCFCE7]' : 'border-[#FDE68A] focus:border-[#F59E0B] shadow-[12px_12px_0px_0px_#FEF3C7]'
                    }`}
                    autoFocus
                  />
                  <button
                    onClick={submitTest}
                    className="w-full p-8 bg-[#1E293B] text-white text-2xl font-black rounded-[32px] hover:bg-black transition-all shadow-[0_8px_0px_0px_#0F172A] active:shadow-none active:translate-y-2 uppercase tracking-widest"
                  >
                    CHECK ANSWER
                  </button>
                </div>
              </div>

              {testResult === 'fail' && (
                <motion.p 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-rose-500 text-xl font-black uppercase"
                >
                  Oops! Try slicing it again in your head.
                </motion.p>
              )}
            </motion.div>
          )}

          {currentStep === 'RESULT' && wordData && (
            <motion.div
              key="result"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-10"
            >
              <div className="relative inline-block mt-8">
                <div className="w-48 h-48 bg-[#FCD34D] rounded-full flex items-center justify-center border-8 border-white shadow-[12px_12px_0px_0px_#FEF3C7]">
                  <Trophy size={96} className="text-[#92400E]" strokeWidth={2} />
                </div>
                <motion.div 
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.4, type: 'spring' }}
                  className="absolute -top-6 -right-6 w-20 h-20 bg-[#10B981] rounded-full flex items-center justify-center border-4 border-white shadow-lg"
                >
                  <CheckCircle2 size={40} className="text-white" strokeWidth={3} />
                </motion.div>
              </div>

              <div className="space-y-2">
                <h2 className="text-6xl font-black uppercase tracking-tighter text-[#1E293B]">MASTERED!</h2>
                <p className="text-2xl text-[#92400E] font-bold italic">"{wordData.word}" is now part of your brain power.</p>
              </div>

              <div className="bg-white rounded-[40px] border-4 border-[#FDE68A] shadow-[12px_12px_0px_0px_#FEF3C7] p-8 max-w-lg mx-auto overflow-hidden">
                <div className="text-xs font-black text-[#F59E0B] uppercase tracking-[0.3em] mb-6 border-b-2 border-dashed border-[#FDE68A] pb-3 text-left">Your Strategy</div>
                <div className="space-y-6 text-left">
                  <div className="flex gap-6 items-center">
                    <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center font-black text-xl">1</div>
                    <div>
                      <p className="font-black text-[#1E293B] text-lg">Find Vowels</p>
                      <div className="flex gap-1">
                        {wordData.word.split('').filter(c => vowels.includes(c)).map((v, i) => (
                          <span key={i} className="text-[#F59E0B] font-black uppercase text-xl">{v}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-6 items-center">
                    <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center font-black text-xl">2</div>
                    <div>
                      <p className="font-black text-[#1E293B] text-lg">Split Chunks</p>
                      <p className="text-xl font-bold text-[#92400E] tracking-widest uppercase">
                        {wordData.syllables.map((s, i) => (
                          <span key={i}>{s.text}{i < wordData.syllables.length - 1 ? ' | ' : ''}</span>
                        ))}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={reset}
                className="w-full p-8 bg-[#F59E0B] text-white text-3xl font-black rounded-[40px] hover:bg-[#D97706] transition-all shadow-[0_12px_0px_0px_#B45309] active:shadow-none active:translate-y-3 flex items-center justify-center gap-4 uppercase tracking-tighter"
              >
                GIVE ME THE NEXT WORD!
                <RotateCcw size={28} strokeWidth={3} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-6 left-0 right-0 flex justify-center pointer-events-none">
        <div className="px-6 py-2 bg-white/90 backdrop-blur-md border-2 border-[#FDE68A] rounded-full text-[10px] font-black text-[#92400E] uppercase tracking-widest pointer-events-auto shadow-sm">
          Phonics Mastery App • Level 1 Beginner
        </div>
      </footer>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}</style>
    </div>
  );
}
