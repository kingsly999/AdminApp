"use client"
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import gktImageSrc from "../../../public/gkt.png";

const ProtectedPage = () => {
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  const [adminName, setAdminName] = useState('Admin');
  const [adhocData, setAdhocData] = useState([]);
  const [loadingAdhoc, setLoadingAdhoc] = useState(false);
  const [selectedAdhoc, setSelectedAdhoc] = useState(null);
  const [userDetails, setUserDetails] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAnswersModal, setShowAnswersModal] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const router = useRouter();
  const baseUrl = "https://project.globalknowledgetech.com:1100";
  useEffect(() => {
    const validateRole = () => {
      try {
        const gktRole = localStorage.getItem('GKTRole');
        const gktAdminName = localStorage.getItem('GKTAdminName');
        if (gktRole && (gktRole === '1' || gktRole === '4' || gktRole === '2')) {
          setIsValidRole(true);
          setAdminName(gktAdminName || 'Admin');
        } else {
          router.push("/");
          return;
        }
      } catch (error) {
        router.push("/");
        return;
      } finally {
        setIsValidatingRole(false);
      }
    };
    validateRole();
  }, [router]);
  const fetchAdhocData = async () => {
    setLoadingAdhoc(true);
    try {
      const response = await fetch(`${baseUrl}/user/getResultByAdhocId`);
      const data = await response.json();
      setAdhocData(data);
    } catch (error) {
      console.error('Error fetching adhoc data:', error);
      setAdhocData([]);
    } finally {
      setLoadingAdhoc(false);
    }
  };
  useEffect(() => {
    if (isValidRole) {
      fetchAdhocData();
    }
  }, [isValidRole]);
  const handlelogout = () => {
    router.push("/");
  };
  const handleImageClick = () => {
    router.push("/Home");
  };
  const handlecreatecourse = () => {
    router.push("QuizCreation/CreateCourse")
  }
  const handlecreateBatch = () => {
    router.push("QuizCreation/BatchCreation")
  }

   const handlecourselist = () => {
    router.push("QuizCreation/CourseList")
  }
  const [searchAdhoc, setSearchAdhoc] = useState('');
  const filteredAdhocData = adhocData.filter(adhoc =>
    adhoc.adhocId.toLowerCase().includes(searchAdhoc.trim().toLowerCase())
  );
  const handleViewDetails = async (adhoc, weekData) => {
    setLoadingUsers(true);
    try {
      const response = await fetch(`${baseUrl}/user/getAllUsersByAdhocIdBatch?batch=${adhoc.adhocId}&noOfWeek=${weekData.noOfWeek}`);
      const data = await response.json();
      setUserDetails(data);
      setSelectedAdhoc({ ...adhoc, selectedWeek: weekData });
      setShowUserModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setUserDetails([]);
    } finally {
      setLoadingUsers(false);
    }
  };
  const handleViewAnswers = async (user) => {
  setLoadingAnswers(true);
  setSelectedUser(user);
  try {
    const response = await fetch(`${baseUrl}/quiz/getQuizResults?email=${user.email}&batch=${user.batch}&courseCode=${user.courseCode}&week=${user.week}`);
    const data = await response.json();
   
    // Process the data to extract all questions and answers dynamically
    const processedAnswers = [];
   
    if (data && data.length > 0) {
      const resultData = data[0];
     
      // Dynamically process all categories
      Object.keys(resultData).forEach(category => {
        // Skip non-array properties or properties that don't contain questions
        if (!Array.isArray(resultData[category])) {
          return;
        }
       
        // Process each question in the category
        resultData[category].forEach((question) => {
          // Ensure question has required properties
          if (!question.questionno || !question.question) {
            return;
          }
         
          // Find user's selected answer
          const userAnswerId = question.useranswer && question.useranswer[0] ? question.useranswer[0] : "Not_Answered";
          const correctAnswerId = question.rightanswer && question.rightanswer[0] ? question.rightanswer[0] : "";
         
          // Get the actual answer text
          const userAnswerText = userAnswerId === "Not_Answered"
            ? "Not Answered"
            : question.options?.find(opt => `${category}-${question.questionno}-${opt.optid}` === userAnswerId)?.opttext || "Unknown";
         
          const correctAnswerText = question.options?.find(opt => `${category}-${question.questionno}-${opt.optid}` === correctAnswerId)?.opttext || "Unknown";
         
          processedAnswers.push({
            questionNo: question.questionno,
            question: question.question,
            options: question.options || [],
            selectedAnswer: userAnswerText,
            correctAnswer: correctAnswerText,
            selectedAnswerId: userAnswerId,
            correctAnswerId: correctAnswerId,
            isCorrect: userAnswerId === correctAnswerId,
            category: category // Dynamic category name
          });
        });
      });
     
      // Sort questions by category first, then by question number
      processedAnswers.sort((a, b) => {
        if (a.category !== b.category) {
          return a.category.localeCompare(b.category);
        }
        return a.questionNo - b.questionNo;
      });
    }
   
    setUserAnswers(processedAnswers);
    setShowAnswersModal(true);
  } catch (error) {
    console.error('Error fetching user answers:', error);
    setUserAnswers([]);
  } finally {
    setLoadingAnswers(false);
  }
};
 
 
const getCategoryColor = (category) => {
  const colors = {
    'Logical': 'bg-blue-100 text-blue-800',
    'Verbal': 'bg-purple-100 text-purple-800',
    'Aptitude': 'bg-green-100 text-green-800',
    'Technical': 'bg-orange-100 text-orange-800',
    'Reasoning': 'bg-indigo-100 text-indigo-800',
    'English': 'bg-pink-100 text-pink-800',
    'Mathematics': 'bg-yellow-100 text-yellow-800',
    'General': 'bg-gray-100 text-gray-800',
    'Science': 'bg-teal-100 text-teal-800',
    'Coding': 'bg-red-100 text-red-800'
  };
 
  // Return specific color if exists, otherwise generate a default color
  return colors[category] || 'bg-slate-100 text-slate-800';
};
  const [downloadingItems, setDownloadingItems] = useState(new Set());
  const handleDownload = async (adhoc, weekData) => {
  const downloadKey = `${adhoc.adhocId}-${weekData.noOfWeek}`;
  try {
    setDownloadingItems(prev => new Set(prev).add(downloadKey));
    
    const response = await fetch(
      `${baseUrl}/quiz/downloadWrongAnswersByBatch?batch=${adhoc.adhocId}&week=${weekData.noOfWeek}`
    );
    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `wrong_answers_${adhoc.adhocId}_week_${weekData.noOfWeek}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } else {
      alert("No users found for this batch/week");
    }
  } catch (error) {
    // Handle network errors or other exceptions
    alert(`Network error: ${error.message}`);
  } finally {
    setDownloadingItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(downloadKey);
      return newSet;
    });
  }
};
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  const getScoreColor = (percentage) => {
    const score = parseFloat(percentage);
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };
  if (isValidatingRole) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#0056D2] mx-auto"></div>
          <h2 className="text-xl font-semibold text-gray-700 mt-4">
            Validating Access...
          </h2>
          <p className="text-gray-500 mt-2">
            Please wait while we verify your permissions
          </p>
        </div>
      </div>
    );
  }
  if (!isValidRole) {
    return (
      <div className="min-h-screen bg-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-800 mb-2">
            Access Denied
          </h2>
          <p className="text-red-600">
            You don&apos;t have permission to access this page
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="relative bg-white/90 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div>
                  <Image
                    src={gktImageSrc}
                    className='w-24 cursor-pointer'
                    alt='Global Knowledge Technologies'
                    onClick={handleImageClick}
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <span className="text-gray-800 font-medium text-sm">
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
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#0056D2] to-[#0042A3] opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-lg"></div>
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className='flex justify-end items-center mb-3'>
          <div className='flex justify-between items-center space-x-2 mb-3'>
            {/* Search input on the left */}
            <input
              type="text"
              value={searchAdhoc}
              onChange={e => setSearchAdhoc(e.target.value)}
              placeholder="Search using AdhocId"
              className="border text-black rounded-md px-3 py-2 w-64 shadow-sm  text-xs"
              style={{ minWidth: '150px' }}
            />
            {/* Buttons on the right */}
            <div className="flex space-x-3">
              <button className='bg-[#0056D2] cursor-pointer hover:bg-[#0042A3] text-white px-2 py-1 rounded-lg font-medium transition-colors' onClick={handlecreateBatch}>
                Create Batch
              </button>
              <button className='bg-[#0056D2] cursor-pointer hover:bg-[#0042A3] text-white px-2 py-1 rounded-lg font-medium transition-colors' onClick={handlecreatecourse}>
                Create Course
              </button>
              <button className='bg-[#0056D2] cursor-pointer hover:bg-[#0042A3] text-white px-2 py-1 rounded-lg font-medium transition-colors' onClick={handlecourselist}>
                Course List
              </button>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {loadingAdhoc ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0056D2] mx-auto"></div>
                <span className="mt-4 block text-gray-600">Loading course data...</span>
              </div>
            </div>
          ) : (
            filteredAdhocData.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 border-[#0056D2] border-[1px] rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-[#0056D2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-[#0056D2] mb-2">No AdhocId Present</h3>
              </div>
            ) : (
              <div className="space-y-8">
                {filteredAdhocData.map((adhoc, index) => (
                  <div key={index} className="border-b border-gray-200 last:border-b-0 pb-8 last:pb-0">
                    <div className="bg-[#0056D2] px-4 py-2 mb-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8  rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-white">{adhoc.adhocId}</h3>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-white text-sm font-medium">Total Weeks: {adhoc.week.length}</div>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Week</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Students</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Passed</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Percentage</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Range</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {adhoc.week.map((weekData, weekIndex) => (
                            <tr key={weekIndex} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <span className="ml-3 text-sm font-medium text-gray-900">Week {weekData.noOfWeek}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-6 h-6 bg-[#0056D2] rounded flex items-center justify-center mr-2">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                    </svg>
                                  </div>
                                  <span className="text-lg font-bold text-gray-900">{weekData.user_count}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="w-6 h-6 bg-green-500 rounded flex items-center justify-center mr-2">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                  </div>
                                  <span className="text-sm font-medium text-gray-900">{weekData.passed}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getScoreColor(weekData.pass_percentage)} bg-gray-100`}>
                                  {weekData.pass_percentage}%
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                  <span>{formatDate(weekData.startDate)} - {formatDate(weekData.endDate)}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => handleViewDetails(adhoc, weekData)}
                                    className="bg-[#0056D2] cursor-pointer hover:bg-[#0042A3] text-white px-3 py-1 rounded text-xs transition-colors flex items-center"
                                  >
                                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                    View Details
                                  </button>
                                  <button
                                    onClick={() => handleDownload(adhoc, weekData)}
                                    disabled={downloadingItems.has(`${adhoc.adhocId}-${weekData.noOfWeek}`)}
                                    className={`${downloadingItems.has(`${adhoc.adhocId}-${weekData.noOfWeek}`)
                                      ? 'bg-gray-400 cursor-not-allowed'
                                      : 'bg-gray-600 hover:bg-gray-700 cursor-pointer'
                                      } text-white px-3 py-1 rounded text-xs transition-colors flex items-center`}
                                  >
                                    {downloadingItems.has(`${adhoc.adhocId}-${weekData.noOfWeek}`) ? (
                                      <>
                                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
                                        Downloading...
                                      </>
                                    ) : (
                                      <>
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        Download
                                      </>
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      {showUserModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
      <div className="bg-[#0056D2] px-6 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">
            {selectedAdhoc?.adhocId} - Week {selectedAdhoc?.selectedWeek?.noOfWeek} Details
          </h3>
          <p className="text-blue-100 text-sm">
            {userDetails.length} students found
          </p>
        </div>
        <button
          onClick={() => setShowUserModal(false)}
          className="text-white cursor-pointer hover:text-gray-200 transition-colors duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
        {loadingUsers ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0056D2]"></div>
            <span className="ml-3 text-gray-600">Loading student details...</span>
          </div>
        ) : userDetails.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No student data available</p>
          </div>
        ) : (
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            {/* Fixed columns - Student and Roll No */}
            <div className="flex-shrink-0 bg-white border-r border-gray-200">
              <table className="min-w-0">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48 h-12">Student</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32 h-12">Roll No</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {userDetails.map((user, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap w-48 h-16 align-top">
                        <div className="flex items-center h-full">
                          <span className="text-sm font-medium text-gray-900">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 w-32 h-16 align-top">
                        <div className="flex items-center h-full">
                          {user.rollno}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Scrollable columns - Rest of the data */}
            <div className="flex-1 overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider h-12">Score</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider h-12">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider h-12">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider h-12">College</th>
                    <th className="px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-gray-500 uppercase tracking-wider h-12">Submission Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-gray-500 uppercase tracking-wider h-12">Submission Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider h-12">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {userDetails.map((user, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 whitespace-nowrap h-16 align-top">
                        <div className="flex items-center h-full">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getScoreColor(user.score_percentage)} bg-gray-100`}>
                            {user.score}/{user.total} ({(Number(user.score_percentage) || 0).toFixed(2)}%)
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 h-16 align-top">
                        <div className="flex items-center h-full">
                          {user.email}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 h-16 align-top">
                        <div className="flex items-center h-full">
                          {user.phoneNo}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 h-16 align-top">
                        <div className="flex items-center h-full">
                          <span className="truncate max-w-48">{user.college}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 h-16 align-top">
                        <div className="flex items-center h-full">
                          {formatDate(user.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 h-16 align-top">
                        <div className="flex items-center h-full">
                          {user.submission_type || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium h-16 align-top">
                        <div className="flex items-center h-full">
                          <button
                            onClick={() => handleViewAnswers(user)}
                            className="bg-[#0056D2] cursor-pointer hover:bg-[#0042A3] text-white px-3 py-1 rounded text-xs transition-colors flex items-center"
                          >
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            View Answers
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
)}
        {showAnswersModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-[#0056D2] px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {selectedUser?.name}&apos;s Answers
                  </h3>
                  <p className="text-blue-100 text-sm">
                    {selectedUser?.email} | Score: {selectedUser?.score}/{selectedUser?.total}
                  </p>
                </div>
                <button
                  onClick={() => setShowAnswersModal(false)}
                  className="text-white cursor-pointer hover:text-gray-200 transition-colors duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                {loadingAnswers ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0056D2]"></div>
                    <span className="ml-3 text-gray-600">Loading answers...</span>
                  </div>
                ) : userAnswers.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No answers available</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
  <table className="min-w-full bg-white">
    <thead>
      <tr className="bg-gray-50">
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Q.No</th>
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question & Answer</th>
        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Result</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-200">
      {userAnswers.map((answer, index) => (
        <tr key={index} className="hover:bg-gray-50 transition-colors">
          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(answer.category)}`}>
              {answer.category}
            </span>
          </td>
          <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
            {answer.questionNo}
          </td>
          <td className="px-4 py-4 text-sm text-gray-700 max-w-2xl">
            <div className="mb-3">
              <div className="font-medium text-gray-900 mb-2">{answer.question}</div>
              <div className="space-y-1">
                {answer.options.map((option) => {
                  const optionId = `${answer.category}-${answer.questionNo}-${option.optid}`;
                  const isSelected = answer.selectedAnswerId === optionId;
                  const isCorrect = answer.correctAnswerId === optionId;
                  return (
                    <div
                      key={option.optid}
                      className={`p-2 rounded text-xs border ${
                        isSelected && isCorrect
                          ? 'bg-green-100 border-green-300 text-green-800'
                          : isSelected && !isCorrect
                            ? 'bg-red-100 border-red-300 text-red-800'
                            : isCorrect
                              ? 'bg-blue-100 border-blue-300 text-blue-800'
                              : 'bg-gray-50 border-gray-200 text-gray-700'
                      }`}
                    >
                      <span className="font-medium">{option.optid}.</span> {option.opttext}
                      {isSelected && (
                        <span className="ml-2 text-xs font-semibold">
                          (Your Choice)
                        </span>
                      )}
                      {isCorrect && (
                        <span className="ml-2 text-xs font-semibold">
                          (Correct)
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </td>
          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
              answer.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {answer.isCorrect ? 'Correct' : 'Wrong'}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
export default ProtectedPage;
