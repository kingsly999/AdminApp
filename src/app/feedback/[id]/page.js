

// 'use client'

// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useParams } from 'next/navigation';
// import { User, Mail, Phone, Building2, BookOpen, Star, MessageSquare, Send } from "lucide-react";
// import Image from 'next/image';
// import Logo from '../../../../public/gkt.png'

// const FeedbackForm = () => {
//   const [userInfo, setUserInfo] = useState({ 
//     participantName: "", 
//     participantEmail: "", 
//     companyName: "", 
//     courseName: "", 
//     participantNumber: "", 
//     questionAnswer12: "", 
//     questionAnswer13: "", 
//     questionAnswer14: "", 
//     questionAnswer15: "" 
//   });
  
//   const [questions, setQuestions] = useState([
//     {
//       id: 1,
//       question: "Overall, how satisfied are you with this training course?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 2,
//       question: "Overall, how satisfied are you with the instructor of this class (e.g., presentation, knowledge, class management)?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 3,
//       question: "The instructor was knowledgeable about the subject.",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 4,
//       question: "The instructor's energy and enthusiasm kept the participants actively engaged.",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 5,
//       question: "The instructor was responsive to participants' needs and questions.",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 6,
//       question: "Overall, how satisfied are you with the content (e.g. depth of topics) of this course?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 7,
//       question: "Overall, how satisfied are you with the lab exercises (e.g. scenarios, ease of use and clarity of directions) in this course?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 8,
//       question: "The labs provided with this course were useful and enhanced my learning.",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 9,
//       question: "Compared to other lab experiences, how would you rate your experience in this class?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 10,
//       question: "What is your confidence level in your ability to apply the knowledge/skills taught in this class AFTER completing this class?",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//     {
//       id: 11,
//       question: "How likely are you to recommend Global Knowledge to a friend or colleague? (A 1 is not at all likely; A 5 is extremely likely.)",
//       options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
//       answer: "",
//     },
//   ]);

//   const [errors, setErrors] = useState({});
//   const params = useParams();
//   const feedbackHeadId = params?.id;

//   useEffect(() => {
//     console.log("Feedback Head ID from URL:", feedbackHeadId);
//     if (feedbackHeadId) {
//       axios
//         .get(`https://digital.globalknowledgetech.com:8143/sageapi/gktsage/feedback/getFeedbackHeadDetails/${feedbackHeadId}`)
//         .then(res => {
//           if (res.data) {
//             localStorage.setItem('id', res.data.feedbackHeadId);
//             setUserInfo(prevState => ({
//               ...prevState,
//               companyName: res.data.companyName,
//               courseName: res.data.courseName
//             }));
//           }
//         })
//         .catch(error => {
//           console.log(error);
//         });
//     }
//   }, [feedbackHeadId]);

//   const handleUserInfoChange = (field, value) => {
//     setUserInfo({ ...userInfo, [field]: value });
//   };

//   const handleAnswerChange = (questionId, selectedOption) => {
//     setQuestions(
//       questions.map((q) =>
//         q.id === questionId ? { ...q, answer: selectedOption } : q
//       )
//     );
//   };

//   const validateForm = () => {
//     const newErrors = {};

//     if (!userInfo.participantName.trim()) {
//       newErrors.participantName = "Name is required";
//     }

//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!userInfo.participantEmail.trim()) {
//       newErrors.participantEmail = "Email is required";
//     } else if (!emailRegex.test(userInfo.participantEmail)) {
//       newErrors.participantEmail = "Invalid email format";
//     }

//     if (!userInfo.companyName.trim()) {
//       newErrors.companyName = "Organization is required";
//     }

//     if (!userInfo.courseName.trim()) {
//       newErrors.courseName = "Training Name is required";
//     }

//     if (!userInfo.participantNumber.trim()) {
//       newErrors.participantNumber = "Phone Number is required";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
  
//     if (validateForm()) {
//       const feedbackData = {
//         ...userInfo,
//         ...questions.reduce((acc, q) => {
//           const answerKey = `questionAnswer${q.id}`;
//           acc[answerKey] = q.answer || "";
//           return acc;
//         }, {}),
//       };

//       const userId = localStorage.getItem("id");
//       axios.post(`https://digital.globalknowledgetech.com:8143/sageapi/gktsage/feedback/${userId}`, feedbackData)
//         .then(response => console.log("Feedback submitted successfully", response))
//         .catch(error => console.error("Error submitting feedback", error));
  
//       alert("Thank you for your feedback!");
  
