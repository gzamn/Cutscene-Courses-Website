import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import AuthFlow from '../components/AuthFlow';

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-md w-full space-y-7 bg-[var(--bg-surface)] p-8 sm:p-10 rounded-2xl border border-[var(--border-subtle)] shadow-xl"
      >
        <div className="text-center">
          <div className="inline-flex items-center gap-2.5">
            <img
              src="https://i.imgur.com/GbSMeSE.png"
              alt="Cutscene Academy Logo"
              className="w-9 h-9 object-cover rounded-lg border border-[var(--border-subtle)]"
            />
            <span className="font-display text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Cutscene
            </span>
          </div>
        </div>

        <AuthFlow onSuccess={() => navigate('/dashboard')} />
      </motion.div>
    </div>
  );
}
