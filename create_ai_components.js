const fs = require('fs');
const path = require('path');

const componentsDir = path.join(__dirname, 'frontend/src/components/ai');
if (!fs.existsSync(componentsDir)) {
  fs.mkdirSync(componentsDir, { recursive: true });
}

const badgeContent = `import React from 'react';

export const Badge = ({ children }) => (
  <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-700 px-2 py-1 rounded w-fit mb-3 inline-block">
    {children}
  </span>
);

export default Badge;
`;

const investmentScoreContent = `import React from 'react';
import Badge from './Badge';

export const AiInvestmentScore = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Investment Score</h3>
    <p className="text-sm text-gray-500 mb-3">Overall investment potential based on property + market signals.</p>
    
    <div className="flex gap-12 mt-2">
      <div className="flex flex-col">
        <Badge>AI Insight</Badge>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-5xl font-extrabold text-gray-900">82</span>
          <span className="text-lg font-medium text-gray-500">/ 100</span>
        </div>
      </div>
      
      <div className="flex-1">
        <h4 className="text-sm font-bold text-gray-900 mb-2">Score Breakdown</h4>
        <div className="grid grid-cols-2 gap-y-2 gap-x-8 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-bold">88</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Growth</span><span className="font-bold">86</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Rental</span><span className="font-bold">84</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Demand</span><span className="font-bold">91</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Risk</span><span className="font-bold">72</span></div>
        </div>
      </div>
    </div>
    
    <div className="mt-6 pt-5 border-t border-gray-100">
      <h4 className="text-sm font-bold text-gray-900 mb-1">Recommendation</h4>
      <p className="text-sm text-gray-600">Strong investment potential based on location, growth, rental demand and market signals.</p>
    </div>
  </div>
);

export default AiInvestmentScore;
`;

const growthPredictionContent = `import React from 'react';
import Badge from './Badge';

export const AiGrowthPrediction = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Growth Prediction</h3>
    <p className="text-sm text-gray-500 mb-3">Estimated property appreciation over the next 1-5 years.</p>
    
    <Badge>High Confidence</Badge>
    
    <div className="mt-1">
      <p className="text-xs text-gray-500 font-medium">Projected Value</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹4.72 Cr</div>
    </div>
    
    <div className="grid grid-cols-4 gap-4 mt-6">
      <div>
        <p className="text-xs text-gray-500 mb-1">Now</p>
        <p className="font-bold text-gray-900">₹3.75 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">1Y</p>
        <p className="font-bold text-gray-900">₹3.99 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">3Y</p>
        <p className="font-bold text-gray-900">₹4.47 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">5Y</p>
        <p className="font-bold text-gray-900">₹4.72 Cr</p>
      </div>
    </div>
    
    <div className="mt-5">
      <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded">5Y Change +26.4%</span>
    </div>
  </div>
);

export default AiGrowthPrediction;
`;

const legalRiskContent = `import React from 'react';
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
`;

const propertyValuationContent = `import React from 'react';
import Badge from './Badge';

export const AiPropertyValuation = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Property Valuation</h3>
    <p className="text-sm text-gray-500 mb-3">AI-estimated market value using comparable and market signals.</p>
    
    <Badge>92% Confidence</Badge>
    
    <div className="mt-1">
      <p className="text-xs text-gray-500 font-medium">Estimated Market Value</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹3.82 Cr</div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mt-5 w-2/3">
      <div>
        <p className="text-xs text-gray-500 mb-1">Price / Sq.ft</p>
        <p className="font-bold text-xl text-gray-900">₹9,850</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">vs. Area Avg</p>
        <p className="font-bold text-xl text-gray-900">+4.6%</p>
      </div>
    </div>
    
    <div className="mt-6 pt-5 border-t border-gray-100">
      <p className="text-sm text-gray-600">Valuation is above the local average, supported by location and amenities.</p>
    </div>
  </div>
);

export default AiPropertyValuation;
`;

const marketTrendsContent = `import React from 'react';

export const AiMarketTrends = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Market Trends</h3>
    <p className="text-sm text-gray-500 mb-8">Local price, demand and inventory movement.</p>
    
    <div className="grid grid-cols-3 gap-4 mb-8">
      <div>
        <p className="text-xs text-gray-500 mb-1">Price / sq.ft</p>
        <p className="font-bold text-2xl text-gray-900">₹7,200</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Demand Trend</p>
        <p className="font-bold text-2xl text-gray-900">Rising</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Avg. Days on Market</p>
        <p className="font-bold text-2xl text-gray-900">48</p>
      </div>
    </div>
    
    <div className="mt-auto">
      <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-1 rounded inline-block mb-4">12M Change +8.6%</span>
      <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
        <span className="text-sm font-bold text-gray-900">Signal</span>
        <span className="text-sm font-bold text-green-600">Healthy demand</span>
      </div>
    </div>
  </div>
);

export default AiMarketTrends;
`;

const emiCalculatorContent = `import React from 'react';

export const AiEmiCalculator = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI EMI Calculator</h3>
    <p className="text-sm text-gray-500 mb-6">Estimate monthly loan payments for this property.</p>
    
    <div className="grid grid-cols-3 gap-3 mb-6">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Principal</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">₹3.00 Cr</div>
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest Rate</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">8.5%</div>
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">20 Years</div>
      </div>
    </div>
    
    <div>
      <p className="text-xs text-gray-500 font-medium">Estimated EMI</p>
      <div className="text-4xl font-extrabold text-gray-900 mt-1">₹2,60,000 / month</div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mt-5">
      <div>
        <p className="text-xs text-gray-500 mb-1">Total Interest</p>
        <p className="font-bold text-gray-900">₹3.24 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Total Payment</p>
        <p className="font-bold text-gray-900">₹6.24 Cr</p>
      </div>
    </div>
  </div>
);

export default AiEmiCalculator;
`;

