import { motion } from 'framer-motion';

interface LoaderProps {
  message?: string;
  submessage?: string;
}

export default function Loader({ message = 'loading...', submessage }: LoaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50vh',
        gap: 24,
      }}
    >
      {/* Pixel spinner */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            animate={{
              backgroundColor: ['#222', '#a3e635', '#222'],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: '#222',
            }}
          />
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontSize: 14,
          color: '#a3e635',
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 600,
        }}>
          {message}
        </p>
        {submessage && (
          <p style={{
            fontSize: 12,
            color: '#666',
            marginTop: 8,
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {submessage}
          </p>
        )}
      </div>
    </motion.div>
  );
}
