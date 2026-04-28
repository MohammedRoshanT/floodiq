"use client";

import React from "react";

export type Incident = {
  incident_id: string;
  risk_score: number;
  risk_label: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  location: {
    raw: string;
    normalized: string;
    coordinates_available: boolean;
  };
  victims: {
    count_estimate: number | null;
    vulnerable_groups: string[];
    needs: string[];
  };
  resource_required: "BOAT" | "HELICOPTER" | "MEDICAL_TEAM" | "FOOD_DROP" | "SHELTER" | "UNKNOWN";
  source_messages: number[];
  source_count: number;
  social_graph_note: string;
  confidence: "HIGH" | "MEDIUM" | "LOW";
  coordinator_note: string;
};

const getRiskColor = (label: Incident["risk_label"]) => {
  switch (label) {
    case "CRITICAL": return "bg-red-500 text-white";
    case "HIGH": return "bg-orange-500 text-white";
    case "MEDIUM": return "bg-yellow-500 text-white";
    case "LOW": return "bg-green-500 text-white";
    default: return "bg-gray-500 text-white";
  }
};

const getResourceIcon = (resource: Incident["resource_required"]) => {
  switch (resource) {
    case "BOAT": return "🚤";
    case "HELICOPTER": return "🚁";
    case "MEDICAL_TEAM": return "🏥";
    case "FOOD_DROP": return "🍱";
    case "SHELTER": return "⛺";
    default: return "❓";
  }
};

const getConfidenceColor = (confidence: Incident["confidence"]) => {
  switch (confidence) {
    case "HIGH": return "text-green-500";
    case "MEDIUM": return "text-yellow-500";
    case "LOW": return "text-red-500";
    default: return "text-gray-500";
  }
};

export default function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow duration-300 mb-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center space-x-2">
          <span className="font-mono text-sm font-semibold text-gray-700">{incident.incident_id}</span>
          <span className={`px-2 py-1 rounded text-xs font-bold ${getRiskColor(incident.risk_label)}`}>
            {incident.risk_label}
          </span>
        </div>
        <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-gray-200 font-bold text-sm">
          {incident.risk_score}
        </div>
      </div>

      {/* Coordinator Note */}
      <p className="font-bold text-gray-800 mb-3 text-sm">
        {incident.coordinator_note}
      </p>

      {/* Location */}
      <div className="mb-3">
        <div className="flex items-start text-sm text-gray-700 font-medium">
          <span className="mr-1">📍</span>
          <span>{incident.location.normalized}</span>
        </div>
        {incident.location.raw !== incident.location.normalized && (
          <div className="text-xs text-gray-400 ml-5 mt-0.5 italic">
            Raw: {incident.location.raw}
          </div>
        )}
      </div>

      {/* Resources & Victims */}
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <div className="flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-sm font-medium border border-blue-100">
          <span className="mr-1 text-lg">{getResourceIcon(incident.resource_required)}</span>
          {incident.resource_required.replace("_", " ")}
        </div>
        
        {incident.victims.count_estimate && (
          <div className="flex items-center text-gray-600 text-sm font-medium">
            <span className="mr-1 text-lg">👥</span>
            {incident.victims.count_estimate} victims
          </div>
        )}
      </div>

      {/* Vulnerable Groups */}
      {incident.victims.vulnerable_groups && incident.victims.vulnerable_groups.length > 0 && incident.victims.vulnerable_groups[0] !== "unknown" && (
        <div className="flex flex-wrap gap-1 mb-3">
          {incident.victims.vulnerable_groups.map((group, idx) => (
            <span key={idx} className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider">
              {group}
            </span>
          ))}
        </div>
      )}

      {/* Needs */}
      {incident.victims.needs && incident.victims.needs.length > 0 && incident.victims.needs[0] !== "unknown" && (
        <div className="flex flex-wrap gap-1 mb-4">
          {incident.victims.needs.map((need, idx) => (
            <span key={idx} className="bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-md text-xs font-medium uppercase">
              Need: {need}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs text-gray-500 gap-2">
        <div className="flex-1 italic">{incident.social_graph_note}</div>
        <div className="flex items-center gap-3 whitespace-nowrap">
          <span>Sources: {incident.source_count}</span>
          <span className={`font-semibold ${getConfidenceColor(incident.confidence)}`}>
            Confidence: {incident.confidence}
          </span>
        </div>
      </div>
    </div>
  );
}