const affordabilityContent = `import React from 'react';

export const AiAffordabilityCalculator = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Affordability Calculator</h3>
    <p className="text-sm text-gray-500 mb-6">See what property price fits your monthly budget.</p>
    
    <div className="grid grid-cols-3 gap-3 mb-4">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Monthly Income</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">₹2.50L</div>
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Existing EMI</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">₹45K</div>
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Down Payment</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">₹50L</div>
      </div>
    </div>
    
    <div className="grid grid-cols-2 gap-3 mb-6 w-2/3">
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Interest</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">8.5%</div>
      </div>
      <div>
        <label className="block text-[10px] uppercase text-gray-500 font-bold mb-1">Tenure</label>
        <div className="bg-gray-50 border border-gray-200 rounded px-3 py-2 text-sm text-gray-600">20 Years</div>
      </div>
    </div>
    
    <div className="grid grid-cols-2 gap-8 mb-6 border-b border-gray-100 pb-5">
      <div>
        <p className="text-xs text-gray-500 mb-1">Maximum Eligible Loan</p>
        <p className="font-bold text-xl text-gray-900">₹2.70 Cr</p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">Maximum Property Budget</p>
        <p className="font-bold text-xl text-gray-900">₹3.20 Cr</p>
      </div>
    </div>
    
    <div className="flex items-center gap-4">
      <span className="text-[10px] font-bold uppercase bg-green-50 text-green-700 px-2 py-1 rounded">Affordable: Yes</span>
      <span className="text-sm font-bold text-gray-900">Recommended EMI ₹1.35L</span>
    </div>
  </div>
);

export default AiAffordabilityCalculator;
`;

const recommendedContent = `import React from 'react';
import Badge from './Badge';

export const AiRecommendedProperties = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full h-full">
    <h3 className="text-lg font-bold text-gray-900">AI Recommended Properties</h3>
    <p className="text-sm text-gray-500 mb-3">Properties matched to the user's preferences and signals.</p>
    
    <Badge>Personalised</Badge>
    
    <div className="space-y-4 mt-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-sm text-gray-900">Skyline Residences</p>
          <p className="text-xs text-gray-500">₹1.25 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">92% Match</span>
      </div>
      
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          <p className="font-bold text-sm text-gray-900">Green Valley Heights</p>
          <p className="text-xs text-gray-500">₹1.68 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">88% Match</span>
      </div>
      
      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div>
          <p className="font-bold text-sm text-gray-900">Urban Crest</p>
          <p className="text-xs text-gray-500">₹1.82 Cr</p>
        </div>
        <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">86% Match</span>
      </div>
    </div>
  </div>
);

export default AiRecommendedProperties;
`;

const chatAssistantContent = `import React from 'react';
import { ArrowRight } from 'lucide-react';

export const AiChatAssistant = () => (
  <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col w-full">
    <h3 className="text-lg font-bold text-gray-900">AI Chat Assistant</h3>
    <p className="text-sm text-gray-500 mb-3">Ask questions about this property, locality or market.</p>
    
    <div className="flex items-center gap-2 mb-4">
      <span className="bg-[#0A2622] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">Realto AI</span>
    </div>
    
    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800 mb-5">
      Is this property a good investment for rental income?
    </div>
    
    <div className="mb-6">
      <p className="text-xs font-bold text-gray-900 mb-2">Quick actions</p>
      <div className="flex flex-wrap gap-2">
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Ask about property</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Expected rent</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">How is locality?</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Risks</button>
        <button className="bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded-full border border-gray-200 transition-colors">Calculate EMI</button>
      </div>
    </div>
    
    <div className="relative mt-auto">
      <input 
        type="text" 
        placeholder="Ask a question..." 
        className="w-full border border-gray-200 rounded-lg pl-3 pr-10 py-2.5 text-sm outline-none focus:border-green-500"
      />
      <button className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 hover:text-green-700">
        <ArrowRight size={16} />
      </button>
    </div>
  </div>
);

export default AiChatAssistant;
`;

fs.writeFileSync(path.join(componentsDir, 'Badge.js'), badgeContent);
fs.writeFileSync(path.join(componentsDir, 'AiInvestmentScore.js'), investmentScoreContent);
fs.writeFileSync(path.join(componentsDir, 'AiGrowthPrediction.js'), growthPredictionContent);
fs.writeFileSync(path.join(componentsDir, 'AiLegalRiskAnalysis.js'), legalRiskContent);
fs.writeFileSync(path.join(componentsDir, 'AiPropertyValuation.js'), propertyValuationContent);
fs.writeFileSync(path.join(componentsDir, 'AiMarketTrends.js'), marketTrendsContent);
fs.writeFileSync(path.join(componentsDir, 'AiEmiCalculator.js'), emiCalculatorContent);
fs.writeFileSync(path.join(componentsDir, 'AiAffordabilityCalculator.js'), affordabilityContent);
fs.writeFileSync(path.join(componentsDir, 'AiRecommendedProperties.js'), recommendedContent);
fs.writeFileSync(path.join(componentsDir, 'AiChatAssistant.js'), chatAssistantContent);

console.log("Successfully created all individual AI component files.");
