'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';

interface AppData {
  dateAccepted: boolean;
  selectedSnacks: string[];
  dateSelected: string | null;
  timeSelected: string | null;
}

const snacks = [
  { name: 'Cookies', emoji: '🍪' },
  { name: 'Pizza', emoji: '🍕' },
  { name: 'Ice Cream', emoji: '🍦' },
  { name: 'Cupcakes', emoji: '🧁' },
  { name: 'Popcorn', emoji: '🍿' },
  { name: 'Chocolate', emoji: '🍫' },
  { name: 'Fruit', emoji: '🍎' },
  { name: 'Drinks', emoji: '🥤' },
];

const timeOptions = [
  { value: '5:00 PM', label: '5:00 PM - Sunset vibes 🌅' },
  { value: '5:30 PM', label: '5:30 PM - Golden hour magic ✨' },
  { value: '6:00 PM', label: '6:00 PM - Classic choice 🌟' },
  { value: '6:30 PM', label: '6:30 PM - Perfect timing 💫' },
  { value: '7:00 PM', label: '7:00 PM - Evening magic 🌙' },
  { value: '7:30 PM', label: '7:30 PM - Stars appearing ⭐' },
  { value: '8:00 PM', label: '8:00 PM - Night owl special 🦉' },
];

export default function Home() {
  const getInitialData = (): AppData => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('dateAppData');
      if (stored) {
        return JSON.parse(stored);
      }
    }
    return {
      dateAccepted: false,
      selectedSnacks: [],
      dateSelected: null,
      timeSelected: null,
    };
  };

  const initialData = getInitialData();
  const [currentPage, setCurrentPage] = useState(
    initialData.dateAccepted && initialData.dateSelected && initialData.timeSelected ? 5 : 1
  );
  const [progress, setProgress] = useState(
    initialData.dateAccepted && initialData.dateSelected && initialData.timeSelected ? 100 : 20
  );
  const [appData, setAppData] = useState<AppData>(initialData);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [dateError, setDateError] = useState(false);
  const [timeError, setTimeError] = useState(false);

  const saveToStorage = (data: AppData) => {
    localStorage.setItem('dateAppData', JSON.stringify(data));
  };

  const updateProgress = (percent: number) => {
    setProgress(percent);
  };

  const goToPage = (pageNum: number) => {
    setCurrentPage(pageNum);
    updateProgress(20 * pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const acceptDate = () => {
    const newData = { ...appData, dateAccepted: true };
    setAppData(newData);
    saveToStorage(newData);
    setShowSuccessModal(true);
    setTimeout(() => {
      setShowSuccessModal(false);
      goToPage(2);
    }, 1800);
  };

  const toggleSnack = (snackName: string) => {
    const newSnacks = appData.selectedSnacks.includes(snackName)
      ? appData.selectedSnacks.filter(s => s !== snackName)
      : [...appData.selectedSnacks, snackName];
    const newData = { ...appData, selectedSnacks: newSnacks };
    setAppData(newData);
    saveToStorage(newData);
  };

  const submitDateForm = (e: React.FormEvent) => {
    e.preventDefault();
    let isValid = true;

    if (!appData.dateSelected) {
      setDateError(true);
      isValid = false;
    } else {
      setDateError(false);
    }

    if (!appData.timeSelected) {
      setTimeError(true);
      isValid = false;
    } else {
      setTimeError(false);
    }

    if (isValid) {
      saveToStorage(appData);
      updateProgress(100);
      goToPage(5);
    }
  };

  const resetApp = () => {
    const newData = {
      dateAccepted: false,
      selectedSnacks: [],
      dateSelected: null,
      timeSelected: null,
    };
    setAppData(newData);
    localStorage.removeItem('dateAppData');
    setDateError(false);
    setTimeError(false);
    updateProgress(20);
    goToPage(1);
  };

  const shareDate = () => {
    if (!appData.dateSelected || !appData.timeSelected) return;

    const date = new Date(appData.dateSelected);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const message = `I have a date on ${dateStr} at ${appData.timeSelected}! 💕 ${appData.selectedSnacks.length > 0 ? 'Bringing: ' + appData.selectedSnacks.join(', ') : ''}`;

    if (navigator.share) {
      navigator.share({
        title: 'My Perfect Date',
        text: message,
      }).catch(err => console.log('Share error:', err));
    } else {
      navigator.clipboard.writeText(message).then(() => {
        alert('Date copied to clipboard! 📋');
      });
    }
  };

  const displayConfirmation = () => {
    const date = new Date(appData.dateSelected!);
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    return (
      <div className="confirmation">
        <div className="confirmation-title">✓ Date Confirmed!</div>
        <div className="confirmation-text">
          <strong>{formattedDate}</strong> at <strong>{appData.timeSelected}</strong>
        </div>
        {appData.selectedSnacks.length > 0 && (
          <div className="confirmation-text" style={{ marginTop: '14px', fontSize: '14px' }}>
            <strong>Bringing:</strong> {appData.selectedSnacks.join(', ')}
          </div>
        )}
      </div>
    );
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fbeaf0] via-[#f5e6f0] to-[#ede4f0] flex items-center justify-center p-5 relative overflow-hidden">
      {/* Background gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_50%,rgba(212,83,126,0.12)_0%,transparent_50%)]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_80%_80%,rgba(127,119,221,0.08)_0%,transparent_50%)]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_40%_20%,rgba(240,153,123,0.06)_0%,transparent_50%)]" />
      </div>

      <div className="w-full max-w-[520px] relative z-10">
        <Card className="bg-white/95 backdrop-blur-xl border border-white/50 rounded-[32px] p-[50px_40px] shadow-[0_30px_100px_rgba(75,21,40,0.18),0_0_1px_rgba(255,255,255,0.6)_inset,0_0_50px_rgba(212,83,126,0.08)] relative overflow-hidden">
          {/* Orbital gradients */}
          <div className="absolute -top-1/2 -right-1/2 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(212,83,126,0.15)_0%,transparent_70%)] animate-orbital-float pointer-events-none" />
          <div className="absolute -bottom-1/2 -left-1/2 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(127,119,221,0.1)_0%,transparent_70%)] animate-orbital-float-reverse pointer-events-none" />

          <div className="relative z-10">
            {/* Progress bar */}
            <div className="w-full h-[6px] bg-[rgba(212,83,126,0.12)] rounded-full mb-10 overflow-hidden shadow-[inset_0_2px_5px_rgba(0,0,0,0.05)]">
              <motion.div
                className="h-full bg-gradient-to-r from-[#7f77dd] to-[#d4537e] rounded-full shadow-[0_0_20px_rgba(212,83,126,0.4)]"
                initial={{ width: '20%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              />
            </div>

            <AnimatePresence mode="wait">
              {/* Page 1 */}
              {currentPage === 1 && (
                <motion.div
                  key="page1"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5 }}
                  className="page"
                >
                  <motion.div
                    className="w-[160px] h-[160px] bg-gradient-to-br from-[#7f77dd] to-[#d4537e] rounded-[28px] mx-auto mb-10 flex items-center justify-center text-[90px] shadow-[0_20px_60px_rgba(127,119,221,0.4),inset_-8px_-8px_20px_rgba(0,0,0,0.15),inset_8px_8px_20px_rgba(255,255,255,0.2)] relative"
                    animate={{ y: [0, -18, 0, -12, 0], rotate: [-5, 0, 5, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: [0.68, -0.55, 0.265, 1.55] }}
                  >
                    🐕
                    <div className="absolute bottom-3 right-3 w-10 h-10 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.4),transparent)] rounded-full animate-pulse" />
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.7 }}
                    className="text-[36px] font-extrabold mb-4 text-[#4b1528] leading-tight tracking-tight"
                  >
                    <span className="inline-block animate-pulse text-[36px] mx-3">🌸</span>
                    Will you go on a date with me?{' '}
                    <span className="inline-block animate-pulse text-[36px] mx-3">🌸</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.7 }}
                    className="text-base text-gray-500 mb-10 leading-relaxed font-normal"
                  >
                    I promise you&apos;ll have the most unforgettable day ever! Let&apos;s create magical memories together.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.7 }}
                    className="flex gap-4 mt-10 justify-center flex-wrap"
                  >
                    <Button
                      onClick={acceptDate}
                      className="flex-1 min-w-[140px] bg-gradient-to-r from-[#d4537e] to-[#c94070] text-white rounded-full shadow-[0_15px_40px_rgba(212,83,126,0.4),0_0_30px_rgba(212,83,126,0.2)] hover:shadow-[0_25px_60px_rgba(212,83,126,0.5),0_0_40px_rgba(212,83,126,0.35)] hover:-translate-y-1 transition-all duration-300"
                    >
                      Yes <span className="inline-block animate-pulse text-xl ml-2">💕</span>
                    </Button>
                    <Button
                      onClick={() => setShowDeclineModal(true)}
                      variant="outline"
                      className="flex-1 min-w-[100px] border-[2.5px] border-[#7f77dd] text-[#7f77dd] hover:bg-[#7f77dd] hover:text-white hover:scale-110 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      No
                    </Button>
                  </motion.div>
                </motion.div>
              )}

              {/* Page 2 */}
              {currentPage === 2 && (
                <motion.div
                  key="page2"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5 }}
                  className="page"
                >
                  <motion.div
                    className="text-[64px] mb-6"
                    animate={{ y: [0, -18, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: [0.68, -0.55, 0.265, 1.55] }}
                  >
                    🍪
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[36px] font-extrabold mb-4 text-[#4b1528] leading-tight tracking-tight"
                  >
                    Wait... you ACTUALLY said YES??{' '}
                    <span className="inline-block animate-pulse text-xl ml-2">😭</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-base text-gray-500 mb-10 leading-relaxed font-normal"
                  >
                    I literally spent the whole morning preparing my rejection speech. I&apos;m not emotionally ready for this level of excitement!
                  </motion.p>

                  <Button
                    onClick={() => goToPage(3)}
                    className="w-full bg-gradient-to-r from-[#7f77dd] to-[#d4537e] text-white rounded-full shadow-[0_15px_40px_rgba(127,119,221,0.4),0_0_30px_rgba(212,83,126,0.15)] hover:shadow-[0_25px_60px_rgba(127,119,221,0.5),0_0_40px_rgba(212,83,126,0.25)] hover:-translate-y-1 transition-all duration-300"
                  >
                    Okay, okay! Let&apos;s go! <span className="ml-2">→</span>
                  </Button>
                </motion.div>
              )}

              {/* Page 3 */}
              {currentPage === 3 && (
                <motion.div
                  key="page3"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5 }}
                  className="page"
                >
                  <motion.div
                    className="text-[56px] mb-6"
                    animate={{ rotate: [-3, 3, -3] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                  >
                    🎉
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[36px] font-extrabold mb-4 text-[#4b1528] leading-tight tracking-tight"
                  >
                    Let's pick some snacks!
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-base text-gray-500 mb-10 leading-relaxed font-normal"
                  >
                    Choose your favorite treats to make this date absolutely perfect. Pick as many as your heart desires!
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-[#fbeaf0] to-[#f9d5e3] rounded-[20px] p-7 my-10 border-2 border-[rgba(212,83,126,0.15)] shadow-[0_10px_30px_rgba(212,83,126,0.08)]"
                  >
                    <div className="text-sm font-extrabold text-[#d4537e] mb-6 flex items-center gap-3 uppercase tracking-widest">
                      🍪 Choose your favorites
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {snacks.map((snack, index) => (
                        <motion.div
                          key={snack.name}
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 + index * 0.05 }}
                          onClick={() => toggleSnack(snack.name)}
                          className={`bg-white border-[2.5px] rounded-[16px] p-4 cursor-pointer text-center text-sm font-bold text-[#4b1528] relative overflow-hidden transition-all duration-300 ${
                            appData.selectedSnacks.includes(snack.name)
                              ? 'bg-gradient-to-br from-[#d4537e] to-[#f0997b] text-white border-[#d4537e] shadow-[0_18px_40px_rgba(212,83,126,0.4),inset_0_0_20px_rgba(255,255,255,0.25)]'
                              : 'border-[#e8c8d9] hover:border-[#d4537e] hover:-translate-y-2 hover:scale-105 hover:shadow-[0_15px_35px_rgba(212,83,126,0.2),0_0_20px_rgba(212,83,126,0.1)]'
                          }`}
                        >
                          <span className="text-[36px] block mb-2">{snack.emoji}</span>
                          <div>{snack.name}</div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  <Button
                    onClick={() => goToPage(4)}
                    className="w-full bg-gradient-to-r from-[#7f77dd] to-[#d4537e] text-white rounded-full shadow-[0_15px_40px_rgba(127,119,221,0.4),0_0_30px_rgba(212,83,126,0.15)] hover:shadow-[0_25px_60px_rgba(127,119,221,0.5),0_0_40px_rgba(212,83,126,0.25)] hover:-translate-y-1 transition-all duration-300"
                  >
                    Next up! <span className="ml-2">→</span>
                  </Button>
                </motion.div>
              )}

              {/* Page 4 */}
              {currentPage === 4 && (
                <motion.div
                  key="page4"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5 }}
                  className="page"
                >
                  <motion.div
                    className="text-[52px] mb-4"
                    animate={{ y: [0, -18, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: [0.68, -0.55, 0.265, 1.55] }}
                  >
                    🐕 <span className="mx-4">17</span> 🐾
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[36px] font-extrabold mb-4 text-[#4b1528] leading-tight tracking-tight"
                  >
                    When are you free?
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-base text-gray-500 mb-10 leading-relaxed font-normal"
                  >
                    Pick the perfect date and time for our magical adventure!
                  </motion.p>

                  <form onSubmit={submitDateForm}>
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mb-8 text-left"
                    >
                      <label className="block text-sm font-bold mb-3.5 text-[#4b1528] uppercase tracking-widest opacity-80">
                        📅 Pick a day
                      </label>
                      <Input
                        type="date"
                        min={today}
                        value={appData.dateSelected || ''}
                        onChange={(e) => {
                          setAppData({ ...appData, dateSelected: e.target.value });
                          setDateError(false);
                        }}
                        className="w-full p-[18px_20px] border-[2.5px] border-[#e8c8d9] rounded-[16px] text-base text-[#4b1528] font-medium focus:border-[#d4537e] focus:shadow-[0_0_0_5px_rgba(212,83,126,0.15),inset_0_0_0_1px_rgba(212,83,126,0.2),0_10px_30px_rgba(212,83,126,0.2)] focus:-translate-y-0.5 transition-all duration-300"
                      />
                      {dateError && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-[#d32f2f] text-sm mt-2 font-semibold"
                        >
                          Please select a valid future date
                        </motion.div>
                      )}
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mb-8 text-left"
                    >
                      <label className="block text-sm font-bold mb-3.5 text-[#4b1528] uppercase tracking-widest opacity-80">
                        ⏰ What time?
                      </label>
                      <Select
                        value={appData.timeSelected || ''}
                        onValueChange={(value) => {
                          setAppData({ ...appData, timeSelected: value });
                          setTimeError(false);
                        }}
                      >
                        <SelectTrigger className="w-full p-[18px_20px] border-[2.5px] border-[#e8c8d9] rounded-[16px] text-base text-[#4b1528] font-medium focus:border-[#d4537e] focus:shadow-[0_0_0_5px_rgba(212,83,126,0.15),inset_0_0_0_1px_rgba(212,83,126,0.2),0_10px_30px_rgba(212,83,126,0.2)] focus:-translate-y-0.5 transition-all duration-300">
                          <SelectValue placeholder="Select a time..." />
                        </SelectTrigger>
                        <SelectContent>
                          {timeOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {timeError && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-[#d32f2f] text-sm mt-2 font-semibold"
                        >
                          Please select a time
                        </motion.div>
                      )}
                    </motion.div>

                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-[#7f77dd] to-[#d4537e] text-white rounded-full shadow-[0_15px_40px_rgba(127,119,221,0.4),0_0_30px_rgba(212,83,126,0.15)] hover:shadow-[0_25px_60px_rgba(127,119,221,0.5),0_0_40px_rgba(212,83,126,0.25)] hover:-translate-y-1 transition-all duration-300"
                    >
                      Confirm the date! 💕
                    </Button>
                  </form>
                </motion.div>
              )}

              {/* Page 5 */}
              {currentPage === 5 && (
                <motion.div
                  key="page5"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5 }}
                  className="page"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-center gap-4 my-10"
                  >
                    {['💕', '💕', '💕'].map((heart, index) => (
                      <motion.span
                        key={index}
                        animate={{ scale: [1, 1.35, 1.15, 1] }}
                        transition={{ duration: 1.3, repeat: Infinity, delay: index * 0.2, ease: [0.68, -0.55, 0.265, 1.55] }}
                        className="text-[32px]"
                      >
                        {heart}
                      </motion.span>
                    ))}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-[#f0997b] to-[#d4537e] text-white p-10 rounded-[20px] mb-8 text-xl font-bold leading-relaxed shadow-[0_20px_60px_rgba(212,83,126,0.4),0_0_40px_rgba(212,83,126,0.2)] tracking-wide"
                  >
                    Glad you didn&apos;t say no. Be ready by 6, I&apos;m coming to get you{' '}
                    <motion.span
                      animate={{ x: [0, 12, 0] }}
                      transition={{ duration: 1.3, repeat: Infinity }}
                      className="text-[36px] ml-3 inline-block"
                    >
                      🚗
                    </motion.span>
                  </motion.div>

                  {displayConfirmation()}

                  <motion.p
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-500 mt-8 text-sm leading-relaxed font-normal"
                  >
                    P.S. Normal people text. I made a website on HTML, during lunch, for you.
                    <br />
                    <span className="text-xs text-gray-400 font-medium">No big deal. 😅</span>
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex gap-2 mt-9 justify-center"
                  >
                    <Button
                      onClick={resetApp}
                      className="bg-gradient-to-r from-[#f0997b] to-[#e8825e] text-white rounded-full shadow-[0_12px_30px_rgba(240,153,123,0.35)] hover:shadow-[0_18px_45px_rgba(240,153,123,0.5)] hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 px-8 py-3.5 text-sm font-bold uppercase tracking-wider"
                    >
                      🔄 Start Over
                    </Button>
                    <Button
                      onClick={shareDate}
                      className="bg-gradient-to-r from-[#7f77dd] to-[#d4537e] text-white rounded-full shadow-[0_12px_30px_rgba(127,119,221,0.35)] hover:shadow-[0_18px_45px_rgba(127,119,221,0.5)] hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 px-8 py-3.5 text-sm font-bold uppercase tracking-wider"
                    >
                      🔗 Share
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </div>

      {/* Decline Modal */}
      <Dialog open={showDeclineModal} onOpenChange={setShowDeclineModal}>
        <DialogContent className="bg-white/95 backdrop-blur-xl border border-white/50 rounded-[24px] p-10 max-w-[400px] shadow-[0_30px_100px_rgba(75,21,40,0.3),0_0_1px_rgba(255,255,255,0.5)_inset]">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="text-[56px] mb-5 animate-pulse"
          >
            😢
          </motion.div>
          <DialogTitle className="text-[28px] font-extrabold mb-4 text-[#4b1528] tracking-tight">
            Oh no!
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 mb-6 leading-relaxed">
            Maybe another time? I&apos;ll be right here waiting for you... 💔
          </DialogDescription>
          <DialogFooter className="flex gap-3 mt-7">
            <Button
              onClick={() => setShowDeclineModal(false)}
              variant="outline"
              className="flex-1 border-[2.5px] border-[#7f77dd] text-[#7f77dd] hover:bg-[#7f77dd] hover:text-white transition-all duration-300"
            >
              Reconsider
            </Button>
            <Button
              onClick={() => {
                alert('💔 Well, my heart is broken, but I understand. Maybe next time! 🐕');
                setShowDeclineModal(false);
                resetApp();
              }}
              className="flex-1 bg-gradient-to-r from-[#d4537e] to-[#c94070] text-white rounded-full shadow-[0_15px_40px_rgba(212,83,126,0.4)] hover:shadow-[0_25px_60px_rgba(212,83,126,0.5)] transition-all duration-300"
            >
              Definitely no
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="bg-white/95 backdrop-blur-xl border border-white/50 rounded-[24px] p-10 max-w-[400px] shadow-[0_30px_100px_rgba(75,21,40,0.3),0_0_1px_rgba(255,255,255,0.5)_inset]">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="text-[64px] mb-4 animate-pulse"
          >
            🎉
          </motion.div>
          <DialogTitle className="text-[28px] font-extrabold mb-4 text-[#4b1528] tracking-tight">
            It's a DATE!
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 mb-6 leading-relaxed">
            I literally can&apos;t wait! This is going to be absolutely AMAZING! 💕✨
          </DialogDescription>
          <Button
            onClick={() => setShowSuccessModal(false)}
            className="w-full bg-gradient-to-r from-[#d4537e] to-[#c94070] text-white rounded-full shadow-[0_15px_40px_rgba(212,83,126,0.4)] hover:shadow-[0_25px_60px_rgba(212,83,126,0.5)] transition-all duration-300"
          >
            Let&apos;s go! →
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
