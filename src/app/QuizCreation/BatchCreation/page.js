'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Calendar, FileText, Users, AlertCircle, Edit2, Save, X, Check, Copy } from 'lucide-react';
import gktImageSrc from "../../../../public/gkt.png";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
 
const AdhocCourseManagementPage = () => {
  const [adhocId, setAdhocId] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState('');
  const [courseSearchResult, setCourseSearchResult] = useState(null);
  const [showAddCourseButton, setShowAddCourseButton] = useState(false);
  const [isSearchingCourse, setIsSearchingCourse] = useState(false);
  const [newCourseWeeks, setNewCourseWeeks] = useState([]);
  const [editingWeeks, setEditingWeeks] = useState({});
  const [adminName, setAdminName] = useState('Admin');
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  const [validationError, setValidationError] = useState('');
  const[courseValidation,setCourseValidation] = useState('');
  const[courseValidationError,setCourseValidationError] = useState(false);
  const router = useRouter();
  const [foundCourseCodes,setFoundCourseCodes] = useState([]);
  const[trainerName,setTrainerName] = useState('');
  const[batchtype,setBatchType] = useState('');
 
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
 
 
 const [copiedIndex, setCopiedIndex] = useState(null);
 
  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500); // reset after 1.5s
    });
  };
 
  const handleLogout = () => {
    localStorage.clear('');
    router.push("/");
  };
 
  const handleImageClick = () => {
    router.push("/Home");
  };
 
  // Search for courses by Adhoc ID
 const handleAdhocSearch = async () => {
    if (!adhocId.trim()) {
      setValidationError('Please enter an Adhoc ID');
      return;
    }
 
    setIsSearching(true);
    setShowAddCourseButton(true);
    setValidationError('');
   
    try {
      // Mock API call - replace with actual API
      const response = await fetch(`https://project.globalknowledgetech.com:1100/course/getBatchCourseDataByAdhocId/${adhocId}`);
      const data = await response.json();
     
      if (response.ok) {
        setSearchResults(data);
        setFoundCourseCodes(data.courses.map(course => course.courseCode));
      }
      else{
        setValidationError(data.message || 'No courses found for this Adhoc ID');
        setSearchResults(null);
      }
    } catch (error) {
      // Mock data for demonstration
 
     setValidationError(error.message || 'No courses found for this Adhoc ID');
        setSearchResults(null);
    }
   
    setIsSearching(false);
  };
 
  // Search for course by course code
  const handleCourseSearch = async () => {
    setCourseValidation(false);
    if (!newCourseCode.trim()) {
        setCourseValidation(true);
      setCourseValidationError('Please enter a Course Code');
      return;
    }
 
    const isCoursePresent = foundCourseCodes.find(code => code === newCourseCode);
    if(isCoursePresent){
        setCourseValidation(true);
        setCourseValidationError("Course already assigned for the given adhoc id. Please make the modifications.");
        return;
    }
 
    setIsSearchingCourse(true);
    setValidationError('');
   
    try {
      // Mock API call - replace with actual API
      const response = await fetch(`https://project.globalknowledgetech.com:1100/course/getCourse/${newCourseCode}`);
      const data = await response.json();
     
      if (response.ok) {
        setCourseSearchResult(data.course);
        // Initialize empty weeks array
        const weeks = Array.from({ length: data.course.week }, (_, index) => ({
          noOfWeek: index+1,
          startDate: '',
          endDate: ''
        }));
        setNewCourseWeeks(weeks);
      } else {
        setCourseValidationError("Course not found for the given course code");
        setCourseValidation(true);
        setCourseSearchResult(null);
        setNewCourseWeeks([]);
      }
    } catch (error) {
    }
   
    setIsSearchingCourse(false);
  };
 
  // Handle week data changes for new course
  const handleWeekChange = (weekIndex, field, value) => {
    const updatedWeeks = [...newCourseWeeks];
    updatedWeeks[weekIndex][field] = value;
    setNewCourseWeeks(updatedWeeks);
  };
 
  // Handle editing existing week data
  const toggleEditWeek = (courseIndex, weekIndex) => {
    const key = `${courseIndex}-${weekIndex}`;
    setEditingWeeks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
 
  // Handle saving edited week data
  const handleSaveWeek = (courseIndex, weekIndex, field, value) => {
    const updatedResults = { ...searchResults };
    updatedResults.courses[courseIndex].weeks[weekIndex][field] = value;
    setSearchResults(updatedResults);
  };
 
 
  const handleUpdateBatch = async(course) =>{
       
        const json = {
            "adhocId" : adhocId,
            "courses" : [course]
        }
        try{
 
            const response = await fetch('https://project.globalknowledgetech.com:1100/course/updateBatchCourseWeeks',{
                method : "POST",
                headers : {
                    "Content-Type" : "application/json"
                },
                body : JSON.stringify(json)
            })
            const res = await response.json();
            if(response.ok){
                alert("Batch updated successfully");
            }
        }
        catch(err){
            console.log(err);
        }
 
  }
 
  // Add new course to Adhoc ID
//   const handleAddCourse = async () => {
//     if (!courseSearchResult || newCourseWeeks.some(week =>  !week.startDate || !week.endDate)) {
//       setValidationError('Please fill all week details');
//       return;
//     }
 
//     try {
//       // Mock API call to add course
//       const newCourse = {
//         "adhocId" : adhocId,
//         "roleId" : localStorage.getItem("GKTRole"),
//         courseCode: courseSearchResult.courseCode,
//         week: courseSearchResult.week,
//         "courses":[
//             {
//                 courseCode : courseSearchResult.courseCode,
//                 weeks: newCourseWeeks
//             }
//         ]
       
//       };
//     console.group(newCourse)
//       // Add to existing results
//       if (searchResults) {
//         setSearchResults(prev => ({
//           ...prev,
//           courses: [...prev.courses, newCourse]
//         }));
//         console.log(setSearchResults)
//       }
 
//       // Reset form
//       setShowAddCourse(false);
//       setNewCourseCode('');
//       setCourseSearchResult(null);
//       setNewCourseWeeks([]);
//       setValidationError('');
//     } catch (error) {
//       setValidationError('Failed to add course');
//     }
//   };
const handleAddCourse = async () => {
  if (
    !courseSearchResult ||
    newCourseWeeks.some((week) => !week.startDate || !week.endDate)
  ) {
    setValidationError('Please fill all week details');
    return;
  }
 
  try {
    const newCourse = {
      adhocId: adhocId,
      roleId: localStorage.getItem('GKTRole'),
      batchType : batchtype,
      trainer : trainerName,
      courses: [
        {
          courseCode: courseSearchResult.courseCode,
          weeks: newCourseWeeks,
        },
      ],
    };
 
    const response = await fetch(
      'https://project.globalknowledgetech.com:1100/course/createBatchCourseSetting',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCourse),
      }
    );
 
    if (response.ok) {
      // Add to existing results
      if (searchResults) {
        setSearchResults((prev) => ({
          ...prev,
          courses: [...prev.courses, newCourse],
        }));
      }
     
 
      // Reset form
      setShowAddCourse(false);
      setNewCourseCode('');
      setCourseSearchResult(null);
      setNewCourseWeeks([]);
      setValidationError('');
      setTrainerName("");
      setBatchType("");
      handleAdhocSearch();
    } else {
      const errorData = await response.json();
      console.error('API error response:', errorData);
      setValidationError('Failed to add course: ' + (errorData.message || 'Server error'));
    }
  } catch (error) {
    console.error('Fetch error:', error);
    setValidationError('Failed to add course');
  }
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
          <h2 className="text-2xl font-bold text-red-800 mb-2">Access Denied</h2>
          <p className="text-red-600">You don&apos;t have permission to access this page</p>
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
              <Image
                src={gktImageSrc}
                className='w-24 cursor-pointer'
                alt='Global Knowledge Technologies'
                onClick={handleImageClick}
              />
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-[#0056D2] to-[#0042A3] rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-black font-medium text-sm">Welcome, {adminName}</span>
              </div>
              <button
                onClick={handleLogout}
                className='group relative flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-2 py-2 rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 cursor-pointer border border-transparent hover:border-white/20 backdrop-blur-sm'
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
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-1">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Search className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-sm sm:text-sm font-bold text-black">Adhoc Course Management</h1>
          </div>
          <p className="text-xs text-black/70 ml-11">Search and manage courses by Adhoc ID</p>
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
 
        {/* Search Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 sm:p-8 mb-6">
          <div className="flex items-center space-x-2 mb-6">
            <Search className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-semibold text-black">Search by Adhoc ID</h2>
          </div>
 
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                value={adhocId}
                onChange={(e) => {
                  setAdhocId(e.target.value);
                  setValidationError('');
                }}
                className="w-full px-4 py-3 bg-white/70 backdrop-blur-sm border border-blue-200/50 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50"
                placeholder="Enter Adhoc ID"
              />
            </div>
            <button
           
              onClick={handleAdhocSearch}
              disabled={isSearching}
              className="px-6 py-3 cursor-pointer bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white rounded-xl font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
            {showAddCourseButton && (
            <button
           
                onClick={() => setShowAddCourse(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course</span>
              </button>
            )}
          </div>
        </div>
 
        {/* Search Results */}
        {searchResults && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-black">
                Courses for Adhoc ID: {searchResults.adhocId}
              </h3>
             
            </div>
 
            {searchResults.courses.map((course, courseIndex) => (
              <div key={courseIndex} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-black">Course Code: {course.courseCode}</h4>
                    <p className="text-sm text-black/70">Number of Weeks: {course?.weeks?.length}</p>
                  </div>
                  <button
              className="px-6 py-3 cursor-pointer bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white rounded-xl font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => handleUpdateBatch(course)}
              >
              Update
            </button>
                </div>
 
                {/* Weeks Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 rounded-lg">
                    <thead>
                      <tr className="bg-blue-500">
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-black">Week No</th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-black">URL</th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-black">Start Date</th>
                        <th className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-black">End Date</th>
                        <th className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-black">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {course?.weeks?.map((week, weekIndex) => {
                        const editKey = `${courseIndex}-${weekIndex}`;
                        const isEditing = editingWeeks[editKey];
                       
                        return (
                          <tr key={weekIndex} className="hover:bg-gray-50">
                            <td className="border border-gray-300 px-4 py-2 text-sm text-black">{week.noOfWeek}</td>
                            <td className="border border-gray-300 px-4 py-2 text-sm">
            <div className="group flex items-center justify-between gap-2 w-full">
              <a
                href={`https://project.globalknowledgetech.com/Assessment/${week.URL}`}
                target="_blank"    
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline text-sm break-all"
              >
                https://project.globalknowledgetech.com/Assessment/{week.URL}
              </a>
 
              <button
                onClick={() => handleCopy(`https://project.globalknowledgetech.com/Assessment/${week.URL}`, weekIndex)}
                className={`ml-3 flex cursor-pointer items-center gap-1 text-sm transition-opacity duration-200 opacity-0 group-hover:opacity-100`}
              >
                {copiedIndex === weekIndex ? (
                  <>
                    <Check size={16} className="text-green-600" />
                    <span className="text-green-600">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} className="text-gray-500" />
                    <span className="text-gray-600">Copy</span>
                  </>
                )}
              </button>
            </div>
          </td>
 
                            <td className="border border-gray-300 px-4 py-2 text-sm">
                              {isEditing ? (
                                <input
                                  type="date"
                                  defaultValue={new Date(week.startDate).toISOString().split("T")[0]}
                                  onBlur={(e) => handleSaveWeek(courseIndex, weekIndex, 'startDate', e.target.value)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm text-black"
                                />
                              ) : (
                                <span className="text-black">{new Date(week.startDate).toISOString().split("T")[0]}</span>
                              )}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-sm">
                              {isEditing ? (
                                <input
                                  type="date"
                                  defaultValue={new Date(week.endDate).toISOString().split("T")[0]}
                                  min={week.startDate}
                                  onBlur={(e) => handleSaveWeek(courseIndex, weekIndex, 'endDate', e.target.value)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm text-black"
                                />
                              ) : (
                                <span className="text-black">{new Date(week.endDate).toISOString().split("T")[0]}</span>
                              )}
                            </td>
                            <td className="border border-gray-300 px-4  py-2 text-center">
                              <button
                                onClick={() => toggleEditWeek(courseIndex, weekIndex)}
                                className="text-blue-600 cursor-pointer hover:text-blue-800 transition-colors"
                              >
                                {isEditing ? <Check className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
 
        {/* Add Course Modal */}
        {showAddCourse && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-black">Add New Course</h3>
                  <button
                    onClick={() => {
                      setShowAddCourse(false);
                      setNewCourseCode('');
                      setCourseSearchResult(null);
                      setNewCourseWeeks([]);
                      setValidationError('');
                      setCourseValidation(false);
                      setCourseValidationError("");          
                      setTrainerName("");
                      setBatchType("");
                    }}
                    className="text-gray-500 cursor-pointer hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
 
              <div className="p-6">
                {/* Course Code Search */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-black mb-2">Course Code</label>
                  <div className="flex gap-4">
                    <input
                      value={newCourseCode}
                      onChange={(e) => {
                        setNewCourseCode(e.target.value);
                        setValidationError('');
                      }}
                      className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 text-sm text-black placeholder-black/50"
                      placeholder="Enter Course Code"
                    />
                    <button
                      onClick={handleCourseSearch}
                      disabled={isSearchingCourse}
                      className="px-6 py-3 cursor-pointer bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white rounded-xl font-medium text-sm transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSearchingCourse ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                </div>
                {/* Validation Error Alert */}
                {courseValidation && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                    <div className="flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <p className="text-sm text-red-700 font-medium">{courseValidationError}</p>
                    </div>
                </div>
                )}
 
                {/* Course Details and Week Entry */}
                {courseSearchResult && (
                  <div className="space-y-8">
  {/* Course Info Notify */}
  <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-2">
    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-200 text-green-700 font-bold">✔</span>
    <p className="text-sm text-green-700">
      Course found: <strong className="font-medium">{courseSearchResult.courseCode}</strong>
      <span className="ml-1 text-green-600">({courseSearchResult.week} weeks)</span>
    </p>
  </div>

  {/* Inputs: Trainer Name & Batch Type */}
  <div className="flex flex-col md:flex-row md:space-x-6 w-full gap-4">
    {/* Trainer Name */}
    <div className="flex-1">
      <label className="block text-sm font-semibold text-gray-900 mb-2">
        Trainer Name
      </label>
      <input
        type="text"
        value={trainerName}
        onChange={e => setTrainerName(e.target.value)}
        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 text-sm text-gray-900 placeholder-gray-400"
        placeholder="Enter trainer name"
      />
    </div>
    {/* Batch Type */}
    <div className="flex-1">
      <label className="block text-sm font-semibold text-gray-900 mb-2">
        Batch Type
      </label>
      <select
        value={batchtype}
        onChange={e => setBatchType(e.target.value)}
        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-300 text-sm text-gray-900"
      >
        <option value="" disabled>
          Please select a value
        </option>
        <option value="Corporate">Corporate</option>
        <option value="Academic">Academic</option>
      </select>
    </div>
  </div>

  {/* Week Details */}
  <div>
    <h4 className="text-lg font-semibold text-gray-900 mb-4">Enter Week Details</h4>
    <div className="space-y-5">
      {newCourseWeeks.map((week, index) => (
        <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 border border-gray-200 rounded-xl shadow-sm">
          {/* Week No */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Week {week.noOfWeek}
            </label>
            <input
              type="text"
              disabled
              value={`Week ${week.noOfWeek}`}
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-700"
              readOnly
            />
          </div>
          {/* Start Date */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={week.startDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={e => handleWeekChange(index, 'startDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400 transition-all"
            />
          </div>
          {/* End Date */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={week.endDate}
              min={week.startDate}
              onChange={e => handleWeekChange(index, 'endDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-400 transition-all"
            />
          </div>
        </div>
      ))}
    </div>
  </div>

  {/* Buttons */}
  <div className="flex flex-wrap justify-end gap-4 pt-4">
    <button
      onClick={() => {
        setShowAddCourse(false);
        setNewCourseCode('');
        setCourseSearchResult(null);
        setNewCourseWeeks([]);
        setCourseValidationError('');
        setCourseValidation(false);
        setTrainerName("");
        setBatchType("");
      }}
      className="px-6 py-3 border border-gray-300 text-gray-700 bg-white rounded-xl font-medium text-sm hover:bg-gray-100 transition"
    >
      Cancel
    </button>
    <button
      onClick={handleAddCourse}
      className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-semibold text-sm shadow-sm transition transform hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-green-500/30"
    >
      Add Course
    </button>
  </div>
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
 
export default AdhocCourseManagementPage;
 