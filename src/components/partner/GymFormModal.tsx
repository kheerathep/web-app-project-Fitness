'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AMENITY_CATALOG, buildAmenity, DISTRICT_LIST } from '@/lib/db/seed-data';
import type {
  AmenityKey,
  GymDTO,
  GymPlanDTO,
  Locale,
  LocalizedString,
  PriceUnit,
} from '@/types/domain';

interface GymFormModalProps {
  open: boolean;
  initialGym?: GymDTO | null;
  onClose: () => void;
  onSaved: (gym: GymDTO, isNew: boolean) => void;
}

const LOCATION_PRESETS = [
  { label: 'Mueang Nakhon Pathom', district: 'Mueang Nakhon Pathom', lat: 13.8199, lng: 100.0622 },
  { label: 'Salaya / Mahidol', district: 'Salaya', lat: 13.7946, lng: 100.3239 },
  { label: 'Kamphaeng Saen', district: 'Kamphaeng Saen', lat: 14.0175, lng: 99.9749 },
  { label: 'Nakhon Chai Si', district: 'Nakhon Chai Si', lat: 13.8007, lng: 100.1867 },
];

interface PlanDraft {
  nameTh: string;
  nameEn: string;
  nameCn: string;
  priceNumeric: string;
  duration: PriceUnit;
  perksText: string;
}

function emptyLocalized(): LocalizedString {
  return { th: '', en: '', cn: '' };
}

function fillLocalized(val: LocalizedString): LocalizedString {
  const fallback = val.en.trim() || val.th.trim() || val.cn.trim();
  return {
    th: val.th.trim() || fallback,
    en: val.en.trim() || fallback,
    cn: val.cn.trim() || fallback,
  };
}

