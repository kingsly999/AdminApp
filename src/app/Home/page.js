"use client"
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Award,
  MessageSquare,
  BarChart3,
  Loader2, BadgeQuestionMark
} from 'lucide-react';
import gkt from "../../../public/gkt.png";

const Home = () => {
  const [isValidRole, setIsValidRole] = useState(false);
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const router = useRouter();
  const [adminName, setAdminName] = useState('');
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const validateRole = () => {
      try {
        const gktRole = localStorage.getItem('GKTRole');
        const gktAdminName = localStorage.getItem('GKTAdminName');
        if (gktRole && (gktRole === '1' || gktRole === '4' || gktRole === '2' || gktRole === '3')) {
          setIsValidRole(true);
          setUserRole(gktRole);
          setAdminName(gktAdminName || 'Admin');
        } else {
          router.push("/");
          return;
        }
      } catch (error) {
        console.error('Error validating role:', error);
        router.push("/");
        return;
      } finally {
        setIsValidatingRole(false);
      }
    };

    validateRole();
  }, [router]);

  const handlelogout = () => {
    localStorage.clear('');
    router.push("/");
  };

  const navigationCards = [
    {
      title: "Certificate Generation",
      description: "Generate and manage certificates for completed courses and achievements",
      icon: Award,
      path: "/CertificateGeneration",
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Feedback Form",
      description: "Create and manage feedback from students and instructors",
      icon: MessageSquare,
      path: "/FeedbackForm",
      color: "from-green-500 to-green-600"
    },
    {
      title: "Quiz & Assessments",
      description: "View detailed quiz results and performance analytics",
      icon: BadgeQuestionMark,
      path: "/QuizCreation",
      color: "from-purple-500 to-purple-600"
    },
    {
      title: "AI Workshop",
      description: "View and analyze comprehensive reports from AI workshop sessions",
      icon: BarChart3,
      path: "/AiworkshopReport",
      color: "from-orange-500 to-orange-600"
    },
    
  ];

  // Filter cards based on role
  const getFilteredCards = () => {
    if (userRole === '4') {
      // Role 4: Show only the 4th card (AI Workshop)
      return navigationCards.filter((_, index) => index === 3);
    } else if (userRole === '1' || userRole === '2' || userRole === '3') {
      // Role 1, 2, or 3: Show first three cards only
      return navigationCards.filter((_, index) => index < 3);
    }
    
    return navigationCards; // Default: show all cards
  };

  const handleNavigation = (path) => {
    router.push(path);
  };

  // Show loading screen while validating role
  if (isValidatingRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto" />
            <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 rounded-full animate-ping"></div>
          </div>
          <p className="text-lg font-semibold text-gray-700 mt-6">Validating Access...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we verify your permissions</p>
        </div>
      </div>
    );
  }

  // Don't render the main component if role is invalid
  if (!isValidRole) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="relative bg-white/90 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div>
                  <Image src={gkt} className='w-24' alt='Global Knowledge Technologies' />
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-[#0056D2] to-[#0042A3] rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-gray-700 font-medium text-sm">
                  Welcome, {adminName}
                </span>
              </div>
              <button
                className='group relative flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-2 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 cursor-pointer border border-transparent hover:border-white/20 backdrop-blur-sm'
                onClick={handlelogout}
              >
                <span className="relative">
                  Logout
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white/50 transition-all duration-300 group-hover:w-full"></span>
                </span>
                {/* Subtle glow effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#0056D2] to-[#0042A3] opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-lg"></div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-15">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to <span className="text-[#0056D2]">Global Knowledge Technologies</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Access all your tools and resources in one centralized dashboard.
          </p>
        </div>

        {/* Navigation Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getFilteredCards().map((card, index) => {
            const IconComponent = card.icon;
            return (
              <div
                key={index}
                className="group relative bg-white/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer overflow-hidden border border-white/20"
                onClick={() => handleNavigation(card.path)}
              >
                {/* Background gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0056D2]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Card content */}
                <div className="relative p-6">
                  {/* Icon */}
                  <div className={`flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${card.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-[#0056D2] transition-colors duration-300">
                    {card.title}
                  </h3>

                  {/* Description */}
                  <p className="text-gray-600 text-xs leading-relaxed mb-4">
                    {card.description}
                  </p>

                  {/* Action indicator */}
                  <div className="flex items-center text-[#0056D2] text-sm font-medium group-hover:translate-x-1 transition-transform duration-300">
                    <span>Access now</span>
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>

                {/* Hover effect border */}
                <div className="absolute inset-0 rounded-xl border-2 border-[#0056D2] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Home;