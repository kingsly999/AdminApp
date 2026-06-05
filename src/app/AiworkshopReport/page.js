'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import gkt from "../../../public/gkt.png";
import Image from 'next/image';

import * as XLSX from 'xlsx-js-style';
import { Download, Calendar, FileText, ChevronLeft, ChevronRight ,Loader2} from 'lucide-react';

export default function DataFilterPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const router = useRouter();
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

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
        console.error('Error validating role:', error);
        router.push("/");
        return;
      } finally {
        setIsValidatingRole(false);
      }
    };

    validateRole();
  }, [router]);

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!startDate) {
    setError('Start date is required');
    return;
  }

  setError('');
  setLoading(true);
  setCurrentPage(1);
  setTableData([]); // Clear previous data

  try {
    const url = new URL('https://project.globalknowledgetech.com:1100/response/get-workshop-feedback');
    url.searchParams.append('from_date', startDate);
    if (endDate) {
      url.searchParams.append('to_date', endDate);
    }
    
    const response = await fetch(url.toString());
    
    // Check for error status codes
    if (response.status === 404) {
      setTableData([]);
      setHasSubmitted(true);
      setError('No data found for the selected date range');
      return;
    }
    
    if (response.status === 400) {
      setTableData([]);
      setHasSubmitted(true);
      setError('Invalid request. Please check your date inputs');
      return;
    }
    
    if (response.status !== 200 && response.status !== 304) {
      throw new Error(`Failed to fetch data (Status: ${response.status})`);
    }
    
    const result = await response.json();
    
    // Add minimum 2 second delay for loading state
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (result.data && Array.isArray(result.data)) {
      if (result.data.length === 0) {
        setTableData([]);
        setHasSubmitted(true);
        setError('No data available for the selected date range');
      } else {
        setTableData(result.data);
        setHasSubmitted(true);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } else {
      throw new Error('Invalid response format');
    }
  } catch (err) {
    setTableData([]);
    setHasSubmitted(true);
    setError(err.message || 'An error occurred while fetching data');
  } finally {
    setLoading(false);
  }
};

 const handleDownloadExcel = () => {
    if (tableData.length === 0) {
      setError('No data to download');
      return;
    }

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    
    // Set column widths for better readability
    const columnWidths = Object.keys(tableData[0]).map(() => ({ wch: 20 }));
    worksheet['!cols'] = columnWidths;
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    
    const fileName = `AIWorkshop_Report_${startDate}${endDate ? `_to_${endDate}` : ''}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const handleImageClick = () => {
    router.push("/Home");
  }

  const handlelogout = () => {
    localStorage.clear("");
    router.push("/");
  }

  // Pagination calculations
  const totalPages = Math.ceil(tableData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const currentData = tableData.slice(startIndex, endIndex);

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-24 right-6 z-50 bg-white border-l-4 border-green-500 shadow-2xl rounded-xl p-4 animate-slide-in">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-xs text-gray-800 font-medium">Reports fetched successfully!</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="relative bg-white/90 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div>
                  <Image src={gkt} className='w-24 cursor-pointer' alt='Global Knowledge Technologies' onClick={handleImageClick}/>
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
                <span className="text-gray-700 font-medium text-xs">
                  Welcome, {adminName}
                </span>
              </div>
              <button
                className='group relative flex items-center space-x-2 bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-2 py-2 rounded-lg font-medium text-xs transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95 cursor-pointer border border-transparent hover:border-white/20 backdrop-blur-sm'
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-8 mb-8 border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-[#0056D2] rounded-lg">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-xs font-medium text-black">AI Workshop Report</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Start Date */}
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 text-xs text-gray-700 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200 hover:border-gray-300 cursor-pointer"
                    required
                  />
                </div>
              </div>

              {/* End Date */}
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate}
                    className="w-full pl-11 pr-4 py-3 text-xs text-gray-700 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0056D2] focus:border-transparent transition-all duration-200 hover:border-gray-300 cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cursor-pointer bg-gradient-to-r from-[#0056D2] to-[#0042A3] hover:from-[#0042A3] hover:to-[#003285] text-white px-6 py-3 rounded-xl font-semibold text-xs transition-all duration-300 transform hover:scale-105 hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none relative overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center">
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Loading...
                      </>
                    ) : (
                      'Generate Report'
                    )}
                  </span>
                  <div className="absolute inset-0 bg-white/20 transform scale-x-0 hover:scale-x-100 transition-transform origin-left duration-300"></div>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Table Section - Only shows after submission */}
        {hasSubmitted && tableData.length > 0 && (
          <div className="bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-8 border border-gray-100 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                  <FileText className="w-3 h-3 text-white" />
                </div>
                <h2 className="text-xs font-bold text-gray-800">Report</h2>
              </div>
              <button
                onClick={handleDownloadExcel}
                className="group flex  cursor-pointer items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-emerald-600 hover:to-green-700 text-white px-5 py-2.5 rounded-xl font-semibold text-xs transition-all duration-300 transform hover:scale-105 hover:shadow-xl active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-200">
                  <tr>
                    {Object.keys(tableData[0]).map((key) => (
                      <th
                        key={key}
                        className="px-6 py-4 text-left text-xs font-bold text-gray-800 uppercase tracking-wider whitespace-nowrap"
                      >
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-blue-50 transition-colors duration-150">
                      {Object.entries(row).map(([key, value], cellIdx) => {
                        let displayValue = value;
                        
                        // Convert timestamp fields to IST
                        if ((key.toLowerCase().includes('time') || key.toLowerCase().includes('date') || key.toLowerCase() === 'updatedat' || key.toLowerCase() === 'createdat') && value) {
                          try {
                            const date = new Date(value);
                            if (!isNaN(date.getTime())) {
                              displayValue = date.toLocaleString('en-IN', {
                                timeZone: 'Asia/Kolkata',
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                                hour12: true
                              });
                            }
                          } catch (e) {
                            // If conversion fails, keep original value
                          }
                        }
                        
                        return (
                          <td key={cellIdx} className="px-6 py-4 text-xs text-gray-900 whitespace-nowrap">
                            {displayValue !== null && displayValue !== undefined ? displayValue.toString() : '-'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-between px-2">
              <div className="flex items-center space-x-2 text-xs text-gray-600">
                <FileText className="w-4 h-4" />
                <span className="font-medium">
                  Total Records: <span className="text-[#0056D2] font-bold">{tableData.length}</span>
                  {" | "}
                  Showing {startIndex + 1} - {Math.min(endIndex, tableData.length)} of {tableData.length}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>

                <div className="flex items-center space-x-1">
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    if (
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => goToPage(pageNumber)}
                          className={`px-3 py-1 text-xs font-medium rounded-lg transition-all duration-200 ${
                            currentPage === pageNumber
                              ? 'bg-[#0056D2] text-white'
                              : 'border border-gray-300 hover:bg-gray-100 text-gray-700'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (
                      pageNumber === currentPage - 2 ||
                      pageNumber === currentPage + 2
                    ) {
                      return (
                        <span key={pageNumber} className="px-2 text-xs text-gray-500">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Empty State - Only shows after submission with no data */}
        {hasSubmitted && !loading && tableData.length === 0 && (
          <div className="bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-16 text-center border border-gray-100 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-6">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xs font-bold text-gray-800 mb-2">No Data Found</h3>
            <p className="text-xs text-gray-600">No data available for the selected date range. Try adjusting your filters.</p>
          </div>
        )}
      </main>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}