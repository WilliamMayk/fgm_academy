import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

export default function BibleAnimation({ inView }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative flex items-center justify-center py-12">
      <motion.div
        className="relative cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {/* Glowing aura effect */}
        <motion.div
          className="absolute inset-0 bg-amber-400 rounded-full blur-3xl"
          animate={{
            scale: isHovered ? [1, 1.3, 1] : 1,
            opacity: isHovered ? [0.3, 0.5, 0.3] : 0.2,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Bible Container */}
        <div className="relative w-64 h-48 perspective-1000">
          {/* Left Page */}
          <motion.div
            className="absolute left-0 top-0 w-32 h-48 bg-gradient-to-r from-amber-50 to-amber-100 rounded-l-2xl shadow-2xl border-r-2 border-amber-200 origin-right"
            style={{
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
            animate={{
              rotateY: isHovered || inView ? -35 : 0,
            }}
            transition={{
              duration: 0.8,
              ease: 'easeOut',
            }}
          >
            <div className="p-4 h-full flex flex-col justify-center">
              <motion.div
                className="space-y-2 text-xs text-blue-900 font-serif"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHovered ? 1 : 0.7 }}
                transition={{ delay: 0.3 }}
              >
                <p className="font-bold text-center text-amber-700 mb-3">1 John 4:17</p>
                <p className="leading-relaxed text-center italic">
                  "As He is, so are you in this world"
                </p>
              </motion.div>
            </div>

            {/* Light rays from left page */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200 to-transparent opacity-0"
              animate={{
                opacity: isHovered ? [0, 0.5, 0] : 0,
                x: [-20, 20],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </motion.div>

          {/* Right Page */}
          <motion.div
            className="absolute right-0 top-0 w-32 h-48 bg-gradient-to-l from-amber-50 to-amber-100 rounded-r-2xl shadow-2xl border-l-2 border-amber-200 origin-left"
            style={{
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
            animate={{
              rotateY: isHovered || inView ? 35 : 0,
            }}
            transition={{
              duration: 0.8,
              ease: 'easeOut',
            }}
          >
            <div className="p-4 h-full flex flex-col justify-center">
              <motion.div
                className="space-y-2 text-xs text-blue-900 font-serif"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHovered ? 1 : 0.7 }}
                transition={{ delay: 0.3 }}
              >
                <p className="font-bold text-center text-amber-700 mb-3">Romans 8:37</p>
                <p className="leading-relaxed text-center italic">
                  "More than conquerors through Him"
                </p>
              </motion.div>
            </div>

            {/* Light rays from right page */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-l from-transparent via-amber-200 to-transparent opacity-0"
              animate={{
                opacity: isHovered ? [0, 0.5, 0] : 0,
                x: [20, -20],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </motion.div>

          {/* Center spine with cross */}
          <div className="absolute left-1/2 top-0 w-1 h-48 bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 transform -translate-x-1/2 shadow-lg">
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <div className="relative">
                <div className="w-6 h-1 bg-amber-300 rounded-full" />
                <div className="w-1 h-6 bg-amber-300 rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
              </div>
            </motion.div>
          </div>

          {/* Floating particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-amber-400 rounded-full"
              style={{
                left: `${50 + Math.cos((i / 8) * Math.PI * 2) * 80}px`,
                top: `${50 + Math.sin((i / 8) * Math.PI * 2) * 60}px`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.3, 1, 0.3],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                delay: i * 0.3,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        {/* Bottom Text */}
        <motion.div
          className="text-center mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-blue-900 font-semibold flex items-center justify-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-600" />
            Rooted in the Word
          </p>
          <p className="text-sm text-slate-600 mt-1">Foundation of Christ Consciousness</p>
        </motion.div>
      </motion.div>
    </div>
  );
}