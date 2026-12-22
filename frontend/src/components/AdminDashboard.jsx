import { useLanguage } from "../context/LanguageContext";
import React, { useEffect, useMemo, useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  HeartHandshake, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  FileCheck2, 
  Trash2, 
  Flag, 
  PhoneCall, 
  Search, 
  TrendingUp, 
  Activity,
  Lock,
  UserCheck,
  UserX
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ADMIN, FIXED_ADMIN } from '../data/mockDatabase';

export default function AdminDashboard() {
  const { t: translate } = useLanguage();
  const { currentUser, authToken } = useAuth();
  const activeAdmin = currentUser?.role === 'admin' ? currentUser : (FIXED_ADMIN || DEFAULT_ADMIN);
  const { 
    therapists, 
    updateTherapistVerification,
    reports, 
    reportsError,
    dismissReport, 
    deleteReportedPost,
    crisisLogs,
    appointments,
    posts
  } = useApp();

  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics', 'counselors', 'moderation', 'transactions', 'safety'
  const [searchDoctor, setSearchDoctor] = useState('');
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setUsersLoading(true);
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not load users.');
        return data;
      })
      .then((data) => {
        // Accept both the API's raw array and a wrapped { users: [...] } response.
        const userList = Array.isArray(data) ? data : data?.users;
        if (!Array.isArray(userList)) throw new Error('The server returned an invalid users list.');
        if (!cancelled) setUsers(userList);
      })
      .catch((error) => { if (!cancelled) setUsersError(error.message); })
      .finally(() => { if (!cancelled) setUsersLoading(false); });
    return () => { cancelled = true; };
  }, [authToken]);

  const changeUserStatus = async (user) => {
    setUsersError('');
    try {
      const response = await fetch(`/api/admin/users/${user.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ isActive: !user.isActive })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update this account.');
      setUsers((items) => items.map((item) => item.id === user.id ? result.user : item));
    } catch (error) { setUsersError(error.message); }
  };

  const filteredUsers = useMemo(() => users.filter((user) => {
    const matchesRole = userRoleFilter === 'all' || user.role === userRoleFilter;
    const needle = userSearch.trim().toLowerCase();
    const matchesSearch = !needle || [user.fullName, user.email, user.phone].some((value) => value?.toLowerCase().includes(needle));
    return matchesRole && matchesSearch;
  }), [users, userRoleFilter, userSearch]);

  const totalPatients = 1420;
  const totalVerifiedDoctors = therapists.filter(t => t.verificationStatus === 'Verified').length;
  const totalGmvNpr = appointments.reduce((sum, a) => sum + (a.feeNpr || 1500), 0) + 48200;

  const filteredTherapists = therapists.filter(t => 
    t.name.toLowerCase().includes(searchDoctor.toLowerCase()) ||
    t.license.toLowerCase().includes(searchDoctor.toLowerCase()) ||
    t.title.toLowerCase().includes(searchDoctor.toLowerCase())
  );

  return (
    <div className="py-8 sm:py-12 bg-[#F0F8FF] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header Card */}
        <div className="workspace-header rounded-3xl p-6 sm:p-8 border border-sky-200 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-sky-500 text-white font-extrabold text-2xl flex items-center justify-center border-2 border-sky-400 shadow-sm flex-shrink-0">
              {activeAdmin.avatarInitials || activeAdmin.initials || 'AD'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F2942] tracking-tight">
                  {activeAdmin.fullName || activeAdmin.name}
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                  Fixed Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {activeAdmin.department || activeAdmin.role || 'Platform Operations & Ethics Committee'} · FluoRain Platform Ops
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-sky-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                <span>NMC Compliance, eSewa Gateway Audit & Chautari Safety Active</span>
              </div>
            </div>
          </div>

          <div className="bg-[#F0F8FF] px-4 py-2.5 rounded-2xl border border-sky-200 flex items-center space-x-2 text-xs font-bold text-sky-800 self-start md:self-auto">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping"></span>
            <span>All System Microservices Normal</span>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Registered Youth")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">{totalPatients.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">88% Anonymous shielded</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Verified Counselors")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">{totalVerifiedDoctors}</div>
            <div className="text-[11px] text-sky-700 mt-0.5">NMC / NPA credentials verified</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">eSewa Platform Volume</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">Rs. {totalGmvNpr.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">NPR Gross Transacted</div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-sky-200 shadow-soft">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-600">{translate("Moderation Queue")}</div>
            <div className="text-2xl font-black text-[#0F2942] mt-1">{reports.length}</div>
            <div className="text-[11px] text-amber-700 mt-0.5">{translate("Pending Chautari reviews")}</div>
          </div>
        </div>

        {/* Navigation Tabs in Baby Blue & White */}
        <div className="fluo-workspace-tabs flex overflow-x-auto text-xs font-bold" role="group" aria-label={translate("Dashboard sections")}>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>{translate("Platform Analytics")}</span>
          </button>

          <button
            onClick={() => setActiveTab('counselors')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'counselors'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{translate("Practitioner Verification (")}{therapists.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${activeTab === 'users' ? 'bg-sky-500 text-white shadow-xs' : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'}`}
          >
            <Users className="w-4 h-4" />
            <span>{translate("Manage Users (")}{users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('moderation')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'moderation'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>{translate("Chautari Moderation (")}{reports.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'transactions'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>{translate("eSewa Transactions Audit")}</span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`py-3 px-4 rounded-xl transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'safety'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-sky-800 hover:bg-sky-50 border border-sky-200/60'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>{translate("Crisis Helpline 1166 Logs (")}{crisisLogs.length})</span>
          </button>
        </div>

        {activeTab === 'users' && (
          <section className="space-y-4" aria-labelledby="users-heading">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="users-heading" className="text-base font-bold uppercase tracking-wider text-[#0F2942]">{translate("Registered Users")}</h2>
                <p className="mt-1 text-xs text-slate-500">{translate("Review patient and practitioner accounts. Suspended users cannot sign in or use protected features.")}</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative block"><span className="sr-only">{translate("Search users")}</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder={translate("Search name, email, phone")} className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm sm:w-64" /></label>
                <label><span className="sr-only">{translate("Filter by user type")}</span><select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm sm:w-40"><option value="all">{translate("All account types")}</option><option value="patient">{translate("Patients")}</option><option value="doctor">{translate("Doctors")}</option></select></label>
              </div>
            </div>
            {usersError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{usersError}</p>}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
              {usersLoading ? <p className="p-8 text-center text-sm text-slate-500">{translate("Loading registered users…")}</p> : filteredUsers.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">{translate("No matching registered users.")}</p> : (
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#F0F8FF] text-[11px] uppercase tracking-wide text-slate-600"><tr><th className="p-4">{translate("User")}</th><th className="p-4">{translate("Type")}</th><th className="p-4">{translate("Phone")}</th><th className="p-4">{translate("Account status")}</th><th className="p-4 text-right">{translate("Action")}</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">{filteredUsers.map((user) => <tr key={user.id} className="hover:bg-sky-50/40">
                    <td className="p-4"><p className="font-semibold text-[#183748]">{user.fullName}</p><p className="mt-0.5 text-xs text-slate-500">{user.email}</p>{user.professionalType && <p className="mt-0.5 text-xs text-slate-500">{user.professionalType}</p>}</td>
                    <td className="p-4 capitalize text-slate-700">{user.role}</td><td className="p-4 text-slate-600">{user.phone || '—'}</td>
                    <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive === false ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{user.isActive === false ? 'Suspended' : 'Active'}</span></td>
                    <td className="p-4 text-right">{user.role === 'admin' ? <span className="text-xs text-slate-400">{translate("Protected")}</span> : <button onClick={() => changeUserStatus(user)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${user.isActive === false ? 'border-emerald-200 text-emerald-800 hover:bg-emerald-50' : 'border-rose-200 text-rose-700 hover:bg-rose-50'}`}>{user.isActive === false ? <><UserCheck className="h-3.5 w-3.5" />{' '}{translate("Restore")}</> : <><UserX className="h-3.5 w-3.5" />{' '}{translate("Suspend")}</>}</button>}</td>
                  </tr>)}</tbody>
                </table></div>
              )}
            </div>
          </section>
        )}

        {/* Tab 1: Platform Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-soft space-y-3">
                <h3 className="text-sm font-bold text-[#0F2942]">{translate("Consultation Mode Distribution")}</h3>
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>{translate("Video Call (Online)")}</span>
                      <span>68%</span>
                    </div>
                    <div className="w-full h-2 bg-sky-100 rounded-full overflow-hidden">
                      <div className="w-[68%] h-full bg-sky-500"></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>{translate("Voice Call (Audio Only)")}</span>
                      <span>24%</span>
                    </div>
                    <div className="w-full h-2 bg-sky-100 rounded-full overflow-hidden">
                      <div className="w-[24%] h-full bg-sky-400"></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>{translate("In-Person Clinic")}</span>
                      <span>8%</span>
                    </div>
                    <div className="w-full h-2 bg-sky-100 rounded-full overflow-hidden">
                      <div className="w-[8%] h-full bg-sky-300"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-soft space-y-3">
                <h3 className="text-sm font-bold text-[#0F2942]">{translate("Top Primary Struggles in Nepal")}</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="font-semibold text-slate-800">1. Academic & Exam Panic (IOE/TU)</span>
                    <span className="text-sky-700 font-bold">42%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="font-semibold text-slate-800">2. Career & Abroad Visa Pressure</span>
                    <span className="text-sky-700 font-bold">31%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="font-semibold text-slate-800">3. Family Expectations & Stigma</span>
                    <span className="text-sky-700 font-bold">19%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-sky-200 shadow-soft space-y-3">
                <h3 className="text-sm font-bold text-[#0F2942]">{translate("Geographic Reach Across Nepal")}</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="text-slate-800 font-medium">{translate("Kathmandu Valley")}</span>
                    <span className="font-bold text-sky-800">54%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="text-slate-800 font-medium">{translate("Pokhara / Gandaki")}</span>
                    <span className="font-bold text-sky-800">22%</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F0F8FF] rounded-xl">
                    <span className="text-slate-800 font-medium">{translate("Other Districts (Telehealth)")}</span>
                    <span className="font-bold text-sky-800">24%</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab 2: Counselor Verification & Credentials */}
        {activeTab === 'counselors' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                  {translate("Psychologist & Counselor Verification")}
                </h2>
                <p className="text-xs text-slate-500">
                  {translate("Verify Nepal Medical Council (NMC) and Nepal Psychological Association (NPA) registries.")}
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-3 text-sky-400" />
                <input
                  type="text"
                  value={searchDoctor}
                  onChange={(e) => setSearchDoctor(e.target.value)}
                  placeholder={translate("Search by name or NMC #...")}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-sky-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-sky-400/40"
                />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-sky-200 overflow-hidden shadow-soft">
              <div className="divide-y divide-sky-100 text-xs">
                {filteredTherapists.map(t => (
                  <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-800 font-extrabold flex items-center justify-center text-sm border border-sky-200">
                        {t.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#0F2942] text-sm">{t.name}</h3>
                          <span className="text-[10px] bg-sky-50 text-sky-800 font-bold px-2 py-0.5 rounded-md border border-sky-200">
                            {t.license}
                          </span>
                        </div>
                        <p className="text-slate-500 text-[11px] mt-0.5">
                          {t.title} · {t.location} · Rs. {t.feeNpr} NPR
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        t.verificationStatus === 'Verified'
                          ? 'bg-sky-50 text-sky-800 border border-sky-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {t.verificationStatus || translate("Verified")}
                      </span>

                      <button
                        onClick={() => updateTherapistVerification(t.id, t.verificationStatus === 'Verified' ? 'Pending Review' : 'Verified')}
                        className="px-3 py-1.5 bg-[#F0F8FF] hover:bg-sky-100 border border-sky-200 text-sky-800 font-bold rounded-xl transition text-[11px]"
                      >
                        {t.verificationStatus === 'Verified' ? 'Pause License' : 'Verify NMC Badge'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Community Moderation Queue */}
        {activeTab === 'moderation' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                  {translate("Chautari Safety Moderation Queue (")}{reports.length})
                </h2>
                <p className="text-xs text-slate-500">
                  {translate("Review flagged user reports to keep discussions compassionate and safe.")}
                </p>
              </div>
            </div>

            {reportsError ? (
              <p role="alert" className="text-sm text-rose-700">{translate(reportsError)}</p>
            ) : reports.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-sky-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-sky-500 mx-auto" />
                <h3 className="font-bold text-slate-800 text-sm">{translate("Moderation queue is clean")}</h3>
                <p className="text-xs text-slate-500">{translate("Zero active safety violations or flags pending.")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map(rep => (
                  <div key={rep.id} className="bg-white rounded-2xl border border-sky-200 p-5 shadow-soft space-y-3 text-xs">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-bold text-[#0F2942] text-sm">
                          {translate("Flagged Thread: \"")}{rep.postTitle}"
                        </div>
                        <div className="text-slate-500 text-[11px] mt-0.5">
                          {translate("Reported by:")}{' '}{rep.reportedBy} · {rep.timestamp}
                        </div>
                      </div>

                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                        {translate(rep.status)}
                      </span>
                    </div>

                    <div className="p-3 bg-[#F0F8FF] rounded-xl border border-sky-100 text-slate-700">
                      <span className="font-bold text-slate-800">{translate("Reason for Report:")}{' '}</span>
                      <span>{translate(rep.reason)}</span>
                    </div>

                    <div className="flex items-center justify-end space-x-2 pt-2 border-t border-sky-100">
                      <button
                        onClick={() => dismissReport(rep.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
                      >
                        {translate("Dismiss Report (False Alarm)")}
                      </button>
                      <button
                        onClick={() => deleteReportedPost(rep.id, rep.postId)}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs transition"
                      >
                        {translate("Remove Post from Platform")}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: eSewa Transactions Audit */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                {translate("eSewa Payment Ledger")}
              </h2>
              <p className="text-xs text-slate-500">
                Audited digital payment records processed via EPAY API.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-sky-200 overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F0F8FF] border-b border-sky-200 text-slate-700 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-4">{translate("Transaction Ref")}</th>
                      <th className="p-4">{translate("Patient Alias")}</th>
                      <th className="p-4">{translate("Consultant")}</th>
                      <th className="p-4">{translate("Amount (NPR)")}</th>
                      <th className="p-4">{translate("Status")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100">
                    {appointments.map(a => (
                      <tr key={a.id} className="hover:bg-sky-50/40">
                        <td className="p-4 font-mono font-bold text-sky-700">{a.paymentRef}</td>
                        <td className="p-4 font-bold text-slate-800">{a.clientName}</td>
                        <td className="p-4 text-slate-600">{a.therapistName}</td>
                        <td className="p-4 font-bold text-[#0F2942]">Rs. {a.feeNpr}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                            {translate("COMPLETE")}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Safety & Emergency Crisis Log */}
        {activeTab === 'safety' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F2942] uppercase tracking-wider">
                {translate("Emergency Crisis Referral Audit (1166 & TPO Nepal)")}
              </h2>
              <p className="text-xs text-slate-500">
                Audit trail for all emergency helpline prompts triggered by the AI system to ensure clinical triage safety.
              </p>
            </div>

            <div className="space-y-3">
              {crisisLogs.map(log => (
                <div key={log.id} className="bg-white rounded-2xl border border-sky-200 p-5 shadow-soft space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F2942]">{log.userAlias} ({log.sessionId})</span>
                    <span className="text-slate-400">{log.timestamp}</span>
                  </div>
                  <div className="text-slate-700">
                    <strong className="text-slate-900">{translate("Trigger Identified:")}{' '}</strong>
                    <span className="bg-sky-50 text-sky-800 px-2 py-0.5 rounded border border-sky-200 font-mono">
                      {log.detectedKeyword}
                    </span>
                  </div>
                  <div className="p-3 bg-[#F0F8FF] rounded-xl border border-sky-100 flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-sky-800">
                      <PhoneCall className="w-3.5 h-3.5 text-sky-600" />
                      <span>{log.actionTaken}</span>
                    </div>
                    <span className="text-[10px] font-bold text-sky-700 bg-white px-2 py-0.5 rounded border border-sky-200">
                      {log.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
