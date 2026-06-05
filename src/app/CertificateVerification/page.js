"use client";
import React, { useEffect, useState, useRef, Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Download, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
 
// Create a client component that uses useSearchParams
const CertificateContent = () => {
  const searchParams = useSearchParams();
  const uuid = searchParams.get("uuid");
  const [loading, setLoading] = useState(true);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [fileName, setFileName] = useState("certificate.pdf");
  const [pdfImages, setPdfImages] = useState([]);
  const isMountedRef = useRef(true);
  const baseUrl = "https://project.globalknowledgetech.com:1100";
  
  // Load PDF.js library
  useEffect(() => {
    isMountedRef.current = true;
 
    if (typeof window === "undefined") return;
 
    if (window["pdfjs-dist/build/pdf"]) return;
 
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.async = true;
    script.onload = () => {
      window["pdfjs-dist/build/pdf"].GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    };
    document.body.appendChild(script);
 
    return () => {
      isMountedRef.current = false;
    };
  }, []);
 
  // Fetch certificate when UUID is available
  useEffect(() => {
    if (!uuid) return;
 
    const controller = new AbortController();
    const signal = controller.signal;
 
    const fetchCertificate = async () => {
      try {
        const response = await fetch(`${baseUrl}/certificate/verify/${uuid}`, {
          method: 'GET',
          signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        if (!isMountedRef.current) return;

        const blob = await response.blob();
        setPdfBlob(blob);
        convertPdfToImages(blob);
 
        // Extract filename if available
        const contentDisposition = response.headers.get("content-disposition");
        if (contentDisposition) {
          const match = contentDisposition.match(/filename="(.+)"/);
          if (match && match[1]) {
            setFileName(match[1]);
          }
        }
      } catch (err) {
        console.error("Error fetching certificate:", err);
        toast.error("Could not verify certificate.");
      } finally {
        setLoading(false);
      }
    };
 
    fetchCertificate();
 
    return () => {
      controller.abort();
    };
  }, [uuid]);
 
  // Convert PDF to PNG images
  const convertPdfToImages = async (blob) => {
    try {
      const pdfjsLib = window["pdfjs-dist/build/pdf"];
      const loadingTask = pdfjsLib.getDocument(URL.createObjectURL(blob));
      const pdf = await loadingTask.promise;
      const images = [];
 
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const scale = 2; // High-quality rendering
        const viewport = page.getViewport({ scale });
 
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
 
        await page.render({ canvasContext: context, viewport }).promise;
        images.push(canvas.toDataURL("image/png"));
      }
 
      if (isMountedRef.current) setPdfImages(images);
    } catch (err) {
      console.error("Error converting PDF to images:", err);
      toast.error("Could not render certificate.");
    }
  };
 
  // Download the PDF file
  const handleDownload = () => {
    if (!pdfBlob) return;
 
    const link = document.createElement("a");
    link.href = URL.createObjectURL(pdfBlob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading certificate...");
  };
 
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <p className="text-lg font-medium text-blue-800">Verifying Certificate...</p>
      </div>
    );
  }
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 flex flex-col items-center">
      <div className="bg-[white] rounded-lg shadow-2xl overflow-hidden w-full max-w-3xl p-4">
        <div className="flex justify-between items-center text-xs p-3 rounded-t-md">
          <h2 className="flex gap-2 text-lg font-bold text-black"><CheckCircle className="w-5 h-5 text-[green]" />Certificate Verified</h2>
          <button onClick={handleDownload} className="flex items-center gap-1 bg-[green] text-white px-3 py-1.5 rounded-md hover:bg-black-50 transition">
            <Download className="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>
 
        {/* Display certificate images */}
        <div className="p-4 bg-gray-100 flex flex-col items-center">
          {pdfImages.length > 0 ? (
            pdfImages.map((src, index) => (
              <Image key={index} src={src} alt={`Certificate page ${index + 1}`} className="w-full h-auto rounded border border-gray-200 mb-4 shadow-md" />
            ))
          ) : (
            <p className="text-black text-center">Loading the certificate.</p>
          )}
        </div>
      </div>
    </div>
  );
};
 
// Create a loading fallback component
const LoadingFallback = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <p className="text-lg font-medium text-blue-800">Loading Certificate Verifier...</p>
    </div>
  );
};
 
// Main component that uses Suspense
const CertificateVerifier = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CertificateContent />
    </Suspense>
  );
};
 
export default CertificateVerifier;