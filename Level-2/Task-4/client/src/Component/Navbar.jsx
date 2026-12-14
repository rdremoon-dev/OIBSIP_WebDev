import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AppContext } from '../context/appContextValue';

const Navbar = () => {
  const navigate = useNavigate();
  const { api, isLoggedin, setIsLoggedin, userData, setUserData } =
    useContext(AppContext);
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleSendVerificationOtp = async () => {
    setSendingOtp(true);
    try {
      const { data } = await api.post('/api/auth/send-verify-otp');
      if (data.success) {
        toast.success(data.message);
        navigate('/email-verify');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { data } = await api.post('/api/auth/logout');
      if (data.success) {
        setIsLoggedin(false);
        setUserData(null);
        toast.success(data.message || 'Logged out');
        navigate('/login');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <header className="w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          AuthApp
        </Link>

        <div className="flex items-center gap-3">
          {isLoggedin && userData ? (
            <>
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">
                Hi, {userData.name}
              </span>

              {!userData.isAccountVerified ? (
                <button
                  type="button"
                  onClick={handleSendVerificationOtp}
                  disabled={sendingOtp}
                  className="rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-amber-600 disabled:opacity-60"
                >
                  {sendingOtp ? 'Sending OTP...' : 'Verify Email'}
                </button>
              ) : (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Verified
                </span>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <div className='flex items-center gap-3'>
            <Link
                to="/login"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Get Started
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Learn More
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
