import React from 'react';
import { FiX, FiCheckCircle } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';

function ModalWrapper({ onClose, title, children }) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={20} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function RegisterModal({ show, onClose, onConfirm, loading, auction }) {
  if (!show) return null;
  return (
    <ModalWrapper onClose={onClose} title="Register for Auction">
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
        By registering, you express intent to bid. You will need to pay the EMD of <strong className="text-slate-900 dark:text-white">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000)}</strong> to be fully approved for bidding.
      </p>
      <div className="bg-amber-50 text-amber-700 text-xs p-4 rounded-xl border border-amber-200 mb-6">
        <strong>Note:</strong> Instructions for EMD payment and document verification will be sent to your registered email after this step.
      </div>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50">Cancel</button>
        <button onClick={onConfirm} disabled={loading} className="px-5 py-2.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50">
          {loading ? 'Registering...' : 'Confirm Registration'}
        </button>
      </div>
    </ModalWrapper>
  );
}

export function PlaceBidModal({ show, onClose, onConfirm, loading, auction, bidAmount, setBidAmount }) {
  if (!show) return null;
  const minBid = (auction.currentHighestBid || auction.reservePrice) + (auction.bidIncrement || 500000);
  return (
    <ModalWrapper onClose={onClose} title="Place Your Bid">
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6 flex justify-between items-center">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">Current Highest Bid</p>
          <p className="text-xl font-black text-slate-900 dark:text-white">{formatPrice(auction.currentHighestBid || auction.reservePrice)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">Min. Increment</p>
          <p className="text-sm font-bold text-brand-600">+{formatPrice(auction.bidIncrement || 500000)}</p>
        </div>
      </div>
      <div className="mb-6">
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Your Bid Amount</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-bold">₹</span>
          <input
            type="number"
            className="w-full pl-8 pr-4 py-3 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl font-bold text-lg focus:outline-none focus:border-brand-500"
            placeholder="Enter amount"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            min={minBid}
            step={auction.bidIncrement || 500000}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Minimum acceptable bid: {formatPrice(minBid)}</p>
      </div>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50">Cancel</button>
        <button onClick={onConfirm} disabled={loading || !bidAmount || Number(bidAmount) < minBid} className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
          {loading ? 'Placing Bid...' : 'Submit Bid'}
        </button>
      </div>
    </ModalWrapper>
  );
}

export function PayEmdModal({ show, onClose, onConfirm, loading, auction }) {
  if (!show) return null;
  return (
    <ModalWrapper onClose={onClose} title="Pay Earnest Money Deposit">
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">EMD Amount Due</p>
        <p className="text-2xl font-black text-slate-900 dark:text-white">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || 500000)}</p>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
        To participate in the live auction, you must lock in your EMD. This amount is fully refundable if you do not win.
      </p>
      <div className="bg-amber-50 text-amber-700 text-xs p-4 rounded-xl border border-amber-200 mb-6">
        <strong>Simulated Payment:</strong> Click 'Pay Now' to simulate a successful transaction.
      </div>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50">Cancel</button>
        <button onClick={onConfirm} disabled={loading} className="px-5 py-2.5 rounded-lg bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 disabled:opacity-50">
          {loading ? 'Processing...' : 'Pay Now'}
        </button>
      </div>
    </ModalWrapper>
  );
}

export function EscrowModal({ show, onClose, onConfirm, loading, auction }) {
  if (!show) return null;
  const emd = auction.emdAmount || (auction.reservePrice * 0.1) || 500000;
  const winning = auction.winningBid?.amount || auction.currentHighestBid;
  return (
    <ModalWrapper onClose={onClose} title="Settle Escrow Account">
      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6 space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 dark:text-slate-400 font-medium">Winning Bid</span>
          <span className="font-bold text-slate-900 dark:text-white">{formatPrice(winning)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 dark:text-slate-400 font-medium">EMD Locked (Already Paid)</span>
          <span className="font-bold text-green-600">- {formatPrice(emd)}</span>
        </div>
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <span className="text-slate-700 dark:text-slate-300 font-bold">Remaining Balance Due</span>
          <span className="text-xl font-black text-brand-600">{formatPrice(winning - emd)}</span>
        </div>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
        Congratulations on winning! Please complete the escrow settlement to transfer funds and begin the property handover process.
      </p>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50">Cancel</button>
        <button onClick={onConfirm} disabled={loading} className="px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 disabled:opacity-50">
          {loading ? 'Processing...' : 'Settle Now'}
        </button>
      </div>
    </ModalWrapper>
  );
}
