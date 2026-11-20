import React, { useState } from 'react';
import {
  Layers,
  Users,
  Activity,
  Clock,
  Sparkles,
  Building2,
  ChevronRight
} from 'lucide-react';

interface DeptQueueStatus {
  deptId: string;
  deptName: string;
  cabin: string;
  doctorName: string;
  currentServing: number;
  totalWaiting: number;
  avgWaitMins: number;
}

const MOCK_QUEUES: DeptQueueStatus[] = [
  {
    deptId: 'd-1',
    deptName: 'Cardiology',
    cabin: 'Cabin 204',
    doctorName: 'Dr. Srinivas Rao',
    currentServing: 12,
    totalWaiting: 6,
    avgWaitMins: 14
  },
  {
    deptId: 'd-2',
    deptName: 'Endocrinology',
    cabin: 'Cabin 108',
    doctorName: 'Dr. Priya Nair',
    currentServing: 8,
    totalWaiting: 4,
    avgWaitMins: 10
  },
  {
    deptId: 'd-3',
    deptName: 'Orthopedics',
    cabin: 'Cabin 102',
    doctorName: 'Dr. Ananya Roy',
    currentServing: 15,
    totalWaiting: 7,
    avgWaitMins: 18
  },
  {
    deptId: 'd-4',
    deptName: 'Pediatrics',
    cabin: 'Cabin 301',
    doctorName: 'Dr. Priya Sharma',
    currentServing: 6,
    totalWaiting: 3,
    avgWaitMins: 8
  }
];

export const HospitalLiveQueue: React.FC = () => {
  const [queues] = useState<DeptQueueStatus[]>(MOCK_QUEUES);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5">
          <Layers className="h-6 w-6 text-cyan-400" />
          Hospital Department Live Queues
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Master real-time overview of active queue sessions, current serving tokens, and lobby load across all wings.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {queues.map((q) => (
          <div
            key={q.deptId}
            className="rounded-2xl bg-navy-900 border border-navy-700 p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">
                  {q.cabin}
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">{q.deptName}</h3>
                <p className="text-xs text-slate-400">Doctor: {q.doctorName}</p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Serving Now</span>
                <div className="text-2xl font-black text-brand-400">#{q.currentServing}</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-navy-950 border border-navy-800 grid grid-cols-2 gap-2 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">Waiting in Lobby</span>
                <span className="font-bold text-amber-400 text-base">{q.totalWaiting} Patients</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">Estimated Wait</span>
                <span className="font-bold text-cyan-300 text-base">~{q.avgWaitMins} mins</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
