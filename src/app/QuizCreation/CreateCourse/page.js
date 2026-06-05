'use client';
import { useState, useEffect, useRef } from 'react';
import { Plus, Upload, X, CheckCircle, Clock, FileText, Users, Calendar, AlertCircle, Download } from 'lucide-react';
import gktImageSrc from "../../../../public/gkt.png";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';

const CreateCoursePage = () => {
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [noOfWeeks, setNoOfWeeks] = useState('');
  const [passPercentage, setPassPercentage] = useState('');
  const [duration, setDuration] = useState('');
  const [courseFile, setCourseFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminName, setAdminName] = useState('Admin');
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  const [validationError, setValidationError] = useState('');
  const router = useRouter();
  const fileInputRef = useRef(null);

  useEffect(() => {
    const validateRole = () => {
      try {
        // Simulate localStorage check - in actual environment, this would work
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

  const handleWeeksChange = (e) => {
    const value = e.target.value;
    if (value === '' || (/^\d+$/.test(value) && parseInt(value) >= 0 && parseInt(value) <= 52)) {
      setNoOfWeeks(value);
      setValidationError('');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileChange = (file) => {
    setCourseFile(file);
    setFileName(file?.name || '');
    setFileSize(file ? formatFileSize(file.size) : '');
    setValidationError('');
  };

  const removeFile = () => {
    setCourseFile(null);
    setFileName('');
    setFileSize('');
    setValidationError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Function to download existing sample Excel file
  const downloadSampleExcel = async () => {
    const sampleData = [
      {
        slno: 1,
        category: 'Technical',
        question: 'Which of the following is true about MySQL cursors?',
        optionA: 'They can only be used in SELECT queries.',
        optionB: 'They allow row-by-row processing of result sets.',
        optionC: 'They automatically close after use.',
        optionD: 'They cannot be used in stored procedures.',
        answer_text: 'They allow row-by-row processing of result sets.',
        answer_option: 'b',
        question_type: 'text',
        optionA_type: 'text',
        optionB_type: 'text',
        optionC_type: 'text',
        optionD_type: 'text',
        week: 1

      },
      {
        slno: 2,
        category: 'Technical',
        question: 'What is the correct order of cursor operations in MySQL?',
        optionA: 'OPEN, FETCH, CLOSE',
        optionB: 'FETCH, OPEN, CLOSE',
        optionC: 'DECLARE, FETCH, CLOSE',
        optionD: 'OPEN, CLOSE, FETCH',
        answer_text: 'OPEN, CLOSE, FETCH',
        answer_option: 'd',
        question_type: 'text',
        optionA_type: 'text',
        optionB_type: 'text',
        optionC_type: 'text',
        optionD_type: 'text',
        week: 1

      }

    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Courses');

    XLSX.writeFile(workbook, 'sample-course.xlsx');
    // try {
    //   // Replace 'sample_quiz_format.xlsx' with your actual file name
    //   const response = await fetch('/utilities/Technical_questions.xlsx');

    //   if (!response.ok) {
    //     throw new Error('Sample file not found');
    //   }

    //   const blob = await response.blob();
    //   const url = window.URL.createObjectURL(blob);
    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.download = 'sample_quiz_format.xlsx'; // You can change this filename
    //   link.style.display = 'none';
    //   document.body.appendChild(link);
    //   link.click();
    //   document.body.removeChild(link);
    //   window.URL.revokeObjectURL(url);
    // } catch (error) {
    //   console.error('Error downloading sample file:', error);
    //   alert('Error downloading sample file. Please make sure the sample file exists.');
    // }
  };

  const validateForm = () => {
    // Check basic form fields
    if (!courseCode.trim()) {
      setValidationError('Course Code is required');
      return false;
    }

    if (!courseName.trim()) {
      setValidationError('Course Name is required');
      return false;
    }

    if (!noOfWeeks || parseInt(noOfWeeks) <= 0) {
      setValidationError('Number of weeks must be greater than 0');
      return false;
    }

    if (!passPercentage || parseInt(passPercentage) < 0 || parseInt(passPercentage) > 100) {
      setValidationError('Pass Percentage must be between 0 and 100');
      return false;
    }

    if (!duration || parseInt(duration) <= 0) {
      setValidationError('Duration must be greater than 0');
      return false;
    }

    // Check if file is uploaded
    if (!courseFile) {
      setValidationError('Please upload a course file');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    // Clear previous validation error
    setValidationError('');

    // Validate form
    if (!validateForm()) {
      return;
    }

    const fd = new FormData();
    fd.append('courseCode', courseCode.trim());
    fd.append('courseName', courseName.trim());
    fd.append('noOfWeek', parseInt(noOfWeeks));
    fd.append("roleId", localStorage.getItem('GKTRole') || '1');
    fd.append("pass_percent", parseInt(passPercentage));
    fd.append("duration", parseInt(duration));
    fd.append('file', courseFile);


    setIsSubmitting(true);
    try {
      // Simulate API call
      const response = await fetch('https://project.globalknowledgetech.com:1100/course/upload-course-questionbank', {
        method: 'POST',
        body: fd
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const result = await response.json();
      console.log('Course created successfully:', result);
      alert('Course created successfully!');

      // Reset form after successful submission
      setCourseCode('');
      setCourseName('');
      setNoOfWeeks('');
      setCourseFile(null);
      setFileName('');
      setFileSize('');
      setPassPercentage('');
      setDuration('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setValidationError('Failed to create course. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlelogout = () => {
    localStorage.clear('');
    router.push("/");
  };

  const handleImageClick = () => {
    router.push("/Home")
  };

  if (isValidatingRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xs text-black">Validating access...</p>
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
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
                <div className="w-6 h-6 bg-gradient-to-r from-[#0056D2] to-[#0042A3] rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-black font-medium text-sm">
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

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Header */}
        <div className="mb-1">
          <div className="flex items-center space-x-3 mb-1">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-sm sm:text-sm font-bold text-black">Create New Course</h1>
          </div>
          <p className="text-xs text-black/70 ml-11">Set up a new course with content file</p>
        </div>

        {/* Validation Error Alert */}
        {validationError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700 font-medium">{validationError}</p>
            </div>
          </div>
        )}

        {/* Main Content Layout - Single Column Design */}
        <div className="max-w-6xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 sm:p-8">
            <div className="flex items-center space-x-2 mb-6">
              <FileText className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-semibold text-black">Course Information</h2>
            </div>

            <div className="space-y-6">
              <div className='flex space-x-4 space-y-2 w-full md:flex-row flex-col'>
                <div className='w-full md:w-1/2 space-y-2'>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-black">
                      <span>Course Code</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={courseCode}
                      onChange={(e) => {
                        setCourseCode(e.target.value);
                        setValidationError('');
                      }}
                      className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50 ${validationError && !courseCode.trim()
                          ? 'border-red-300 focus:ring-red-500/50'
                          : 'border-blue-200/50 focus:ring-blue-500/50'
                        }`}
                      placeholder="e.g., CS101"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-black">
                      <span>Course Name</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={courseName}
                      onChange={(e) => {
                        setCourseName(e.target.value);
                        setValidationError('');
                      }}
                      className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50 ${validationError && !courseName.trim()
                          ? 'border-red-300 focus:ring-red-500/50'
                          : 'border-blue-200/50 focus:ring-blue-500/50'
                        }`}
                      placeholder="e.g., Data Structures & Algorithms"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-black">
                      <Calendar className="w-4 h-4" />
                      <span>Number of Weeks</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={noOfWeeks}
                      onChange={handleWeeksChange}
                      className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50 ${validationError && (!noOfWeeks || parseInt(noOfWeeks) <= 0)
                          ? 'border-red-300 focus:ring-red-500/50'
                          : 'border-blue-200/50 focus:ring-blue-500/50'
                        }`}
                      placeholder="1–52 weeks"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-black">
                      <span>Pass Percentage</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={passPercentage}
                      onChange={(e) => {
                        setPassPercentage(e.target.value);
                        setValidationError('');
                      }}
                      className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50 ${validationError && (!passPercentage || parseInt(passPercentage) <= 0 || parseInt(passPercentage) > 100)
                          ? 'border-red-300 focus:ring-red-500/50'
                          : 'border-blue-200/50 focus:ring-blue-500/50'
                        }`}
                      placeholder="e.g., 60"
                    />
                  </div>
                </div>

                {/* Single File Upload Section */}
                <div className="space-y-2 w-full  md:w-1/2">
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2 text-sm font-medium text-black">
                      <span>Duration in secs</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={duration}
                      onChange={(e) => {
                        setDuration(e.target.value);
                        setValidationError('');
                      }}
                      className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50 ${validationError && (!duration || parseInt(duration) <= 0)
                          ? 'border-red-300 focus:ring-red-500/50'
                          : 'border-blue-200/50 focus:ring-blue-500/50'
                        }`}
                      placeholder="e.g., 3000"
                    />
                  </div>

                  {/* Quiz File Upload Section with Sample Download */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center space-x-2 text-sm font-medium text-black">
                        <Upload className="w-4 h-4" />
                        <span>Quiz File</span>
                        <span className="text-red-500">*</span>
                      </label>

                      {/* Download Sample Button */}
                      <button
                        onClick={downloadSampleExcel}
                        className="flex cursor-pointer items-center space-x-1 px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 text-xs font-medium rounded-lg transition-colors duration-200 border border-green-200"
                        type="button"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Sample</span>
                      </button>
                    </div>


                    <div className="w-full">
                      {!courseFile ? (
                        <label className={`cursor-pointer block w-full px-4 py-6 bg-white/70 backdrop-blur-sm border-2 border-dashed rounded-xl shadow-sm hover:bg-blue-50/50 focus-within:ring-2 focus-within:border-transparent transition-all duration-300 ${validationError && !courseFile
                            ? 'border-red-300 focus-within:ring-red-500/50'
                            : 'border-blue-200/50 focus-within:ring-blue-500/50'
                          }`}>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                // Validate file type
                                const validTypes = [
                                  'application/vnd.ms-excel', // .xls
                                  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' // .xlsx
                                ];
                                const validExtensions = ['.xls', '.xlsx'];
                                const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

                                if (validTypes.includes(file.type) || validExtensions.includes(fileExtension)) {
                                  handleFileChange(file);
                                } else {
                                  alert('Please select only Excel files (.xls or .xlsx)');
                                  e.target.value = '';
                                }
                              }
                            }}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                              <Upload className="w-6 h-6 text-blue-600" />
                            </div>
                            <p className="text-sm font-medium text-black mb-1">Click to upload Excel file</p>
                            <p className="text-xs text-gray-500">Supports .xls and .xlsx files</p>
                          </div>
                        </label>
                      ) : (
                        <div className="w-full bg-green-50/50 border border-green-200/50 rounded-xl p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-5 h-5 text-green-600" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-black">{fileName}</p>
                                <p className="text-xs text-gray-500">{fileSize}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span className="text-xs text-green-600 font-medium">Uploaded</span>
                              </div>
                              <button
                                onClick={removeFile}
                                className="p-1 hover:bg-red-100 rounded transition-colors duration-200"
                                title="Remove file"
                              >
                                <X className="w-4 h-4 text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !courseCode.trim() || !courseName.trim() || !noOfWeeks || parseInt(noOfWeeks) <= 0 || !courseFile}
                  className={`w-full cursor-pointer group relative px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 transform shadow-lg ${isSubmitting || !courseCode.trim() || !courseName.trim() || !noOfWeeks || parseInt(noOfWeeks) <= 0 || !courseFile
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]'
                    }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating Course...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>Create Course</span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateCoursePage;