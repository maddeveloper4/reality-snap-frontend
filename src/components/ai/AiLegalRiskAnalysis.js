import React from 'react';
import Badge from './Badge';

export const AiLegalRiskAnalysis = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Legal & Risk Analysis</h3>
    <p className="text-sm text-gray-500 mb-3">AI-generated property risk summary and key legal checks.</p>
    
    <Badge>Low Risk</Badge>
    
    <div className="grid grid-cols-2 gap-y-3 gap-x-8 text-sm mt-3 w-3/4">
      <div className="flex justify-between"><span className="text-gray-500">Title & Ownership</span><span className="font-bold text-gray-900">Clear</span></div>
      <div className="flex justify-between"><span className="text-gray-500">Encumbrance</span><span className="font-bold text-gray-900">No Issue</span></div>
      <div className="flex justify-between"><span className="text-gray-500">Documents</span><span className="font-bold text-gray-900">Verified</span></div>
    </div>
    
    <div className="mt-6">
      <h4 className="text-sm font-bold text-gray-900 mb-1">Concerns</h4>
      <p className="text-sm text-gray-600 mb-4">No major legal concerns identified from available records.</p>
      
      <h4 className="text-sm font-bold text-gray-900 mb-1">Clearances Needed</h4>
      <ul className="text-sm text-gray-600 list-disc pl-4 space-y-1">
        <li>Title check</li>
        <li>EC check</li>
      </ul>
    </div>
  </div>
);

export default AiLegalRiskAnalysis;