//       setUserInfo({ 
//         participantName: "", 
//         participantEmail: "",
//         companyName: "",
//         courseName: "", 
//         participantNumber: "", 
//         questionAnswer12: "", 
//         questionAnswer13: "", 
//         questionAnswer14: "", 
//         questionAnswer15: "" 
//       });
//       setQuestions(questions.map((q) => ({ ...q, answer: "" })));
//     } else {
//       alert("Please enter the values before submitting.");
//     }
//   };

//   const getRatingColor = (option) => {
//     if (option.includes("Excellent(5)")) return "bg-emerald-500";
//     if (option.includes("Very Good(4)")) return "bg-blue-500";
//     if (option.includes("Agree(3)")) return "bg-amber-500";
//     if (option.includes("Disagree(2)")) return "bg-orange-500";
//     if (option.includes("Strongly Disagree(1)")) return "bg-red-500";
//     return "bg-gray-500";
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
//       {/* Header */}
//       <header className="bg-white border-b border-gray-200 shadow-sm">
//         <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
//           <Image 
//             src={Logo}
//             alt="GKT Logo" 
//             width={48}
//             height={48}
//             className="object-contain"
//           />
//           <div>
//             <h1 className="text-3xl font-bold text-gray-800 m-0">Training Feedback</h1>
//             <p className="text-sm text-gray-600 mt-1">Help us improve your learning experience</p>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="max-w-7xl mx-auto px-6 py-12">
//         {/* Personal Information Section */}
//         <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
//           <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 flex items-center gap-3">
//             <User size={24} />
//             <div>
//               <h2 className="text-2xl font-bold m-0">Personal Information</h2>
//             </div>
//           </div>
          
//           <div className="p-8">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {/* Organization */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
//                   <Building2 size={16} />
//                   Organization <span className="text-red-500 ml-1">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={userInfo.companyName}
//                   onChange={(e) => handleUserInfoChange("companyName", e.target.value)}
//                   readOnly
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base bg-gray-50 text-gray-700 outline-none"
//                 />
//                 {errors.companyName && <p className="text-red-500 text-sm mt-1">{errors.companyName}</p>}
//               </div>

//               {/* Training Name */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
//                   <BookOpen size={16} />
//                   Training Name <span className="text-red-500 ml-1">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={userInfo.courseName}
//                   onChange={(e) => handleUserInfoChange("courseName", e.target.value)}
//                   readOnly
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base bg-gray-50 text-gray-700 outline-none"
//                 />
//                 {errors.courseName && <p className="text-red-500 text-sm mt-1">{errors.courseName}</p>}
//               </div>

//               {/* Name */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
//                   <User size={16} />
//                   Full Name <span className="text-red-500 ml-1">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   value={userInfo.participantName}
//                   onChange={(e) => handleUserInfoChange("participantName", e.target.value)}
//                   placeholder="Enter your full name"
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
//                 />
//                 {errors.participantName && <p className="text-red-500 text-sm mt-1">{errors.participantName}</p>}
//               </div>

//               {/* Email */}
//               <div className="flex flex-col gap-2">
//                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
//                   <Mail size={16} />
//                   Email Address <span className="text-red-500 ml-1">*</span>
//                 </label>
//                 <input
//                   type="email"
//                   value={userInfo.participantEmail}
//                   onChange={(e) => handleUserInfoChange("participantEmail", e.target.value)}
//                   placeholder="Enter your email address"
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
//                 />
//                 {errors.participantEmail && <p className="text-red-500 text-sm mt-1">{errors.participantEmail}</p>}
//               </div>

//               {/* Phone */}
//               <div className="flex flex-col gap-2 md:col-span-2">
//                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
//                   <Phone size={16} />
//                   Phone Number <span className="text-red-500 ml-1">*</span>
//                 </label>
//                 <input
//                   type="tel"
//                   value={userInfo.participantNumber}
//                   onChange={(e) => handleUserInfoChange("participantNumber", e.target.value)}
//                   placeholder="Enter your phone number"
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
//                 />
//                 {errors.participantNumber && <p className="text-red-500 text-sm mt-1">{errors.participantNumber}</p>}
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Course Evaluation Section */}
//         <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
//           <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-8 flex items-center gap-3">
//             <Star size={24} />
//             <div>
//               <h2 className="text-2xl font-bold m-0">Course Evaluation</h2>
//               <p className="text-sm opacity-90 mt-1">Please rate your experience with the training</p>
//             </div>
//           </div>
          
