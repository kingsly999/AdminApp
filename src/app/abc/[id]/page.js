// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { useParams } from 'react-router-dom';
// import { User, Mail, Phone, Building2, BookOpen, Star, MessageSquare, Send } from "lucide-react";
// import Logo from './Images/gktlogo.png'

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
//   const { feedbackHeadId } = useParams();
//   // Simulate the useParams and axios call with mock data
//   useEffect(() => {
//     axios
//       .get(`${window.baseUrl}feedback/getFeedbackHeadDetails/${feedbackHeadId}`)
//       .then(res => {
//         if (res.data) {
//           localStorage.setItem('id', res.data.feedbackHeadId);
//           setUserInfo(prevState => ({
//             ...prevState,
//             companyName: res.data.companyName,  // Set org (companyName) to the state
//             courseName: res.data.courseName // Example: Set train if it's in the response
//             // You can add more fields if required, for example:
//             // participantName: res.data.participantName
//             // participantEmail: res.data.participantEmail
//           }));
//         }
//       })
//       .catch(error => {
//         console.log(error);
//       });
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
//       // Create a single JSON object
//       const feedbackData = {
//         ...userInfo, // Spread user info first
//         // Add answers as individual properties like questionAnswer1, questionAnswer2, etc.
//         ...questions.reduce((acc, q) => {
//           const answerKey = `questionAnswer${q.id}`;
//           acc[answerKey] = q.answer || ""; // If there's no answer, it defaults to an empty string
//           return acc;
//         }, {}),
//       };
//       //const currentUrl = window.location.href; // e.g., 'http://localhost:3000/page/feedback/12345'
//       //const feedbackheadid = currentUrl.split('/').pop(); // Extracts '12345'
//       const userId = localStorage.getItem("id");
//       axios.post(`${window.baseUrl}feedback/${userId}`, feedbackData)
//   .then(response => console.log("Feedback submitted successfully", response))
//   .catch(error => console.error("Error submitting feedback", error));

  
//       // Send this JSON to your server or API
//       // Example: axios.post("/api/feedback", feedbackData);
  
//       alert("Thank you for your feedback!");
  
//       // Reset the form (optional)
//       setUserInfo({ participantName: "", participantEmail: "",companyName: "",courseName: "", participantNumber: "", questionAnswer12: "", questionAnswer13: "", questionAnswer14: "", questionAnswer15: "" });
//       setQuestions(questions.map((q) => ({ ...q, answer: "" })));
//     } else {
//       alert("Please enter the values before submitting.");
      
//     }
//   };

//   const getRatingColor = (option) => {
//     if (option.includes("Excellent(5)")) return "#10b981";
//     if (option.includes("Very Good(4)")) return "#3b82f6";
//     if (option.includes("Agree(3)")) return "#f59e0b";
//     if (option.includes("Disagree(2)")) return "#f97316";
//     if (option.includes("Strongly Disagree(1)")) return "#ef4444";
//     return "#6b7280";
//   };

