/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { generateGiftRecommendations, GiftRecommendation } from './services/geminiService';

type Step = 'welcome' | 'gender' | 'relationship' | 'budget' | 'tags' | 'details' | 'loading' | 'results';

const GENDERS = ['男', '女'];
const RELATIONSHIPS = ['伴侣', '长辈', '好友', '同事', '领导'];
const TAGS = ['运动', '养生', '文艺', '实用主义', '科技控', '喜欢吃', '户外', '宅家', '时尚', '有宠物', '职场'];
const PLACEHOLDERS = [
  "TA最近有提到想去露营吗？",
  "TA最近工作压力大吗？",
  "TA有没有特别喜欢的颜色？",
  "TA最近在学习什么新技能吗？",
  "TA最近有什么值得庆祝的小事吗？"
];

// Flat Vector Character Component - Updated from Image
const BlobCharacter = ({ className = "", mood = "happy" }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <motion.div 
      animate={{ 
        y: [0, -8, 0],
        scale: mood === 'thinking' || mood === 'notetaking' ? [1, 1.02, 1] : 1
      }}
      transition={{ 
        duration: 4, 
        repeat: Infinity, 
        ease: "easeInOut" 
      }}
      className="relative w-40 h-40"
    >
      <svg viewBox="0 0 240 240" className="w-full h-full">
        {/* Shadow */}
        <ellipse cx="120" cy="215" rx="60" ry="12" fill="#1A1A1A" fillOpacity="0.08" />

        {/* Outer Body (Purple) */}
        <path
          d="M60,100 C60,60 180,60 180,100 C180,140 190,180 160,200 C130,220 110,220 80,200 C50,180 60,140 60,100 Z"
          fill="#B2A1FF"
          stroke="#1A1A1A"
          strokeWidth="4"
        />

        {/* Inner Belly/Face (Cream) */}
        <path
          d="M85,110 C85,85 155,85 155,110 C155,135 160,175 140,190 C120,205 120,205 100,190 C80,175 85,135 85,110 Z"
          fill="#FFF9E5"
        />

        {/* Arms */}
        <path d="M65,140 C50,145 45,170 60,180" fill="#B2A1FF" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" />
        <path d="M175,140 C190,145 195,170 180,180" fill="#B2A1FF" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" />

        {/* Notebook and Pen for Notetaking mood */}
        {mood === 'notetaking' && (
          <g transform="translate(160, 140) rotate(10)">
            {/* Notebook */}
            <rect x="-20" y="-25" width="40" height="50" rx="4" fill="white" stroke="#1A1A1A" strokeWidth="3" />
            <line x1="-12" y1="-15" x2="12" y2="-15" stroke="#1A1A1A" strokeWidth="2" />
            <line x1="-12" y1="-5" x2="12" y2="-5" stroke="#1A1A1A" strokeWidth="2" />
            <line x1="-12" y1="5" x2="12" y2="5" stroke="#1A1A1A" strokeWidth="2" />
            <line x1="-12" y1="15" x2="12" y2="15" stroke="#1A1A1A" strokeWidth="2" />
            
            {/* Pen */}
            <motion.g
              animate={{ x: [0, 5, 0], y: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <rect x="15" y="-10" width="6" height="25" rx="2" fill="#FF6B6B" stroke="#1A1A1A" strokeWidth="2" />
            </motion.g>
          </g>
        )}

        {/* Legs */}
        <path d="M95,205 C95,225 115,225 115,205" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" />
        <path d="M145,205 C145,225 125,225 125,205" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" strokeLinecap="round" />

        {/* Face Group */}
        <g transform="translate(120, 135)">
          {/* Eyes */}
          <g className={mood === 'thinking' || mood === 'notetaking' ? 'animate-pulse' : ''}>
            <circle cx="-18" cy="0" r="4.5" fill="#1A1A1A" />
            <circle cx="18" cy="0" r="4.5" fill="#1A1A1A" />
          </g>
          
          {/* Smile */}
          <path
            d={mood === 'thinking' || mood === 'notetaking' ? "M-6,8 Q0,8 6,8" : "M-8,8 Q0,14 8,8"}
            fill="none"
            stroke="#1A1A1A"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Blush */}
          <ellipse cx="-35" cy="5" rx="10" ry="5" fill="#FFB6C1" fillOpacity="0.6" />
          <ellipse cx="35" cy="5" rx="10" ry="5" fill="#FFB6C1" fillOpacity="0.6" />
        </g>

        {/* Bow on Head */}
        <g transform="translate(120, 75)">
          {/* Antenna with Star */}
          <path d="M0,0 Q5,-25 15,-35" fill="none" stroke="#1A1A1A" strokeWidth="3" strokeLinecap="round" />
          <path d="M15,-35 L12,-42 L18,-38 L24,-42 L21,-35 L24,-28 L18,-32 L12,-28 Z" fill="#FFD200" stroke="#1A1A1A" strokeWidth="2" />
          
          <motion.g
            animate={{ rotate: [-3, 3, -3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Left Loop */}
            <path d="M0,0 C-35,-30 -45,15 -5,5" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" strokeLinejoin="round" />
            {/* Right Loop */}
            <path d="M0,0 C35,-30 45,15 5,5" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" strokeLinejoin="round" />
            {/* Center Knot */}
            <rect x="-6" y="-6" width="12" height="12" rx="4" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" />
            {/* Ribbon Ends */}
            <path d="M-10,5 L-25,25 L-15,25 L-5,10" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" />
            <path d="M10,5 L25,25 L15,25 L5,10" fill="#FFF9E5" stroke="#1A1A1A" strokeWidth="4" />
          </motion.g>
        </g>

        {/* Heart Tag in Hand */}
        <g transform="translate(185, 175) rotate(15)">
          <rect x="-12" y="-18" width="24" height="36" rx="6" fill="#FF6B6B" stroke="#1A1A1A" strokeWidth="3" />
          <path d="M0,-5 Q-5,-10 -5,-5 Q-5,0 0,5 Q5,0 5,-5 Q5,-10 0,-5" fill="white" />
          <circle cx="0" cy="-12" r="2" fill="#1A1A1A" />
        </g>
      </svg>
    </motion.div>
  </div>
);

export default function App() {
  const [step, setStep] = useState<Step>('welcome');
  const [gender, setGender] = useState('');
  const [relationship, setRelationship] = useState('');
  const [budget, setBudget] = useState(500);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [recommendations, setRecommendations] = useState<GiftRecommendation[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleNext = () => {
    if (step === 'welcome') setStep('gender');
    else if (step === 'gender') setStep('relationship');
    else if (step === 'relationship') setStep('budget');
    else if (step === 'budget') setStep('tags');
    else if (step === 'tags') setStep('details');
    else if (step === 'details') handleSubmit();
  };

  const handleBack = () => {
    if (step === 'gender') setStep('welcome');
    else if (step === 'relationship') setStep('gender');
    else if (step === 'budget') setStep('relationship');
    else if (step === 'tags') setStep('budget');
    else if (step === 'details') setStep('tags');
    else if (step === 'results') setStep('welcome');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    setStep('loading');
    const results = await generateGiftRecommendations({
      gender,
      relationship,
      budget,
      tags: selectedTags,
      details
    });
    setRecommendations(results);
    setStep('results');
  };

  const reset = () => {
    setGender('');
    setRelationship('');
    setBudget(500);
    setSelectedTags([]);
    setDetails('');
    setStep('welcome');
  };

  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-between min-h-screen pt-20 pb-12 px-8 bg-primary"
          >
            <div className="text-center">
              <h1 className="text-6xl text-white mb-4 leading-tight">Gift<br />Genius</h1>
              <p className="text-white/90 text-lg font-medium">找到给TA的惊喜</p>
            </div>
            
            <BlobCharacter className="scale-150" />

            <button 
              onClick={handleNext}
              className="w-full max-w-xs bg-white text-ink retro-button py-5 text-xl font-bold flex items-center justify-center"
            >
              开始挑选
            </button>
          </motion.div>
        );

      case 'gender':
        return (
          <StepContainer title="TA的性别" onBack={handleBack} color="bg-accent-pink">
            <div className="grid grid-cols-1 gap-4">
              {GENDERS.map(g => (
                <div key={g}>
                  <SelectionCard 
                    label={g} 
                    selected={gender === g} 
                    onClick={() => { setGender(g); setTimeout(handleNext, 300); }} 
                  />
                </div>
              ))}
            </div>
          </StepContainer>
        );

      case 'relationship':
        return (
          <StepContainer title="你们的关系" onBack={handleBack} color="bg-accent-blue">
            <div className="grid grid-cols-2 gap-4">
              {RELATIONSHIPS.map(r => (
                <div key={r}>
                  <SelectionCard 
                    label={r} 
                    selected={relationship === r} 
                    onClick={() => { setRelationship(r); setTimeout(handleNext, 300); }} 
                  />
                </div>
              ))}
            </div>
          </StepContainer>
        );

      case 'budget':
        return (
          <StepContainer title="预算区间" onBack={handleBack} color="bg-primary">
            <div className="retro-card p-6 mb-6">
              <div className="text-center mb-6">
                <span className="text-5xl font-black text-ink">¥{budget}</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="2000" 
                step="50"
                value={budget} 
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-3 bg-ink/10 rounded-full appearance-none cursor-pointer accent-ink"
              />
              <div className="flex justify-between mt-4 text-sm font-bold text-ink/40">
                <span>¥100</span>
                <span>¥2000</span>
              </div>
            </div>
            <button 
              onClick={handleNext}
              className="w-full bg-ink text-white retro-button py-5 text-xl font-bold"
            >
              下一步
            </button>
          </StepContainer>
        );

      case 'tags':
        return (
          <StepContainer title="性格与兴趣" onBack={handleBack} color="bg-secondary">
            <div className="flex flex-wrap gap-2 mb-6">
              {TAGS.map(t => (
                <button
                  key={t}
                  onClick={() => toggleTag(t)}
                  className={`px-4 py-2 border-3 border-ink rounded-xl text-sm font-bold transition-all ${
                    selectedTags.includes(t) 
                    ? 'bg-ink text-white' 
                    : 'bg-white text-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button 
              onClick={handleNext}
              disabled={selectedTags.length === 0}
              className={`w-full py-5 text-xl font-bold retro-button transition-all ${
                selectedTags.length > 0 
                ? 'bg-ink text-white' 
                : 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed'
              }`}
            >
              下一步
            </button>
          </StepContainer>
        );

      case 'details':
        return (
          <StepContainer title="更多细节" onBack={handleBack} color="bg-accent-pink">
            <div className="retro-card p-4 mb-6">
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value.slice(0, 100))}
                className="w-full h-28 resize-none border-none focus:ring-0 outline-none text-lg font-medium text-ink placeholder-ink/20"
                placeholder={PLACEHOLDERS[placeholderIndex]}
              />
              <div className="text-right text-sm font-bold text-ink/20 mt-2">
                {details.length}/100
              </div>
            </div>
            <button 
              onClick={handleSubmit}
              className="w-full bg-ink text-white retro-button py-5 text-xl font-bold flex items-center justify-center gap-3"
            >
              找礼物 <Sparkles className="w-6 h-6" />
            </button>
          </StepContainer>
        );

      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center min-h-screen text-center px-8 bg-primary">
            <BlobCharacter mood="thinking" className="scale-150 mb-12" />
            <h2 className="text-3xl font-black text-ink mb-4">正在翻找礼物库...</h2>
          </div>
        );

      case 'results':
        return (
          <div className="min-h-screen bg-bg-retro px-6 py-12">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-4xl font-black text-ink">为您挑选</h2>
              <button onClick={reset} className="bg-ink text-white p-3 rounded-full retro-button">
                <RefreshCw className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-6">
              {recommendations.map((gift, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="retro-card p-8"
                >
                  <div className="mb-4">
                    <h3 className="text-2xl font-black text-ink leading-tight mb-1">{gift.name}</h3>
                    <span className="text-secondary text-xl font-black">¥{gift.price.replace(/RMB/gi, '')}</span>
                  </div>
                  <p className="text-base text-ink/70 font-medium leading-relaxed">
                    {gift.reason}
                  </p>
                </motion.div>
              ))}
            </div>
            <button 
              onClick={reset}
              className="w-full mt-12 bg-secondary text-white retro-button py-5 text-xl font-bold"
            >
              重新挑选
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen selection:bg-primary/30">
      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>
    </div>
  );
}

function StepContainer({ title, children, onBack, color }: { title: string, children: React.ReactNode, onBack: () => void, color: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={`min-h-screen flex flex-col ${color}`}
    >
      <div className="px-8 pt-12 pb-8 flex items-center justify-between">
        <button onClick={onBack} className="bg-white border-3 border-ink p-3 rounded-full retro-button">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <BlobCharacter mood="notetaking" className="scale-110" />
      </div>
      
      <div className="flex-1 bg-bg-retro border-t-4 border-ink rounded-t-[40px] px-8 pt-8 pb-8">
        <h2 className="text-3xl font-black text-ink mb-6 tracking-tight text-center">{title}</h2>
        {children}
      </div>
    </motion.div>
  );
}

function SelectionCard({ label, selected, onClick }: { label: string, selected: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full py-4 rounded-[24px] border-3 border-ink text-xl font-black transition-all active:scale-95 ${
        selected 
        ? 'bg-ink text-white' 
        : 'bg-white text-ink'
      }`}
    >
      {label}
    </button>
  );
}