//           <div className="p-8">
//             {questions.map((q, index) => (
//               <div key={q.id} className={index === questions.length - 1 ? "pb-6" : "pb-6 mb-8 border-b border-gray-100"}>
//                 <h3 className="text-lg font-medium text-gray-800 mb-4 leading-relaxed">
//                   {q.id}. {q.question}
//                 </h3>
//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
//                   {q.options.map((option, optionIndex) => (
//                     <label
//                       key={optionIndex}
//                       className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all min-h-[60px] text-center ${
//                         q.answer === option 
//                           ? 'border-blue-500 bg-blue-50 shadow-md' 
//                           : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
//                       }`}
//                     >
//                       <input
//                         type="radio"
//                         name={`question-${q.id}`}
//                         value={option}
//                         checked={q.answer === option}
//                         onChange={() => handleAnswerChange(q.id, option)}
//                         className="sr-only"
//                       />
//                       <div className="flex flex-col items-center gap-2">
//                         <div className={`w-4 h-4 rounded-full ${getRatingColor(option)}`} />
//                         <span className="text-sm font-medium text-gray-700">
//                           {option}
//                         </span>
//                       </div>
//                     </label>
//                   ))}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* Additional Comments Section */}
//         <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
//           <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 flex items-center gap-3">
//             <MessageSquare size={24} />
//             <div>
//               <h2 className="text-2xl font-bold m-0">Additional Comments</h2>
//               <p className="text-sm opacity-90 mt-1">Share your thoughts and suggestions</p>
//             </div>
//           </div>
          
//           <div className="p-8">
//             <div className="flex flex-col gap-6">
//               <div className="flex flex-col gap-2">
//                 <label className="text-sm font-medium text-gray-700">
//                   Would you like to be notified about advanced or complementary courses?
//                 </label>
//                 <textarea
//                   value={userInfo.questionAnswer12}
//                   onChange={(e) => handleUserInfoChange("questionAnswer12", e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
//                   placeholder="Please share your thoughts..."
//                 />
//               </div>

//               <div className="flex flex-col gap-2">
//                 <label className="text-sm font-medium text-gray-700">
//                   Length of the program was appropriate
//                 </label>
//                 <textarea
//                   value={userInfo.questionAnswer13}
//                   onChange={(e) => handleUserInfoChange("questionAnswer13", e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
//                   placeholder="Please share your thoughts..."
//                 />
//               </div>

//               <div className="flex flex-col gap-2">
//                 <label className="text-sm font-medium text-gray-700">
//                   What about this class was most useful to you?
//                 </label>
//                 <textarea
//                   value={userInfo.questionAnswer14}
//                   onChange={(e) => handleUserInfoChange("questionAnswer14", e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
//                   placeholder="Please share your thoughts..."
//                 />
//               </div>

//               <div className="flex flex-col gap-2">
//                 <label className="text-sm font-medium text-gray-700">
//                   Please provide comments about course content and/or lab exercises
//                 </label>
//                 <textarea
//                   value={userInfo.questionAnswer15}
//                   onChange={(e) => handleUserInfoChange("questionAnswer15", e.target.value)}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-base transition-all outline-none resize-y min-h-[120px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
//                   placeholder="Please share your detailed feedback about course content, lab exercises, depth of topics, course structure, presentation material, etc."
//                 />
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* Submit Button */}
//         <div className="flex justify-center pt-8">
//           <button
//             onClick={handleSubmit}
//             className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-base font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all outline-none"
//           >
//             <Send size={20} />
//             Submit Feedback
//           </button>
//         </div>
//       </main>
//     </div>
//   );
// };

// export default FeedbackForm;


'use client'

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from 'next/navigation';
import { User, Mail, Phone, Building2, BookOpen, Star, MessageSquare, Send } from "lucide-react";
import Image from 'next/image';
import Logo from '../../../../public/gkt.png'

