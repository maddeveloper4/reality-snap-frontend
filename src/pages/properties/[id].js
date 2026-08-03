import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { propertyAPI, aiAPI, leadAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { FiMapPin, FiHeart, FiShare2, FiPhone, FiMessageSquare, FiFlag, FiCheck, FiCalendar, FiHome, FiMaximize, FiLayers, FiStar, FiTrendingUp, FiShield, FiArrowLeft } from 'react-icons/fi';

export default function PropertyDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [aiScore, setAiScore] = useState(null);
  const [saved, setSaved] = useState(false);
  const [emiData, setEmiData] = useState({ loanAmount: '', interestRate: '8.5', tenure: '240' });
  const [emiResult, setEmiResult] = useState(null);

  useEffect(() => {
    if (id) fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    try {
      const { data } = await propertyAPI.getOne(id);
      setProperty(data.data);
      if (user) setSaved(user.savedProperties?.includes(data.data._id));
      if (data.data.aiScore?.overall) setAiScore(data.data.aiScore);
    } catch (err) {
      toast.error('Property not found');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return router.push('/auth/login');
    try {
      const { data } = await propertyAPI.save(property._id);
      setSaved(data.saved);
      toast.success(data.saved ? 'Property saved!' : 'Property unsaved');
    } catch (err) {
      toast.error('Failed to save property');
    }
  };

  const handleInquiry = async () => {
    if (!user) return router.push('/auth/login');
    try {
      await leadAPI.create({
        property: property._id,
        seller: property.owner._id,
        type: 'property_inquiry',
        message: inquiryMsg,
        contactMethod: 'in_app',
      });
      toast.success('Inquiry sent successfully!');
      setShowInquiry(false);
      setInquiryMsg('');
    } catch (err) {
      toast.error('Failed to send inquiry');
    }
  };

  const calculateEMI = async () => {
    try {
      const { data } = await aiAPI.getEMI({ loanAmount: emiData.loanAmount || property.price * 0.8, interestRate: emiData.interestRate, tenure: emiData.tenure });
      setEmiResult(data.data);
    } catch (err) {
      toast.error('Failed to calculate EMI');
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="animate-pulse space-y-4">
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
      </div>
    </div>
  );

  if (!property) return <div className="text-center py-20"><h2 className="text-xl text-slate-500">Property not found</h2></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 mb-4"><FiArrowLeft /> Back to listings</button>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="lg:col-span-2 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 h-[400px]">
          {property.images?.length > 0 ? (
            <img src={property.images[activeImage]?.url} alt={property.title} className="w-full h-full object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-slate-400"><FiHome size={64} /></div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {property.images?.slice(0, 4).map((img, i) => (
            <div key={i} onClick={() => setActiveImage(i)} className={`rounded-lg overflow-hidden cursor-pointer h-[95px] ${activeImage === i ? 'ring-2 ring-brand-500' : ''}`}>
              <img src={img.url} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {property.isVerified && <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full flex items-center gap-1"><FiCheck size={10} /> Verified</span>}
                  <span className="px-2 py-1 bg-brand-100 text-brand-700 text-xs rounded-full">{property.listingType === 'rent' ? 'For Rent' : 'For Sale'}</span>
                  <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs rounded-full">{property.propertyType}</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{property.title}</h1>
                <div className="flex items-center gap-2 text-slate-500 mt-1"><FiMapPin size={14} />{property.address?.locality}, {property.address?.city}, {property.address?.state}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleSave} className={`p-2 rounded-lg border ${saved ? 'bg-red-50 border-red-200 text-red-500' : 'border-slate-200 dark:border-slate-700 text-slate-400'} hover:shadow`}><FiHeart size={20} fill={saved ? 'currentColor' : 'none'} /></button>
                <button className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:shadow"><FiShare2 size={20} /></button>
              </div>
            </div>

            <div className="text-3xl font-bold text-brand-600 mt-4">{formatPrice(property.price)}{property.listingType === 'rent' ? '/month' : ''}</div>
            {property.pricePerSqFt && <p className="text-sm text-slate-500">{formatPrice(property.pricePerSqFt)} per sqft</p>}
          </div>

          {/* Key Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            {[
              { icon: FiHome, label: 'Bedrooms', value: property.bedrooms ? `${property.bedrooms} BHK` : 'N/A' },
              { icon: FiMaximize, label: 'Size', value: formatArea(property.size, property.sizeUnit) },
              { icon: FiLayers, label: 'Floor', value: property.floor ? `${property.floor} of ${property.totalFloors}` : 'N/A' },
              { icon: FiCalendar, label: 'Possession', value: property.possessionStatus?.replace(/_/g, ' ') || 'N/A' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="text-center">
                <Icon className="mx-auto text-brand-500 mb-1" size={20} />
                <div className="text-xs text-slate-500">{label}</div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white capitalize">{value}</div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Description</h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{property.description}</p>
          </div>

          {/* Specifications */}
          <div className="grid md:grid-cols-2 gap-4">
            {[
              ['Facing', property.facing?.replace(/_/g, ' ')],
              ['Furnishing', property.furnishing?.replace(/_/g, ' ')],
              ['Age', property.age?.replace(/_/g, ' ')],
              ['Covered Parking', property.parking?.covered],
              ['Open Parking', property.parking?.open],
              ['Balconies', property.balconies],
              ['Carpet Area', property.carpetArea ? formatArea(property.carpetArea) : null],
              ['Built-up Area', property.builtUpArea ? formatArea(property.builtUpArea) : null],
            ].filter(([_, v]) => v).map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm text-slate-500">{label}</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white capitalize">{value}</span>
              </div>
            ))}
          </div>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((a) => (
                  <span key={a} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm rounded-lg">{a}</span>
                ))}
              </div>
            </div>
          )}

          {/* AI Investment Score */}
          {(aiScore || property.aiScore?.overall) && (
            <div className="bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-900/20 dark:to-brand-800/20 rounded-xl p-6 border border-brand-100 dark:border-brand-800">
              <div className="flex items-center gap-3 mb-4">
                <FiStar className="text-brand-600" size={24} />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">AI Investment Score</h2>
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-2xl font-bold">{(aiScore || property.aiScore)?.overall}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400">{(aiScore || property.aiScore)?.details}</div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  ['Rental Yield', (aiScore || property.aiScore)?.rentalYield],
                  ['Capital Growth', (aiScore || property.aiScore)?.capitalAppreciation],
                  ['Proximity', (aiScore || property.aiScore)?.proximityScore],
                  ['Infrastructure', (aiScore || property.aiScore)?.infrastructureScore],
                  ['Demand/Supply', (aiScore || property.aiScore)?.demandSupplyScore],
                ].map(([label, value]) => value && (
                  <div key={label} className="text-center bg-white dark:bg-slate-800 rounded-lg p-3">
                    <div className="text-lg font-bold text-brand-600">{value}/10</div>
                    <div className="text-xs text-slate-500">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price History */}
          {property.priceHistory?.length > 1 && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2"><FiTrendingUp /> Price History</h2>
              <div className="space-y-2">
                {property.priceHistory.map((entry, i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-sm text-slate-500">{new Date(entry.date).toLocaleDateString()}</span>
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{formatPrice(entry.price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EMI Calculator */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">EMI Calculator</h2>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm text-slate-500 mb-1">Loan Amount</label>
                <input type="number" value={emiData.loanAmount} onChange={(e) => setEmiData({ ...emiData, loanAmount: e.target.value })} placeholder={`${Math.round(property.price * 0.8)}`} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Interest Rate (%)</label>
                <input type="number" step="0.1" value={emiData.interestRate} onChange={(e) => setEmiData({ ...emiData, interestRate: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Tenure (months)</label>
                <input type="number" value={emiData.tenure} onChange={(e) => setEmiData({ ...emiData, tenure: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              </div>
            </div>
            <button onClick={calculateEMI} className="px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Calculate EMI</button>
            {emiResult && (
              <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                <div className="bg-brand-50 dark:bg-brand-900/20 rounded-lg p-3">
                  <div className="text-lg font-bold text-brand-600">{formatPrice(emiResult.emi)}</div>
                  <div className="text-xs text-slate-500">Monthly EMI</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-3">
                  <div className="text-lg font-bold text-slate-700 dark:text-white">{formatPrice(emiResult.totalInterest)}</div>
                  <div className="text-xs text-slate-500">Total Interest</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-3">
                  <div className="text-lg font-bold text-slate-700 dark:text-white">{formatPrice(emiResult.totalPayment)}</div>
                  <div className="text-xs text-slate-500">Total Payment</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Card */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 font-bold text-lg">
                {property.owner?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-slate-900 dark:text-white">{property.owner?.name}</div>
                <div className="text-xs text-slate-500">Property Owner</div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              {property.owner?.phone && (
                <a href={`tel:${property.owner.phone}`} className="flex items-center gap-2 w-full px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition justify-center">
                  <FiPhone size={16} /> Call Now
                </a>
              )}
              {property.owner?.phone && (
                <a href={`https://wa.me/${property.owner.phone}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 w-full px-4 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition justify-center">
                  <FiMessageSquare size={16} /> WhatsApp
                </a>
              )}
              <button onClick={() => setShowInquiry(!showInquiry)} className="flex items-center gap-2 w-full px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition justify-center">
                <FiMessageSquare size={16} /> Send Inquiry
              </button>
            </div>

            {showInquiry && (
              <div className="mt-4">
                <textarea value={inquiryMsg} onChange={(e) => setInquiryMsg(e.target.value)} placeholder="I'm interested in this property..." rows={3} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm mb-2" />
                <button onClick={handleInquiry} className="w-full px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Send</button>
              </div>
            )}

            <button className="flex items-center gap-2 w-full px-4 py-2 text-red-500 text-sm mt-3 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg justify-center"><FiFlag size={14} /> Report this listing</button>
          </div>

          {/* Locality Info */}
          {property.localityInfo && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Locality: {property.address?.locality}</h3>
              <div className="space-y-2 text-sm">
                {property.localityInfo.avgPricePerSqFt && <div className="flex justify-between"><span className="text-slate-500">Avg Price/sqft</span><span className="font-medium">{formatPrice(property.localityInfo.avgPricePerSqFt)}</span></div>}
                {property.localityInfo.trendDirection && <div className="flex justify-between"><span className="text-slate-500">Trend</span><span className={`font-medium ${property.localityInfo.trendDirection === 'up' ? 'text-green-600' : property.localityInfo.trendDirection === 'down' ? 'text-red-600' : 'text-slate-600'}`}>{property.localityInfo.trendDirection}</span></div>}
                {property.localityInfo.rating && <div className="flex justify-between"><span className="text-slate-500">Area Rating</span><span className="font-medium">{property.localityInfo.rating}/5</span></div>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
