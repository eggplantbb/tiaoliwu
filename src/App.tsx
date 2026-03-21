/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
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

// Simple Blob Character - Pure Color Fill
const BlobCharacter = ({ className = "", color = "#BA68C8" }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <motion.div 
      animate={{ 
        y: [0, -10, 0],
        scale: [1, 1.05, 1]
      }}
      transition={{ 
        duration: 5, 
        repeat: Infinity, 
        ease: "easeInOut" 
      }}
      className="relative w-64 h-64"
    >
      <svg viewBox="0 0 240 240" className="w-full h-full drop-shadow-sm">
        <path
          d="M60,100 C60,40 180,40 180,100 C180,160 200,200 160,220 C120,240 120,240 80,220 C40,200 60,160 60,100 Z"
          fill={color}
        />
        {/* Simple Face */}
        <g transform="translate(120, 130)">
          <circle cx="-25" cy="0" r="6" fill="#000" />
          <circle cx="25" cy="0" r="6" fill="#000" />
          <path
            d="M-15,25 Q0,40 15,25"
            fill="none"
            stroke="#000"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </motion.div>
  </div>
);

function RankBadge({ rank }: { rank: number }) {
  const colors = [
    { bg: '#FFD54F', text: '#000' }, // Top 1: Gold
    { bg: '#E0E0E0', text: '#000' }, // Top 2: Silver
    { bg: '#FFAB91', text: '#000' }, // Top 3: Bronze
  ];
  const { bg } = colors[rank - 1] || colors[0];

  return (
    <div className="absolute -top-4 -left-4 z-20 w-12 h-14 drop-shadow-md">
      <svg viewBox="0 0 100 115" className="w-full h-full">
        <path
          d="M50 0 L93.3 25 L93.3 75 L50 100 L6.7 75 L6.7 25 Z"
          fill={bg}
          stroke="black"
          strokeWidth="6"
        />
        <text
          x="50"
          y="65"
          textAnchor="middle"
          className="text-4xl font-black fill-black"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {rank}
        </text>
      </svg>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState<Step>('welcome');
  const [gender, setGender] = useState('');
  const [relationship, setRelationship] = useState('');
  const [budget, setBudget] = useState(500);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [recommendations, setRecommendations] = useState<GiftRecommendation[]>([]);
  const [error, setError] = useState<string | null>(null);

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
    else if (step === 'results') {
      setStep('welcome');
      setError(null);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    setStep('loading');
    setError(null);
    try {
      const results = await generateGiftRecommendations({
        gender,
        relationship,
        budget,
        tags: selectedTags,
        details
      });
      if (results.length === 0) {
        throw new Error("未能生成推荐结果，请检查网络或 API 配置。");
      }
      setRecommendations(results);
      setStep('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生未知错误");
      setStep('results');
    }
  };

  const reset = () => {
    setGender('');
    setRelationship('');
    setBudget(500);
    setSelectedTags([]);
    setDetails('');
    setError(null);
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
            className="flex flex-col min-h-screen bg-bg-retro"
          >
            <div className="flex-1 flex flex-col items-center justify-center px-8 relative bg-[#004D40] rounded-b-[48px] border-b-1.5 border-ink">
              <div className="absolute top-12 left-8">
                 <div className="bg-[#C5E1A5] px-4 py-2 rounded-full font-bold text-[#004D40] rotate-[-5deg] text-xl">yo!</div>
              </div>
              <div className="absolute top-12 right-8">
                 <div className="bg-[#64B5F6] px-6 py-3 rounded-full font-bold text-white rotate-[5deg] text-2xl">let's go!</div>
              </div>

              <div className="text-center mt-20 mb-8 z-10">
                <h1 className="text-5xl font-black text-white mb-2 tracking-tight">Gift Genius</h1>
                <p className="text-xl font-bold text-[#C5E1A5]">发现给TA的惊喜</p>
              </div>

              <BlobCharacter color="#F48FB1" />
            </div>
            
            <div className="p-8">
              <button 
                onClick={handleNext}
                className="main-button text-2xl py-6"
              >
                开始挑选
              </button>
            </div>
          </motion.div>
        );

      case 'gender':
        return (
          <StepContainer title="TA的性别是？" onBack={handleBack}>
            <div className="flex flex-col gap-3">
              {GENDERS.map(g => (
                <SelectionCard 
                  key={g}
                  label={g} 
                  selected={gender === g} 
                  onClick={() => { setGender(g); setTimeout(handleNext, 300); }} 
                />
              ))}
            </div>
          </StepContainer>
        );

      case 'relationship':
        return (
          <StepContainer title="你们的关系是？" onBack={handleBack}>
            <div className="flex flex-col gap-3">
              {RELATIONSHIPS.map(r => (
                <SelectionCard 
                  key={r}
                  label={r} 
                  selected={relationship === r} 
                  onClick={() => { setRelationship(r); setTimeout(handleNext, 300); }} 
                />
              ))}
            </div>
          </StepContainer>
        );

      case 'budget':
        return (
          <StepContainer title="预算区间" onBack={handleBack}>
            <div className="bg-white border-1.5 border-ink rounded-2xl p-8 mb-8">
              <div className="text-center mb-8">
                <span className="text-6xl font-black">¥{budget}</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="2000" 
                step="50"
                value={budget} 
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-black"
              />
              <div className="flex justify-between mt-4 text-sm font-bold opacity-40">
                <span>¥100</span>
                <span>¥2000</span>
              </div>
            </div>
            <button 
              onClick={handleNext}
              className="main-button"
            >
              下一步
            </button>
          </StepContainer>
        );

      case 'tags':
        return (
          <StepContainer title="TA的性格与兴趣" onBack={handleBack}>
            <div className="flex flex-wrap gap-3 mb-8">
              {TAGS.map(t => (
                <div key={t} className="flex-grow-0">
                  <SelectionCard
                    label={t}
                    selected={selectedTags.includes(t)}
                    onClick={() => toggleTag(t)}
                  />
                </div>
              ))}
            </div>
            <div className="sticky bottom-0 pb-4 bg-bg-retro">
              <button 
                onClick={handleNext}
                disabled={selectedTags.length === 0}
                className="main-button"
              >
                下一步
              </button>
            </div>
          </StepContainer>
        );

      case 'details':
        return (
          <StepContainer title="更多细节" onBack={handleBack}>
            <div className="bg-white border-1.5 border-ink rounded-2xl p-6 mb-8">
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value.slice(0, 100))}
                className="w-full h-32 resize-none border-none focus:ring-0 outline-none text-xl font-medium placeholder-gray-300"
                placeholder={PLACEHOLDERS[placeholderIndex]}
              />
              <div className="text-right text-sm font-bold opacity-20 mt-2">
                {details.length}/100
              </div>
            </div>
            <button 
              onClick={handleSubmit}
              className="main-button flex items-center justify-center gap-3"
            >
              找礼物 <Sparkles className="w-6 h-6" />
            </button>
          </StepContainer>
        );

      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center min-h-screen text-center px-8 bg-bg-retro">
            <BlobCharacter color="#CE93D8" className="mb-12" />
            <h2 className="text-3xl font-black mb-4">我想想什么适合TA...</h2>
          </div>
        );

      case 'results':
        return (
          <div className="min-h-screen bg-bg-retro px-8 py-16">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-4xl font-black">为您挑选</h2>
              <button onClick={handleSubmit} className="back-button">
                <RefreshCw className="w-6 h-6" />
              </button>
            </div>

            {error ? (
              <div className="bg-white border-1.5 border-ink rounded-2xl p-8 text-center">
                <p className="text-xl font-bold text-red-500 mb-4">哎呀，出错了</p>
                <p className="text-gray-600 mb-6">{error}</p>
                <button 
                  onClick={handleSubmit}
                  className="main-button"
                >
                  重试一次
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {recommendations.map((gift, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white border-1.5 border-ink rounded-2xl p-8 relative"
                  >
                    <RankBadge rank={i + 1} />
                    <div className="mb-6">
                      <h3 className="text-2xl font-black mb-1">{gift.name}</h3>
                      <span className="text-accent-blue text-xl font-black">¥{gift.price.replace(/RMB/gi, '')}</span>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-bold opacity-40 uppercase tracking-wider mb-1">匹配逻辑</p>
                        <p className="text-lg text-gray-700 font-medium leading-relaxed">
                          {gift.matchingLogic}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold opacity-40 uppercase tracking-wider mb-1">推荐理由</p>
                        <p className="text-lg text-gray-700 font-medium leading-relaxed">
                          {gift.recommendationReason}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            <button 
              onClick={reset}
              className="main-button mt-12"
            >
              重新挑选
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>
    </div>
  );
}

function StepContainer({ title, children, onBack }: { title: string, children: React.ReactNode, onBack: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen flex flex-col bg-bg-retro px-8 pt-12 pb-8"
    >
      <div className="flex items-center justify-between mb-10">
        <button onClick={onBack} className="back-button">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="w-16 h-16">
          <svg viewBox="0 0 240 240" className="w-full h-full">
            <path
              d="M60,100 C60,40 180,40 180,100 C180,160 200,200 160,220 C120,240 120,240 80,220 C40,200 60,160 60,100 Z"
              fill="#F48FB1"
            />
            <g transform="translate(120, 130)">
              <circle cx="-25" cy="0" r="8" fill="#000" />
              <circle cx="25" cy="0" r="8" fill="#000" />
              <path d="M-15,25 Q0,40 15,25" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <h2 className="text-4xl font-black mb-10 leading-tight text-left max-w-[280px]">{title}</h2>
        {children}
      </div>
    </motion.div>
  );
}

function SelectionCard({ label, selected, onClick }: { label: string, selected: boolean, onClick: () => void, key?: string | number }) {
  return (
    <button
      onClick={onClick}
      className={`selection-button ${selected ? 'selected' : ''} w-full`}
    >
      {label}
    </button>
  );
}
