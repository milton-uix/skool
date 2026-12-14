// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginError, useSession } from '@/lib/useSession';
import styles from './LoginScreen.module.css';
import IconEye from '@/assets/icons/icon-eye.svg';
import IconEyeOff from '@/assets/icons/icon-eye-off.svg';

.hint {
  display: block;
  text-align: center;
  margin-top: 20px;
  width: 100%;
}

/**
 * Login screen.
 * - Login button is disabled until both fields have text.
 * - The eye icon appears only once a character has been typed.
 * - "Invalid Credentials" appears only when the server says the Student ID / password do not match;
 *   any other problem (no internet, server error) shows a different message.
 */
export const LoginScreen: React.FC = () => {
  const { login } = useSession();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);

  const canLogin = studentId.trim() !== '' && password !== '' && !busy;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canLogin) return;
    setError('');
    setBusy(true);
    try {
      await login(studentId.trim(), password);
      navigate('/calendar', { replace: true });
    } catch (err) {
      const kind = err instanceof LoginError ? err.kind : 'server';
      setError(kind === 'invalid' ? 'Invalid Credentials' : 'Couldn’t save. Please try again.');
      setShake((n) => n + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.container}>
      <motion.form
        key={shake}
        className={styles.form}
        onSubmit={handleSubmit}
        animate={shake ? { x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.32 } } : undefined}
      >
        <h2 className={styles.greeting}>Hello Parent👋</h2>
        <input
          className={`${styles.input} ${error ? styles.inputError : ''}`}
          placeholder="Student ID"
          aria-label="Student ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
        />
        <div className={styles.passwordWrapper}>
          <input
            className={`${styles.input} ${error ? styles.inputError : ''}`}
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {password.length > 0 && (
            <button type="button" className={styles.eyeButton} onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              <img src={showPassword ? IconEyeOff : IconEye} alt="" />
            </button>
          )}
        </div>
        {error && <div className={styles.error} role="alert">{error}</div>}
        <button type="submit" className={styles.loginButton} disabled={!canLogin}>Login</button>
      </motion.form>
      <p className={styles.hint}>Student ID: 1234 / Password: mom/dad</p>
    </div>
  );
};
