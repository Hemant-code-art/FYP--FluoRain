import { useLanguage } from "../context/LanguageContext";
import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  QrCode, 
  Smartphone, 
  Lock, 
  CheckCircle, 
  ArrowRight,
  Loader2,
  Receipt
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function EsewaModal() {
  const { t: translate } = useLanguage();
  const { isEsewaOpen, setIsEsewaOpen, pendingBookingData, completeEsewaPayment } = useApp();

  const [paymentTab, setPaymentTab] = useState('login'); // 'login' or 'qr'
  const [esewaId, setEsewaId] = useState('9841234567');
  const [esewaPass, setEsewaPass] = useState('••••••••');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [txnRef, setTxnRef] = useState('');

  if (!isEsewaOpen || !pendingBookingData) return null;

  const handleSimulatePayment = (e) => {
    e?.preventDefault();
    setIsProcessing(true);

    const generatedTxn = `ESEWA_TXN_${Math.floor(100000 + Math.random() * 900000)}`;

    setTimeout(() => {
      setIsProcessing(false);
      setTxnRef(generatedTxn);
      setPaymentSuccess(true);

      setTimeout(() => {
        completeEsewaPayment(generatedTxn);
        setPaymentSuccess(false);
      }, 1600);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div role="dialog" aria-modal="true" aria-labelledby="esewa-heading" className="fluo-payment relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-sky-200 flex flex-col">
        
        {/* eSewa Branded Top Header */}
        <div className="bg-[#60bb46] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-[#60bb46] font-black text-lg flex items-center justify-center shadow-sm">
              e
            </div>
            <div>
              <h3 id="esewa-heading" className="font-extrabold text-base tracking-tight leading-tight">
                {translate("eSewa Payment Gateway")}
              </h3>
              <p className="text-[11px] text-green-100 font-medium">
                {translate("Simulation · no real payment")}
              </p>
            </div>
          </div>

          <button
            aria-label={translate("Close payment")}
            onClick={() => setIsEsewaOpen(false)}
            className="text-white/80 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Summary Strip */}
        <div className="bg-slate-50 border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between text-xs">
          <div>
            <div className="text-slate-400 font-medium">{translate("Merchant: FluoRain Nepal")}</div>
            <div className="font-bold text-slate-800 truncate max-w-[200px]">
              {pendingBookingData.therapist.name} ({pendingBookingData.selectedMode})
            </div>
          </div>
          <div className="text-right">
            <div className="text-slate-400 font-medium">{translate("Amount to Pay")}</div>
            <div className="text-base font-extrabold text-[#60bb46]">
              Rs. {pendingBookingData.therapist.feeNpr.toLocaleString()} <span className="text-[10px] text-slate-500">NPR</span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          
          {paymentSuccess ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-black text-slate-900">{translate("Payment Successful!")}</h4>
              <p className="text-xs text-slate-600">
                {translate("Transaction Reference:")}{' '}<strong className="text-slate-900 font-mono">{txnRef}</strong>
              </p>
              <div className="text-xs text-emerald-700 bg-emerald-50 py-2 rounded-xl border border-emerald-200">
                {translate("Confirming appointment and notifying counselor...")}
              </div>
            </div>
          ) : (
            <div>
              {/* Payment Method Switcher */}
              <div className="flex border-b border-slate-200 mb-6">
                <button
                  type="button"
                  onClick={() => setPaymentTab('login')}
                  className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition flex items-center justify-center gap-1.5 ${
                    paymentTab === 'login'
                      ? 'border-[#60bb46] text-[#60bb46]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{translate("eSewa ID & MPIN")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentTab('qr')}
                  className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition flex items-center justify-center gap-1.5 ${
                    paymentTab === 'qr'
                      ? 'border-[#60bb46] text-[#60bb46]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{translate("Scan eSewa QR")}</span>
                </button>
              </div>

              {/* Tab 1: Login Form */}
              {paymentTab === 'login' && (
                <form onSubmit={handleSimulatePayment} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {translate("eSewa Mobile Number / ID")}
                    </label>
                    <input
                      type="text"
                      required
                      value={esewaId}
                      onChange={(e) => setEsewaId(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#60bb46]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {translate("eSewa Password / MPIN")}
                    </label>
                    <input
                      type="password"
                      required
                      value={esewaPass}
                      onChange={(e) => setEsewaPass(e.target.value)}
                      placeholder={translate("Enter MPIN")}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#60bb46]/40"
                    />
                  </div>

                  {/* Sandbox test credentials shortcut */}
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                    <span>{translate("Demo Test Wallet:")}{' '}<strong>9841234567</strong></span>
                    <span className="text-emerald-700 font-bold">{translate("Auto-ready")}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3 bg-[#60bb46] hover:bg-[#52a63b] disabled:opacity-60 text-white font-black text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{translate("Verifying with eSewa API...")}</span>
                      </>
                    ) : (
                      <>
                        <span>{translate("Confirm & Pay Rs.")}{' '}{pendingBookingData.therapist.feeNpr}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Tab 2: Scan QR Code */}
              {paymentTab === 'qr' && (
                <div className="text-center py-2 space-y-4">
                  <div className="bg-slate-100 p-4 rounded-2xl w-52 h-52 mx-auto flex flex-col items-center justify-center border-2 border-dashed border-[#60bb46]">
                    <QrCode className="w-36 h-36 text-slate-800" />
                    <span className="text-[10px] text-slate-500 font-mono mt-1">EPAY_FLUX_NEPAL_01</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Open your <strong>eSewa Mobile App</strong> and scan this QR code to complete payment instantly.
                  </p>
                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessing}
                    className="w-full py-2.5 bg-[#60bb46] hover:bg-[#52a63b] text-white text-xs font-bold rounded-xl shadow transition"
                  >
                    {isProcessing ? 'Verifying scanned transaction...' : 'Simulate Successful QR Scan'}
                  </button>
                </div>
              )}

              {/* Security Footnote */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-center space-x-1.5 text-[11px] text-slate-400">
                <Lock className="w-3 h-3 text-emerald-600" />
                <span>256-Bit SSL Encrypted by eSewa Fonepay Network</span>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
