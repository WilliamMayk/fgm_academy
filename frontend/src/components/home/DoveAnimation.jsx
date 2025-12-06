import React from 'react';
import { motion } from 'framer-motion';

export default function DoveAnimation() {
  return (
    <motion.div
      className="absolute top-20 left-0 w-full h-full pointer-events-none overflow-hidden"
      style={{ zIndex: 10 }}
    >
      {/* First Dove */}
      <motion.div
        className="absolute"
        initial={{ x: -100, y: 100, opacity: 0 }}
        animate={{
          x: ['0vw', '50vw', '100vw'],
          y: [100, 150, 80, 120, 60],
          opacity: [0, 1, 1, 1, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
          times: [0, 0.1, 0.5, 0.9, 1],
        }}
      >
        <svg
          width="80"
          height="80"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-lg"
        >
          {/* Dove body */}
          <motion.path
            d="M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z",
                "M50 50 Q45 48, 40 50 Q35 52, 40 60 Q45 68, 50 60 Q55 52, 50 50Z",
                "M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z",
              ],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          {/* Left wing */}
          <motion.path
            d="M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55",
                "M40 50 Q25 35, 15 40 Q10 45, 20 58 Q30 52, 40 53",
                "M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55",
              ],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          {/* Right wing */}
          <motion.path
            d="M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55",
                "M50 50 Q65 35, 75 40 Q80 45, 70 58 Q60 52, 50 53",
                "M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55",
              ],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          {/* Head */}
          <circle cx="50" cy="48" r="5" fill="white" stroke="#E5E7EB" strokeWidth="1" />
          {/* Eye */}
          <circle cx="52" cy="47" r="1.5" fill="#1e3a8a" />
          {/* Beak */}
          <path d="M54 48 L58 48 L54 50 Z" fill="#f59e0b" />
        </svg>
      </motion.div>

      {/* Second Dove (delayed) */}
      <motion.div
        className="absolute"
        initial={{ x: -100, y: 200, opacity: 0 }}
        animate={{
          x: ['0vw', '50vw', '100vw'],
          y: [200, 180, 220, 190, 160],
          opacity: [0, 1, 1, 1, 0],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear',
          times: [0, 0.1, 0.5, 0.9, 1],
          delay: 10,
        }}
      >
        <svg
          width="60"
          height="60"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-lg"
        >
          <motion.path
            d="M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z",
                "M50 50 Q45 48, 40 50 Q35 52, 40 60 Q45 68, 50 60 Q55 52, 50 50Z",
                "M50 50 Q45 45, 40 50 Q35 55, 40 60 Q45 65, 50 60 Q55 55, 50 50Z",
              ],
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.path
            d="M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55",
                "M40 50 Q25 35, 15 40 Q10 45, 20 58 Q30 52, 40 53",
                "M40 50 Q25 45, 15 55 Q10 60, 20 65 Q30 58, 40 55",
              ],
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.path
            d="M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55"
            fill="white"
            stroke="#E5E7EB"
            strokeWidth="1"
            animate={{
              d: [
                "M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55",
                "M50 50 Q65 35, 75 40 Q80 45, 70 58 Q60 52, 50 53",
                "M50 50 Q65 45, 75 55 Q80 60, 70 65 Q60 58, 50 55",
              ],
            }}
            transition={{
              duration: 0.7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <circle cx="50" cy="48" r="5" fill="white" stroke="#E5E7EB" strokeWidth="1" />
          <circle cx="52" cy="47" r="1.5" fill="#1e3a8a" />
          <path d="M54 48 L58 48 L54 50 Z" fill="#f59e0b" />
        </svg>
      </motion.div>

      {/* Light particles following doves */}
      <motion.div
        className="absolute"
        initial={{ x: 0, y: 120, opacity: 0 }}
        animate={{
          x: ['10vw', '55vw', '95vw'],
          y: [120, 160, 90],
          opacity: [0, 0.6, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
          delay: 0.5,
        }}
      >
        <div className="w-2 h-2 bg-amber-300 rounded-full blur-sm" />
      </motion.div>
    </motion.div>
  );
}