//   const styles = {
//     container: {
//       minHeight: "100vh",
//       background: "linear-gradient(135deg, #f0f9ff 0%, #ffffff 50%, #faf5ff 100%)",
//       fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
//     },
//     header: {
//       backgroundColor: "#ffffff",
//       borderBottom: "1px solid #e5e7eb",
//       padding: "1rem 0",
//       boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)"
//     },
//     headerContent: {
//       maxWidth: "1200px",
//       margin: "0 auto",
//       padding: "0 1.5rem",
//       display: "flex",
//       alignItems: "center",
//       gap: "1rem"
//     },
//     logo: {
//       height: "48px",
//       width: "auto",
//       objectFit: "contain"
//     },
//     headerText: {
//       margin: 0
//     },
//     title: {
//       fontSize: "1.875rem",
//       fontWeight: "700",
//       color: "#1f2937",
//       margin: 0
//     },
//     subtitle: {
//       fontSize: "0.875rem",
//       color: "#6b7280",
//       margin: "0.25rem 0 0 0"
//     },
//     mainContent: {
//       maxWidth: "1200px",
//       margin: "0 auto",
//       padding: "3rem 1.5rem"
//     },
//     section: {
//       backgroundColor: "#ffffff",
//       borderRadius: "1rem",
//       boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
//       border: "1px solid #f3f4f6",
//       overflow: "hidden",
//       marginBottom: "2rem"
//     },
//     sectionHeader: {
//       padding: "2rem",
//       color: "#ffffff",
//       display: "flex",
//       alignItems: "center",
//       gap: "0.75rem"
//     },
//     personalHeader: {
//       background: "linear-gradient(135deg, #3b82f6, #8b5cf6)"
//     },
//     evaluationHeader: {
//       background: "linear-gradient(135deg, #10b981, #14b8a6)"
//     },
//     commentsHeader: {
//       background: "linear-gradient(135deg, #8b5cf6, #ec4899)"
//     },
//     sectionTitle: {
//       fontSize: "1.5rem",
//       fontWeight: "700",
//       margin: 0
//     },
//     sectionSubtitle: {
//       fontSize: "0.875rem",
//       opacity: 0.9,
//       margin: "0.25rem 0 0 0"
//     },
//     sectionContent: {
//       padding: "2rem"
//     },
//     inputGrid: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
//       gap: "1.5rem"
//     },
//     inputGroup: {
//       display: "flex",
//       flexDirection: "column",
//       gap: "0.5rem"
//     },
//     label: {
//       display: "flex",
//       alignItems: "center",
//       gap: "0.5rem",
//       fontSize: "0.875rem",
//       fontWeight: "500",
//       color: "#374151"
//     },
//     required: {
//       color: "#ef4444",
//       marginLeft: "0.25rem"
//     },
//     input: {
//       width: "100%",
//       padding: "0.75rem 1rem",
//       border: "1px solid #d1d5db",
//       borderRadius: "0.5rem",
//       fontSize: "1rem",
//       transition: "all 0.2s ease",
//       outline: "none",
//       boxSizing: "border-box"
//     },
//     inputFocus: {
//       borderColor: "#3b82f6",
//       boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)"
//     },
//     inputReadOnly: {
//       backgroundColor: "#f9fafb",
//       color: "#374151"
//     },
//     textarea: {
//       width: "100%",
//       padding: "0.75rem 1rem",
//       border: "1px solid #d1d5db",
//       borderRadius: "0.5rem",
//       fontSize: "1rem",
//       transition: "all 0.2s ease",
//       outline: "none",
//       resize: "vertical",
//       minHeight: "100px",
//       boxSizing: "border-box"
//     },
//     error: {
//       color: "#ef4444",
//       fontSize: "0.875rem",
//       marginTop: "0.25rem"
//     },
//     questionContainer: {
//       borderBottom: "1px solid #f3f4f6",
//       paddingBottom: "1.5rem",
//       marginBottom: "2rem"
//     },
//     questionTitle: {
//       fontSize: "1.125rem",
//       fontWeight: "500",
//       color: "#1f2937",
//       marginBottom: "1rem",
//       lineHeight: "1.6"
//     },
//     optionsGrid: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
//       gap: "0.75rem"
//     },
//     optionLabel: {
//       display: "flex",
//       alignItems: "center",
//       justifyContent: "center",
//       padding: "0.75rem",
//       border: "2px solid #e5e7eb",
//       borderRadius: "0.5rem",
//       cursor: "pointer",
//       transition: "all 0.2s ease",
//       backgroundColor: "#ffffff",
//       textAlign: "center",
//       minHeight: "60px"
//     },
//     optionLabelHover: {
//       borderColor: "#d1d5db",
//       boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)"
//     },
//     optionLabelSelected: {
//       borderColor: "#3b82f6",
//       backgroundColor: "#eff6ff",
//       boxShadow: "0 2px 8px rgba(59, 130, 246, 0.2)"
//     },
//     optionContent: {
//       display: "flex",
//       flexDirection: "column",
//       alignItems: "center",
//       gap: "0.5rem"
//     },
//     ratingDot: {
//       width: "16px",
//       height: "16px",
//       borderRadius: "50%"
//     },
//     optionText: {
//       fontSize: "0.875rem",
//       fontWeight: "500",
//       color: "#374151"
//     },
//     radioInput: {
//       position: "absolute",
//       opacity: 0,
//       pointerEvents: "none"
//     },
//     submitContainer: {
//       display: "flex",
//       justifyContent: "center",
//       paddingTop: "2rem"
//     },
//     submitButton: {
//       display: "flex",
//       alignItems: "center",
//       gap: "0.5rem",
//       padding: "1rem 2rem",
//       background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
//       color: "#ffffff",
//       border: "none",
//       borderRadius: "2rem",
//       fontSize: "1rem",
//       fontWeight: "600",
//       cursor: "pointer",
//       boxShadow: "0 4px 14px rgba(59, 130, 246, 0.3)",
//       transition: "all 0.2s ease",
//       outline: "none"
//     },
//     submitButtonHover: {
//       transform: "translateY(-2px)",
//       boxShadow: "0 8px 25px rgba(59, 130, 246, 0.4)"
//     }
//   };

