"use client"
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Loader2,
  MessageSquare,
  Calendar,
  User,
  FileText,
  Hash,
  Copy,
  CheckCircle,
  Plus,
  List,
  Building,
  Users,
  X,
  Phone,
  Mail
} from 'lucide-react';
import gkt from "../../../public/gkt.png";
import * as XLSX from "xlsx";

const Feedback = () => {
  const [isValidRole, setIsValidRole] = useState(false);
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const router = useRouter();

  // Form state
  const [client, setClient] = useState('');
  const [stdate, setstDate] = useState('');
  const [endate, setenDate] = useState('');
  const [course, setCourse] = useState('');
  const [code, setCode] = useState('');
  const [adnum, setAdnum] = useState('');
  const [trainer, setTrainer] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Feedback forms state
  const [feedbackForms, setFeedbackForms] = useState([]);
  const [isLoadingForms, setIsLoadingForms] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);
  const [enrolledUsers, setEnrolledUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);

  // Base URL
  const baseUrl = "https://project.globalknowledgetech.com:1100/";

  const [adminName, setAdminName] = useState('');
  useEffect(() => {
    const validateRole = () => {
      try {
        const gktRole = localStorage.getItem('GKTRole');
        const gktAdminName = localStorage.getItem('GKTAdminName');
        loadFeedbackForms();
        if (gktRole && (gktRole === '1' || gktRole === '4' || gktRole === '2')) {
          setIsValidRole(true);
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

  const loadFeedbackForms = async () => {
    setIsLoadingForms(true);
    try {
      const response = await fetch(`${baseUrl}feedback/getFeedbackHeadData`);
      const data = await response.json();
      setFeedbackForms(data);
    } catch (error) {
      console.error('Error loading feedback forms:', error);
    } finally {
      setIsLoadingForms(false);
    }
  };

  const loadEnrolledUsers = async (form) => {
    setSelectedForm(form);
    setShowModal(true);
    setIsLoadingUsers(true);
    try {
      const response = await fetch(`${baseUrl}feedback/getFeedbckRespAndHeadData/${form.feedbackHeadId}`);
      const data = await response.json();
      setEnrolledUsers(data.responses);
    } catch (error) {
      console.error('Error loading enrolled users:', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedForm(null);
    setEnrolledUsers([]);
  };

  const handlelogout = () => {
    localStorage.clear('');
    router.push("/");
  };

  const handleImageClick = () => {
    router.push("/Home");
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = {
      companyName: client,
      startDate: stdate,
      endDate: endate,
      courseName: course,
      courseCode: code,
      adhocId: adnum,
      trainerName: trainer,
    };

    try {
      const response = await fetch(`${baseUrl}feedback/store`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        alert('Form submitted successfully!');
        console.log('Response from backend:', data);

        const uuid = data.data?.uuid || data.uuid;
        const dynamicUrl = `https://project.globalknowledgetech.com/utilities/feedback/${uuid}`;
        setGeneratedUrl(dynamicUrl);
        console.log('Generated URL:', dynamicUrl);

        // Reset form fields
        setClient('');
        setstDate('');
        setenDate('');
        setCourse('');
        setCode('');
        setAdnum('');
        setTrainer('');

        // Reload feedback forms
        loadFeedbackForms();
      } else {
        console.error('Error:', response.statusText);
        alert('Failed to submit the form. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred while submitting the form.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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
          <p className="text-sm font-semibold text-gray-700 mt-6">Validating Access...</p>
          <p className="text-xs text-gray-500 mt-2">Please wait while we verify your permissions</p>
        </div>
      </div>
    );
  }

  if (!isValidRole) {
    return null;
  }



  const handleExport = () => {
    console.log('Export button clicked');

    if (!enrolledUsers || enrolledUsers.length === 0) {
      alert('No data available to export');
      return;
    }

    try {
      // Import XLSX library (you need to add this to your dependencies)
      // Add this import at the top of your component: import * as XLSX from 'xlsx';

      // Question headers mapping
      const questionHeaders = {
        'questionAnswer1': 'Overall, how satisfied are you with this training course?',
        'questionAnswer2': 'Overall, how satisfied are you with the instructor of this class?',
        'questionAnswer3': 'The instructor was knowledgeable about the subject.',
        'questionAnswer4': 'The instructor\'s energy and enthusiasm kept the participants actively engaged.',
        'questionAnswer5': 'The instructor was responsive to participants\' needs and questions.',
        'questionAnswer6': 'Overall, how satisfied are you with the content of this course?',
        'questionAnswer7': 'Overall, how satisfied are you with the lab exercises?',
        'questionAnswer8': 'The labs provided with this course were useful and enhanced my learning.',
        'questionAnswer9': 'Compared to other lab experiences, how would you rate your experience in this class?',
        'questionAnswer10': 'What is your confidence level in applying the knowledge/skills taught in this class?',
        'questionAnswer11': 'How likely are you to recommend this course to others?',
        'questionAnswer12': 'Would you like to be notified about advanced courses?',
        'questionAnswer13': 'Length of the program was appropriate.',
        'questionAnswer14': 'What about this class was most useful to you?',
        'questionAnswer15': 'Please provide comments about course content and/or lab exercises.',
      };

      // Calculate average ratings for rating questions (Q1-Q11)
      const calculateAverageRatings = () => {
        const averages = {};

        for (let i = 1; i <= 11; i++) {
          const questionField = `questionAnswer${i}`;
          const responses = enrolledUsers
            .map(user => {
              const answer = user[questionField];
              if (answer) {
                const match = answer.match(/\((\d+)\)/);
                return match ? parseFloat(match[1]) : null;
              }
              return null;
            })
            .filter(val => val !== null);

          if (responses.length > 0) {
            const average = responses.reduce((sum, val) => sum + val, 0) / responses.length;
            averages[questionField] = average.toFixed(2);
          } else {
            averages[questionField] = 'N/A';
          }
        }

        return averages;
      };

      const averageRatings = calculateAverageRatings();

      // Header section with course info and rating scale side by side
      const headerSection = [
        ['FEEDBACK REPORT', '', '', 'RATING SCALE'],
        ['', '', '', '', '', ''],
        ['Course Information', '', '', 'Rating', 'Description'],
        ['Course', selectedForm?.courseName || 'N/A', '', '5', 'Excellent'],
        ['Course Code', selectedForm?.courseCode || 'N/A', '', '4', 'Very Good'],
        ['Start Date', selectedForm ? formatDate(selectedForm.startDate) : 'N/A', '', '3', 'Agree'],
        ['End Date', selectedForm ? formatDate(selectedForm.endDate) : 'N/A', '', '2', 'Disagree'],
        ['Client', selectedForm?.companyName || 'N/A', '', '1', 'Strongly Disagree'],
        ['Trainer Name', selectedForm?.trainerName || 'N/A', '', '', ''],
        ['Adhoc Number', selectedForm?.adhocId || 'N/A', '', '', ''],
        ['', '', '', '', '', '', ''],
      ];

      // Survey responses headers (only first 11 questions)
      const surveyHeaders = [
        'Participant Name',
        'Participant Email',
        'Participant Number',
        ...Object.values(questionHeaders).slice(0, 11) // Only first 11 questions
      ];

      const extractNumber = (text) => {
        const match = text?.match(/\((\d+)\)/);
        return match ? match[1] : '';
      };

      // Survey data (only first 11 questions)
      const surveyData = enrolledUsers.map(row => [
        row.participantName || '',
        row.participantEmail || '',
        row.participantNumber || '',
        extractNumber(row.questionAnswer1),
        extractNumber(row.questionAnswer2),
        extractNumber(row.questionAnswer3),
        extractNumber(row.questionAnswer4),
        extractNumber(row.questionAnswer5),
        extractNumber(row.questionAnswer6),
        extractNumber(row.questionAnswer7),
        extractNumber(row.questionAnswer8),
        extractNumber(row.questionAnswer9),
        extractNumber(row.questionAnswer10),
        extractNumber(row.questionAnswer11),
      ]);

      // Survey section
      const surveySection = [
        ['SURVEY RESPONSES (Rating Questions Only)'],
        surveyHeaders,
        ...surveyData,
        []
      ];

      // Average ratings section (only first 11 questions)
      const averageSection = [
        ['AVERAGE RATINGS (Rating Questions Only)'],
        ['Question', 'Question Text', 'Average Rating']
      ];

      // Add individual question averages (only first 11)
      Object.entries(averageRatings).forEach(([field, average]) => {
        const questionNum = field.replace('questionAnswer', '');
        const questionText = questionHeaders[field] || `Question ${questionNum}`;
        averageSection.push([`Q${questionNum}`, questionText, average]);
      });

      // Calculate overall average for rating questions
      const ratingAverages = Object.values(averageRatings)
        .filter(val => val !== 'N/A')
        .map(val => parseFloat(val));
      const overallAverage = ratingAverages.length > 0
        ? (ratingAverages.reduce((sum, avg) => sum + avg, 0) / ratingAverages.length).toFixed(2)
        : 'N/A';

      averageSection.push(['', '', '']);
      averageSection.push(['OVERALL AVERAGE', 'All Rating Questions (Q1-Q11)', overallAverage]);

      // Additional Questions Section (Questions 12-15)
      const additionalQuestionsSection = [
        [''],
        ['ADDITIONAL QUESTIONS'],
        ['']
      ];

      // Add each additional question as a separate section
      const additionalQuestions = ['questionAnswer12', 'questionAnswer13', 'questionAnswer14', 'questionAnswer15'];

      additionalQuestions.forEach((questionField, index) => {
        const questionNum = 12 + index;
        const questionText = questionHeaders[questionField];

        // Add question header
        additionalQuestionsSection.push([`Question ${questionNum}:`, questionText]);

        // Add participant responses
        enrolledUsers.forEach(row => {
          const participantName = row.participantName || 'Unknown';
          const response = row[questionField] || 'No response';
          additionalQuestionsSection.push([participantName, response]);
        });

        // Add spacing between questions
        additionalQuestionsSection.push(['']);
      });

      // Combine all sections
      const finalData = [
        ...headerSection,
        ...surveySection,
        [''],
        ...averageSection,
        ...additionalQuestionsSection
      ];

      // Create worksheet with enhanced formatting
      const ws = XLSX.utils.aoa_to_sheet(finalData);

      // Set column widths for better readability
      ws['!cols'] = [
        { wpx: 150 }, // Column A - Labels/Questions/Names
        { wpx: 300 }, // Column B - Course info/Question text/Responses
        { wpx: 150 }, // Column C - Values/Responses
        { wpx: 150 }, // Column D - Additional responses
        { wpx: 150 }, // Column E - Additional responses
        { wpx: 100 }, // Column F - Rating scale numbers
        { wpx: 120 }, // Column G - Rating scale descriptions
        { wpx: 150 }, // Column H and beyond - Survey responses
        { wpx: 150 },
        { wpx: 150 },
        { wpx: 150 },
        { wpx: 150 },
        { wpx: 150 }
      ];

      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Feedback Report');

      // Generate filename with current date and time
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
      const courseForFilename = (selectedForm?.courseCode || 'Course').replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `FeedbackReport_${courseForFilename}_${dateStr}_${timeStr}.xlsx`;

      // Export file
      XLSX.writeFile(wb, filename);

      console.log('Export completed successfully');
      alert('Feedback report download successfully!');

    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="relative bg-white/90 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div>
                  <Image src={gkt} className='w-24 cursor-pointer' alt='Global Knowledge Technologies' onClick={handleImageClick} />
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Form and Table Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 lg:gap-8">
          {/* Left Column - Form Creation */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-4 sm:p-5 transition-all duration-300 hover:shadow-xl">
              <div className="flex items-center mb-4">
                <Plus className="w-5 h-5 text-[#0056D2] mr-3" />
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Create New Form</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <Building className="w-4 h-4 mr-2 text-[#0056D2]" />
                      Client Name
                    </label>
                    <input
                      type="text"
                      value={client}
                      onChange={(e) => setClient(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      placeholder="Enter client name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <FileText className="w-4 h-4 mr-2 text-[#0056D2]" />
                      Course Name
                    </label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      placeholder="Enter course name"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <Hash className="w-4 h-4 mr-2 text-[#0056D2]" />
                      Course Code
                    </label>
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      placeholder="Enter course code"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <User className="w-4 h-4 mr-2 text-[#0056D2]" />
                      Trainer Name
                    </label>
                    <input
                      type="text"
                      value={trainer}
                      onChange={(e) => setTrainer(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      placeholder="Enter trainer name"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <Calendar className="w-4 h-4 mr-2 text-[#0056D2]" />
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={stdate}
                      onChange={(e) => setstDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700">
                      <Calendar className="w-4 h-4 mr-2 text-[#0056D2]" />
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endate}
                      onChange={(e) => setenDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center text-sm font-medium text-gray-700">
                    <Hash className="w-4 h-4 mr-2 text-[#0056D2]" />
                    Adhoc Number
                  </label>
                  <input
                    type="text"
                    value={adnum}
                    onChange={(e) => setAdnum(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
                    placeholder="Enter adhoc number"
                    required
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className=" cursor-pointer w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-4 py-3 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <MessageSquare className="w-4 h-4" />
                        <span>Generate Form</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Generated URL Display */}
            {generatedUrl && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center mb-3">
                  <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                  <h3 className="text-sm font-semibold text-green-800">Form Generated!</h3>
                </div>
                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <p className="text-sm font-medium text-gray-700 mb-2">Feedback Form Link:</p>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                    <div className="flex-1 w-full bg-gray-50 rounded p-2 border">
                      <p className="text-xs text-gray-600 break-all">{generatedUrl}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(generatedUrl)}
                      className="flex items-center space-x-1 bg-[#0056D2] hover:bg-[#0042A3] text-white px-3 py-2 rounded text-xs transition-all duration-200 w-full sm:w-auto justify-center"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-3 h-3" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Feedback Forms */}
          <div className="xl:col-span-3 space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-4 sm:p-6 transition-all duration-300 hover:shadow-xl overflow-auto h-[60vh] sm:h-[70vh] lg:h-[80vh]">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <List className="w-5 h-5 text-[#0056D2] mr-3" />
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">All Feedback Forms</h2>
                </div>
              </div>

              {isLoadingForms ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-[#0056D2]" />
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbackForms.length > 0 ? (
                    <>
                      {/* Header Row - Hidden on small screens */}
                      <div className="hidden lg:block border-b border-gray-300 pb-2 mb-4">
                        <div className="flex items-center space-x-4 text-sm">
                          <div className="flex-1">
                            <span className="font-bold text-gray-700">Company</span>
                          </div>
                          <div className="flex-3">
                            <span className="font-bold text-gray-700">Course</span>
                          </div>
                          <div className="flex-1">
                            <span className="font-bold text-gray-700">Trainer</span>
                          </div>
                          <div className="flex-1">
                            <span className="font-bold text-gray-700">Duration</span>
                          </div>
                          <div className="flex-1">
                            <span className="font-bold text-gray-700">Form Link</span>
                          </div>
                        </div>
                      </div>

                      {/* Data Rows */}


                      {feedbackForms.map((form, index) => (
                        <div
                          key={form.feedbackHeadId}
                          className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300 hover:shadow-md transition-all duration-300 transform hover:scale-[1.02]"
                        >
                          {/* Mobile Layout */}
                          <div className="block lg:hidden space-y-2">
                            <div className="flex justify-between items-start">
                              <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
                                <p className="text-sm font-medium text-gray-900">{form.companyName}</p>
                                <p className="text-xs text-gray-600">{form.courseName}</p>
                              </div>
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                {form.courseCode}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-gray-600">
                              <span onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>{form.trainerName}</span>
                              <span onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>{formatDate(form.startDate)} - {formatDate(form.endDate)}</span>
                            </div>
                            {/* Form Link for Mobile */}
                            <div className="pt-2 border-t border-gray-200">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const currentDate = new Date();
                                  currentDate.setHours(0, 0, 0, 0); // Reset to start of day
                                  
                                  const endDate = new Date(form.endDate);
                                  endDate.setHours(0, 0, 0, 0); // Reset to start of day
                                  
                                  if (currentDate > endDate) {
                                    // Show toast message - you can use your toast library here
                                    alert('The feedback form date has exceeded. Cannot access this form.');
                                    return;
                                  }
                                  
                                  window.open(`https://project.globalknowledgetech.com/utilities/feedback/${form.uuid}`, '_blank');
                                }}
                                className="flex items-center space-x-1 text-[#0056D2] hover:text-[#0042A3] text-xs font-medium transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                <span>Link</span>
                              </button>
                            </div>
                          </div>

                          {/* Desktop Layout */}
                          <div className="hidden lg:flex items-center space-x-4 text-sm">
                            <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
                              <span className="text-gray-600 text-xs">{form.companyName}</span>
                            </div>
                            <div className="flex-3" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
                              <span className="text-gray-600 text-xs">{form.courseName}</span>
                              <span className="text-gray-500 ml-1 text-xs">({form.courseCode})</span>
                            </div>
                            <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
                              <span className="text-gray-600 text-xs">{form.trainerName}</span>
                            </div>
                            <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
                              <span className="text-gray-600 text-xs">{formatDate(form.startDate)} - {formatDate(form.endDate)}</span>
                            </div>
                            <div className="flex-1">
                              <button
                               onClick={(e) => {
                                  e.stopPropagation();
                                  const currentDate = new Date();
                                  currentDate.setHours(0, 0, 0, 0); // Reset to start of day
                                  
                                  const endDate = new Date(form.endDate);
                                  endDate.setHours(0, 0, 0, 0); // Reset to start of day
                                  
                                  if (currentDate > endDate) {
                                    // Show toast message - you can use your toast library here
                                    alert('The feedback form date has exceeded. Cannot access this form.');
                                    return;
                                  }
                                  
                                  window.open(`https://project.globalknowledgetech.com/utilities/feedback/${form.uuid}`, '_blank');
                                }}
                                className="flex cursor-pointer items-center space-x-1 text-[#0056D2] hover:text-[#0042A3] hover:underline text-xs font-medium transition-colors"
                              >

                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                <span>Link</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}


                    </>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-sm">No feedback forms found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal for User Details */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-full w-full max-h-[90vh] overflow-hidden animate-in fade-in duration-300">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0056D2] to-[#0042A3] text-white p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6" />
                  <h2 className="text-sm sm:text-base font-semibold">User Details</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    className="bg-white/90 text-[#0056D2] px-3 py-1 rounded-md cursor-pointer hover:bg-white transition-all duration-200"
                    onClick={handleExport}
                  >
                    Export
                  </button>
                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-white/20 rounded-full transition-all duration-200 cursor-pointer"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>


              {/* Selected Form Details */}
              {selectedForm && (
                <div className="mt-2 bg-white/10 rounded-lg p-3 sm:p-4 backdrop-blur-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-4 text-xs">
                    <div className="sm:col-span-2 lg:col-span-1">
                      <span className="font-medium">Company:</span> {selectedForm.companyName}
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <span className="font-medium">AdhocId:</span> {selectedForm.adhocId}
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <span className="font-medium">Code:</span> {selectedForm.courseCode}
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <span className="font-medium">Trainer:</span> {selectedForm.trainerName}
                    </div>
                    <div>
                      <span className="font-medium">Start:</span> {formatDate(selectedForm.startDate)}
                    </div>
                    <div>
                      <span className="font-medium">End:</span> {formatDate(selectedForm.endDate)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-3 sm:p-6 overflow-y-auto max-h-[70vh]">
              {isLoadingUsers ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-[#0056D2]" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {/* Mobile Card Layout */}
                  <div className="block sm:hidden space-y-4">
                    {enrolledUsers.length > 0 ? (
                      enrolledUsers.map((user, index) => (
                        <div key={user.feedbackResponseId || index} className="border border-gray-200 rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium text-gray-900">{user.participantName}</h3>
                          </div>
                          <div className="space-y-1 text-xs text-gray-600">
                            <div className="flex items-center">
                              <Mail className="w-3 h-3 mr-1" />
                              <span>{user.participantEmail}</span>
                            </div>
                            <div className="flex items-center">
                              <Phone className="w-3 h-3 mr-1" />
                              <span>{user.participantNumber}</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs">
                            {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => {
                              const answer = user[`questionAnswer${qNum}`];
                              return answer ? (
                                <div key={qNum} className="bg-gray-50 rounded p-2">
                                  <div className="font-medium text-gray-700">Q{qNum}</div>
                                  <div className="text-gray-600 truncate">{answer}</div>
                                </div>
                              ) : null;
                            })}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-sm">No user responses found</p>
                      </div>
                    )}
                  </div>

                  {/* Desktop Table Layout */}
                  <div className="hidden sm:block">
                    <div className="flex">
                      {/* Fixed columns - Name, Email, Phone */}
                      <div className="flex-shrink-0 border-r border-gray-200">
                        <table className="text-xs">
                          <thead>
                            <tr className="border-b-2 border-gray-200 bg-gray-50">
                              <th className="text-left py-2 px-3 font-semibold text-gray-700 w-24 sm:w-32">Name</th>
                              <th className="text-left py-2 px-3 font-semibold text-gray-700 w-32 sm:w-48">Email</th>
                              <th className="text-left py-2 px-3 font-semibold text-gray-700 w-20 sm:w-28">Phone</th>
                            </tr>
                          </thead>
                          <tbody>
                            {enrolledUsers.length > 0 ? (
                              enrolledUsers.map((user, index) => (
                                <tr key={user.feedbackResponseId || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                  <td className="py-2 px-3 w-24 sm:w-32">
                                    <div className="font-medium text-gray-900 truncate">{user.participantName}</div>
                                  </td>
                                  <td className="py-2 px-3 text-gray-700 w-32 sm:w-48 truncate">{user.participantEmail}</td>
                                  <td className="py-2 px-3 text-gray-700 w-20 sm:w-28 truncate">{user.participantNumber}</td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="3" className="text-center py-8 text-gray-500">
                                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                  <p className="text-sm">No user responses found</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Scrollable columns - Questions */}
                      <div className="flex-1 overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b-2 border-gray-200 bg-gray-50">
                              {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => (
                                <th key={qNum} className="text-left py-2 px-3 font-semibold text-gray-700 min-w-16 sm:min-w-20">
                                  Q{qNum}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {enrolledUsers.length > 0 ? (
                              enrolledUsers.map((user, index) => (
                                <tr key={user.feedbackResponseId || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                  {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => (
                                    <td key={qNum} className="py-2 px-3 text-gray-700 min-w-16 sm:min-w-20 truncate">
                                      {user[`questionAnswer${qNum}`] || '-'}
                                    </td>
                                  ))}
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="15" className="text-center py-8 text-gray-500">
                                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                                  <p className="text-sm">No user responses found</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feedback;


// "use client"
// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import Image from 'next/image';
// import {
//   Loader2,
//   MessageSquare,
//   Calendar,
//   User,
//   FileText,
//   Hash,
//   Copy,
//   CheckCircle,
//   Plus,
//   List,
//   Building,
//   Users,
//   X,
//   Phone,
//   Mail,
//   Edit
// } from 'lucide-react';
// import gkt from "../../../public/gkt.png";
// import * as XLSX from "xlsx";

// const Feedback = () => {
//   const [isValidRole, setIsValidRole] = useState(false);
//   const [isValidatingRole, setIsValidatingRole] = useState(true);
//   const router = useRouter();

//   // Form state
//   const [client, setClient] = useState('');
//   const [stdate, setstDate] = useState('');
//   const [endate, setenDate] = useState('');
//   const [course, setCourse] = useState('');
//   const [code, setCode] = useState('');
//   const [adnum, setAdnum] = useState('');
//   const [trainer, setTrainer] = useState('');
//   const [generatedUrl, setGeneratedUrl] = useState('');
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [copied, setCopied] = useState(false);

//   // Update mode state
//   const [isUpdateMode, setIsUpdateMode] = useState(false);
//   const [currentFeedbackId, setCurrentFeedbackId] = useState(null);

//   // Feedback forms state
//   const [feedbackForms, setFeedbackForms] = useState([]);
//   const [isLoadingForms, setIsLoadingForms] = useState(false);

//   // Modal state
//   const [showModal, setShowModal] = useState(false);
//   const [selectedForm, setSelectedForm] = useState(null);
//   const [enrolledUsers, setEnrolledUsers] = useState([]);
//   const [isLoadingUsers, setIsLoadingUsers] = useState(false);

//   // Base URL
//   const baseUrl = "https://stu.globalknowledgetech.com:1100/";

//   const [adminName, setAdminName] = useState('');
//   useEffect(() => {
//     const validateRole = () => {
//       try {
//         const gktRole = localStorage.getItem('GKTRole');
//         const gktAdminName = localStorage.getItem('GKTAdminName');
//         loadFeedbackForms();
//         if (gktRole && (gktRole === '1' || gktRole === '4' || gktRole === '2')) {
//           setIsValidRole(true);
//           setAdminName(gktAdminName || 'Admin');
//         } else {
//           router.push("/");
//           return;
//         }
//       } catch (error) {
//         console.error('Error validating role:', error);
//         router.push("/");
//         return;
//       } finally {
//         setIsValidatingRole(false);
//       }
//     };

//     validateRole();
//   }, [router]);

//   const loadFeedbackForms = async () => {
//     setIsLoadingForms(true);
//     try {
//       const response = await fetch(`${baseUrl}feedback/getFeedbackHeadData`);
//       const data = await response.json();
//       setFeedbackForms(data);
//     } catch (error) {
//       console.error('Error loading feedback forms:', error);
//     } finally {
//       setIsLoadingForms(false);
//     }
//   };

//   const loadEnrolledUsers = async (form) => {
//     setSelectedForm(form);
//     setShowModal(true);
//     setIsLoadingUsers(true);
//     try {
//       const response = await fetch(`${baseUrl}feedback/getFeedbckRespAndHeadData/${form.feedbackHeadId}`);
//       const data = await response.json();
//       setEnrolledUsers(data.responses);
//     } catch (error) {
//       console.error('Error loading enrolled users:', error);
//     } finally {
//       setIsLoadingUsers(false);
//     }
//   };

//   const closeModal = () => {
//     setShowModal(false);
//     setSelectedForm(null);
//     setEnrolledUsers([]);
//   };

//   const handlelogout = () => {
//     localStorage.clear('');
//     router.push("/");
//   };

//   const handleImageClick = () => {
//     router.push("/Home");
//   }

//   // Handle Edit Click
//   const handleEditClick = (form) => {
//     setIsUpdateMode(true);
//     setCurrentFeedbackId(form.feedbackHeadId);
//     setClient(form.companyName);
//     setCourse(form.courseName);
//     setCode(form.courseCode);
//     setTrainer(form.trainerName);
//     setstDate(formatDateForInput(form.startDate));
//     setenDate(formatDateForInput(form.endDate));
//     setAdnum(form.adhocId);
//     setGeneratedUrl(''); // Clear any previous URL
    
//     // Scroll to form
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   // Cancel Update
//   const handleCancelUpdate = () => {
//     setIsUpdateMode(false);
//     setCurrentFeedbackId(null);
//     clearForm();
//   };

//   // Clear form fields
//   const clearForm = () => {
//     setClient('');
//     setstDate('');
//     setenDate('');
//     setCourse('');
//     setCode('');
//     setAdnum('');
//     setTrainer('');
//     setGeneratedUrl('');
//   };

//   // Format date for input field (YYYY-MM-DD)
//   const formatDateForInput = (timestamp) => {
//     const date = new Date(timestamp);
//     return date.toISOString().split('T')[0];
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);

//     const formData = {
//       companyName: client,
//       startDate: stdate,
//       endDate: endate,
//       courseName: course,
//       courseCode: code,
//       adhocId: adnum,
//       trainerName: trainer,
//     };

//     try {
//       let response;
      
//       if (isUpdateMode) {
//         // Update existing feedback
//         response = await fetch(`${baseUrl}feedback/update/${currentFeedbackId}`, {
//           method: 'PUT',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify(formData),
//         });
//       } else {
//         // Create new feedback
//         response = await fetch(`${baseUrl}feedback/store`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify(formData),
//         });
//       }

//       if (response.ok) {
//         const data = await response.json();
//         alert(isUpdateMode ? 'Form updated successfully!' : 'Form submitted successfully!');
//         console.log('Response from backend:', data);

//         if (!isUpdateMode) {
//           const uuid = data.data?.uuid || data.uuid;
//           const dynamicUrl = `https://stu.globalknowledgetech.com/utilities/feedback/${uuid}`;
//           setGeneratedUrl(dynamicUrl);
//           console.log('Generated URL:', dynamicUrl);
//         }

//         // Reset form
//         clearForm();
//         setIsUpdateMode(false);
//         setCurrentFeedbackId(null);

//         // Reload feedback forms
//         loadFeedbackForms();
//       } else {
//         console.error('Error:', response.statusText);
//         alert(`Failed to ${isUpdateMode ? 'update' : 'submit'} the form. Please try again.`);
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       alert(`An error occurred while ${isUpdateMode ? 'updating' : 'submitting'} the form.`);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const copyToClipboard = async (url) => {
//     try {
//       await navigator.clipboard.writeText(url);
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     } catch (error) {
//       console.error('Failed to copy to clipboard:', error);
//     }
//   };

//   const formatDate = (timestamp) => {
//     return new Date(timestamp).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   // Show loading screen while validating role
//   if (isValidatingRole) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
//         <div className="text-center">
//           <div className="relative">
//             <Loader2 className="w-16 h-16 animate-spin text-blue-500 mx-auto" />
//             <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 rounded-full animate-ping"></div>
//           </div>
//           <p className="text-sm font-semibold text-gray-700 mt-6">Validating Access...</p>
//           <p className="text-xs text-gray-500 mt-2">Please wait while we verify your permissions</p>
//         </div>
//       </div>
//     );
//   }

//   if (!isValidRole) {
//     return null;
//   }

//   const handleExport = () => {
//     console.log('Export button clicked');

//     if (!enrolledUsers || enrolledUsers.length === 0) {
//       alert('No data available to export');
//       return;
//     }

//     try {
//       const questionHeaders = {
//         'questionAnswer1': 'Overall, how satisfied are you with this training course?',
//         'questionAnswer2': 'Overall, how satisfied are you with the instructor of this class?',
//         'questionAnswer3': 'The instructor was knowledgeable about the subject.',
//         'questionAnswer4': 'The instructor\'s energy and enthusiasm kept the participants actively engaged.',
//         'questionAnswer5': 'The instructor was responsive to participants\' needs and questions.',
//         'questionAnswer6': 'Overall, how satisfied are you with the content of this course?',
//         'questionAnswer7': 'Overall, how satisfied are you with the lab exercises?',
//         'questionAnswer8': 'The labs provided with this course were useful and enhanced my learning.',
//         'questionAnswer9': 'Compared to other lab experiences, how would you rate your experience in this class?',
//         'questionAnswer10': 'What is your confidence level in applying the knowledge/skills taught in this class?',
//         'questionAnswer11': 'How likely are you to recommend this course to others?',
//         'questionAnswer12': 'Would you like to be notified about advanced courses?',
//         'questionAnswer13': 'Length of the program was appropriate.',
//         'questionAnswer14': 'What about this class was most useful to you?',
//         'questionAnswer15': 'Please provide comments about course content and/or lab exercises.',
//       };

//       const calculateAverageRatings = () => {
//         const averages = {};

//         for (let i = 1; i <= 11; i++) {
//           const questionField = `questionAnswer${i}`;
//           const responses = enrolledUsers
//             .map(user => {
//               const answer = user[questionField];
//               if (answer) {
//                 const match = answer.match(/\((\d+)\)/);
//                 return match ? parseFloat(match[1]) : null;
//               }
//               return null;
//             })
//             .filter(val => val !== null);

//           if (responses.length > 0) {
//             const average = responses.reduce((sum, val) => sum + val, 0) / responses.length;
//             averages[questionField] = average.toFixed(2);
//           } else {
//             averages[questionField] = 'N/A';
//           }
//         }

//         return averages;
//       };

//       const averageRatings = calculateAverageRatings();

//       const headerSection = [
//         ['FEEDBACK REPORT', '', '', 'RATING SCALE'],
//         ['', '', '', '', '', ''],
//         ['Course Information', '', '', 'Rating', 'Description'],
//         ['Course', selectedForm?.courseName || 'N/A', '', '5', 'Excellent'],
//         ['Course Code', selectedForm?.courseCode || 'N/A', '', '4', 'Very Good'],
//         ['Start Date', selectedForm ? formatDate(selectedForm.startDate) : 'N/A', '', '3', 'Agree'],
//         ['End Date', selectedForm ? formatDate(selectedForm.endDate) : 'N/A', '', '2', 'Disagree'],
//         ['Client', selectedForm?.companyName || 'N/A', '', '1', 'Strongly Disagree'],
//         ['Trainer Name', selectedForm?.trainerName || 'N/A', '', '', ''],
//         ['Adhoc Number', selectedForm?.adhocId || 'N/A', '', '', ''],
//         ['', '', '', '', '', '', ''],
//       ];

//       const surveyHeaders = [
//         'Participant Name',
//         'Participant Email',
//         'Participant Number',
//         ...Object.values(questionHeaders).slice(0, 11)
//       ];

//       const extractNumber = (text) => {
//         const match = text?.match(/\((\d+)\)/);
//         return match ? match[1] : '';
//       };

//       const surveyData = enrolledUsers.map(row => [
//         row.participantName || '',
//         row.participantEmail || '',
//         row.participantNumber || '',
//         extractNumber(row.questionAnswer1),
//         extractNumber(row.questionAnswer2),
//         extractNumber(row.questionAnswer3),
//         extractNumber(row.questionAnswer4),
//         extractNumber(row.questionAnswer5),
//         extractNumber(row.questionAnswer6),
//         extractNumber(row.questionAnswer7),
//         extractNumber(row.questionAnswer8),
//         extractNumber(row.questionAnswer9),
//         extractNumber(row.questionAnswer10),
//         extractNumber(row.questionAnswer11),
//       ]);

//       const surveySection = [
//         ['SURVEY RESPONSES (Rating Questions Only)'],
//         surveyHeaders,
//         ...surveyData,
//         []
//       ];

//       const averageSection = [
//         ['AVERAGE RATINGS (Rating Questions Only)'],
//         ['Question', 'Question Text', 'Average Rating']
//       ];

//       Object.entries(averageRatings).forEach(([field, average]) => {
//         const questionNum = field.replace('questionAnswer', '');
//         const questionText = questionHeaders[field] || `Question ${questionNum}`;
//         averageSection.push([`Q${questionNum}`, questionText, average]);
//       });

//       const ratingAverages = Object.values(averageRatings)
//         .filter(val => val !== 'N/A')
//         .map(val => parseFloat(val));
//       const overallAverage = ratingAverages.length > 0
//         ? (ratingAverages.reduce((sum, avg) => sum + avg, 0) / ratingAverages.length).toFixed(2)
//         : 'N/A';

//       averageSection.push(['', '', '']);
//       averageSection.push(['OVERALL AVERAGE', 'All Rating Questions (Q1-Q11)', overallAverage]);

//       const additionalQuestionsSection = [
//         [''],
//         ['ADDITIONAL QUESTIONS'],
//         ['']
//       ];

//       const additionalQuestions = ['questionAnswer12', 'questionAnswer13', 'questionAnswer14', 'questionAnswer15'];

//       additionalQuestions.forEach((questionField, index) => {
//         const questionNum = 12 + index;
//         const questionText = questionHeaders[questionField];

//         additionalQuestionsSection.push([`Question ${questionNum}:`, questionText]);

//         enrolledUsers.forEach(row => {
//           const participantName = row.participantName || 'Unknown';
//           const response = row[questionField] || 'No response';
//           additionalQuestionsSection.push([participantName, response]);
//         });

//         additionalQuestionsSection.push(['']);
//       });

//       const finalData = [
//         ...headerSection,
//         ...surveySection,
//         [''],
//         ...averageSection,
//         ...additionalQuestionsSection
//       ];

//       const ws = XLSX.utils.aoa_to_sheet(finalData);

//       ws['!cols'] = [
//         { wpx: 150 },
//         { wpx: 300 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 100 },
//         { wpx: 120 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 150 },
//         { wpx: 150 }
//       ];

//       const wb = XLSX.utils.book_new();
//       XLSX.utils.book_append_sheet(wb, ws, 'Feedback Report');

//       const now = new Date();
//       const dateStr = now.toISOString().split('T')[0];
//       const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
//       const courseForFilename = (selectedForm?.courseCode || 'Course').replace(/[^a-zA-Z0-9]/g, '_');
//       const filename = `FeedbackReport_${courseForFilename}_${dateStr}_${timeStr}.xlsx`;

//       XLSX.writeFile(wb, filename);

//       console.log('Export completed successfully');
//       alert('Feedback report download successfully!');

//     } catch (error) {
//       console.error('Export failed:', error);
//       alert('Export failed. Please try again.');
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
//       {/* Header */}
//       <header className="relative bg-white/90 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-40">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between h-16 sm:h-18">
//             <div className="flex items-center space-x-4">
//               <div className="flex items-center space-x-3">
//                 <div>
//                   <Image src={gkt} className='w-24 cursor-pointer' alt='Global Knowledge Technologies' onClick={handleImageClick} />
//                 </div>
//               </div>
//             </div>

//             <div className="flex space-x-3">
//               <div className="flex items-center space-x-2">
//                 <div className="w-6 h-6 bg-gradient-to-r from-[#0056D2] to-[#0042A3] rounded-full flex items-center justify-center">
//                   <span className="text-white text-xs font-medium">
//                     {adminName.charAt(0).toUpperCase()}
//                   </span>
//                 </div>
//                 <span className="text-gray-700 font-medium text-sm">
//                   Welcome, {adminName}
//                 </span>
//               </div>
//               <button
//                 className='group relative flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-2 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 cursor-pointer border border-transparent hover:border-white/20 backdrop-blur-sm'
//                 onClick={handlelogout}
//               >
//                 <span className="relative">
//                   Logout
//                   <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white/50 transition-all duration-300 group-hover:w-full"></span>
//                 </span>
//                 <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#0056D2] to-[#0042A3] opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-lg"></div>
//               </button>
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
//         {/* Form and Table Layout */}
//         <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 lg:gap-8">
//           {/* Left Column - Form Creation */}
//           <div className="xl:col-span-2 space-y-6">
//             <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-4 sm:p-5 transition-all duration-300 hover:shadow-xl">
//               <div className="flex items-center justify-between mb-4">
//                 <div className="flex items-center">
//                   {isUpdateMode ? (
//                     <Edit className="w-5 h-5 text-orange-500 mr-3" />
//                   ) : (
//                     <Plus className="w-5 h-5 text-[#0056D2] mr-3" />
//                   )}
//                   <h2 className="text-base sm:text-lg font-semibold text-gray-900">
//                     {isUpdateMode ? 'Update Form' : 'Create New Form'}
//                   </h2>
//                 </div>
//                 {isUpdateMode && (
//                   <button
//                     onClick={handleCancelUpdate}
//                     className="text-gray-500 cursor-pointer hover:text-gray-700 text-sm flex items-center space-x-1"
//                   >
//                     <X className="w-4 h-4" />
//                     <span>Cancel</span>
//                   </button>
//                 )}
//               </div>

//               <form onSubmit={handleSubmit} className="space-y-4">
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <Building className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       Client Name
//                     </label>
//                     <input
//                       type="text"
//                       value={client}
//                       onChange={(e) => setClient(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       placeholder="Enter client name"
//                       required
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <FileText className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       Course Name
//                     </label>
//                     <input
//                       type="text"
//                       value={course}
//                       onChange={(e) => setCourse(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       placeholder="Enter course name"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <Hash className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       Course Code
//                     </label>
//                     <input
//                       type="text"
//                       value={code}
//                       onChange={(e) => setCode(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       placeholder="Enter course code"
//                       required
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <User className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       Trainer Name
//                     </label>
//                     <input
//                       type="text"
//                       value={trainer}
//                       onChange={(e) => setTrainer(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       placeholder="Enter trainer name"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <Calendar className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       Start Date
//                     </label>
//                     <input
//                       type="date"
//                       value={stdate}
//                       onChange={(e) => setstDate(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       required
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <label className="flex items-center text-sm font-medium text-gray-700">
//                       <Calendar className="w-4 h-4 mr-2 text-[#0056D2]" />
//                       End Date
//                     </label>
//                     <input
//                       type="date"
//                       value={endate}
//                       onChange={(e) => setenDate(e.target.value)}
//                       className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                       required
//                     />
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <label className="flex items-center text-sm font-medium text-gray-700">
//                     <Hash className="w-4 h-4 mr-2 text-[#0056D2]" />
//                     Adhoc Number
//                   </label>
//                   <input
//                     type="text"
//                     value={adnum}
//                     onChange={(e) => setAdnum(e.target.value)}
//                     className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200"
//                     placeholder="Enter adhoc number"
//                     required
//                   />
//                 </div>

//                 <div className="pt-4">
//                   <button
//                     type="submit"
//                     disabled={isSubmitting}
//                     className={`cursor-pointer w-full flex items-center justify-center space-x-2 ${
//                       isUpdateMode 
//                         ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700' 
//                         : 'bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285]'
//                     } text-white px-4 py-3 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed`}
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <Loader2 className="w-4 h-4 animate-spin" />
//                         <span>{isUpdateMode ? 'Updating...' : 'Creating...'}</span>
//                       </>
//                     ) : (
//                       <>
//                         {isUpdateMode ? (
//                           <Edit className="w-4 h-4" />
//                         ) : (
//                           <MessageSquare className="w-4 h-4" />
//                         )}
//                         <span>{isUpdateMode ? 'Update Form' : 'Generate Form'}</span>
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </form>
//             </div>

//             {/* Generated URL Display */}
//             {generatedUrl && !isUpdateMode && (
//               <div className="bg-green-50 border border-green-200 rounded-xl p-4 animate-in slide-in-from-bottom-4 duration-500">
//                 <div className="flex items-center mb-3">
//                   <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
//                   <h3 className="text-sm font-semibold text-green-800">Form Generated!</h3>
//                 </div>
//                 <div className="bg-white rounded-lg p-3 border border-green-200">
//                   <p className="text-sm font-medium text-gray-700 mb-2">Feedback Form Link:</p>
//                   <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
//                     <div className="flex-1 w-full bg-gray-50 rounded p-2 border">
//                       <p className="text-xs text-gray-600 break-all">{generatedUrl}</p>
//                     </div>
//                     <button
//                       onClick={() => copyToClipboard(generatedUrl)}
//                       className="flex items-center space-x-1 bg-[#0056D2] hover:bg-[#0042A3] text-white px-3 py-2 rounded text-xs transition-all duration-200 w-full sm:w-auto justify-center"
//                     >
//                       {copied ? (
//                         <>
//                           <CheckCircle className="w-3 h-3" />
//                           <span>Copied!</span>
//                         </>
//                       ) : (
//                         <>
//                           <Copy className="w-3 h-3" />
//                           <span>Copy</span>
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Right Column - Feedback Forms */}
//           <div className="xl:col-span-3 space-y-6">
//             <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 p-4 sm:p-6 transition-all duration-300 hover:shadow-xl overflow-auto h-[60vh] sm:h-[70vh] lg:h-[80vh]">
//               <div className="flex items-center justify-between mb-4">
//                 <div className="flex items-center">
//                   <List className="w-5 h-5 text-[#0056D2] mr-3" />
//                   <h2 className="text-base sm:text-lg font-semibold text-gray-900">All Feedback Forms</h2>
//                 </div>
//               </div>

//               {isLoadingForms ? (
//                 <div className="flex justify-center py-8">
//                   <Loader2 className="w-6 h-6 animate-spin text-[#0056D2]" />
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {feedbackForms.length > 0 ? (
//                     <>
//                       {/* Header Row - Hidden on small screens */}
//                       <div className="hidden lg:block border-b border-gray-300 pb-2 mb-4">
//                         <div className="flex items-center space-x-4 text-sm">
//                           <div className="flex-1">
//                             <span className="font-bold text-gray-700">Company</span>
//                           </div>
//                           <div className="flex-3">
//                             <span className="font-bold text-gray-700">Course</span>
//                           </div>
//                           <div className="flex-1">
//                             <span className="font-bold text-gray-700">Trainer</span>
//                           </div>
//                           <div className="flex-1">
//                             <span className="font-bold text-gray-700">Duration</span>
//                           </div>
//                           <div className="flex-1">
//                             <span className="font-bold text-gray-700">Actions</span>
//                           </div>
//                         </div>
//                       </div>

//                       {/* Data Rows */}
//                       {feedbackForms.map((form, index) => (
//                         <div
//                           key={form.feedbackHeadId}
//                           className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300 hover:shadow-md transition-all duration-300 transform hover:scale-[1.02]"
//                         >
//                           {/* Mobile Layout */}
//                           <div className="block lg:hidden space-y-2">
//                             <div className="flex justify-between items-start">
//                               <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
//                                 <p className="text-sm font-medium text-gray-900">{form.companyName}</p>
//                                 <p className="text-xs text-gray-600">{form.courseName}</p>
//                               </div>
//                               <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
//                                 {form.courseCode}
//                               </span>
//                             </div>
//                             <div className="flex justify-between items-center text-xs text-gray-600">
//                               <span onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>{form.trainerName}</span>
//                               <span onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>{formatDate(form.startDate)} - {formatDate(form.endDate)}</span>
//                             </div>
//                             {/* Form Actions for Mobile */}
//                             <div className="pt-2 border-t border-gray-200 flex items-center space-x-3">
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   handleEditClick(form);
//                                 }}
//                                 className="flex items-center space-x-1 text-orange-500 hover:text-orange-600 text-xs font-medium transition-colors"
//                               >
//                                 <Edit className="w-3 h-3" />
//                                 <span>Edit</span>
//                               </button>
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   window.open(`https://stu.globalknowledgetech.com/utilities/feedback/${form.uuid}`, '_blank');
//                                 }}
//                                 className="flex items-center space-x-1 text-[#0056D2] hover:text-[#0042A3] text-xs font-medium transition-colors"
//                               >
//                                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
//                                 </svg>
//                                 <span>Link</span>
//                               </button>
//                             </div>
//                           </div>

//                           {/* Desktop Layout */}
//                           <div className="hidden lg:flex items-center space-x-4 text-sm">
//                             <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
//                               <span className="text-gray-600 text-xs">{form.companyName}</span>
//                             </div>
//                             <div className="flex-3" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
//                               <span className="text-gray-600 text-xs">{form.courseName}</span>
//                               <span className="text-gray-500 ml-1 text-xs">({form.courseCode})</span>
//                             </div>
//                             <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
//                               <span className="text-gray-600 text-xs">{form.trainerName}</span>
//                             </div>
//                             <div className="flex-1" onClick={() => loadEnrolledUsers(form)} style={{ cursor: 'pointer' }}>
//                               <span className="text-gray-600 text-xs">{formatDate(form.startDate)} - {formatDate(form.endDate)}</span>
//                             </div>
//                             <div className="flex-1 flex items-center space-x-2">
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   handleEditClick(form);
//                                 }}
//                                 className="flex items-center cursor-pointer space-x-1 text-orange-500 hover:text-orange-600 hover:underline text-xs font-medium transition-colors"
//                                 title="Edit form"
//                               >
//                                 <Edit className="w-3 h-3" />
//                                 <span>Edit</span>
//                               </button>
//                               <button
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   window.open(`https://stu.globalknowledgetech.com/utilities/feedback/${form.uuid}`, '_blank');
//                                 }}
//                                 className="flex items-center space-x-1 text-[#0056D2] hover:text-[#0042A3] hover:underline text-xs font-medium transition-colors"
//                                 title="Open form link"
//                               >
//                                 <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
//                                 </svg>
//                                 <span>Link</span>
//                               </button>
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </>
//                   ) : (
//                     <div className="text-center py-8 text-gray-500">
//                       <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
//                       <p className="text-sm">No feedback forms found</p>
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </main>

//       {/* Modal for User Details */}
//       {showModal && (
//         <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl shadow-2xl max-w-full w-full max-h-[90vh] overflow-hidden animate-in fade-in duration-300">
//             {/* Modal Header */}
//             <div className="bg-gradient-to-r from-[#0056D2] to-[#0042A3] text-white p-4 sm:p-6">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center space-x-3">
//                   <Users className="w-5 h-5 sm:w-6 sm:h-6" />
//                   <h2 className="text-sm sm:text-base font-semibold">User Details</h2>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <button
//                     className="bg-white/90 text-[#0056D2] px-3 py-1 rounded-md cursor-pointer hover:bg-white transition-all duration-200"
//                     onClick={handleExport}
//                   >
//                     Export
//                   </button>
//                   <button
//                     onClick={closeModal}
//                     className="p-2 hover:bg-white/20 rounded-full transition-all duration-200 cursor-pointer"
//                   >
//                     <X className="w-4 h-4 sm:w-5 sm:h-5" />
//                   </button>
//                 </div>
//               </div>

//               {/* Selected Form Details */}
//               {selectedForm && (
//                 <div className="mt-2 bg-white/10 rounded-lg p-3 sm:p-4 backdrop-blur-sm">
//                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 sm:gap-4 text-xs">
//                     <div className="sm:col-span-2 lg:col-span-1">
//                       <span className="font-medium">Company:</span> {selectedForm.companyName}
//                     </div>
//                     <div className="sm:col-span-2 lg:col-span-1">
//                       <span className="font-medium">AdhocId:</span> {selectedForm.adhocId}
//                     </div>
//                     <div className="sm:col-span-2 lg:col-span-1">
//                       <span className="font-medium">Code:</span> {selectedForm.courseCode}
//                     </div>
//                     <div className="sm:col-span-2 lg:col-span-1">
//                       <span className="font-medium">Trainer:</span> {selectedForm.trainerName}
//                     </div>
//                     <div>
//                       <span className="font-medium">Start:</span> {formatDate(selectedForm.startDate)}
//                     </div>
//                     <div>
//                       <span className="font-medium">End:</span> {formatDate(selectedForm.endDate)}
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Modal Body */}
//             <div className="p-3 sm:p-6 overflow-y-auto max-h-[70vh]">
//               {isLoadingUsers ? (
//                 <div className="flex justify-center py-12">
//                   <Loader2 className="w-8 h-8 animate-spin text-[#0056D2]" />
//                 </div>
//               ) : (
//                 <div className="overflow-x-auto">
//                   {/* Mobile Card Layout */}
//                   <div className="block sm:hidden space-y-4">
//                     {enrolledUsers.length > 0 ? (
//                       enrolledUsers.map((user, index) => (
//                         <div key={user.feedbackResponseId || index} className="border border-gray-200 rounded-lg p-4 space-y-3">
//                           <div className="flex items-center justify-between">
//                             <h3 className="font-medium text-gray-900">{user.participantName}</h3>
//                           </div>
//                           <div className="space-y-1 text-xs text-gray-600">
//                             <div className="flex items-center">
//                               <Mail className="w-3 h-3 mr-1" />
//                               <span>{user.participantEmail}</span>
//                             </div>
//                             <div className="flex items-center">
//                               <Phone className="w-3 h-3 mr-1" />
//                               <span>{user.participantNumber}</span>
//                             </div>
//                           </div>
//                           <div className="grid grid-cols-3 gap-2 text-xs">
//                             {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => {
//                               const answer = user[`questionAnswer${qNum}`];
//                               return answer ? (
//                                 <div key={qNum} className="bg-gray-50 rounded p-2">
//                                   <div className="font-medium text-gray-700">Q{qNum}</div>
//                                   <div className="text-gray-600 truncate">{answer}</div>
//                                 </div>
//                               ) : null;
//                             })}
//                           </div>
//                         </div>
//                       ))
//                     ) : (
//                       <div className="text-center py-8 text-gray-500">
//                         <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
//                         <p className="text-sm">No user responses found</p>
//                       </div>
//                     )}
//                   </div>

//                   {/* Desktop Table Layout */}
//                   <div className="hidden sm:block">
//                     <div className="flex">
//                       {/* Fixed columns - Name, Email, Phone */}
//                       <div className="flex-shrink-0 border-r border-gray-200">
//                         <table className="text-xs">
//                           <thead>
//                             <tr className="border-b-2 border-gray-200 bg-gray-50">
//                               <th className="text-left py-2 px-3 font-semibold text-gray-700 w-24 sm:w-32">Name</th>
//                               <th className="text-left py-2 px-3 font-semibold text-gray-700 w-32 sm:w-48">Email</th>
//                               <th className="text-left py-2 px-3 font-semibold text-gray-700 w-20 sm:w-28">Phone</th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {enrolledUsers.length > 0 ? (
//                               enrolledUsers.map((user, index) => (
//                                 <tr key={user.feedbackResponseId || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                                   <td className="py-2 px-3 w-24 sm:w-32">
//                                     <div className="font-medium text-gray-900 truncate">{user.participantName}</div>
//                                   </td>
//                                   <td className="py-2 px-3 text-gray-700 w-32 sm:w-48 truncate">{user.participantEmail}</td>
//                                   <td className="py-2 px-3 text-gray-700 w-20 sm:w-28 truncate">{user.participantNumber}</td>
//                                 </tr>
//                               ))
//                             ) : (
//                               <tr>
//                                 <td colSpan="3" className="text-center py-8 text-gray-500">
//                                   <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
//                                   <p className="text-sm">No user responses found</p>
//                                 </td>
//                               </tr>
//                             )}
//                           </tbody>
//                         </table>
//                       </div>

//                       {/* Scrollable columns - Questions */}
//                       <div className="flex-1 overflow-x-auto">
//                         <table className="w-full text-xs">
//                           <thead>
//                             <tr className="border-b-2 border-gray-200 bg-gray-50">
//                               {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => (
//                                 <th key={qNum} className="text-left py-2 px-3 font-semibold text-gray-700 min-w-16 sm:min-w-20">
//                                   Q{qNum}
//                                 </th>
//                               ))}
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {enrolledUsers.length > 0 ? (
//                               enrolledUsers.map((user, index) => (
//                                 <tr key={user.feedbackResponseId || index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
//                                   {Array.from({ length: 15 }, (_, i) => i + 1).map((qNum) => (
//                                     <td key={qNum} className="py-2 px-3 text-gray-700 min-w-16 sm:min-w-20 truncate">
//                                       {user[`questionAnswer${qNum}`] || '-'}
//                                     </td>
//                                   ))}
//                                 </tr>
//                               ))
//                             ) : (
//                               <tr>
//                                 <td colSpan="15" className="text-center py-8 text-gray-500">
//                                   <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
//                                   <p className="text-sm">No user responses found</p>
//                                 </td>
//                               </tr>
//                             )}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Feedback;