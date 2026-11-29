'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  Upload,
  Download,
  Printer,
  User,
  BadgeCheck,
  Briefcase,
  RotateCcw,
  Loader2,
  X,
  Phone,
  Droplets,
  Calendar,
} from 'lucide-react';
import {
  generateIdCardPdf,
  printIdCardPdf,
  IdCardData,
} from '@/lib/generate-id-card';

const DESIGNATION_SUGGESTIONS = [
  'Volunteer',
  'Field Coordinator',
  'Program Officer',
  'Education Mentor',
  'Social Worker',
  'Trustee',
];

export default function IdCardGeneratorPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<IdCardData>({
    cardType: 'VOLUNTEER',
    name: '',
    idNumber: '',
    designation: '',
    photoDataUrl: null,
    phone: '',
    bloodGroup: '',
    validUpto: 'Dec 2027',
  });

  const [downloading, setDownloading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [photoName, setPhotoName] = useState<string>('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be under 5MB.');
      return;
    }

    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photoDataUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setForm((prev) => ({ ...prev, photoDataUrl: null }));
    setPhotoName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReset = () => {
    setForm({
      cardType: 'VOLUNTEER',
      name: '',
      idNumber: '',
      designation: '',
      photoDataUrl: null,
      phone: '',
      bloodGroup: '',
      validUpto: 'Dec 2027',
    });
    setPhotoName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isReady = form.name.trim() && form.idNumber.trim() && form.designation.trim();

  const handleDownloadPdf = async () => {
    if (!isReady) {
      alert('Please enter Name, ID Number, and Designation.');
      return;
    }
    setDownloading(true);
    try {
      await generateIdCardPdf(form, true);
    } catch (err) {
      console.error('Error generating ID Card PDF:', err);
      alert('Failed to generate ID Card PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = async () => {
    if (!isReady) {
      alert('Please enter Name, ID Number, and Designation.');
      return;
    }
    setPrinting(true);
    try {
      await printIdCardPdf(form);
    } catch (err) {
      console.error('Error printing ID Card:', err);
      alert('Failed to open print dialog. Please try again.');
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#0f4a5c]/10 text-[#0f4a5c]">
              <CreditCard className="w-6 h-6" />
            </span>
            Official ID Card Generator
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, preview, download PDF, and print official Employee &amp; Volunteer ID cards.
          </p>
        </div>

        <button
          onClick={handleReset}
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Form
        </button>
      </div>

      {/* Main Grid: Form Left + Live Card Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="xl:col-span-5 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5"
        >
          {/* Card Type Switcher */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Card Category
            </label>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-gray-100 rounded-xl">
              {(['VOLUNTEER', 'EMPLOYEE'] as const).map((type) => {
                const active = form.cardType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, cardType: type }))}
                    className={`py-2.5 px-3 rounded-lg text-sm font-bold transition-all ${
                      active
                        ? type === 'EMPLOYEE'
                          ? 'bg-[#0f4a5c] text-white shadow-sm'
                          : 'bg-[#b8860b] text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {type === 'EMPLOYEE' ? 'Employee ID' : 'Volunteer ID'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Passport Photo
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            {form.photoDataUrl ? (
              <div className="flex items-center gap-4 p-3 bg-teal-50/60 border border-teal-200 rounded-xl">
                <img
                  src={form.photoDataUrl}
                  alt="Uploaded preview"
                  className="w-16 h-20 object-cover rounded-lg border-2 border-[#b8860b] shadow-sm bg-white"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {photoName || 'Uploaded Photo'}
                  </p>
                  <p className="text-xs text-teal-700 mt-0.5">Auto-cropped to portrait ratio</p>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-bold text-[#0f4a5c] hover:underline"
                    >
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 hover:border-[#0f4a5c] hover:bg-teal-50/30 rounded-xl p-5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer group"
              >
                <div className="p-2.5 rounded-full bg-gray-100 group-hover:bg-[#0f4a5c]/10 text-gray-500 group-hover:text-[#0f4a5c] transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-gray-700">Click to upload photo</p>
                  <p className="text-xs text-gray-400">JPG, PNG up to 5MB</p>
                </div>
              </button>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Rahul Sharma"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0f4a5c]/20 focus:border-[#0f4a5c] outline-none text-sm"
              />
            </div>
          </div>

          {/* ID Number */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {form.cardType === 'EMPLOYEE' ? 'Employee ID' : 'Volunteer ID'}{' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <BadgeCheck className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.idNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, idNumber: e.target.value }))}
                placeholder={form.cardType === 'EMPLOYEE' ? 'e.g. CPF-EMP-101' : 'e.g. CPF-VOL-204'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0f4a5c]/20 focus:border-[#0f4a5c] outline-none text-sm font-mono"
              />
            </div>
          </div>

          {/* Designation */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Designation <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setForm((prev) => ({ ...prev, designation: e.target.value }))}
                placeholder="e.g. Field Coordinator"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#0f4a5c]/20 focus:border-[#0f4a5c] outline-none text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {DESIGNATION_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, designation: s }))}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-gray-100 hover:bg-[#0f4a5c]/10 hover:text-[#0f4a5c] text-gray-600 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Back-Card Details */}
          <div className="pt-2 border-t border-gray-100">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Optional Back-Side Details
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> Contact
                </label>
                <input
                  type="text"
                  value={form.phone || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:border-[#0f4a5c] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                  <Droplets className="w-3 h-3" /> Blood Group
                </label>
                <input
                  type="text"
                  value={form.bloodGroup || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, bloodGroup: e.target.value }))}
                  placeholder="O+"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:border-[#0f4a5c] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Valid Upto
                </label>
                <input
                  type="text"
                  value={form.validUpto || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, validUpto: e.target.value }))}
                  placeholder="Dec 2027"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs focus:border-[#0f4a5c] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={!isReady || downloading}
              className="py-3 px-4 bg-gradient-to-r from-[#0f4a5c] to-[#0a313d] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4 text-amber-300" />
              )}
              Download PDF
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={!isReady || printing}
              className="py-3 px-4 bg-gradient-to-r from-[#b8860b] to-[#daa520] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {printing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Printer className="w-4 h-4" />
              )}
              Print ID Card
            </button>
          </div>
        </motion.div>

        {/* Right: Live Premium Front & Back Card Preview */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="xl:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8"
        >
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Live ID Card Preview</h2>
              <p className="text-xs text-gray-500">
                Standard CR80 Vertical Format (54mm × 86mm) — Front &amp; Back
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-50 text-[#0f4a5c] border border-teal-100">
              Print Ready A4 PDF
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 py-4">
            {/* FRONT CARD PREVIEW */}
            <div className="flex flex-col items-center gap-2.5">
              <span className="text-[11px] font-bold tracking-widest uppercase text-gray-400">
                Front Side
              </span>
              <div className="w-[270px] h-[430px] rounded-2xl bg-white shadow-2xl border border-gray-200 overflow-hidden flex flex-col justify-between relative select-none">
                {/* Watermark */}
                <img
                  src="/careplus-logo-final.png"
                  alt=""
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 object-contain opacity-[0.06] pointer-events-none"
                />

                {/* Top Teal Header */}
                <div>
                  <div className="bg-gradient-to-br from-[#0f4a5c] to-[#0a313d] px-3.5 py-3.5 flex items-center gap-3 border-b-[5px] border-[#b8860b]">
                    <div className="w-12 h-12 rounded-xl bg-white p-1 flex-shrink-0 shadow-sm flex items-center justify-center">
                      <img
                        src="/careplus-logo-final.png"
                        alt="Care Plus Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-white leading-tight">
                      <p className="text-[11px] font-black tracking-wide">CARE PLUS FOUNDATION</p>
                      <p className="text-[9px] font-bold text-amber-300 tracking-wider">TRUST (REGD. NGO)</p>
                      <p className="text-[8px] italic text-teal-100 mt-0.5">
                        &quot;Together, We Create Change&quot;
                      </p>
                    </div>
                  </div>

                  {/* Role Badge */}
                  <div className="flex justify-center mt-3.5">
                    <span
                      className={`px-4 py-1 rounded-full text-[9px] font-extrabold tracking-widest uppercase text-white shadow-sm ${
                        form.cardType === 'EMPLOYEE' ? 'bg-[#0a313d]' : 'bg-[#b8860b]'
                      }`}
                    >
                      {form.cardType === 'EMPLOYEE' ? 'Official Employee' : 'Active Volunteer'}
                    </span>
                  </div>

                  {/* Photo Frame */}
                  <div className="flex justify-center mt-3.5">
                    <div className="w-[112px] h-[130px] rounded-xl border-[3px] border-[#b8860b] bg-slate-50 overflow-hidden shadow-md flex items-center justify-center">
                      {form.photoDataUrl ? (
                        <img
                          src={form.photoDataUrl}
                          alt="Member"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center text-gray-400 px-2">
                          <User className="w-10 h-10 mx-auto mb-1 opacity-40" />
                          <span className="text-[9px] font-bold uppercase tracking-wider block">
                            Photo
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Name & Designation */}
                  <div className="text-center px-3 mt-3.5">
                    <h3 className="text-base font-black text-[#0a313d] uppercase tracking-tight truncate">
                      {form.name || 'FULL NAME'}
                    </h3>
                    <p className="text-[11px] font-bold text-[#b8860b] uppercase tracking-wider mt-0.5 truncate">
                      {form.designation || 'DESIGNATION'}
                    </p>
                  </div>

                  {/* ID Box */}
                  <div className="mx-5 mt-3 bg-[#f4f9fa] border border-[#0f4a5c]/30 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span className="text-[9px] font-bold text-gray-500 uppercase">
                      {form.cardType === 'EMPLOYEE' ? 'EMP ID:' : 'VOLUNTEER ID:'}
                    </span>
                    <span className="text-xs font-mono font-black text-[#0a313d]">
                      {form.idNumber || 'CPF-001'}
                    </span>
                  </div>
                </div>

                {/* Bottom Strip */}
                <div className="bg-[#0a313d] text-center py-2 px-2">
                  <p className="text-[8.5px] text-teal-100">www.careplusfoundation.org</p>
                  <p className="text-[7.5px] font-bold text-amber-300 tracking-wider">
                    DARPAN ID: DL/2026/1190987
                  </p>
                </div>
              </div>
            </div>

            {/* BACK CARD PREVIEW */}
            <div className="flex flex-col items-center gap-2.5">
              <span className="text-[11px] font-bold tracking-widest uppercase text-gray-400">
                Back Side
              </span>
              <div className="w-[270px] h-[430px] rounded-2xl bg-white shadow-2xl border border-gray-200 overflow-hidden flex flex-col justify-between relative select-none">
                <div>
                  {/* Top Header */}
                  <div className="bg-[#0a313d] px-3 py-2.5 text-center border-b-[4px] border-[#b8860b]">
                    <p className="text-[11px] font-black text-white tracking-wider">
                      IDENTITY &amp; VERIFICATION
                    </p>
                    <p className="text-[8.5px] font-bold text-amber-300 tracking-wider mt-0.5">
                      CARE PLUS FOUNDATION TRUST
                    </p>
                  </div>

                  {/* Info Card */}
                  <div className="mx-4 mt-3 bg-[#f4f9fa] border border-teal-100 rounded-xl p-2.5 space-y-1.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-semibold">ID Number:</span>
                      <span className="font-mono font-bold text-gray-900">
                        {form.idNumber || 'CPF-001'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-semibold">Contact:</span>
                      <span className="font-bold text-gray-900">
                        {form.phone || '+91 9315152763'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-semibold">Blood Group:</span>
                      <span className="font-bold text-gray-900">{form.bloodGroup || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-semibold">Valid Upto:</span>
                      <span className="font-bold text-gray-900">{form.validUpto || 'Dec 2027'}</span>
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="mx-4 mt-3">
                    <p className="text-[9px] font-extrabold text-[#0f4a5c] uppercase tracking-wider mb-1">
                      Terms &amp; Conditions
                    </p>
                    <ul className="text-[8px] text-gray-600 space-y-0.5 leading-snug">
                      <li>1. This card is the property of Care Plus Foundation Trust and is non-transferable.</li>
                      <li>2. The holder is authorized to represent the Trust strictly within their assigned role.</li>
                      <li>3. If found, please return to the registered office address below.</li>
                    </ul>
                  </div>

                  {/* Office */}
                  <div className="mx-4 mt-2.5 pt-2 border-t border-amber-300/60 text-center">
                    <p className="text-[8.5px] font-extrabold text-[#0f4a5c] uppercase">
                      Registered Office
                    </p>
                    <p className="text-[8px] text-gray-600 mt-0.5">
                      B-6, First Floor, Kalkaji, New Delhi - 110019
                    </p>
                    <p className="text-[8px] text-gray-600">
                      Email: careplusfoundation19@gmail.com
                    </p>
                  </div>
                </div>

                <div>
                  {/* Signature */}
                  <div className="text-center mb-2">
                    <div className="w-28 border-t border-gray-400 mx-auto pt-1">
                      <p className="text-[8.5px] font-bold text-[#0f4a5c]">Authorized Signatory</p>
                    </div>
                  </div>

                  {/* Bottom Strip */}
                  <div className="bg-[#0f4a5c] text-center py-1.5 px-2">
                    <p className="text-[7.5px] font-bold text-white tracking-wider">
                      REG NO: 2026/10/IV/1162 | 80G CERTIFIED
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
