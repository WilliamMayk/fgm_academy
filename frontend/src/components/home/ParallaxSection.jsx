import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ParallaxSection({ 
  id, 
  children, 
  backgroundImage, 
  overlay = true,
  className = '',
  speed = 0.5 
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', `${speed * 100}%`]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.8, 0.6]);

  return (
    <section
      id={id}
      ref={ref}
      className={`relative min-h-screen flex items-center overflow-hidden ${className}`}
    >
      {/* Parallax Background */}
      {backgroundImage && (
        <motion.div
          className="absolute inset-0 w-full h-full"
          style={{ y }}
        >
          <div
            className="absolute inset-0 w-full h-[120%] bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${backgroundImage})`,
              top: '-10%',
            }}
          />
        </motion.div>
      )}

      {/* Overlay */}
      {overlay && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50"
          style={{ opacity }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </section>
  );
}