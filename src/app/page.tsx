"use client";

import { useState } from "react";

export default function Home() {
  const [pdfText, setPdfText] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [numPages, setNumPages] = useState<number>(0);
  const [generating, setGenerating] = useState(false);

  const handleCreatePdf = async () => {
    setGenerating(true);
    setError("");

    try {
      const response = await fetch("/api/create-pdf");

      if (!response.ok) {
        throw new Error("An error occurred while creating the PDF");
      }

      // Get the blob and trigger download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "generated.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setGenerating(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // PDF file validation
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file!..");
      return;
    }

    setLoading(true);
    setError("");
    setPdfText("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("An error occurred while processing the PDF");
      }

      const data = await response.json();
      setPdfText(data.text);
      setNumPages(data.numPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans min-h-screen p-8">
      <main className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">
          Next.js + Vercel PDF Demo
        </h1>

        {/* pdf-lib: Create PDF Section */}
        <div className="mb-10 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 rounded-xl border border-emerald-200 dark:border-emerald-800">
          <h2 className="text-xl font-semibold mb-3 text-emerald-800 dark:text-emerald-200">
            📄 Create PDF (pdf-lib)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Generate and download a sample PDF created with pdf-lib on the server.
          </p>
          <button
            type="button"
            onClick={handleCreatePdf}
            disabled={generating}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {generating ? (
              <>
                <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Generating...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Create & Download PDF
              </>
            )}
          </button>
        </div>

        {/* pdf-parse: Parse PDF Section */}
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-xl border border-blue-200 dark:border-blue-800">
          <h2 className="text-xl font-semibold mb-3 text-blue-800 dark:text-blue-200">
            📖 Parse PDF (pdf-parse)
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Upload a PDF to extract its text content.
          </p>
          <div>
            <label
              htmlFor="pdf-upload"
              className="block mb-2 text-sm font-medium"
            >
              Select PDF File:
            </label>
            <input
              id="pdf-upload"
              type="file"
              accept="application/pdf"
              onChange={handleFileUpload}
              disabled={loading}
              className="block w-full text-sm border border-gray-300 rounded-lg cursor-pointer bg-white dark:bg-gray-700 dark:border-gray-600 p-2"
            />
          </div>

          {loading && (
            <div className="text-center py-6">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 dark:border-blue-400" />
              <p className="mt-2 text-sm">Processing PDF...</p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {pdfText && (
          <div className="mt-6 p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Extracted Text:</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 px-3 py-1 rounded-full">
                {numPages} pages
              </span>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg max-h-96 overflow-y-auto border border-gray-200 dark:border-gray-700">
              <pre className="whitespace-pre-wrap font-mono text-sm">
                {pdfText}
              </pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
