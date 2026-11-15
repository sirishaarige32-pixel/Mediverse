import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Phone, ShieldCheck, Bed, Filter, Navigation, ArrowRight } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Input } from '../../components/ui/Input.js';
import { Button } from '../../components/ui/Button.js';
import { Badge } from '../../components/ui/Badge.js';
import { Hospital } from '../../types/index.js';

export const HospitalFinder: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterIcuOnly, setFilterIcuOnly] = useState(false);

  // Verified hospital database inventory
  const hospitals: Hospital[] = [
    {
      id: 'hosp-001',
      name: 'Apollo City Hospital & Trauma Center',
      registrationNumber: 'KA-MED-4421',
      phone: '+91 80 2345 6789',
      emergencyPhone: '+91 80 2345 0911',
      addressLine: '14th Cross, Outer Ring Road, Bellandur',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pinCode: '560103',
      verificationStatus: 'VERIFIED',
      totalBeds: 250,
      availableGeneralBeds: 18,
      availableIcuBeds: 4,
      departments: ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Pediatrics'],
      opdTimings: '08:00 AM - 08:00 PM',
    },
    {
      id: 'hosp-002',
      name: 'Care Community Hospital',
      registrationNumber: 'KA-MED-8812',
      phone: '+91 80 8765 4321',
      emergencyPhone: '+91 80 8765 9999',
      addressLine: 'Near Bus Stand, Main Road, Whitefield',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      pinCode: '560066',
      verificationStatus: 'VERIFIED',
      totalBeds: 80,
      availableGeneralBeds: 9,
      availableIcuBeds: 1,
      departments: ['General Medicine', 'Pediatrics', 'Gynecology'],
      opdTimings: '09:00 AM - 05:00 PM',
    },
    {
      id: 'hosp-003',
      name: 'Suraksha Rural Health Center',
      registrationNumber: 'AP-MED-1290',
      phone: '+91 866 244 1122',
      emergencyPhone: '+91 866 244 1100',
      addressLine: 'Village Center, Gannavaram Road',
      city: 'Vijayawada',
      district: 'Krishna',
      state: 'Andhra Pradesh',
      pinCode: '521101',
      verificationStatus: 'VERIFIED',
      totalBeds: 45,
      availableGeneralBeds: 12,
      availableIcuBeds: 0,
      departments: ['General Medicine', 'Maternity Care', 'Pediatrics'],
      opdTimings: '08:30 AM - 04:30 PM',
    },
  ];

  const filtered = hospitals.filter((h) => {
    const matchesSearch =
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.pinCode.includes(searchQuery) ||
      h.departments?.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesIcu = filterIcuOnly ? (h.availableIcuBeds || 0) > 0 : true;

    return matchesSearch && matchesIcu;
  });

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Search Header */}
      <div className="space-y-2">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">Find Verified Hospitals</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Discover accredited independent healthcare facilities, check real-time bed capacity, and book doctor consultations.
        </p>
      </div>

      {/* Search Bar & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by hospital name, city, PIN code, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Button
          variant={filterIcuOnly ? 'primary' : 'outline'}
          size="md"
          onClick={() => setFilterIcuOnly(!filterIcuOnly)}
          className="shrink-0"
        >
          <Bed className="h-4 w-4" />
          <span>ICU Available Only</span>
        </Button>
      </div>

      {/* Hospital List */}
      <div className="space-y-4">
        {filtered.map((hosp) => (
          <Card key={hosp.id} className="border-slate-800 hover:border-slate-700 bg-slate-900/60 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-white">{hosp.name}</h2>
                  <Badge variant="verified">
                    <ShieldCheck className="h-3 w-3 mr-1" />
                    Verified Provider
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <span>
                    {hosp.addressLine}, {hosp.city}, {hosp.state} - {hosp.pinCode}
                  </span>
                </div>
              </div>

              {/* Bed Availability Counters */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950/70 text-center">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">General Beds</p>
                  <p className="text-sm font-bold text-emerald-400 font-mono">
                    {hosp.availableGeneralBeds} Available
                  </p>
                </div>
                <div className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950/70 text-center">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">ICU Beds</p>
                  <p
                    className={`text-sm font-bold font-mono ${
                      (hosp.availableIcuBeds || 0) > 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {hosp.availableIcuBeds} Available
                  </p>
                </div>
              </div>
            </div>

            {/* Departments */}
            {hosp.departments && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {hosp.departments.map((dep) => (
                  <span
                    key={dep}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700/50"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            )}

            {/* Actions & Timings */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>OPD: <strong className="text-slate-200">{hosp.opdTimings}</strong></span>
                <a href={`tel:${hosp.phone}`} className="flex items-center gap-1 text-brand-400 hover:underline">
                  <Phone className="h-3 w-3" />
                  <span>{hosp.phone}</span>
                </a>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Link to={`/patient/doctors?hospitalId=${hosp.id}`} className="w-full sm:w-auto">
                  <Button variant="primary" size="sm" className="w-full sm:w-auto">
                    <span>View Doctors</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 rounded-2xl border border-dashed border-slate-800 bg-slate-900/30">
            <p className="text-sm text-slate-400">No verified hospitals match your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};
