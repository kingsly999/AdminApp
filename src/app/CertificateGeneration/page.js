"use client"
import React, { useState, useRef, useEffect } from 'react';
import { Download, Check, Loader2, FileText, Calendar, MapPin, BookOpen, ExternalLink, CheckCircle, Circle, AlertCircle, Type, Hash, Upload, Award, Users, Settings, ChevronRight, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import gkt from "../../../public/gkt.png";
import Image from 'next/image';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const CertificateGenerator = () => {
  // Add role validation states
  const [isValidatingRole, setIsValidatingRole] = useState(true);
  const [isValidRole, setIsValidRole] = useState(false);
  
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [userData, setUserData] = useState([]);
  const [templateFields, setTemplateFields] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [templateBackground, setTemplateBackground] = useState('');
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isLoadingBackground, setIsLoadingBackground] = useState(false);
  const [courseFormatData, setCourseFormatData] = useState(null);
  const [isLoadingCourseFormat, setIsLoadingCourseFormat] = useState(false);
  const [dynamicFields, setDynamicFields] = useState([]);
  const [isTemplateBackgroundLoaded, setIsTemplateBackgroundLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signatureOptions, setSignatureOptions] = useState([]);
const [isLoadingSignatures, setIsLoadingSignatures] = useState(false);
  
  const fileInputRef = useRef(null);
  const baseurl = "https://project.globalknowledgetech.com:1100";
  const router = useRouter();

 const [adminName, setAdminName] = useState('');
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

  // Update existing useEffect to only fetch templates if role is valid
  useEffect(() => {
    if (isValidRole && !isValidatingRole) {
      fetchAvailableTemplates();
    }
  }, [isValidRole, isValidatingRole]);

  // Helper function to get icon based on field name
  const getFieldIcon = (fieldName) => {
    const name = fieldName.toLowerCase();
    if (name.includes('course')) return BookOpen;
    if (name.includes('date')) return Calendar;
    if (name.includes('location') || name.includes('place')) return MapPin;
    if (name.includes('name')) return Type;
    return Hash;
  };

  // Helper function to determine field type
  const getFieldType = (fieldName, apiType) => {
    const name = fieldName.toLowerCase();
    if (name.includes('date') || apiType === 'date') return 'date';
    if (name.includes('email')) return 'email';
    if (name.includes('number') || name.includes('phone')) return 'tel';
    return 'text';
  };

  // Helper function to get display name (remove asterisks and underscores, format properly)
  const getDisplayName = (fieldName) => {
    return fieldName
      .replace(/\*/g, '') // Remove asterisks
      .replace(/_/g, ' ') // Replace underscores with spaces
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Capitalize each word
      .join(' ');
  };

  const convertApiResponseToFields = (apiResponse) => {
  if (!apiResponse || !apiResponse.fields || !Array.isArray(apiResponse.fields)) {
    return [];
  }

  return apiResponse.fields.map((field, index) => ({
    key: field.name.toLowerCase().replace(/\s+/g, '_').replace(/\*/g, ''),
    originalName: field.name,
    label: getDisplayName(field.name),
    icon: getFieldIcon(field.name),
    required: field.name.includes('sign_1') || !field.name.includes('sign_2'), // sign_1 is mandatory, sign_2 is not
    type: getFieldType(field.name, field.type),
    fieldType: field.type, // Keep original type for dropdown detection
    options: field.options || [], // For logo_pos and qr_pos
    defaultValue: field.value || ''
  }));
};


const fetchSignatures = async () => {
  setIsLoadingSignatures(true);
  try {
    const response = await fetch(`${baseurl}/utilities/getValues/SIGN`);
    const data = await response.json();
    if (data.message && data.data) {
      setSignatureOptions(data.data);
    } else {
      setSignatureOptions([]);
    }
  } catch (error) {
    console.error('Error fetching signatures:', error);
    setSignatureOptions([]);
  } finally {
    setIsLoadingSignatures(false);
  }
};

  const fetchAvailableTemplates = async () => {
    setIsLoadingTemplates(true);
    try {
      // Get role from localStorage and determine util_code_desc
      const gktRole = localStorage.getItem('GKTRole');
      let util_code_desc = '';
      
      if (gktRole === '1') {
        util_code_desc = 'Admin';
      } else if (gktRole === '2') {
        util_code_desc = 'DlvOps';
      }

      const response = await fetch(`${baseurl}/utilities/getDesigns/${util_code_desc}`);
      const data = await response.json();
      if (data.message && data.data) {
        setAvailableTemplates(data.data);
        console.log(data.data);
      } else {
        console.error('Invalid response format:', data);
        setAvailableTemplates([]);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setAvailableTemplates([]);
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const fetchTemplateBackground = async (templateValueDesc) => {
    setIsLoadingBackground(true);
    try {
      const response = await fetch(`${baseurl}/pdf/file/${templateValueDesc}`);
      if (response.ok) {
        const blob = await response.blob();
        const backgroundUrl = URL.createObjectURL(blob);
        setTemplateBackground(backgroundUrl);
        setIsTemplateBackgroundLoaded(true);
      } else {
        setTemplateBackground('');
        setIsTemplateBackgroundLoaded(false);
      }
    } catch (error) {
      setTemplateBackground('');
      setIsTemplateBackgroundLoaded(false);
    } finally {
      setIsLoadingBackground(false);
    }
  };


const fetchCourseFormat = async (templateValueDesc) => {
  setIsLoadingCourseFormat(true);
  try {
    const response = await fetch(`${baseurl}/certificate/cert-format/${templateValueDesc}`);
    if (response.ok) {
      const data = await response.json();
      setCourseFormatData(data);

      // Check if we need to fetch signatures
      const hasSignFields = data.fields?.some(field => 
        field.type === 'sigsn dropdown' || field.type === 'sign dropdown'
      );
      
      if (hasSignFields) {
        await fetchSignatures();
      }

      const fields = convertApiResponseToFields(data);
      setDynamicFields(fields);
      setTemplateFields({});

      console.log('Course format data:', data);
      console.log('Dynamic fields:', fields);
    } else {
      console.error('Error fetching course format:', response.statusText);
      setCourseFormatData(null);
      setDynamicFields([]);
    }
  } catch (error) {
    console.error('Error fetching course format:', error);
    setCourseFormatData(null);
    setDynamicFields([]);
  } finally {
    setIsLoadingCourseFormat(false);
  }
};

  const handleTemplateChange = (templateValueDesc) => {
    setSelectedTemplate(templateValueDesc);
    setTemplateFields({});
    setCourseFormatData(null);
    setDynamicFields([]);

    // Clear previous background
    if (templateBackground) {
      URL.revokeObjectURL(templateBackground);
      setTemplateBackground('');
    }

    // Fetch new data if template is selected
    if (templateValueDesc) {
      fetchTemplateBackground(templateValueDesc);
      fetchCourseFormat(templateValueDesc);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setUploadedFile(file);
        // Clear previous user data since we're now using real file
        setUserData([]);
      } else {
        alert('Please upload only Excel files (.xlsx or .xls)');
      }
    }
  };

 const handleFieldChange = (fieldKey, value) => {
  setTemplateFields(prev => {
    const newFields = {
      ...prev,
      [fieldKey]: value
    };
    
    // If sign_1 is changed, clear sign_2 if it has the same value
    if (fieldKey === 'sign_1' && prev.sign_2 === value) {
      newFields.sign_2 = '';
    }
    
    return newFields;
  });
};

  const isFormValid = () => {
    if (!selectedTemplate || !uploadedFile) return false;
    return dynamicFields.every(field =>
      field.required ? templateFields[field.key]?.trim() : true
    );
  };

  // Updated handleSubmit function with download integration
  const handleSubmit = async () => {
    if (!isFormValid()) return;
    if (confirm('Are you sure you want to generate certificates for all users?')) {
      setIsGenerating(true);
      try {
        // Create FormData to send file as binary along with other fields
        const formData = new FormData();
        // Add the file
        formData.append('userNameFile', uploadedFile);
        // Add template selection
        formData.append('cert_design', selectedTemplate);
        // Add all template fields using original field names (with asterisks)
        Object.entries(templateFields).forEach(([key, value]) => {
          // Find the original field name with asterisks
          const field = dynamicFields.find(f => f.key === key);
          const payloadKey = field ? field.originalName : key;
          formData.append(payloadKey, value);
        });
        // Make API call to submit data
        const response = await fetch(`${baseurl}/certificateDetails/submitData`, {
          method: 'POST',
          body: formData,
        });
        if (response.ok) {
          const result = await response.json();
          // Call download certificate function after successful submission
          if (result.templateId) {
            await downloadCertificate(result.templateId);
          } else {
            // If templateId is not in result, use selectedTemplate as fallback
            await downloadCertificate(selectedTemplate);
          }
        
         
        } else {
          const errorData = await response.json();
          console.error('Error response:', errorData);
          alert('Error generating certificates. Please try again.');
        }
      } catch (error) {
        console.error('Error submitting data:', error);
        alert('Error generating certificates. Please check your connection and try again.');
      } finally {
        setIsGenerating(false);
      }
    }
  };

const downloadCertificate = async (templateId) => {
  setIsSubmitting(true);
  try {
    const response = await fetch(`${baseurl}/certificate/gen/${templateId}`, {
      method: 'GET',
    });           
    if (response.status === 200) {
      setIsSubmitting(false);
      // Get the blob from response
      const zipBlob = await response.blob();
      const zipUrl = URL.createObjectURL(zipBlob);
      // Create download link for ZIP file
      const link = document.createElement("a");
      link.href = zipUrl;
      link.setAttribute("download", `Certificate_${templateId}.zip`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      // Clean up the object URL
      URL.revokeObjectURL(zipUrl);
      // ADD THESE LINES HERE - Show success toast and reset form
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
      // Reset form
      setSelectedTemplate('');
      setUploadedFile(null);
      setUserData([]);
      setTemplateFields({});
      setCourseFormatData(null);
      setDynamicFields([]);
      setIsTemplateBackgroundLoaded(false);
      if (templateBackground) {
        URL.revokeObjectURL(templateBackground);
        setTemplateBackground('');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setIsSubmitting(false);
      alert("Failed to download the certificate.");
    }
  } catch (error) {
    console.error("Error downloading certificate:", error);
    setIsSubmitting(false);
    alert("Error downloading certificate.");
  }
};

  const handleSampleDownload = () => {
    const sampleData = [
      { name: "Username1", email: "usernmae1@example.com" },
    ];
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, 'sampleuser.xlsx');
  };

  const handlelogout = () => {
    localStorage.clear("");
    router.push("/");
  }

  // Cleanup background URL on unmount
  useEffect(() => {
    return () => {
      if (templateBackground) {
        URL.revokeObjectURL(templateBackground);
      }
    };
  }, [templateBackground]);

  const Toast = ({ show, message }) => (
    <div className={`fixed top-6 right-6 z-50 transition-all duration-500 transform ${show ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'
      }`}>
      <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="font-semibold text-sm">{message}</p>
            <p className="text-xs opacity-90">Your certificates are ready!</p>
          </div>
        </div>
      </div>
    </div>
  );

  const getSelectedTemplateConfig = () => {
    const selectedTemplateData = availableTemplates.find(template => template.value_dsc === selectedTemplate);
    return selectedTemplateData || null;
  };

  const getCompletionStatus = () => {
    const requiredFields = dynamicFields.filter(field => field.required);
    const completedRequired = requiredFields.filter(field => templateFields[field.key]?.trim()).length;
    const totalRequired = requiredFields.length;
    return {
      templateSelected: isTemplateBackgroundLoaded,
      fileUploaded: !!uploadedFile,
      fieldsCompleted: completedRequired,
      totalFields: totalRequired,
      allCompleted:
        isTemplateBackgroundLoaded &&
        !!uploadedFile &&
        completedRequired === totalRequired
    };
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
   const handleImageClick = ()=>{
    router.push("/Home");
  }

  const status = getCompletionStatus();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      <Toast show={showToast} message="Certificates generated successfully!" />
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
      <main className="relative flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Panel - Configuration */}
          <div className="xl:col-span-1">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
              <div className="bg-[#0056D2] px-6 py-4">
                <div className="flex items-center space-x-3">
                  <Settings className="w-5 h-5 text-white" />
                  <h2 className="text-lg font-semibold text-white">Configuration</h2>
                </div>
              </div>
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Template Selection */}
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Select Template</span>
                      <span className="text-red-500">*</span>
                    </div>
                  </label>
                  {isLoadingTemplates ? (
                    <div className="flex items-center justify-center py-8 bg-gray-50 rounded-xl">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                      <span className="ml-3 text-sm text-gray-600">Loading templates...</span>
                    </div>
                  ) : (
                    <div className="relative">
                      <select
                        value={selectedTemplate}
                        onChange={(e) => handleTemplateChange(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white transition-all duration-200 hover:border-gray-300 appearance-none cursor-pointer"
                      >
                        <option disabled value="">Choose a template...</option>
                        {availableTemplates.map((template) => (
                          <option key={template.value_dsc} value={template.value_dsc}>
                            {template.value}
                          </option>
                        ))}
                      </select>
                      <ChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  )}
                </div>
                {/* File Upload */}
                <div className="group">
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    <div className="flex items-center space-x-2">
                      <Upload className="w-4 h-4 text-blue-600" />
                      <span>Upload User Data</span>
                      <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-blue-200 rounded-xl p-6 text-center hover:border-blue-300 transition-all duration-200 bg-gradient-to-br from-blue-50 to-indigo-50 cursor-pointer group-hover:from-blue-100 group-hover:to-indigo-100"
                    >
                      <div className="flex flex-col items-center space-y-3">
                        <div className="w-7 h-7 bg-blue-100 rounded-md flex items-center justify-center">
                          <Upload className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-700 mb-1">
                            Drop your Excel file here or click to browse
                          </p>
                          <p className="text-xs text-gray-500">Excel files only (.xlsx, .xls)</p>
                        </div>
                      </div>
                    </div>
                    {/* Sample Download Button */}
                    <div className="mt-3 flex justify-center">
                      <button
                        onClick={handleSampleDownload}
                        className="flex cursor-pointer items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors group"
                      >
                          <Download className="w-4 h-4 group-hover:animate-bounce" />
                        <span>Download Sample Template</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                    {/* File Selected Indicator */}
                    {uploadedFile && (
                      <div className="mt-3 flex items-center space-x-3 text-sm text-green-700 bg-green-50 p-3 rounded-xl border border-green-200">
                        <CheckCircle className="w-5 h-5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{uploadedFile.name}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {/* Dynamic Template Fields */}
                {selectedTemplate && isLoadingCourseFormat && (
                  <div className="flex items-center justify-center py-8 bg-gray-50 rounded-xl">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                    <span className="ml-3 text-sm text-gray-600">Loading certificate fields...</span>
                  </div>
                )}
                {selectedTemplate && dynamicFields.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 pb-3 border-b border-gray-200">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-gray-800">Certificate Details</h3>
                    </div>
                  {dynamicFields.map((field) => {
  const IconComponent = field.icon;
  const isCompleted = templateFields[field.key]?.trim();
  
  // Check if it's a dropdown field
  const isDropdown = field.fieldType === 'dropdown' || 
                    field.fieldType === 'select' ||
                    field.fieldType === 'sigsn dropdown' ||
                    field.fieldType === 'sign dropdown';
  
  // Get available options for sign_2 (exclude selected sign_1)
  const getAvailableSignOptions = () => {
    if (field.key === 'sign_2') {
      const selectedSign1 = templateFields['sign_1'];
      return signatureOptions.filter(option => option.value_dsc !== selectedSign1);
    }
    return signatureOptions;
  };
  
  return (
    <div key={field.key} className="group">
      <label className="flex items-center justify-between text-sm font-medium text-gray-700 mb-2">
        <div className="flex items-center space-x-2">
          <IconComponent className="w-4 h-4 text-blue-600" />
          <span>{field.label}</span>
          {field.required && <span className="text-red-500">*</span>}
        </div>
        {isCompleted && (
          <CheckCircle className="w-4 h-4 text-green-500 animate-pulse" />
        )}
      </label>
      
      {isDropdown ? (
        <div className="relative">
          <select
            value={templateFields[field.key] || ''}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 bg-white transition-all duration-200 hover:border-gray-300 appearance-none cursor-pointer"
          >
            <option value="">Choose {field.label.toLowerCase()}...</option>
            {/* For logo_pos and qr_pos - use field.options */}
            {(field.key === 'logo_pos' || field.key === 'qr_pos') && 
              field.options.map((option, index) => (
                <option key={index} value={option}>
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </option>
              ))
            }
            {/* For sign dropdowns - use signature options */}
            {(field.key === 'sign_1' || field.key === 'sign_2') && 
              (isLoadingSignatures ? (
                <option disabled>Loading signatures...</option>
              ) : (
                getAvailableSignOptions().map((option) => (
                  <option key={option.value_dsc} value={option.value_dsc}>
                    {option.value}
                  </option>
                ))
              ))
            }
          </select>
          <ChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      ) : (
        <input
          type={field.type}
          value={templateFields[field.key] || ''}
          onChange={(e) => handleFieldChange(field.key, e.target.value)}
          className={`w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 transition-all duration-200 hover:border-gray-300 bg-white ${field.type === 'date' ? 'cursor-pointer' : ''}`}
          placeholder={field.defaultValue || `Enter ${field.label.toLowerCase()}`}
        />
      )}
    </div>
  );
})}
                  </div>
                )}
                {/* No fields message */}
                {selectedTemplate && dynamicFields.length === 0 && !isLoadingCourseFormat && (
                  <div className="text-center py-12 bg-gray-50 rounded-xl">
                    <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-sm font-medium text-gray-600 mb-2">No fields available</p>
                    <p className="text-xs text-gray-500">Please select a different template</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Right Panel - Preview and Status */}
          <div className="xl:col-span-2">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 overflow-hidden h-full">
              <div className="bg-[#0056D2] px-6 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <Award className="w-5 h-5 text-white" />
                    <h3 className="text-lg font-semibold text-white">Preview & Status</h3>
                  </div>
                  {selectedTemplate && (
                    <span className="text-sm text-white bg-white/40 px-3 py-1 rounded-full backdrop-blur-sm">
                      {getSelectedTemplateConfig()?.value || selectedTemplate}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-1 flex flex-col lg:flex-row max-h-[65vh] overflow-auto">
                {/* Template Preview */}
                <div className="flex-1 lg:flex-none lg:w-3/5 min-h-64 lg:min-h-0">
                  <div className="p-6 h-full">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl h-full flex items-center justify-center border-2 border-gray-200 relative overflow-hidden">
                      {isLoadingBackground ? (
                        <div className="flex flex-col items-center justify-center">
                          <div className="relative">
                            <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
                            <div className="absolute inset-0 w-12 h-12 border-2 border-blue-200 rounded-full animate-ping"></div>
                          </div>
                          <p className="text-sm text-gray-600 mt-4 font-medium">Loading preview...</p>
                        </div>
                      ) : templateBackground ? (
                        <div className="max-w-full max-h-full p-4 transition-all duration-300">
                          <Image
                            src={templateBackground}
                            alt="Template Background"
                            width={600}
                            height={400}
                            className="max-w-full max-h-full object-contain rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300"
                          />
                        </div>
                      ) : selectedTemplate ? (
                        <div className="text-center">
                          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertCircle className="w-8 h-8 text-red-500" />
                          </div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Unable to load preview</p>
                          <p className="text-xs text-gray-500">Please try selecting the template again</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText className="w-8 h-8 text-blue-500" />
                          </div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Select a template</p>
                          <p className="text-xs text-gray-500">Choose from available templates to see preview</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {/* Status Panel */}
                <div className="border-t lg:border-t-0 lg:border-l border-gray-200 lg:w-2/5 bg-gradient-to-br from-gray-50 to-white">
                  <div className="p-6 h-full flex flex-col">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-blue-600" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-800">Progress</h4>
                    </div>
                    <div className="space-y-2 flex-1">
                      {/* Template Status */}
                     <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isTemplateBackgroundLoaded ? 'bg-green-100' : 'bg-gray-100'}`}>
    {isTemplateBackgroundLoaded ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <Circle className="w-5 h-5 text-gray-400" />
    )}
  </div>
  <div className="flex-1">
    <div className={`text-sm font-medium ${isTemplateBackgroundLoaded ? 'text-green-700' : 'text-gray-500'}`}>
      Template Selected
    </div>
  </div>
</div>
                      {/* File Status */}
                      <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.fileUploaded ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                          {status.fileUploaded ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${status.fileUploaded ? 'text-green-700' : 'text-gray-500'
                            }`}>
                            File Uploaded
                          </div>
                        </div>
                      </div>
                      {/* Fields Status */}
                      <div className="flex items-center space-x-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.fieldsCompleted === status.totalFields && status.totalFields > 0 ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                          {status.fieldsCompleted === status.totalFields && status.totalFields > 0 ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`text-sm font-medium ${status.fieldsCompleted === status.totalFields && status.totalFields > 0 ? 'text-green-700' : 'text-gray-500'
                            }`}>
                            Required Fields
                          </div>
                          <div className="text-xs text-gray-500">
                            {status.fieldsCompleted} of {status.totalFields} completed
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Generate Button */}
                    <div className="mt-4">
                      <button
                        onClick={handleSubmit}
                        disabled={!status.allCompleted || isGenerating}
                        className={`w-full py-4 px-4 rounded-xl font-semibold text-xs transition-all duration-300 transform ${status.allCompleted && !isGenerating
                            ? 'bg-[#0056D2] hover:from-blue-700 hover:bg-blue-800 text-white  hover:-translate-y-1 cursor-pointer'
                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          }`}
                      >
                        {isGenerating ? (
                          <div className="flex items-center justify-center space-x-3">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Generating Certificates...</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center space-x-3">
                            <Download className="w-4 h-4" />
                            <span>Generate Certificates</span>
                           
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CertificateGenerator;