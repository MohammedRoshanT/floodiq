"use client";

import React from "react";

export type SummaryData = {
  total_messages_received: number;
  unique_incidents_identified: number;
  critical_count: number;
  high_count: number;
  processing_timestamp: string;
};

export default function SummaryStats({ summary }: { summary: SummaryData }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {/* Total Messages */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">
          Total Messages
        </div>
        <div className="text-2xl font-bold text-gray-800">
          {summary.total_messages_received}
        </div>
      </div>

      {/* Unique Incidents */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="text-blue-500 text-xs font-medium uppercase tracking-wider mb-1">
          Unique Incidents
        </div>
        <div className="text-2xl font-bold text-blue-700">
          {summary.unique_incidents_identified}
        </div>
      </div>

      {/* Critical Count */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="text-red-500 text-xs font-medium uppercase tracking-wider mb-1">
          Critical Priority
        </div>
        <div className="text-2xl font-bold text-red-600">
          {summary.critical_count}
        </div>
      </div>

      {/* High Priority Count */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="text-orange-500 text-xs font-medium uppercase tracking-wider mb-1">
          High Priority
        </div>
        <div className="text-2xl font-bold text-orange-600">
          {summary.high_count}
        </div>
      </div>
    </div>
  );
}
