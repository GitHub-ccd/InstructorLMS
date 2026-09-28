'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveStudentStrategy, toggleStudentRemoval } from '../actions';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserX,
  RotateCcw,
  ShieldAlert,
  Maximize2,
  X,
} from 'lucide-react';

export default function StudentDetailClient({
  student,
  allEnrollments = [],
}: {
  student: any;
  allEnrollments?: any[];
}) {
  const router = useRouter();
  const enrollmentsList = allEnrollments.length > 0 ? allEnrollments : [student];
  const [strategyNotes, setStrategyNotes] = useState(
    enrollmentsList.find((e) => e.strategies?.[0]?.strategyNotes)?.strategies[0]?.strategyNotes ||
      student.strategies[0]?.strategyNotes ||
      ''
  );
  const [selectedCourseTab, setSelectedCourseTab] = useState<string>('ALL');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isPendingRemoval, setIsPendingRemoval] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);

  // Compute active enrollments and courses
  const courses = enrollmentsList.map((e) => e.course);
  const allEnrollmentIds = enrollmentsList.map((e) => e.id);
  const isAllRemoved = enrollmentsList.every((e) => e.isRemoved);

  // Filter attendance records by selected course tab
  const displayAttendance = enrollmentsList
    .filter((e) => selectedCourseTab === 'ALL' || e.courseId === selectedCourseTab)
    .flatMap((e) =>
      (e.attendanceRecords || []).map((r: any) => ({
        ...r,
        courseCode: e.course.code,
      }))
    )
    .sort((a, b) => new Date(b.session.date).getTime() - new Date(a.session.date).getTime());

  // Filter homework submissions by selected course tab
  const displayHomework = enrollmentsList
    .filter((e) => selectedCourseTab === 'ALL' || e.courseId === selectedCourseTab)
    .flatMap((e) =>
      (e.homeworkSubmissions || []).map((s: any) => ({
        ...s,
        courseCode: e.course.code,
      }))
    )
    .sort((a, b) => new Date(a.assignment.dueDate).getTime() - new Date(b.assignment.dueDate).getTime());

  const handleSaveStrategy = async () => {
    setIsSaving(true);
    await saveStudentStrategy(student.id, strategyNotes);
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleToggleRemoval = async () => {
    const nextRemoved = !isAllRemoved;
    const courseCodes = courses.map((c) => c.code).join(', ');
    if (
      nextRemoved &&
      !confirm(
        `Remove ${student.name} from the active cohort (${courseCodes})? Historic records will remain preserved.`
      )
    ) {
      return;
    }

    setIsPendingRemoval(true);
    await toggleStudentRemoval(allEnrollmentIds, nextRemoved);
    setIsPendingRemoval(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Back button & Header */}
      <div>
        <Link
          href="/students"
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Student Roster
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-800 pb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Enlarged Avatar with Click-to-Enlarge Overlay */}
            <div
              onClick={() => setShowLightbox(true)}
              className="cursor-pointer relative w-32 h-32 md:w-40 md:h-40 rounded-3xl overflow-hidden border-4 border-slate-700/80 bg-slate-800 shadow-2xl shrink-0 group transition duration-300 hover:border-indigo-500/60"
            >
              <img
                src={student.avatarUrl || '/avatars/default-avatar.svg'}
                alt={student.name}
                className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-semibold gap-1">
                <Maximize2 className="w-5 h-5 text-indigo-300" />
                <span>View Full Size</span>
              </div>
            </div>

            <div className="text-center sm:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <h2 className="text-3xl font-extrabold text-white tracking-tight">{student.name}</h2>
                {isAllRemoved ? (
                  <span className="text-xs bg-rose-950 text-rose-300 px-2.5 py-0.5 rounded-full border border-rose-800/60 font-semibold">
                    Archived / Removed
                  </span>
                ) : (
                  <span className="text-xs bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-800/60 font-semibold">
                    Active Enrolled
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400">
                {student.email || 'No institutional email'}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <span className="text-xs text-slate-400">Enrolled Courses:</span>
                {courses.map((c) => (
                  <span
                    key={c.id}
                    className="text-xs font-semibold bg-indigo-950/70 text-indigo-300 border border-indigo-800/60 px-2.5 py-0.5 rounded-lg"
                  >
                    {c.code}: {c.name}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500 pt-0.5">Click avatar image to inspect full-size photo</p>
            </div>
          </div>

          <div>
            <button
              type="button"
              disabled={isPendingRemoval}
              onClick={handleToggleRemoval}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                isAllRemoved
                  ? 'bg-emerald-950/80 border-emerald-800 text-emerald-300 hover:bg-emerald-900'
                  : 'bg-slate-800 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border-slate-700 hover:border-rose-800'
              }`}
            >
              {isAllRemoved ? (
                <>
                  <RotateCcw className="w-4 h-4" /> Restore to Active Cohort
                </>
              ) : (
                <>
                  <UserX className="w-4 h-4" /> Remove from Cohort
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {isAllRemoved && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
          <span>
            This student has been soft-deleted from active cohort analytics. Their historical attendance and homework
            records remain stored safely in the database and will be restored immediately if reactivated.
          </span>
        </div>
      )}

      {/* Multi-Course Tab Filter */}
      {enrollmentsList.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 text-xs font-semibold w-fit">
          <button
            type="button"
            onClick={() => setSelectedCourseTab('ALL')}
            className={`px-3.5 py-1.5 rounded-xl transition ${
              selectedCourseTab === 'ALL'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Courses ({enrollmentsList.length})
          </button>
          {enrollmentsList.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setSelectedCourseTab(e.courseId)}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                selectedCourseTab === e.courseId
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {e.course.code}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Intervention Strategy Log */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-base border-b border-slate-800 pb-3">
              <FileText className="w-5 h-5" />
              <span>Academic Strategy & Intervention Log</span>
            </div>

            <p className="text-xs text-slate-400">
              Record personalized academic improvement strategies, peer-pairing notes, or office hour agreements.
            </p>

            <textarea
              rows={8}
              value={strategyNotes}
              onChange={(e) => setStrategyNotes(e.target.value)}
              placeholder="Write academic intervention notes here..."
              className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
            />

            <div className="flex items-center justify-between pt-2">
              {saveSuccess ? (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Saved successfully
                </span>
              ) : (
                <span className="text-xs text-slate-500">Auto-timestamped on save</span>
              )}

              <button
                onClick={handleSaveStrategy}
                disabled={isSaving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl transition flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" /> {isSaving ? 'Saving...' : 'Save Strategy'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Attendance & Homework History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Attendance History */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                Attendance History ({displayAttendance.length} Sessions)
              </h3>
              {selectedCourseTab !== 'ALL' && (
                <span className="text-xs text-indigo-400 font-semibold">
                  Filtered by {courses.find((c) => c.id === selectedCourseTab)?.code}
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-800/60">
              {displayAttendance.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">No attendance records logged for this course selection.</p>
              ) : (
                displayAttendance.map((record: any) => (
                  <div key={record.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {selectedCourseTab === 'ALL' && (
                        <span className="text-[10px] font-semibold bg-slate-800 text-indigo-300 border border-slate-700 px-2 py-0.5 rounded-md">
                          {record.courseCode}
                        </span>
                      )}
                      <span className="text-slate-300">
                        Session Date: {new Date(record.session.date).toLocaleDateString()}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        record.status === 'PRESENT'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                          : record.status === 'LATE'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                      }`}
                    >
                      {record.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Homework Submission History */}
          <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                Assessment Deliverables & Grades
              </h3>
              {selectedCourseTab !== 'ALL' && (
                <span className="text-xs text-indigo-400 font-semibold">
                  Filtered by {courses.find((c) => c.id === selectedCourseTab)?.code}
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-800/60">
              {displayHomework.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">No homework deliverables assigned for this course selection.</p>
              ) : (
                displayHomework.map((sub: any) => (
                  <div key={sub.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        {selectedCourseTab === 'ALL' && (
                          <span className="text-[10px] font-semibold bg-slate-800 text-indigo-300 border border-slate-700 px-2 py-0.5 rounded-md">
                            {sub.courseCode}
                          </span>
                        )}
                        <span className="font-semibold text-white">{sub.assignment.title}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        Type: {sub.assignment.type || 'HOMEWORK'} &bull; Due: {new Date(sub.assignment.dueDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-slate-300 font-bold">
                        {sub.grade !== null ? `${sub.grade} / ${sub.assignment.totalPoints}` : 'No Grade'}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          sub.status === 'GRADED'
                            ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                            : sub.status === 'SUBMITTED'
                            ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-800/60'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal (Full-Size Headshot View) */}
      {showLightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowLightbox(false)}
        >
          <div
            className="relative max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-bold text-white text-sm">{student.name}</span>
              <button
                type="button"
                onClick={() => setShowLightbox(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
              <img
                src={student.avatarUrl || '/avatars/default-avatar.svg'}
                alt={student.name}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-center text-xs text-slate-400 italic">Enrolled Student Headshot Asset</p>
          </div>
        </div>
      )}
    </div>
  );
}
