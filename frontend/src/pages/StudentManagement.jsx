import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Ban, CheckCircle, ChevronDown, ChevronUp, Search, User, X } from 'lucide-react';
import { adminApi } from '../services/api';

const parseYearNumber = (yearVal) => {
  const match = String(yearVal || '').match(/\d+/);
  return match ? Number(match[0]) : 0;
};

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  const loadStudents = async () => {
    try {
      setError('');
      const data = await adminApi.getStudents();
      setStudents(data);
    } catch (err) {
      setError(err.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleToggleBan = async (student) => {
    setUpdatingId(student.id);
    setError('');
    try {
      const updated = await adminApi.setStudentBan(student.id, !student.banned);
      setStudents((prev) => prev.map((s) => (s.id === student.id ? updated : s)));
    } catch (err) {
      setError(err.message || 'Failed to update student status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const departments = useMemo(() => {
    const unique = new Set();
    students.forEach((s) => {
      if (s.department && s.department.trim()) {
        unique.add(s.department.trim().toUpperCase());
      }
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const displayed = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = students.filter((s) => {
      if (statusFilter === 'active' && (s.banned || !s.profileCompleted)) return false;
      if (statusFilter === 'pending' && (s.banned || s.profileCompleted)) return false;
      if (statusFilter === 'banned' && !s.banned) return false;

      if (deptFilter !== 'all' && (s.department || '').trim().toUpperCase() !== deptFilter) {
        return false;
      }

      if (!q) return true;
      return (
        (s.fullName || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.studentId || '').toLowerCase().includes(q) ||
        (s.department || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q) ||
        (s.clubName || '').toLowerCase().includes(q) ||
        (s.interests || []).some((i) => i.toLowerCase().includes(q)) ||
        (s.skills || []).some((sk) => sk.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'name_asc':
          return (a.fullName || a.email || '').localeCompare(b.fullName || b.email || '');
        case 'name_desc':
          return (b.fullName || b.email || '').localeCompare(a.fullName || a.email || '');
        case 'id_asc':
          return (a.studentId || 'zzz').localeCompare(b.studentId || 'zzz', undefined, { numeric: true });
        case 'dept_asc':
          return (a.department || 'zzz').localeCompare(b.department || 'zzz');
        case 'year_desc':
          return parseYearNumber(b.yearOfStudy) - parseYearNumber(a.yearOfStudy);
        case 'newest':
        default:
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
    });

    return sorted;
  }, [students, search, statusFilter, deptFilter, sortBy]);

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'all' || deptFilter !== 'all' || sortBy !== 'newest';

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setDeptFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-quiche text-brown-800">Student Management</h1>
          <p className="text-xs text-brown-600 mt-0.5">Search, filter, sort, and manage registered student accounts.</p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#F3EAE0] border border-[#D9C7B6] text-[11px] font-mono font-bold text-brown-800 uppercase">
          Showing {displayed.length} of {students.length}
        </span>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="bg-[#F3EAE0] p-3.5 rounded-2xl border border-[#D9C7B6] shadow-sm flex flex-col lg:flex-row gap-2.5 lg:items-center justify-between">
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            placeholder="Search name, email, ID, dept, phone, club, skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 placeholder-brown-800/45 pl-9 pr-3.5 py-2 rounded-xl text-xs focus:border-brown-400 focus:outline-none"
          />
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-brown-400" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 px-3 py-2 rounded-xl text-xs font-bold focus:border-brown-400 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Onboarding Pending</option>
            <option value="banned">Banned</option>
          </select>

          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 px-3 py-2 rounded-xl text-xs font-bold focus:border-brown-400 focus:outline-none cursor-pointer"
          >
            <option value="all">All Depts</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <div className="relative flex items-center">
            <ArrowUpDown size={13} className="absolute left-2.5 text-brown-600 pointer-events-none" />
            <select
              aria-label="Sort students"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#FAF6F1] border border-[#D5C2B0] text-brown-800 pl-7 pr-3 py-2 rounded-xl text-xs font-bold focus:border-brown-400 focus:outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="name_asc">Sort: Name (A–Z)</option>
              <option value="name_desc">Sort: Name (Z–A)</option>
              <option value="id_asc">Sort: Student ID</option>
              <option value="dept_asc">Sort: Department</option>
              <option value="year_desc">Sort: Year (High–Low)</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-2.5 py-2 rounded-xl bg-[#EADFD3] hover:bg-[#DFD0C1] border border-[#D5C2B0] text-brown-800 text-[11px] font-bold uppercase flex items-center gap-1 cursor-pointer"
            >
              <X size={12} /> Reset
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-[#F3EAE0] p-8 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
          Loading students...
        </div>
      ) : displayed.length === 0 ? (
        <div className="bg-[#F3EAE0] p-8 rounded-2xl border border-[#D9C7B6] text-center text-brown-800/60 font-mono text-xs uppercase">
          No matching students found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {displayed.map((student) => {
            const isExpanded = expandedIds.has(student.id);
            return (
              <div
                key={student.id}
                className="bg-[#F3EAE0] p-4 rounded-2xl border border-[#D9C7B6] shadow-sm flex flex-col justify-between gap-3 hover:border-brown-400/50 transition-colors"
              >
                <div className="space-y-2.5">
                  {/* Card Top Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#EADFD3] border border-[#D5C2B0] flex items-center justify-center text-brown-700 shrink-0">
                        <User size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-brown-800 truncate">
                          {student.fullName || 'Incomplete Profile'}
                        </p>
                        <p className="text-[11px] font-mono text-brown-800/65 truncate">{student.email}</p>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                        student.banned
                          ? 'bg-red-200/70 text-red-800'
                          : student.profileCompleted
                          ? 'bg-green-200/70 text-green-800'
                          : 'bg-amber-200/70 text-amber-800'
                      }`}
                    >
                      {student.banned ? 'Banned' : student.profileCompleted ? 'Active' : 'Pending'}
                    </span>
                  </div>

                  {/* Compact Key Info */}
                  {student.profileCompleted ? (
                    <div className="bg-[#EADFD3]/70 border border-[#D9C7B6] rounded-xl p-2.5 text-[11px] text-brown-800 space-y-1">
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 font-semibold">
                        <span>ID: {student.studentId}</span>
                        <span>•</span>
                        <span className="uppercase">{student.department}</span>
                        <span>•</span>
                        <span>Year {student.yearOfStudy}</span>
                      </div>
                      <p className="text-brown-800/80">
                        Phone: <span className="font-mono">{student.phone || '-'}</span>
                        {student.section ? ` • Sec ${student.section}` : ''}
                        {student.batch ? ` • ${student.batch}` : ''}
                      </p>
                      {student.clubName && (
                        <p className="text-brown-800/80 truncate">
                          Club: {student.clubName}{student.clubRole ? ` (${student.clubRole})` : ''}
                        </p>
                      )}

                      {isExpanded && (
                        <div className="pt-1.5 mt-1.5 border-t border-[#D5C2B0] space-y-1 text-[11px] text-brown-800/85">
                          {(student.gender || student.dob) && (
                            <p>
                              {student.gender && <span>Gender: {student.gender}</span>}
                              {student.gender && student.dob && ' • '}
                              {student.dob && <span>DOB: {student.dob}</span>}
                            </p>
                          )}
                          {student.facultyCoordinator && (
                            <p>Coordinator: {student.facultyCoordinator}</p>
                          )}
                          {student.interests?.length > 0 && (
                            <p><strong>Interests:</strong> {student.interests.join(', ')}</p>
                          )}
                          {student.skills?.length > 0 && (
                            <p><strong>Skills:</strong> {student.skills.join(', ')}</p>
                          )}
                          {student.preferredEventTypes?.length > 0 && (
                            <p><strong>Preferred:</strong> {student.preferredEventTypes.join(', ')}</p>
                          )}
                          {student.bio && (
                            <p><strong>Bio:</strong> {student.bio}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] italic text-brown-800/60 bg-[#EADFD3]/50 border border-[#D9C7B6] rounded-xl px-2.5 py-2">
                      Student has not completed onboarding details yet.
                    </p>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#D9C7B6]/70">
                  {student.profileCompleted ? (
                    <button
                      type="button"
                      onClick={() => toggleExpand(student.id)}
                      className="text-[11px] font-bold text-brown-800/75 hover:text-brown-800 flex items-center gap-1 cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      {isExpanded ? 'Less details' : 'Full details'}
                    </button>
                  ) : (
                    <span className="text-[10px] font-mono text-brown-800/50 uppercase">
                      {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : ''}
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={updatingId === student.id}
                    onClick={() => handleToggleBan(student)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shrink-0 cursor-pointer ${
                      student.banned
                        ? 'bg-green-200/70 text-green-800 hover:bg-green-200'
                        : 'bg-red-100 text-red-700 hover:bg-red-200/80'
                    } disabled:opacity-50`}
                  >
                    {student.banned ? <CheckCircle size={12} /> : <Ban size={12} />}
                    {student.banned ? 'Unban' : 'Ban'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