//   return (
//     <div style={styles.container}>
//       {/* Header */}
//       <div style={styles.header}>
//         <div style={styles.headerContent}>
//           {/*<img 
//             src="https://lh6.googleusercontent.com/OWbbA0eIyHWHLro_8ksggLwvA3EW9Hsw7JPn2P7D9dCXZMAnhkTJN7L6Jf8m_qYki0daHDm-oyeMDwactB83HC7OD0zSsv1Ft4Tl99lmHeaTiLJGN3zALkF8hpwaEFbsZwH9ZZvxb74=w1438" 
//             alt="GKT" 
//             style={styles.logo}
//           />*/}
//           <img src={Logo} alt="My Image" style={styles.logo}/>
//           <div style={styles.headerText}>
//             <h1 style={styles.title}>Training Feedback</h1>
//             <p style={styles.subtitle}>Help us improve your learning experience</p>
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div style={styles.mainContent}>
//         <div>
          
//           {/* Personal Information Section */}
//           <div style={styles.section}>
//             <div style={{...styles.sectionHeader, ...styles.personalHeader}}>
//               <User size={24} />
//               <div>
//                 <h2 style={styles.sectionTitle}>Personal Information</h2>
//               </div>
//             </div>
            
//             <div style={styles.sectionContent}>
//               <div style={styles.inputGrid}>
//                 {/* Organization */}
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     <Building2 size={16} />
//                     Organization <span style={styles.required}>*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={userInfo.companyName}
//                     onChange={(e) => handleUserInfoChange("companyName", e.target.value)}
//                     readOnly
//                     style={{...styles.input, ...styles.inputReadOnly}}
//                   />
//                   {errors.companyName && <p style={styles.error}>{errors.companyName}</p>}
//                 </div>

//                 {/* Training Name */}
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     <BookOpen size={16} />
//                     Training Name <span style={styles.required}>*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={userInfo.courseName}
//                     onChange={(e) => handleUserInfoChange("courseName", e.target.value)}
//                     readOnly
//                     style={{...styles.input, ...styles.inputReadOnly}}
//                   />
//                   {errors.courseName && <p style={styles.error}>{errors.courseName}</p>}
//                 </div>

//                 {/* Name */}
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     <User size={16} />
//                     Full Name <span style={styles.required}>*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={userInfo.participantName}
//                     onChange={(e) => handleUserInfoChange("participantName", e.target.value)}
//                     placeholder="Enter your full name"
//                     style={styles.input}
//                     onFocus={(e) => e.target.style.cssText += `border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #3b82f6; box-shadow: 0 0 0 3px rgba\(59, 130, 246, 0\.1\);/, '')}
//                   />
//                   {errors.participantName && <p style={styles.error}>{errors.participantName}</p>}
//                 </div>

//                 {/* Email */}
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     <Mail size={16} />
//                     Email Address <span style={styles.required}>*</span>
//                   </label>
//                   <input
//                     type="email"
//                     value={userInfo.participantEmail}
//                     onChange={(e) => handleUserInfoChange("participantEmail", e.target.value)}
//                     placeholder="Enter your email address"
//                     style={styles.input}
//                     onFocus={(e) => e.target.style.cssText += `border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #3b82f6; box-shadow: 0 0 0 3px rgba\(59, 130, 246, 0\.1\);/, '')}
//                   />
//                   {errors.participantEmail && <p style={styles.error}>{errors.participantEmail}</p>}
//                 </div>

//                 {/* Phone */}
//                 <div style={{...styles.inputGroup, gridColumn: "1 / -1"}}>
//                   <label style={styles.label}>
//                     <Phone size={16} />
//                     Phone Number <span style={styles.required}>*</span>
//                   </label>
//                   <input
//                     type="tel"
//                     value={userInfo.participantNumber}
//                     onChange={(e) => handleUserInfoChange("participantNumber", e.target.value)}
//                     placeholder="Enter your phone number"
//                     style={styles.input}
//                     onFocus={(e) => e.target.style.cssText += `border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #3b82f6; box-shadow: 0 0 0 3px rgba\(59, 130, 246, 0\.1\);/, '')}
//                   />
//                   {errors.participantNumber && <p style={styles.error}>{errors.participantNumber}</p>}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Course Evaluation Section */}
//           <div style={styles.section}>
//             <div style={{...styles.sectionHeader, ...styles.evaluationHeader}}>
//               <Star size={24} />
//               <div>
//                 <h2 style={styles.sectionTitle}>Course Evaluation</h2>
//                 <p style={styles.sectionSubtitle}>Please rate your experience with the training</p>
//               </div>
//             </div>
            
