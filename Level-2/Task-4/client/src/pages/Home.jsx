import { useContext } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../Component/Navbar';
import { AppContext } from '../context/appContextValue';

const Home = () => {
  const { isLoggedin, userData, loadingAuth } = useContext(AppContext);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center">
        {loadingAuth ? (
          <p className="text-sm text-slate-500">Checking session...</p>
        ) : isLoggedin && userData ? (
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {userData.isAccountVerified
                ? 'Account Verified'
                : 'Verification Pending'}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {userData.name}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {userData.isAccountVerified
                ? 'Your account email is verified and your session is active.'
                : 'Please verify your email address using the Verify Email button in the navbar.'}
            </p>
          </div>
        ) : (
           <main class="grow flex flex-col items-center max-w-7xl mx-auto w-full">
        <button
            class="mt-16 mb-6 flex items-center space-x-2 border border-indigo-600 text-indigo-600 text-xs rounded-full px-4 pr-1.5 py-1.5 hover:bg-indigo-50 transition"
            type="button">
            <span>
                Explore how we help grow brands.
            </span>
            <span class="flex items-center justify-center size-6 p-1 rounded-full bg-indigo-600">
                <svg width="14" height="11" viewBox="0 0 16 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 6.5h14M9.5 1 15 6.5 9.5 12" stroke="#fff" stroke-width="1.5" stroke-linecap="round"
                        stroke-linejoin="round" />
                </svg>
            </span>
        </button>
        <h1 class="text-center text-gray-900 font-semibold text-3xl sm:text-4xl md:text-5xl max-w-2xl leading-tight">
            Preferred choice of leaders in
            <span class="text-indigo-600">
                every industry
            </span>
        </h1>
        <p class="mt-4 text-center text-gray-600 max-w-md text-sm sm:text-base leading-relaxed">
            Learn why professionals trust our solution to complete
            their customer journey.
        </p>
        <div className='mt-5 flex gap-4 justify-center'>
       <Link
                to="/login"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Get Started
              </Link>
              <Link
                to="/learn-more"
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Learn More
              </Link>
            </div>
        <div aria-label="Photos of leaders" class="mt-12 flex max-md:overflow-x-auto gap-6 max-w-4xl w-full pb-6">
            <img alt=""
                class="w-36 h-44 hover:-translate-y-1 transition duration-300 rounded-lg object-cover shrink-0"
                height="140"
                src="https://images.unsplash.com/flagged/photo-1573740144655-bbb6e88fb18a?q=80&w=735&auto=format&fit=crop"
                width="120" />
            <img alt=""
                class="w-36 h-44 hover:-translate-y-1 transition duration-300 rounded-lg object-cover shrink-0"
                height="140"
                src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=687&auto=format&fit=crop"
                width="120" />
            <img alt=""
                class="w-36 h-44 hover:-translate-y-1 transition duration-300 rounded-lg object-cover shrink-0"
                height="140"
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=687&auto=format&fit=crop"
                width="120" />
            <img alt=""
                class="w-36 h-44 hover:-translate-y-1 transition duration-300 rounded-lg object-cover shrink-0"
                height="140"
                src="https://images.unsplash.com/photo-1546961329-78bef0414d7c?q=80&w=687&auto=format&fit=crop"
                width="120" />
            <img alt=""
                class="w-36 h-44 hover:-translate-y-1 transition duration-300 rounded-lg object-cover shrink-0"
                height="140"
                src="https://images.unsplash.com/photo-1639149888905-fb39731f2e6c?q=80&w=764&auto=format&fit=crop"
                width="120" />
        </div>
    </main>
        )}
      </main>
    </div>
  );
};

export default Home;
