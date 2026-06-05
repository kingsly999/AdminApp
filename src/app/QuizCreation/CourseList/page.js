'use client';
import { useState, useEffect, useRef } from 'react';
import gktImageSrc from "../../../../public/gkt.png";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { RefreshCw, BookOpen, Clock, Award, Hash, Calendar } from 'lucide-react';

const CreateCoursePage = () => {

  const [adminName, setAdminName] = useState('Admin');
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch courses data
  const fetchCourses = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://project.globalknowledgetech.com:1100/course/getAllCourse');
      const data = await response.json();

      if (response.ok) {
        setCourses(data.courses || []);
      } else {
        setError('Failed to fetch courses data');
      }
    } catch (err) {
      setError('Error connecting to the server');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchCourses();
  }, []);

  // Format duration to readable format (assuming it's in seconds)
  const formatDuration = (duration) => {
    if (!duration) return 'N/A';
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Handle empty or null values
  const formatValue = (value) => {
    return value || 'N/A';
  };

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


  const handleImageClick = () => {
    router.push("/Home")
  };
  const handlelogout = () => {
    localStorage.clear('');
    router.push("/");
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center space-x-3">
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading courses...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-5 h-5 text-red-400">⚠</div>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Courses Table */}
        {!loading && !error && courses.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Table Stats */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    All Courses
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Total {courses.length} courses available
                  </p>
                </div>
                <div className="mt-3 sm:mt-0 flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    Active Courses
                  </span>
                </div>
              </div>
            </div>

            {/* Responsive Table Container */}
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* Table Header with Blur Effect */}
                <thead className="relative">
                  <tr className="bg-blue-500 text-white">

                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider backdrop-blur-sm bg-white/10">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="w-4 h-4" />
                        <span>Course Code</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider backdrop-blur-sm bg-white/10">
                      Course Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider backdrop-blur-sm bg-white/10">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>Duration</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider backdrop-blur-sm bg-white/10">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>Weeks</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider backdrop-blur-sm bg-white/10">
                      <div className="flex items-center space-x-2">
                        <Award className="w-4 h-4" />
                        <span>Pass %</span>
                      </div>
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course, index) => (
                    <tr
                      key={course.id}
                      className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                        }`}
                    >

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatValue(course.courseCode)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs">
                          <div className="truncate" title={formatValue(course.courseName)}>
                            {formatValue(course.courseName)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900">
                            {formatDuration(course.duration)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-purple-600 text-sm font-medium">
                              {course.week || 0}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${course.pass_percent >= 80
                              ? 'bg-green-100 text-green-800'
                              : course.pass_percent >= 60
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                            {course.pass_percent || 0}%
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm text-gray-500">
                <div>
                  Showing {courses.length} courses
                </div>
                <div className="mt-2 sm:mt-0">
                  Last updated: {new Date().toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && courses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
            <p className="mt-1 text-sm text-gray-500">
              No courses are available at the moment.
            </p>
            <div className="mt-6">
              <button
                onClick={fetchCourses}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Data
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default CreateCoursePage;
