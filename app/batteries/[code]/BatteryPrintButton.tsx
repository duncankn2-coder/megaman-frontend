'use client';

import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPrint } from '@fortawesome/free-solid-svg-icons';

export default function BatteryPrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:border-[#005288] hover:text-[#005288] transition-colors cursor-pointer"
    >
      <FontAwesomeIcon icon={faPrint} className="text-xs" />
      Print / Save PDF
    </button>
  );
}
