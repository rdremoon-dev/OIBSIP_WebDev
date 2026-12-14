import { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppContext } from '../context/appContextValue';

const EmailVerify = () => {
  const navigate = useNavigate();
  const { api, isLoggedin, userData, getUserData } = useContext(AppContext);

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (isLoggedin && userData?.isAccountVerified) {
      navigate('/');
    }
  }, [isLoggedin, userData, navigate]);

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);

    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = e => {
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async e => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length < 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/auth/verify-account', { otp });
      if (data.success) {
        toast.success(data.message || 'Email verified successfully');
        await getUserData();
        navigate('/');
      } else {
        toast.error(data.message || 'Invalid OTP');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const { data } = await api.post('/api/auth/send-verify-otp');
      if (data.success) {
        toast.success(data.message || 'Verification OTP sent');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Verify Your Email</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter the 6-digit verification code sent to your email address.
        </p>

        <form onSubmit={handleVerify} className="mt-6">
          <div onPaste={handlePaste} className="flex justify-center gap-2">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={el => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                className="h-12 w-11 rounded-lg border border-slate-300 text-center text-lg font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Verify Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="mt-4 text-sm font-medium text-slate-600 hover:text-slate-900 disabled:opacity-60"
        >
          {resending ? 'Resending OTP...' : 'Resend OTP'}
        </button>
      </div>
    </div>
  );
};

export default EmailVerify;