//             <div style={styles.sectionContent}>
//               {questions.map((q, index) => (
//                 <div key={q.id} style={index === questions.length - 1 ? {paddingBottom: "1.5rem"} : styles.questionContainer}>
//                   <h3 style={styles.questionTitle}>
//                     {q.id}. {q.question}
//                   </h3>
//                   <div style={styles.optionsGrid}>
//                     {q.options.map((option, optionIndex) => (
//                       <label
//                         key={optionIndex}
//                         style={{
//                           ...styles.optionLabel,
//                           ...(q.answer === option ? styles.optionLabelSelected : {})
//                         }}
//                         onMouseEnter={(e) => !q.answer || q.answer !== option ? e.target.style.cssText += 'border-color: #d1d5db; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);' : null}
//                         onMouseLeave={(e) => !q.answer || q.answer !== option ? e.target.style.cssText = e.target.style.cssText.replace(/border-color: #d1d5db; box-shadow: 0 2px 4px rgba\(0, 0, 0, 0\.1\);/, '') : null}
//                       >
//                         <input
//                           type="radio"
//                           name={`question-${q.id}`}
//                           value={option}
//                           checked={q.answer === option}
//                           onChange={() => handleAnswerChange(q.id, option)}
//                           style={styles.radioInput}
//                         />
//                         <div style={styles.optionContent}>
//                           <div style={{...styles.ratingDot, backgroundColor: getRatingColor(option)}} />
//                           <span style={styles.optionText}>
//                             {option}
//                           </span>
//                         </div>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Additional Comments Section */}
//           <div style={styles.section}>
//             <div style={{...styles.sectionHeader, ...styles.commentsHeader}}>
//               <MessageSquare size={24} />
//               <div>
//                 <h2 style={styles.sectionTitle}>Additional Comments</h2>
//                 <p style={styles.sectionSubtitle}>Share your thoughts and suggestions</p>
//               </div>
//             </div>
            
//             <div style={styles.sectionContent}>
//               <div style={{display: "flex", flexDirection: "column", gap: "1.5rem"}}>
//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     Would you like to be notified about advanced or complementary courses?
//                   </label>
//                   <textarea
//                     value={userInfo.questionAnswer12}
//                     onChange={(e) => handleUserInfoChange("questionAnswer12", e.target.value)}
//                     style={styles.textarea}
//                     placeholder="Please share your thoughts..."
//                     onFocus={(e) => e.target.style.cssText += `border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba\(139, 92, 246, 0\.1\);/, '')}
//                   />
//                 </div>

//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     Length of the program was appropriate
//                   </label>
//                   <textarea
//                     value={userInfo.questionAnswer13}
//                     onChange={(e) => handleUserInfoChange("questionAnswer13", e.target.value)}
//                     style={styles.textarea}
//                     placeholder="Please share your thoughts..."
//                     onFocus={(e) => e.target.style.cssText += `border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba\(139, 92, 246, 0\.1\);/, '')}
//                   />
//                 </div>

//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     What about this class was most useful to you?
//                   </label>
//                   <textarea
//                     value={userInfo.questionAnswer14}
//                     onChange={(e) => handleUserInfoChange("questionAnswer14", e.target.value)}
//                     style={styles.textarea}
//                     placeholder="Please share your thoughts..."
//                     onFocus={(e) => e.target.style.cssText += `border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba\(139, 92, 246, 0\.1\);/, '')}
//                   />
//                 </div>

//                 <div style={styles.inputGroup}>
//                   <label style={styles.label}>
//                     Please provide comments about course content and/or lab exercises
//                   </label>
//                   <textarea
//                     value={userInfo.questionAnswer15}
//                     onChange={(e) => handleUserInfoChange("questionAnswer15", e.target.value)}
//                     style={{...styles.textarea, minHeight: "120px"}}
//                     placeholder="Please share your detailed feedback about course content, lab exercises, depth of topics, course structure, presentation material, etc."
//                     onFocus={(e) => e.target.style.cssText += `border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);`}
//                     onBlur={(e) => e.target.style.cssText = e.target.style.cssText.replace(/border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba\(139, 92, 246, 0\.1\);/, '')}
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Submit Button */}
//           <div style={styles.submitContainer}>
//             <button
//               onClick={handleSubmit}
//               style={styles.submitButton}
//               onMouseEnter={(e) => e.target.style.cssText += 'transform: translateY(-2px); box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);'}
//               onMouseLeave={(e) => e.target.style.cssText = e.target.style.cssText.replace(/transform: translateY\(-2px\); box-shadow: 0 8px 25px rgba\(59, 130, 246, 0\.4\);/, '')}
//             >
//               <Send size={20} />
//               Submit Feedback
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FeedbackForm;


import React from 'react'

const page = () => {
  return (
    <div>
      Feedback
    </div>
  )
}

export default page
