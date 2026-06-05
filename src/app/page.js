"use client"
import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/navigation';
import gkt from "../../public/gkt.png";
import Image from 'next/image';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState('otp'); // 'password' or 'otp'
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const router = useRouter();
  const baseurl = "https://project.globalknowledgetech.com:1100";

  // Password login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch(`${baseurl}/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('certificategenerator_email', email);
        localStorage.setItem('GKTAdminName', data.name);
        localStorage.setItem('GKTRole', data.role);
        router.push("/Home");
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('Login failed. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  // Send OTP to email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!email) {
      setError("Please enter a valid email address.");
      return;
    }
    setOtpLoading(true);
    try {
      // Change this endpoint to your real OTP send endpoint
      const res = await fetch(`${baseurl}/auth/otp-email`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        setOtpSent(true);
        setError('');
      } else {
        const errorData = await res.json();
        setError(errorData.message || "Failed to send OTP.");
      }
    } catch {
      setError("Error sending OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  // OTP verify login
  const handleOtpLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      // Change this endpoint to your real OTP verify endpoint
      const res = await fetch(`${baseurl}/auth/verify-otp-email`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, otp })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('certificategenerator_email', email);
        localStorage.setItem('GKTAdminName', data.name);
        localStorage.setItem('GKTRole', data.roleId);
        router.push("/Home");
      } else {  
        const errorData = await res.json();
        setError(errorData.message || "Invalid OTP.");
      }
    } catch {
      setError("OTP login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // UI
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
      <Head>
        <title>Login | Certificate Generator</title>
        <meta name="description" content="Login to access the certificate generator" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="max-w-md w-full">
        {/* Logo and Header */}
        <div className="text-center">
          <div className="w-30 mx-auto flex items-center justify-center">
            <Image src={gkt} alt='Global Knowledge Technologies' />
          </div>
          <p className="text-gray-600 mb-4 mt-1">Please login to access your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 py-4 px-6">
            <h2 className="text-xl font-semibold text-white">User Login</h2>
          </div>
          <div className="p-6">
            {error && (
              <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-red-700">{error}</p>
              </div>
            )}

           

            {loginMode === "password" ? (
              <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-2">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    autoComplete="username"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 outline-none text-black transition-colors"
                    placeholder="your@email.com"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-gray-700 text-sm font-medium">Password</label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      autoComplete="current-password"
                      className="w-full px-4 py-3 pr-12 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 outline-none text-black transition-colors"
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="cursor-pointer w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Logging in...
                    </>
                  ) : "Log in"}
                </button>
              </form>
            ) : (
              <form onSubmit={otpSent ? handleOtpLogin : handleSendOtp}>
                <div className="mb-4">
                  <label htmlFor="otp-email" className="block text-gray-700 text-sm font-medium mb-2">Email Address</label>
                  <input
                    type="email"
                    id="otp-email"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 outline-none text-black transition-colors"
                    placeholder="your@email.com"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={otpSent}
                  />
                </div>
                {!otpSent && (
                  <button
                    type="submit"
                    className="mb-4 w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    disabled={otpLoading || !email}
                  >
                    {otpLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending OTP...
                      </>
                    ) : (
                      "Get OTP"
                    )}
                  </button>
                )}
                {otpSent && (
                  <>
                    <div className="mb-4">
                      <label htmlFor="otp-code" className="block text-gray-700 text-sm font-medium mb-2">Enter OTP</label>
                      <input
                        id="otp-code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 outline-none text-black transition-colors"
                        placeholder="Enter OTP sent to your email"
                        required
                        value={otp}
                        onChange={e => setOtp(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      disabled={isLoading || !otp}
                    >
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Logging in...
                        </>
                      ) : "Verify OTP"}
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
           {/* Switch between password and OTP login */}
            {/* <div className="mb-6 flex flex-col items-center">
              {loginMode === 'password' ? (
                <>
                  <button
                    type="button"
                    className="text-sm underline text-blue-500 hover:text-blue-700"
                    onClick={() => { setLoginMode('otp'); setError(''); }}
                  >
                    Login using OTP
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="text-sm underline text-blue-500 hover:text-blue-700"
                    onClick={() => {
                      setLoginMode('password');
                      setError('');
                      setOtp('');
                      setOtpSent(false);
                    }}
                  >
                    Login with Password
                  </button>
                </>
              )}
            </div> */}
        </div>
        {/* Footer */}
        <div className="mt-3 text-center">
          <p className="text-xs text-gray-600">
            &copy; 2025 Global Knowledge Technologies. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