export function GymFormModal({ open, initialGym, onClose, onSaved }: GymFormModalProps) {
  const isEdit = Boolean(initialGym);

  const [activeLocale, setActiveLocale] = useState<Locale>('en');
  const [name, setName] = useState<LocalizedString>(emptyLocalized());
  const [description, setDescription] = useState<LocalizedString>(emptyLocalized());
  const [address, setAddress] = useState<LocalizedString>(emptyLocalized());
  const [district, setDistrict] = useState('Mueang Nakhon Pathom');
  const [lat, setLat] = useState('13.8199');
  const [lng, setLng] = useState('100.0622');
  const [startingPrice, setStartingPrice] = useState('990');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('month');
  const [is24Hours, setIs24Hours] = useState(false);
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<AmenityKey[]>([
    'free_weights',
    'cardio',
    'ac',
  ]);
  const [plans, setPlans] = useState<PlanDraft[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState('/images/gyms/gym-1-thumb.jpg');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/gyms/gym-1-cover.jpg');

  const [uploadingField, setUploadingField] = useState<'thumbnail' | 'cover' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setActiveLocale('en');

    if (initialGym) {
      setName({ ...initialGym.name });
      setDescription({ ...initialGym.description });
      setAddress({ ...initialGym.address });
      setDistrict(initialGym.district || 'Mueang Nakhon Pathom');
      setLat(String(initialGym.lat ?? 13.8199));
      setLng(String(initialGym.lng ?? 100.0622));
      setStartingPrice(String(initialGym.startingPrice ?? 0));
      setPriceUnit(initialGym.priceUnit || 'month');
      setIs24Hours(Boolean(initialGym.is24Hours));
      setContact(initialGym.contact || '');
      setWebsite(initialGym.website || '');
      setTagsText((initialGym.tags || []).join(', '));
      setSelectedAmenities(initialGym.amenities?.map((a) => a.key) || []);
      setPlans(
        (initialGym.plans || []).map((p) => ({
          nameTh: p.name.th,
          nameEn: p.name.en,
          nameCn: p.name.cn,
          priceNumeric: String(p.priceNumeric ?? 0),
          duration: p.duration || 'month',
          perksText: (p.perks || []).map((pk) => pk.en || pk.th).join(', '),
        }))
      );
      setThumbnailUrl(initialGym.thumbnailUrl || '/images/gyms/gym-1-thumb.jpg');
      setCoverImageUrl(initialGym.coverImageUrl || '/images/gyms/gym-1-cover.jpg');
    } else {
      setName(emptyLocalized());
      setDescription(emptyLocalized());
      setAddress(emptyLocalized());
      setDistrict('Mueang Nakhon Pathom');
      setLat('13.8199');
      setLng('100.0622');
      setStartingPrice('990');
      setPriceUnit('month');
      setIs24Hours(false);
      setContact('');
      setWebsite('');
      setTagsText('');
      setSelectedAmenities(['free_weights', 'cardio', 'ac', 'parking']);
      setPlans([
        {
          nameTh: 'รายวัน (Trial Pass)',
          nameEn: 'Day Pass',
          nameCn: '单日体验卡',
          priceNumeric: '150',
          duration: 'day',
          perksText: 'Full gym access, Locker',
        },
        {
          nameTh: 'รายเดือนมาตรฐาน',
          nameEn: 'Monthly Membership',
          nameCn: '标准月卡',
          priceNumeric: '990',
          duration: 'month',
          perksText: 'Unlimited access, Free classes',
        },
      ]);
      setThumbnailUrl('/images/gyms/gym-1-thumb.jpg');
      setCoverImageUrl('/images/gyms/gym-1-cover.jpg');
    }
  }, [open, initialGym]);

  if (!open) return null;

  function toggleAmenity(key: AmenityKey) {
    setSelectedAmenities((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function applyPreset(preset: (typeof LOCATION_PRESETS)[number]) {
    setDistrict(preset.district);
    setLat(String(preset.lat));
    setLng(String(preset.lng));
  }

  function copyEnToEmpty() {
    setName((prev) => fillLocalized(prev));
    setDescription((prev) => fillLocalized(prev));
    setAddress((prev) => fillLocalized(prev));
  }

  function addPlan() {
    setPlans((prev) => [
      ...prev,
      {
        nameTh: '',
        nameEn: '',
        nameCn: '',
        priceNumeric: startingPrice || '990',
        duration: priceUnit,
        perksText: '',
      },
    ]);
  }

  function updatePlan(index: number, patch: Partial<PlanDraft>) {
    setPlans((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }

  function removePlan(index: number) {
    setPlans((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleFileUpload(
    field: 'thumbnail' | 'cover',
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingField(field);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.url) {
        setError(json.error || 'Image upload failed.');
        return;
      }
      if (field === 'thumbnail') setThumbnailUrl(json.data.url);
      else setCoverImageUrl(json.data.url);
    } catch {
      setError('Image upload failed. Please try again.');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normName = fillLocalized(name);
    const normDesc = fillLocalized(description);
    const normAddr = fillLocalized(address);

    if (!normName.en || !normDesc.en || !normAddr.en) {
      setError('Please enter gym name, description, and address.');
      return;
    }

    const latNum = Number(lat);
    const lngNum = Number(lng);
    const priceNum = Number(startingPrice);

    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      setError('Please provide a valid latitude (-90 to 90).');
      return;
    }
    if (!Number.isFinite(lngNum) || lngNum < -180 || lngNum > 180) {
      setError('Please provide a valid longitude (-180 to 180).');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setError('Please provide a valid starting price.');
      return;
    }

    const formattedPlans: GymPlanDTO[] = plans
      .filter((p) => p.nameEn.trim() || p.nameTh.trim() || p.nameCn.trim())
      .map((p) => {
        const pn = Number(p.priceNumeric) || 0;
        const pName = fillLocalized({ th: p.nameTh, en: p.nameEn, cn: p.nameCn });
        const unitTh = p.duration === 'day' ? 'วัน' : 'เดือน';
        const unitEn = p.duration === 'day' ? 'Day' : 'Month';
        const unitCn = p.duration === 'day' ? '天' : '月';
        const perks = p.perksText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((perk) => ({ th: perk, en: perk, cn: perk }));
        return {
          name: pName,
          priceNumeric: pn,
          duration: p.duration,
          price: {
            th: `${pn.toLocaleString()} บาท/${unitTh}`,
            en: `${pn.toLocaleString()} THB/${unitEn}`,
            cn: `${pn.toLocaleString()} 泰铢/${unitCn}`,
          },
          perks,
        };
      });

    const unitTh = priceUnit === 'day' ? 'วัน' : 'เดือน';
    const unitEn = priceUnit === 'day' ? 'Day' : 'Month';
    const unitCn = priceUnit === 'day' ? '天' : '月';

    const payload = {
      name: normName,
      description: normDesc,
      address: normAddr,
      district,
      lat: latNum,
      lng: lngNum,
      startingPrice: priceNum,
      priceUnit,
      priceLabel: {
        th: `${priceNum.toLocaleString()} บาท/${unitTh}`,
        en: `${priceNum.toLocaleString()} THB/${unitEn}`,
        cn: `${priceNum.toLocaleString()} 泰铢/${unitCn}`,
      },
      is24Hours,
      contact: contact.trim() || '-',
      website: website.trim() || '',
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      amenities: selectedAmenities.map((k) => buildAmenity(k)),
      plans: formattedPlans,
      openingHours: {
        status: is24Hours
          ? { th: 'เปิด 24 ชั่วโมง', en: 'Open 24 Hours', cn: '24小时营业' }
          : { th: 'เปิดทุกวัน', en: 'Open Daily', cn: '每日营业' },
        days: [
          {
            day: { th: 'ทุกวัน', en: 'Daily', cn: '每日' },
            time: is24Hours
              ? { th: '24 ชั่วโมง', en: '24 Hours', cn: '24小时' }
              : { th: '06:00 - 22:00', en: '06:00 - 22:00', cn: '06:00 - 22:00' },
          },
        ],
      },
      thumbnailUrl: thumbnailUrl.trim() || '/images/gyms/gym-1-thumb.jpg',
      coverImageUrl: coverImageUrl.trim() || thumbnailUrl.trim() || '/images/gyms/gym-1-cover.jpg',
      gallery: [thumbnailUrl.trim(), coverImageUrl.trim()].filter(Boolean),
    };

    setSubmitting(true);
    try {
      const url = isEdit && initialGym ? `/api/gyms/${initialGym.id}` : '/api/gyms';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to save gym listing.');
        setSubmitting(false);
        return;
      }

      onSaved(json.data as GymDTO, !isEdit);
      onClose();
    } catch {
      setError('Network error while saving gym listing.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gym-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-950 px-6 py-4 text-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-red-400">
              Partner Portal
            </p>
            <h2 id="gym-modal-title" className="text-lg font-extrabold">
              {isEdit ? 'Edit Gym Listing' : 'Submit New Gym'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-700 text-neutral-300 hover:border-white hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 3-Language Content Section */}
          <section className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['en', 'th', 'cn'] as Locale[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setActiveLocale(loc)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase transition-colors ${
                      activeLocale === loc
                        ? 'bg-neutral-950 text-white'
                        : 'border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-950'
                    }`}
                  >
                    {loc === 'en' ? 'EN · English' : loc === 'th' ? 'TH · ไทย' : 'CN · 中文'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={copyEnToEmpty}
                className="text-xs font-bold text-red-600 underline-offset-2 hover:underline"
              >
                Auto-fill empty locales
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Gym Name ({activeLocale.toUpperCase()}) *
                </label>
                <input
                  type="text"
                  value={name[activeLocale]}
                  onChange={(e) => setName((prev) => ({ ...prev, [activeLocale]: e.target.value }))}
                  placeholder={
                    activeLocale === 'th'
                      ? 'เช่น เจ็ทส์ ฟิตเนส นครปฐม'
                      : activeLocale === 'cn'
                        ? '例如：佛统力量健身房'
                        : 'e.g. Iron House Fitness Nakhon Pathom'
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Description ({activeLocale.toUpperCase()}) *
                </label>
                <textarea
                  rows={3}
                  value={description[activeLocale]}
                  onChange={(e) =>
                    setDescription((prev) => ({ ...prev, [activeLocale]: e.target.value }))
                  }
                  placeholder="Describe equipment, atmosphere, classes, and parking..."
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Address ({activeLocale.toUpperCase()}) *
                </label>
                <input
                  type="text"
                  value={address[activeLocale]}
                  onChange={(e) =>
                    setAddress((prev) => ({ ...prev, [activeLocale]: e.target.value }))
                  }
                  placeholder="Street, subdistrict, district, postal code"
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Location, Price & Flags */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                District *
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
              >
                {DISTRICT_LIST.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label.en} ({d.label.th})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Starting Price (THB) *
              </label>
              <input
                type="number"
                min={0}
                step="1"
                required
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Billing Unit
              </label>
              <select
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
              >
                <option value="month">Per Month</option>
                <option value="day">Per Day / Visit</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Latitude *
              </label>
              <input
                type="number"
                step="any"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 font-mono text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Longitude *
              </label>
              <input
                type="number"
                step="any"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 font-mono text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm font-bold text-neutral-900 hover:border-neutral-400">
                <input
                  type="checkbox"
                  checked={is24Hours}
                  onChange={(e) => setIs24Hours(e.target.checked)}
                  className="h-4 w-4 accent-red-600"
                />
                Open 24 Hours
              </label>
            </div>
          </section>

          {/* Nakhon Pathom Coordinate Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <MapPin className="h-3.5 w-3.5 text-red-600" />
              Location Presets:
            </span>
            {LOCATION_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Contact / Website / Tags */}
          <section className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Contact Phone / LINE
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="034-123-456"
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Website URL
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="strength, 24h, muay thai"
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-neutral-950 focus:outline-none"
              />
            </div>
          </section>

          {/* Image Uploads */}
          <section className="grid gap-4 sm:grid-cols-2">
            {/* Thumbnail */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
                Thumbnail Image
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={thumbnailUrl || '/images/gyms/gym-1-thumb.jpg'}
                  alt="Thumbnail preview"
                  className="h-16 w-20 rounded-xl border border-neutral-200 object-cover bg-white"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-600">
                    {uploadingField === 'thumbnail' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => handleFileUpload('thumbnail', e)}
                    />
                  </label>
                  <input
                    type="text"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="/images/gyms/gym-1-thumb.jpg"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* Cover */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
                Cover Banner Image
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={coverImageUrl || '/images/gyms/gym-1-cover.jpg'}
                  alt="Cover preview"
                  className="h-16 w-24 rounded-xl border border-neutral-200 object-cover bg-white"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-600">
                    {uploadingField === 'cover' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload Cover
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => handleFileUpload('cover', e)}
                    />
                  </label>
                  <input
                    type="text"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    placeholder="/images/gyms/gym-1-cover.jpg"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-neutral-600">
              Amenities ({selectedAmenities.length})
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {AMENITY_CATALOG.map((item) => {
                const checked = selectedAmenities.includes(item.key);
                return (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(item.key)}
                      className="sr-only"
                    />
                    <span
                      className={`h-2 w-2 rounded-full ${
                        checked ? 'bg-red-500' : 'bg-neutral-300'
                      }`}
                    />
                    <span className="truncate">{item.label.en}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Membership Plans Builder */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                Membership Plans ({plans.length})
              </p>
              <button
                type="button"
                onClick={addPlan}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-950 px-3 py-1 text-xs font-bold text-neutral-950 hover:bg-neutral-950 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Plan
              </button>
            </div>

            <div className="space-y-3">
              {plans.map((plan, idx) => (
                <div
                  key={idx}
                  className="grid gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[10px] font-bold uppercase text-neutral-500">
                      Plan Name (EN)
                    </label>
                    <input
                      type="text"
                      value={plan.nameEn}
                      onChange={(e) => updatePlan(idx, { nameEn: e.target.value })}
                      placeholder="Monthly Pro"
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[10px] font-bold uppercase text-neutral-500">
                      Price (THB)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={plan.priceNumeric}
                      onChange={(e) => updatePlan(idx, { priceNumeric: e.target.value })}
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[10px] font-bold uppercase text-neutral-500">
                      Duration
                    </label>
                    <select
                      value={plan.duration}
                      onChange={(e) =>
                        updatePlan(idx, { duration: e.target.value as PriceUnit })
                      }
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                    >
                      <option value="day">Per Day</option>
                      <option value="month">Per Month</option>
                    </select>
                  </div>
                  <div className="flex items-end justify-end sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => removePlan(idx)}
                      aria-label="Remove plan"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="sm:col-span-12">
                    <label className="mb-1 block text-[10px] font-bold uppercase text-neutral-500">
                      Perks (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={plan.perksText}
                      onChange={(e) => updatePlan(idx, { perksText: e.target.value })}
                      placeholder="Unlimited gym access, Free Wi-Fi, Locker"
                      className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-neutral-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 hover:border-neutral-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingField !== null}
              className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save Changes' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