const FeedbackForm = () => {
  const [userInfo, setUserInfo] = useState({ 
    participantName: "", 
    participantEmail: "", 
    companyName: "", 
    courseName: "", 
    participantNumber: "", 
    questionAnswer12: "", 
    questionAnswer13: "", 
    questionAnswer14: "", 
    questionAnswer15: "" 
  });
  
  const [questions, setQuestions] = useState([
    {
      id: 1,
      question: "Overall, how satisfied are you with this training course?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 2,
      question: "Overall, how satisfied are you with the instructor of this class (e.g., presentation, knowledge, class management)?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 3,
      question: "The instructor was knowledgeable about the subject.",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 4,
      question: "The instructor's energy and enthusiasm kept the participants actively engaged.",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 5,
      question: "The instructor was responsive to participants' needs and questions.",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 6,
      question: "Overall, how satisfied are you with the content (e.g. depth of topics) of this course?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 7,
      question: "Overall, how satisfied are you with the lab exercises (e.g. scenarios, ease of use and clarity of directions) in this course?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 8,
      question: "The labs provided with this course were useful and enhanced my learning.",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 9,
      question: "Compared to other lab experiences, how would you rate your experience in this class?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 10,
      question: "What is your confidence level in your ability to apply the knowledge/skills taught in this class AFTER completing this class?",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
    {
      id: 11,
      question: "How likely are you to recommend Global Knowledge to a friend or colleague? (A 1 is not at all likely; A 5 is extremely likely.)",
      options: ["Excellent(5)", "Very Good(4)", "Agree(3)", "Disagree(2)", "Strongly Disagree(1)"],
      answer: "",
    },
  ]);

  const [errors, setErrors] = useState({});
  const params = useParams();
  const feedbackHeadId = params?.id;

  useEffect(() => {
    console.log("Feedback Head ID from URL:", feedbackHeadId);
    if (feedbackHeadId) {
      axios
        .get(`https://project.globalknowledgetech.com:1100/feedback/getFeedbackHeadDetails/${feedbackHeadId}`)
        .then(res => {
          if (res.data) {
            localStorage.setItem('id', res.data.feedbackHeadId);
            setUserInfo(prevState => ({
              ...prevState,
              companyName: res.data.companyName,
              courseName: res.data.courseName
            }));
          }
        })
        .catch(error => {
          console.log(error);
        });
    }
  }, [feedbackHeadId]);

  const handleUserInfoChange = (field, value) => {
    setUserInfo({ ...userInfo, [field]: value });
  };

  const handleAnswerChange = (questionId, selectedOption) => {
    setQuestions(
      questions.map((q) =>
        q.id === questionId ? { ...q, answer: selectedOption } : q
      )
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!userInfo.participantName.trim()) {
      newErrors.participantName = "Name is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!userInfo.participantEmail.trim()) {
      newErrors.participantEmail = "Email is required";
    } else if (!emailRegex.test(userInfo.participantEmail)) {
      newErrors.participantEmail = "Invalid email format";
    }

    if (!userInfo.companyName.trim()) {
      newErrors.companyName = "Organization is required";
    }

    if (!userInfo.courseName.trim()) {
      newErrors.courseName = "Training Name is required";
    }

    if (!userInfo.participantNumber.trim()) {
      newErrors.participantNumber = "Phone Number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
  
    if (validateForm()) {
      const feedbackData = {
        ...userInfo,
        ...questions.reduce((acc, q) => {
          const answerKey = `questionAnswer${q.id}`;
          acc[answerKey] = q.answer || "";
          return acc;
        }, {}),
      };

      const userId = localStorage.getItem("id");
      axios.post(`https://project.globalknowledgetech.com:1100/feedback/${userId}`, feedbackData)
        .then(response => console.log("Feedback submitted successfully", response))
        .catch(error => console.error("Error submitting feedback", error));
  
      alert("Thank you for your feedback!");
  
      setUserInfo({ 
        participantName: "", 
        participantEmail: "",
        companyName: "",
        courseName: "", 
        participantNumber: "", 
        questionAnswer12: "", 
        questionAnswer13: "", 
        questionAnswer14: "", 
        questionAnswer15: "" 
      });
      setQuestions(questions.map((q) => ({ ...q, answer: "" })));
    } else {
      alert("Please enter the values before submitting.");
    }
  };

  const getRatingColor = (option) => {
    if (option.includes("Excellent(5)")) return "bg-emerald-500";
    if (option.includes("Very Good(4)")) return "bg-blue-500";
    if (option.includes("Agree(3)")) return "bg-amber-500";
    if (option.includes("Disagree(2)")) return "bg-orange-500";
    if (option.includes("Strongly Disagree(1)")) return "bg-red-500";
    return "bg-gray-500";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <Image 
            src={Logo}
            alt="GKT Logo" 
           
            className="object-contain w-[8vw] ml-2"
          />
          <div>
            <h1 className="text-md font-bold text-gray-800 m-0">Training Feedback</h1>
            <p className="text-sm text-gray-600 mt-1">Help us improve your learning experience</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Personal Information Section */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8 flex items-center gap-3">
            <User size={24} />
            <div>
              <h2 className="text-md font-bold m-0">Personal Information</h2>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Organization */}
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Building2 size={16} />
                  Organization <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={userInfo.companyName}
                  onChange={(e) => handleUserInfoChange("companyName", e.target.value)}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm bg-gray-50 text-gray-700 outline-none"
                />
                {errors.companyName && <p className="text-red-500 text-sm mt-1">{errors.companyName}</p>}
              </div>

              {/* Training Name */}
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <BookOpen size={16} />
                  Training Name <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={userInfo.courseName}
                  onChange={(e) => handleUserInfoChange("courseName", e.target.value)}
                  readOnly
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm bg-gray-50 text-gray-700 outline-none"
                />
                {errors.courseName && <p className="text-red-500 text-sm mt-1">{errors.courseName}</p>}
              </div>

              {/* Name */}
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <User size={16} />
                  Full Name <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={userInfo.participantName}
                  onChange={(e) => handleUserInfoChange("participantName", e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full text-black px-4 py-3 border border-gray-300 rounded-lg text-sm transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                {errors.participantName && <p className="text-red-500 text-sm mt-1">{errors.participantName}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Mail size={16} />
                  Email Address <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="email"
                  value={userInfo.participantEmail}
                  onChange={(e) => handleUserInfoChange("participantEmail", e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full text-black px-4 py-3 border border-gray-300 rounded-lg text-sm transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                {errors.participantEmail && <p className="text-red-500 text-sm mt-1">{errors.participantEmail}</p>}
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Phone size={16} />
                  Phone Number <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="tel"
                  value={userInfo.participantNumber}
                  onChange={(e) => handleUserInfoChange("participantNumber", e.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full text-black px-4 py-3 border border-gray-300 rounded-lg text-sm transition-all outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                {errors.participantNumber && <p className="text-red-500 text-sm mt-1">{errors.participantNumber}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* Course Evaluation Section */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-8 flex items-center gap-3">
            <Star size={24} />
            <div>
              <h2 className="text-md font-bold m-0">Course Evaluation</h2>
              <p className="text-sm opacity-90 mt-1">Please rate your experience with the training</p>
            </div>
          </div>
          
          <div className="p-8">
            {questions.map((q, index) => (
              <div key={q.id} className={index === questions.length - 1 ? "pb-6" : "pb-6 mb-8 border-b border-gray-100"}>
                <h3 className="text-sm font-medium text-gray-800 mb-4 leading-relaxed">
                  {q.id}. {q.question}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {q.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all min-h-[60px] text-center ${
                        q.answer === option 
                          ? 'border-blue-500 bg-blue-50 shadow-md' 
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={option}
                        checked={q.answer === option}
                        onChange={() => handleAnswerChange(q.id, option)}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center gap-2">
                        <div className={`w-4 h-4 rounded-full ${getRatingColor(option)}`} />
                        <span className="text-sm font-medium text-gray-700">
                          {option}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Additional Comments Section */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 flex items-center gap-3">
            <MessageSquare size={24} />
            <div>
              <h2 className="text-md font-bold m-0">Additional Comments</h2>
              <p className="text-sm opacity-90 mt-1">Share your thoughts and suggestions</p>
            </div>
          </div>
          
          <div className="p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Would you like to be notified about advanced or complementary courses?
                </label>
                <textarea
                  value={userInfo.questionAnswer12}
                  onChange={(e) => handleUserInfoChange("questionAnswer12", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="Please share your thoughts..."
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Length of the program was appropriate
                </label>
                <textarea
                  value={userInfo.questionAnswer13}
                  onChange={(e) => handleUserInfoChange("questionAnswer13", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="Please share your thoughts..."
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  What about this class was most useful to you?
                </label>
                <textarea
                  value={userInfo.questionAnswer14}
                  onChange={(e) => handleUserInfoChange("questionAnswer14", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm transition-all outline-none resize-y min-h-[100px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="Please share your thoughts..."
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Please provide comments about course content and/or lab exercises
                </label>
                <textarea
                  value={userInfo.questionAnswer15}
                  onChange={(e) => handleUserInfoChange("questionAnswer15", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black text-sm transition-all outline-none resize-y min-h-[120px] focus:border-purple-500 focus:ring-4 focus:ring-purple-100"
                  placeholder="Please share your detailed feedback about course content, lab exercises, depth of topics, course structure, presentation material, etc."
                />
              </div>
            </div>
          </div>
        </section>

        {/* Submit Button */}
        <div className="flex justify-center pt-8">
          <button
            onClick={handleSubmit}
            className="flex cursor-pointer items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full text-sm font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all outline-none"
          >
            <Send size={20} />
            Submit Feedback
          </button>
        </div>
      </main>
    </div>
  );
};

export default FeedbackForm;