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
    session_feedback: '',
    college_name: '',
    department_year: '',
    content_rating: 5,
    speakers_rating: 5,
    webinar_duration_rating: '',
    liked_most_about_webinar: '',
    future_webinar_improvements: '',
    preferred_future_topics: '',
    willingness_to_subscribe_newsletter: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['session_rating', 'content_rating', 'speakers_rating'].includes(name)
        ? parseInt(value) : value
    }));
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setFormData(prev => ({
        ...prev,
        phone_number: value
      }));
    }
  };

  const handleStarRating = (rating, fieldName) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: rating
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
      session_feedback: '',
      college_name: '',
      department_year: '',
      content_rating: 5,
      speakers_rating: 5,
      webinar_duration_rating: '',
      liked_most_about_webinar: '',
      future_webinar_improvements: '',
      preferred_future_topics: '',
      willingness_to_subscribe_newsletter: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setMessageType('');

    // Validate required fields
    if (!formData.name || !formData.email || !formData.phone_number || !formData.session_feedback.trim() || !formData.willingness_to_subscribe_newsletter) {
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

    // Validate phone number
    if (formData.phone_number.length < 10) {
      setMessage('Please enter a valid phone number.');
      setMessageType('error');
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone_number,
        session_rating: formData.session_rating,
        session_feedback: formData.session_feedback,
        college_name: formData.college_name,
        department_year: formData.department_year,
        content_rating: formData.content_rating,
        speakers_rating: formData.speakers_rating,
        webinar_duration_rating: formData.webinar_duration_rating,
        liked_most_about_webinar: formData.liked_most_about_webinar,
        future_webinar_improvements: formData.future_webinar_improvements,
        preferred_future_topics: formData.preferred_future_topics,
        willingness_to_subscribe_newsletter: formData.willingness_to_subscribe_newsletter
      };

      const response = await fetch('https://project.globalknowledgetech.com:1100/certificateDetails/generateCert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/pdf')) {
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

  const StarRating = ({ rating, onRatingChange, fieldName, label, required = false }) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-black mb-2">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star, fieldName)}
            className={`p-1 rounded transition-colors cursor-pointer ${star <= rating
                ? 'text-yellow-400 hover:text-yellow-500'
                : 'text-gray-300 hover:text-gray-400'
              }`}
          >
            <Star
              className="h-5 w-5"
              fill={star <= rating ? 'currentColor' : 'none'}
            />
          </button>
        ))}
        <span className="ml-3 text-sm text-gray-600">
          {rating} / 5
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="bg-blue-700 text-white p-6 rounded-t-lg flex items-center">
            <div className="bg-white rounded-full p-2 flex-shrink-0">
              <Image src={algo4hi} className="w-18 h-18 object-contain" alt="Algo4Hi" />
            </div>
            <div className="flex-1 flex flex-col items-center">
              <h1 className="text-3xl font-serif  italic text-center mb-2">AI Workshop</h1>
              <p className="text-center font-sans italic text-blue-100">
                Claim Your Certificate of Participation
              </p>
            </div>
          </div>


          <div className="p-6 space-y-6">
            {/* Personal Information Section */}
            <div>
              <h2 className="text-lg font-medium text-black mb-4 pb-2 border-b border-gray-200">
                Personal Information
              </h2>

              <div className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-black mb-2">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm text-black border-0 border-b-2 border-gray-200 bg-transparent focus:border-[#0056D2] focus:outline-none transition-colors"
                    placeholder="Enter your full name"
                    required
                  />
                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm text-black border-0 border-b-2 border-gray-200 bg-transparent focus:border-[#0056D2] focus:outline-none transition-colors"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="phone_number" className="block text-sm font-medium text-black mb-2">
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone_number"
                      name="phone_number"
                      value={formData.phone_number}
                      onChange={handlePhoneChange}
                      className="w-full px-3 py-2 text-sm text-black border-0 border-b-2 border-gray-200 bg-transparent focus:border-[#0056D2] focus:outline-none transition-colors"
                      placeholder="Enter your phone number"
                      maxLength="10"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="college_name" className="block text-sm font-medium text-black mb-2">
                      College Name
                    </label>
                    <input
                      type="text"
                      id="college_name"
                      name="college_name"
                      value={formData.college_name}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm text-black border-0 border-b-2 border-gray-200 bg-transparent focus:border-[#0056D2] focus:outline-none transition-colors"
                      placeholder="Enter your college name"
                    />
                  </div>

                  <div>
                    <label htmlFor="department_year" className="block text-sm font-medium text-black mb-2">
                      Department - Year
                    </label>
                    <input
                      type="text"
                      id="department_year"
                      name="department_year"
                      value={formData.department_year}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm text-black border-0 border-b-2 border-gray-200 bg-transparent focus:border-[#0056D2] focus:outline-none transition-colors"
                      placeholder="e.g., BCA 1st Year"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Webinar Evaluation Section */}
            <div>
              <h2 className="text-lg font-medium text-black mb-4 pb-2 border-b border-gray-200">
                Webinar Evaluation
              </h2>

              <div className="space-y-6">
                <StarRating
                  rating={formData.session_rating}
                  onRatingChange={handleStarRating}
                  fieldName="session_rating"
                  label="How would you rate the overall quality of the webinar?"
                />

                <StarRating
                  rating={formData.content_rating}
                  onRatingChange={handleStarRating}
                  fieldName="content_rating"
                  label="How would you rate the content?"
                />

                <StarRating
                  rating={formData.speakers_rating}
                  onRatingChange={handleStarRating}
                  fieldName="speakers_rating"
                  label="How would you rate the speaker's knowledge of the subject?"
                />

                <div className="mb-6">
                  <label className="block text-sm font-medium text-black mb-3">
                    How would you rate the duration of the webinar?
                  </label>
                  <div className="space-y-2">
                    {['Too much time', 'Too short', 'Just right', 'Too long', 'Not enough time'].map((option) => (
                      <label key={option} className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="webinar_duration_rating"
                          value={option}
                          checked={formData.webinar_duration_rating === option}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-[#0056D2] border-gray-300 focus:ring-[#0056D2] focus:ring-2"
                        />
                        <span className="text-sm text-black">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Feedback Section */}
            <div>
              <h2 className="text-lg font-medium text-black mb-4 pb-2 border-b border-gray-200">
                Feedback
              </h2>

              <div className="space-y-6">
                <div>
                  <label htmlFor="session_feedback" className="block text-sm font-medium text-black mb-2">
                    Session Feedback <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="session_feedback"
                    name="session_feedback"
                    value={formData.session_feedback}
                    onChange={handleInputChange}
                    rows={4}
                    required
                    className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:ring-2 focus:ring-[#0056D2] focus:border-[#0056D2] transition-colors resize-none"
                    placeholder="Share your feedback about the session"
                  />
                </div>

                <div>
                  <label htmlFor="liked_most_about_webinar" className="block text-sm font-medium text-black mb-2">
                    What did you like the most about the webinar?
                  </label>
                  <textarea
                    id="liked_most_about_webinar"
                    name="liked_most_about_webinar"
                    value={formData.liked_most_about_webinar}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:ring-2 focus:ring-[#0056D2] focus:border-[#0056D2] transition-colors resize-none"
                    placeholder="Tell us what you enjoyed most..."
                  />
                </div>

                <div>
                  <label htmlFor="future_webinar_improvements" className="block text-sm font-medium text-black mb-2">
                    What could be improved for future webinars?
                  </label>
                  <textarea
                    id="future_webinar_improvements"
                    name="future_webinar_improvements"
                    value={formData.future_webinar_improvements}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:ring-2 focus:ring-[#0056D2] focus:border-[#0056D2] transition-colors resize-none"
                    placeholder="Share your suggestions for improvement..."
                  />
                </div>

                <div>
                  <label htmlFor="preferred_future_topics" className="block text-sm font-medium text-black mb-2">
                    Topics you would like to see in future sessions
                  </label>
                  <textarea
                    id="preferred_future_topics"
                    name="preferred_future_topics"
                    value={formData.preferred_future_topics}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:ring-2 focus:ring-[#0056D2] focus:border-[#0056D2] transition-colors resize-none"
                    placeholder="Suggest topics for future webinars..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-black mb-3">
                    Would you like to subscribe to our free newsletters? <span className="text-red-600">*</span>
                  </label>
                  <p className="text-sm text-gray-600 mb-3">
                    Stay updated with the latest insights and updates from our specialized series:
                  </p>
                  <ul className="text-sm text-gray-700 mb-4 space-y-1 ml-4">
                    <li className="list-disc">
                      <strong>YoupowerQ AI</strong> – Explore the latest in artificial intelligence
                    </li>
                    <li className="list-disc">
                      <strong>YoupowerQ QC</strong> – Dive into developments in quantum computing
                    </li>
                    <li className="list-disc">
                      <strong>YoupowerQ ET</strong> – Stay informed on emerging technologies
                    </li>
                  </ul>
                  <div className="flex gap-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="willingness_to_subscribe_newsletter"
                        value="Yes"
                        checked={formData.willingness_to_subscribe_newsletter === 'Yes'}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-[#0056D2] border-gray-300 focus:ring-2 focus:ring-[#0056D2]"
                      />
                      <span className="ml-2 text-sm text-black">Yes</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="willingness_to_subscribe_newsletter"
                        value="No"
                        checked={formData.willingness_to_subscribe_newsletter === 'No'}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-[#0056D2] border-gray-300 focus:ring-2 focus:ring-[#0056D2]"
                      />
                      <span className="ml-2 text-sm text-black">No</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Message Display */}
            {message && (
              <div className={`mx-6 p-4 rounded-md flex items-center space-x-3 ${messageType === 'success' ? 'bg-green-50 border border-green-200' :
                  messageType === 'error' ? 'bg-red-50 border border-red-200' :
                    'bg-blue-50 border border-blue-200'
                }`}>
                {messageType === 'success' && <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />}
                {messageType === 'error' && <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />}
                {messageType === 'info' && <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />}
                <span className={`text-sm ${messageType === 'success' ? 'text-green-800' :
                    messageType === 'error' ? 'text-red-800' :
                      'text-blue-800'
                  }`}>
                  {message}
                </span>
              </div>
            )}

            {/* Submit Button */}
            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full cursor-pointer bg-[#0056D2] hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-md transition-colors flex items-center justify-center space-x-2 text-sm"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Generating Certificate...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Generate Certificate</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateForm;