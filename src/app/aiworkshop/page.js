"use client"
import React, { useState } from 'react';
import { Download, AlertCircle, CheckCircle, Star } from 'lucide-react';
import Image from 'next/image';
import algo4hi from "../../../public/algo4hi.png";
const CertificateForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_number: '',
    session_rating: 5,
    session_feedback: ''
  });  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); 
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'session_rating' ? parseInt(value) : value
    }));
  };
  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    if (value.length <= 10) {
      setFormData(prev => ({
        ...prev,
        phone_number: value
      }));
    }
  };
  const handleStarRating = (rating) => {
    setFormData(prev => ({
      ...prev,
      session_rating: rating
    }));
  };
  const downloadPDF = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename || 'certificate.pdf';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };
  const clearForm = () => {
    setFormData({
      name: '',
      email: '',
      phone_number: '',
      session_rating: 5,
      session_feedback: ''
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setMessageType('');
    // Validate required fields - Fixed the feedback validation
    if (!formData.name || !formData.email || !formData.phone_number || !formData.session_feedback.trim()) {
      setMessage('Please fill in all required fields.');
      setMessageType('error');
      setIsLoading(false);
      return;
    }
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage('Please enter a valid email address.');
      setMessageType('error');
      setIsLoading(false);
      return;
    }
    // Validate phone number (basic validation)
    if (formData.phone_number.length < 10) {
      setMessage('Please enter a valid phone number.');
      setMessageType('error');
      setIsLoading(false);
      return;
    }    
    try {
      // Prepare payload
      const payload = {
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone_number,
        session_rating: formData.session_rating,
        session_feedback: formData.session_feedback
      };
      const response = await fetch('https://stu.globalknowledgetech.com:1100/certificateDetails/generateCert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const contentType = response.headers.get('content-type');        
        if (contentType && contentType.includes('application/pdf')) {
          // Handle PDF response
          const blob = await response.blob();
          downloadPDF(blob, `${formData.name}_certificate.pdf`);
          clearForm();
          setMessage('Certificate generated and downloaded successfully!');
          setMessageType('success');
          setTimeout(() => {
    setMessage('');
    setMessageType('');
  }, 5000);
        } else {
          // Handle JSON response (limit exceeded)
          const data = await response.json();
          if (data.success && data.message === "Already generated the certificate twice.") {
            setMessage('Certificate generation limit exceeded for this email address.');
            setMessageType('info');
          } else {
            setMessage(data.message || 'An error occurred while generating the certificate.');
            setMessageType('error');
          }
        }
      } else {
        setMessage('Failed to generate certificate. Please try again.');
        setMessageType('error');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage('Network error. Please check your connection and try again.');
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-5 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Form */}
        <div className="bg-white rounded-2xl shadow-xl p-4 md:p-4">
          {/* Logo and Header */}
         <div className="text-center mb-3">
  <div className="mb-2 flex justify-center">
    <Image src={algo4hi} className='w-24' alt='Algo4Hi' />
    <div className="hidden bg-indigo-600 text-white rounded-lg px-4 py-2 text-lg font-bold">
      LOGO
    </div>
  </div>
  <p className='text-black text-2xl font-bold'>AI Workshop</p>
  <p className="text-xs text-black font-medium">
    Claim Your Certificate of Participation
  </p>
</div>
          <div className="space-y-4">
            {/* Name Field */}
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-black/50 mb-1">
                Full Name <span className='text-[#FF0000]'>*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="text-[#000000] w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-50 text-xs"
                placeholder="Enter your full name"
                required
              />
            </div>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-black/50 mb-1">
                Email Address <span className='text-[#FF0000]'>*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="text-[#000000] w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-50 text-xs"
                placeholder="Enter your email address"
                required
              />
            </div>
            {/* Phone Number Field */}
            <div>
              <label htmlFor="phone_number" className="block text-xs font-medium text-black/50 mb-1">
                Phone Number <span className='text-[#FF0000]'>*</span>
              </label>
              <input
                type="tel"
                id="phone_number"
                name="phone_number"
                value={formData.phone_number}
                onChange={handlePhoneChange}
                className="text-[#000000] w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-50 text-xs"
                placeholder="Enter your phone number"
                maxLength="10"
                pattern="[0-9]*"
                inputMode="numeric"
                required
              />
            </div>
            {/* Session Rating Field - Star Rating */}
            <div>
              <label className="block text-xs font-medium text-black/50 mb-2">
                Session Rating <span className='text-[#FF0000]'>*</span>
              </label>
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleStarRating(star)}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      star <= formData.session_rating
                        ? 'text-[#FFD700] hover:text-yellow-500'
                        : 'text-gray-300 hover:text-gray-400'
                    }`}
                  >
                    <Star
                      className="h-5 w-5"
                      fill={star <= formData.session_rating ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs text-black/30">
                  ({formData.session_rating}/5)
                </span>
              </div>
            </div>
            {/* Session Feedback Field - Now Mandatory */}
            <div>
              <label htmlFor="session_feedback" className="block text-xs font-medium text-black/50 mb-1">
                Session Feedback <span className='text-[#FF0000]'>*</span>
              </label>
              <textarea
                id="session_feedback"
                name="session_feedback"
                value={formData.session_feedback}
                onChange={handleInputChange}
                rows={3}
                required
                className="text-[#000000] w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-50 resize-none text-xs"
                placeholder="Share your feedback about the session (required)"
              />
            </div>
            {/* Message Display */}
            {message && (
              <div className={` mt-1 p-3 rounded-lg flex items-center space-x-2 ${
                messageType === 'success' ? 'bg-[#90EE90] text-black' :
                messageType === 'error' ? 'bg-[#FFCCCB] text-[#6a]' :
                'bg-blue-100 text-blue-800'
              }`}>
                {messageType === 'success' && <CheckCircle className="h-4 w-4 flex-shrink-0" />}
                {messageType === 'error' && <AlertCircle className="h-4 w-4 flex-shrink-0" />}
                {messageType === 'info' && <AlertCircle className="h-4 w-4 flex-shrink-0" />}
                <span className="text-xs text-black/50">{message}</span>
              </div>
            )}
            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="cursor-pointer w-full bg-[#4b0082] hover:bg-[#6a1b9a] disabled:bg-indigo-400 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 mt-1"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="text-xs">Generating Certificate...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span className="text-xs">Generate Certificate</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CertificateForm;


// "use client"
// import React, { useState, useRef } from 'react';
// import { Download, Upload, Plus, Trash2, Move, RotateCcw } from 'lucide-react';

// const CertificateGenerator = () => {
//   const [template, setTemplate] = useState({
//     width: 800,
//     height: 600,
//     background: '#ffffff',
//     elements: [
//       { id: 1, type: 'title', text: 'Certificate of Achievement', x: 400, y: 100, fontSize: 32, color: '#000000', align: 'center' },
//       { id: 2, type: 'text', text: 'This is to certify that', x: 400, y: 200, fontSize: 18, color: '#666666', align: 'center' },
//       { id: 3, type: 'name', text: '[USER NAME]', x: 400, y: 250, fontSize: 24, color: '#000000', align: 'center' },
//       { id: 4, type: 'text', text: 'has successfully completed', x: 400, y: 300, fontSize: 18, color: '#666666', align: 'center' },
//       { id: 5, type: 'course', text: '[COURSE NAME]', x: 400, y: 350, fontSize: 20, color: '#000000', align: 'center' },
//       { id: 6, type: 'date', text: 'Date: [START DATE] to [END DATE]', x: 400, y: 450, fontSize: 16, color: '#666666', align: 'center' },
//     ]
//   });

//   const [formData, setFormData] = useState({
//     userName: 'John Doe',
//     courseName: 'Advanced Web Development',
//     startDate: '2024-01-15',
//     endDate: '2024-03-15',
//     logoFile: null,
//     qrText: 'Certificate ID: CERT-2024-001'
//   });

//   const [selectedElement, setSelectedElement] = useState(null);
//   const [isDragging, setIsDragging] = useState(false);
//   const [logoPreview, setLogoPreview] = useState(null);
//   const canvasRef = useRef(null);
//   const fileInputRef = useRef(null);

//   const handleFileUpload = (event) => {
//     const file = event.target.files[0];
//     if (file && file.type.startsWith('image/')) {
//       setFormData(prev => ({ ...prev, logoFile: file }));
      
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         setLogoPreview(e.target.result);
//         // Add logo element to template if not exists
//         const hasLogo = template.elements.some(el => el.type === 'logo');
//         if (!hasLogo) {
//           setTemplate(prev => ({
//             ...prev,
//             elements: [...prev.elements, {
//               id: Date.now(),
//               type: 'logo',
//               src: e.target.result,
//               x: 100,
//               y: 50,
//               width: 80,
//               height: 80
//             }]
//           }));
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const addElement = (type) => {
//     const newElement = {
//       id: Date.now(),
//       type,
//       x: 100,
//       y: 100,
//       color: '#000000',
//       fontSize: 16
//     };

//     switch(type) {
//       case 'text':
//         newElement.text = 'New Text';
//         break;
//       case 'qr':
//         newElement.text = formData.qrText;
//         newElement.size = 80;
//         break;
//       default:
//         newElement.text = 'New Element';
//     }

//     setTemplate(prev => ({
//       ...prev,
//       elements: [...prev.elements, newElement]
//     }));
//   };

//   const updateElement = (id, updates) => {
//     setTemplate(prev => ({
//       ...prev,
//       elements: prev.elements.map(el => 
//         el.id === id ? { ...el, ...updates } : el
//       )
//     }));
//   };

//   const deleteElement = (id) => {
//     setTemplate(prev => ({
//       ...prev,
//       elements: prev.elements.filter(el => el.id !== id)
//     }));
//     setSelectedElement(null);
//   };

//   const handleMouseDown = (e, element) => {
//     setSelectedElement(element);
//     setIsDragging(true);
//   };

//   const handleMouseMove = (e) => {
//     if (!isDragging || !selectedElement) return;

//     const canvas = canvasRef.current;
//     const rect = canvas.getBoundingClientRect();
//     const scaleX = template.width / rect.width;
//     const scaleY = template.height / rect.height;
    
//     const x = (e.clientX - rect.left) * scaleX;
//     const y = (e.clientY - rect.top) * scaleY;

//     updateElement(selectedElement.id, { x, y });
//   };

//   const handleMouseUp = () => {
//     setIsDragging(false);
//   };

//   const generateQRCode = (text) => {
//     // Simple QR code placeholder - in real app, use a QR library
//     return `data:image/svg+xml;base64,${btoa(`
//       <svg width="80" height="80" xmlns="http://www.w3.org/2000/svg">
//         <rect width="80" height="80" fill="white"/>
//         <text x="40" y="40" text-anchor="middle" font-size="8" fill="black">QR</text>
//         <text x="40" y="50" text-anchor="middle" font-size="6" fill="black">Code</text>
//       </svg>
//     `)}`;
//   };

//   const replaceVariables = (text) => {
//     return text
//       .replace(/\[USER NAME\]/g, formData.userName)
//       .replace(/\[COURSE NAME\]/g, formData.courseName)
//       .replace(/\[START DATE\]/g, formData.startDate)
//       .replace(/\[END DATE\]/g, formData.endDate);
//   };

//   const generatePDF = async () => {
//     const canvas = document.createElement('canvas');
//     const ctx = canvas.getContext('2d');
    
//     canvas.width = template.width;
//     canvas.height = template.height;
    
//     // Fill background
//     ctx.fillStyle = template.background;
//     ctx.fillRect(0, 0, template.width, template.height);

//     // Draw elements
//     for (const element of template.elements) {
//       if (element.type === 'logo' && logoPreview) {
//         const img = new Image();
//         img.onload = () => {
//           ctx.drawImage(img, element.x, element.y, element.width, element.height);
//         };
//         img.src = logoPreview;
//         await new Promise(resolve => { img.onload = resolve; img.src = logoPreview; });
//       } else if (element.type === 'qr') {
//         const qrImg = new Image();
//         qrImg.onload = () => {
//           ctx.drawImage(qrImg, element.x, element.y, element.size, element.size);
//         };
//         qrImg.src = generateQRCode(element.text);
//         await new Promise(resolve => { qrImg.onload = resolve; qrImg.src = generateQRCode(element.text); });
//       } else {
//         // Draw text
//         ctx.fillStyle = element.color;
//         ctx.font = `${element.fontSize}px Arial`;
//         ctx.textAlign = element.align || 'left';
        
//         const text = replaceVariables(element.text);
//         ctx.fillText(text, element.x, element.y);
//       }
//     }

//     // Convert to PDF (simplified approach)
//     const dataURL = canvas.toDataURL('image/png');
    
//     // Create download link
//     const link = document.createElement('a');
//     link.download = `certificate-${formData.userName.replace(/\s+/g, '-')}.png`;
//     link.href = dataURL;
//     link.click();
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-4">
//       <div className="max-w-7xl mx-auto">
//         <h1 className="text-3xl font-bold text-gray-800 mb-8">Certificate Generator</h1>
        
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
//           {/* Controls Panel */}
//           <div className="lg:col-span-1 space-y-6">
//             {/* Form Data */}
//             <div className="bg-white rounded-lg shadow p-6">
//               <h2 className="text-xl font-semibold mb-4">Certificate Data</h2>
              
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">User Name</label>
//                   <input
//                     type="text"
//                     value={formData.userName}
//                     onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
//                     className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
                
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Course Name</label>
//                   <input
//                     type="text"
//                     value={formData.courseName}
//                     onChange={(e) => setFormData(prev => ({ ...prev, courseName: e.target.value }))}
//                     className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
                
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
//                   <input
//                     type="date"
//                     value={formData.startDate}
//                     onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
//                     className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
                
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
//                   <input
//                     type="date"
//                     value={formData.endDate}
//                     onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
//                     className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
                
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">Logo Upload</label>
//                   <input
//                     type="file"
//                     ref={fileInputRef}
//                     onChange={handleFileUpload}
//                     accept="image/*"
//                     className="hidden"
//                   />
//                   <button
//                     onClick={() => fileInputRef.current.click()}
//                     className="w-full p-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center gap-2"
//                   >
//                     <Upload className="w-4 h-4" />
//                     Upload Logo
//                   </button>
//                   {logoPreview && (
//                     <img src={logoPreview} alt="Logo preview" className="mt-2 w-16 h-16 object-contain border rounded" />
//                   )}
//                 </div>
                
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">QR Code Text</label>
//                   <input
//                     type="text"
//                     value={formData.qrText}
//                     onChange={(e) => setFormData(prev => ({ ...prev, qrText: e.target.value }))}
//                     className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Add Elements */}
//             <div className="bg-white rounded-lg shadow p-6">
//               <h2 className="text-xl font-semibold mb-4">Add Elements</h2>
              
//               <div className="space-y-2">
//                 <button
//                   onClick={() => addElement('text')}
//                   className="w-full p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center justify-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" />
//                   Add Text
//                 </button>
                
//                 <button
//                   onClick={() => addElement('qr')}
//                   className="w-full p-2 bg-green-500 text-white rounded-md hover:bg-green-600 flex items-center justify-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" />
//                   Add QR Code
//                 </button>
//               </div>
//             </div>

//             {/* Element Properties */}
//             {selectedElement && (
//               <div className="bg-white rounded-lg shadow p-6">
//                 <h2 className="text-xl font-semibold mb-4">Element Properties</h2>
                
//                 <div className="space-y-4">
//                   {selectedElement.type !== 'logo' && selectedElement.type !== 'qr' && (
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Text</label>
//                       <input
//                         type="text"
//                         value={selectedElement.text}
//                         onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
//                         className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                   )}
                  
//                   {selectedElement.type !== 'logo' && selectedElement.type !== 'qr' && (
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
//                       <input
//                         type="number"
//                         value={selectedElement.fontSize}
//                         onChange={(e) => updateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
//                         className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                   )}
                  
//                   {selectedElement.type !== 'logo' && selectedElement.type !== 'qr' && (
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
//                       <input
//                         type="color"
//                         value={selectedElement.color}
//                         onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
//                         className="w-full h-10 border border-gray-300 rounded-md"
//                       />
//                     </div>
//                   )}
                  
//                   <div className="flex gap-2">
//                     <div className="flex-1">
//                       <label className="block text-sm font-medium text-gray-700 mb-2">X Position</label>
//                       <input
//                         type="number"
//                         value={selectedElement.x}
//                         onChange={(e) => updateElement(selectedElement.id, { x: parseInt(e.target.value) })}
//                         className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                     <div className="flex-1">
//                       <label className="block text-sm font-medium text-gray-700 mb-2">Y Position</label>
//                       <input
//                         type="number"
//                         value={selectedElement.y}
//                         onChange={(e) => updateElement(selectedElement.id, { y: parseInt(e.target.value) })}
//                         className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                       />
//                     </div>
//                   </div>
                  
//                   <button
//                     onClick={() => deleteElement(selectedElement.id)}
//                     className="w-full p-2 bg-red-500 text-white rounded-md hover:bg-red-600 flex items-center justify-center gap-2"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                     Delete Element
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Canvas Area */}
//           <div className="lg:col-span-3">
//             <div className="bg-white rounded-lg shadow p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-xl font-semibold">Certificate Preview</h2>
//                 <button
//                   onClick={generatePDF}
//                   className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 flex items-center gap-2"
//                 >
//                   <Download className="w-4 h-4" />
//                   Download PDF
//                 </button>
//               </div>
              
//               <div className="relative border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-100">
//                 <div
//                   ref={canvasRef}
//                   className="relative bg-white mx-auto"
//                   style={{ 
//                     width: '100%', 
//                     maxWidth: '800px',
//                     height: '600px',
//                     aspectRatio: `${template.width}/${template.height}`
//                   }}
//                   onMouseMove={handleMouseMove}
//                   onMouseUp={handleMouseUp}
//                   onMouseLeave={handleMouseUp}
//                 >
//                   {template.elements.map((element) => (
//                     <div
//                       key={element.id}
//                       className={`absolute cursor-move select-none ${
//                         selectedElement?.id === element.id ? 'ring-2 ring-blue-500' : ''
//                       }`}
//                       style={{
//                         left: `${(element.x / template.width) * 100}%`,
//                         top: `${(element.y / template.height) * 100}%`,
//                         color: element.color,
//                         fontSize: `${element.fontSize * 0.8}px`,
//                         textAlign: element.align,
//                         transform: element.align === 'center' ? 'translateX(-50%)' : 'none'
//                       }}
//                       onMouseDown={(e) => handleMouseDown(e, element)}
//                     >
//                       {element.type === 'logo' && logoPreview ? (
//                         <img
//                           src={logoPreview}
//                           alt="Logo"
//                           className="max-w-none"
//                           style={{
//                             width: `${element.width * 0.8}px`,
//                             height: `${element.height * 0.8}px`,
//                             objectFit: 'contain'
//                           }}
//                         />
//                       ) : element.type === 'qr' ? (
//                         <div
//                           className="bg-gray-200 border border-gray-300 flex items-center justify-center text-xs"
//                           style={{
//                             width: `${element.size * 0.8}px`,
//                             height: `${element.size * 0.8}px`
//                           }}
//                         >
//                           QR Code
//                         </div>
//                       ) : (
//                         <span style={{ whiteSpace: 'nowrap' }}>
//                           {replaceVariables(element.text)}
//                         </span>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CertificateGenerator;