/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, FileText, Download, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { DocumentVersion } from '../../types';
import { getDocumentAccess } from '../../data/documentStorage';

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentTitle: string;
  documentType: string;
  version: DocumentVersion | undefined;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  documentTitle,
  documentType,
  version,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const totalPages = 2; // Simulated pages for PDF view

  if (!isOpen) return null;

  // Gap A7: the only place that answers "can this be opened?". Nothing here invents a URL.
  const access = getDocumentAccess(version?.fileName || documentTitle);

  // Gap A8: a document is a PDF only when its stored file name says so.
  const isPdf = Boolean(version?.fileName?.toLowerCase().endsWith('.pdf'));

  const handleZoomIn = () => setZoom((z) => Math.min(z + 25, 200));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 25, 50));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-4xl h-[85vh] rounded-[16px] shadow-2xl flex flex-col overflow-hidden border border-[#ECEEF3]">
        {/* Top Header */}
        <div className="px-6 py-4 bg-[#14151A] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[8px] bg-[#2ED88A] text-[#14151A] flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-white truncate max-w-md">{documentTitle}</h2>
              <div className="text-[11px] text-[#9CA3AF] flex items-center gap-2">
                <span>Type: {documentType}</span>
                <span>·</span>
                <span>Version: v{version?.versionNumber || 1} ({version?.fileSizeMb || '1.2'} MB)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#23242B] rounded-[8px] px-2 py-1 text-[12px] gap-2 text-[#E5E7EB]">
              <button onClick={handleZoomOut} className="p-1 hover:text-white" title="Zoom Out">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px]">{zoom}%</span>
              <button onClick={handleZoomIn} className="p-1 hover:text-white" title="Zoom In">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[#9CA3AF] hover:text-white hover:bg-[#23242B] rounded-[8px] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Viewer Content Body */}
        <div className="flex-1 bg-[#2C2D35] overflow-auto flex items-center justify-center p-8 relative">
          {/* Watermark overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-10 rotate-[-25deg] z-10">
            <span className="text-[42px] font-black uppercase text-white tracking-widest">
              Ambulance First · Authorized Admin Review Only
            </span>
          </div>

          {/* Document canvas container */}
          <div
            className="bg-white rounded-[8px] shadow-2xl p-12 transition-all relative flex flex-col items-center justify-center min-h-[560px] text-[#111827]"
            style={{ width: `${zoom}%`, maxWidth: '100%' }}
          >
            <div className="absolute top-4 left-6 text-[11px] font-mono text-[#8B8E96] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span>Prototype viewer · no document file is stored or fetched · Page {currentPage} of {totalPages}</span>
            </div>

            <div className="my-12 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-[#EFF6FF] text-[#1565F0] flex items-center justify-center mx-auto shadow-inner">
                <FileText className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-[18px] font-bold text-[#111827]">{documentTitle}</h3>
                <p className="text-[13px] text-[#6B7280] mt-1">
                  Issued by: {version?.issuer || 'Statutory Authority / State Council'}
                </p>
                <p className="text-[12px] text-[#6B7280] font-medium mt-0.5">
                  {version?.documentNumber
                    ? `Document number: ${version.documentNumber}`
                    : 'No document number recorded'}
                </p>
              </div>

              <div className="p-4 bg-[#F8FAFC] rounded-[10px] border border-[#ECEEF3] text-[12px] text-[#4B5563] max-w-md mx-auto">
                <p className="font-semibold text-[#111827] mb-1">Prototype preview — no document content</p>
                {access.reason} Documents are served only through short-lived signed links issued
                after an authorization check; the {isPdf ? 'PDF' : 'file'} version record is stored
                privately and no public path exists.
              </div>
            </div>

            <div className="absolute bottom-4 right-6 text-[11px] font-mono text-[#8B8E96]">
              File hash: not available in prototype
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-3 bg-white border-t border-[#ECEEF3] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 rounded-[6px] text-[12px] font-medium flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <span className="text-[12px] font-medium text-[#4B5563]">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 rounded-[6px] text-[12px] font-medium flex items-center gap-1"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#1565F0] hover:bg-[#1351D0] text-white rounded-[8px] text-[13px] font-medium shadow-sm transition-colors"
            >
              Close Viewer &amp; Return to Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
