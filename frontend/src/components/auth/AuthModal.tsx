import React, { useState } from 'react';
import { Modal } from '../ui/Modal.js';
import { Button } from '../ui/Button.js';
import { Input } from '../ui/Input.js';
import { Alert } from '../ui/Alert.js';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';
import { Phone, Lock, User, ShieldCheck } from 'lucide-react';
import { UserRole } from '../../types/index.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { sendOtp, verifyOtp, register } = useAuth();
  const { t } = useLanguage();

  const [step, setStep] = useState<'PHONE' | 'OTP' | 'PROFILE'>('PHONE');
  const [phone, setPhone] = useState('+919876543210');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('PATIENT');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;
      const res = await sendOtp(formattedPhone);

      if (res.success) {
        setPhone(formattedPhone);
        if (res.devOtp) setDevOtp(res.devOtp);
        setStep('OTP');
      } else {
        setError(res.error || 'Failed to send verification code.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await verifyOtp(phone, otp);

      if (res.success) {
        if (res.isNewUser) {
          setStep('PROFILE');
        } else {
          onClose();
        }
      } else {
        setError(res.error || 'Invalid OTP code.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await register(phone, fullName, role);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Registration failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        step === 'PHONE'
          ? 'Sign in to MediVerse AI'
          : step === 'OTP'
          ? 'Enter Verification Code'
          : 'Complete Your Profile'
      }
      description={
        step === 'PHONE'
          ? 'Enter your mobile number to receive a secure OTP.'
          : step === 'OTP'
          ? `We sent a 6-digit code to ${phone}`
          : 'Provide your name and choose your primary role.'
      }
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}

      {step === 'PHONE' && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <Input
            label={t('mobile_number')}
            type="tel"
            placeholder="+919876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone className="h-4 w-4" />}
            required
          />
          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            {t('send_otp')}
          </Button>
        </form>
      )}

      {step === 'OTP' && (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          {devOtp && (
            <Alert variant="info" title="Development Sandbox OTP">
              Use code <strong className="font-mono text-emerald-400 text-base">{devOtp}</strong> to authenticate.
            </Alert>
          )}

          <Input
            label={t('enter_otp')}
            type="text"
            placeholder="123456"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            required
            autoFocus
          />

          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            {t('verify_continue')}
          </Button>

          <button
            type="button"
            onClick={() => setStep('PHONE')}
            className="w-full text-center text-xs text-slate-400 hover:text-slate-200 mt-2"
          >
            Change mobile number
          </button>
        </form>
      )}

      {step === 'PROFILE' && (
        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="e.g. Ramesh Kumar"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
            required
            autoFocus
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 tracking-wide uppercase">
              Select Your Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { r: 'PATIENT', label: 'Patient / Citizen' },
                { r: 'DOCTOR', label: 'Verified Doctor' },
                { r: 'HOSPITAL_STAFF', label: 'Hospital Reception' },
                { r: 'HOSPITAL_ADMIN', label: 'Hospital Admin' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.r}
                  onClick={() => setRole(item.r as UserRole)}
                  className={`p-3 rounded-xl border text-left text-xs font-medium transition ${
                    role === item.r
                      ? 'border-brand-500 bg-brand-500/15 text-brand-300 font-semibold'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 mb-1 text-current opacity-70" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
            Complete Registration
          </Button>
        </form>
      )}
    </Modal>
  );
};
