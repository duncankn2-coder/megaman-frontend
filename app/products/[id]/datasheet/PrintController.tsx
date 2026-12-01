"use client";

interface PrintControllerProps {
  documentTitle?: string;
}

export default function PrintController({ documentTitle }: PrintControllerProps) {
  const handleDownload = () => {
    if (documentTitle) {
      document.title = documentTitle;
    }
    window.print();
  };

  return (
    <div className="no-print print:hidden mb-8 p-4 bg-gray-50 border border-gray-200 flex justify-between items-center text-xs">
      <div>
        <span className="font-bold uppercase tracking-wider text-[#005288]">DOWNLOAD DATASHEET</span>
        <p className="text-gray-500 mt-0.5">Click &quot;Download Datasheet&quot; to save or print this datasheet as a PDF.</p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleDownload}
          className="bg-[#005288] hover:bg-[#003c64] text-white px-5 py-2 font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
        >
          Download Datasheet
        </button>
      </div>
    </div>
  );
}
