
import { useMemo, useState, useEffect } from "react";
import { FileBarChart as FileBar } from "lucide-react";
import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell, LineChart, Line, CartesianGrid, XAxis, YAxis, Legend } from "recharts";
import { fetchEmployees, fetchLeaveRequests, fetchAttendanceRecords, fetchAssets } from "../services/workforceApi.js";

import { makeCsv } from "../utils/csv.js";
import { buildMonthlyAttendance, buildAssetDistribution, buildLeaveDistribution, buildAttendanceDistribution, buildReportExport } from "../utils/reportData.js";

function StatCard({ title, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</h3>
        <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export default function Reports() {
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [assets, setAssets] = useState([]);
  const [unavailable, setUnavailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [checkedAt, setCheckedAt] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const sources = [
        ["employees", fetchEmployees, setEmployees],
        ["leave", fetchLeaveRequests, setLeaves],
        ["attendance", fetchAttendanceRecords, setAttendance],
        ["assets", fetchAssets, setAssets],
      ];
      const results = await Promise.allSettled(sources.map(([, fetchRows]) =>
        Promise.resolve().then(() => fetchRows())));
      if (cancelled) return;
      const failed = [];
      results.forEach((result, index) => {
        const [label, , setRows] = sources[index];
        if (result.status === "fulfilled" && Array.isArray(result.value)) setRows(result.value);
        else { failed.push(label); setRows([]); }
      });
      setUnavailable(failed);
      setCheckedAt(new Date());
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const totalEmployees = employees.length;
  const totalLeaves = leaves.length;

  const assetSummary = useMemo(() => buildAssetDistribution(assets), [assets]);

  const leaveSummary = useMemo(() => buildLeaveDistribution(leaves), [leaves]);
  const attendanceSummary = useMemo(() => buildAttendanceDistribution(attendance), [attendance]);
  const monthly = useMemo(() => buildMonthlyAttendance(attendance), [attendance]);

  function exportSummary() {
    const csv = makeCsv(buildReportExport({ employees, leaves, attendance, assets, unavailable }));
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "workforcehub-report-summary.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <FileBar size={17} />
            <span>WorkforceHub / Reports</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Reports & Analytics</h1>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
        <button type="button" disabled={loading || !checkedAt || unavailable.length === 4} onClick={exportSummary} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50">Export summary CSV</button>
        <button type="button" disabled={loading} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50" onClick={() => {
          setLoading(true); setUnavailable([]); setRefresh(value => value + 1);
        }}>{loading ? "Refreshing…" : "Refresh reports"}</button>
        </div>
      </div>
      {checkedAt && !loading && <p className="text-xs text-slate-500">Last checked: <time dateTime={checkedAt.toISOString()}>{checkedAt.toLocaleString()}</time></p>}

      {unavailable.length > 0 && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Could not load: {unavailable.join(", ")}. Other report data is shown when available.
        </p>
      )}
      <p className="text-sm text-slate-500">This view summarizes the records returned by the API. It is not an organization-wide audit.</p>
      {loading && (
        <p role="status" className="text-sm text-slate-500">Loading report data…</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total Employees" value={loading || unavailable.includes("employees") ? "—" : totalEmployees} subtitle="Employees in the loaded data" />
        <StatCard title="Attendance Records" value={loading || unavailable.includes("attendance") ? "—" : attendance.length} subtitle="Attendance entries in the loaded data" />
        <StatCard title="Leave Requests" value={loading || unavailable.includes("leave") ? "—" : totalLeaves} subtitle="Leave requests in the loaded data" />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="leave-status-heading">
        <h2 id="leave-status-heading" className="font-semibold">Leave request status</h2>
        {loading ? <p className="mt-3 text-sm text-slate-500">Loading leave data…</p> : unavailable.includes("leave") ? <p className="mt-3 text-sm text-slate-500">Leave data is unavailable.</p> : !leaves.length ? <p className="mt-3 text-sm text-slate-500">No leave requests returned.</p> : <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{leaveSummary.map(({status,count}) => <div key={status} className="rounded-lg bg-slate-50 p-3"><dt className="text-sm text-slate-600">{status}</dt><dd className="text-xl font-semibold">{count}</dd></div>)}</dl>}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="attendance-status-heading">
        <h2 id="attendance-status-heading" className="font-semibold">Attendance status totals</h2>
        <p className="mt-2 text-xs text-slate-500">All loaded attendance records, independent of the monthly chart.</p>
        {loading ? <p className="mt-3 text-sm text-slate-500">Loading attendance data…</p> : unavailable.includes("attendance") ? <p className="mt-3 text-sm text-slate-500">Attendance data is unavailable.</p> : !attendance.length ? <p className="mt-3 text-sm text-slate-500">No attendance records returned.</p> : <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{attendanceSummary.map(({status,count}) => <div key={status} className="rounded-lg bg-slate-50 p-3"><dt className="text-sm text-slate-600">{status}</dt><dd className="text-xl font-semibold">{count}</dd></div>)}</dl>}
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Asset Distribution</h2>
          {loading ? <p className="mt-3 text-sm text-slate-500">Loading asset data…</p> : unavailable.includes("assets") ? (
            <p className="mt-3 text-sm text-slate-500">Asset data is unavailable.</p>
          ) : !loading && assets.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No asset records to chart.</p>
          ) : <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={assetSummary.filter(entry => entry.value > 0)} dataKey="value" nameKey="name" innerRadius={48} outerRadius={86} paddingAngle={4}>
                  {assetSummary.filter(entry => entry.value > 0).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>}
          {!loading && !unavailable.includes("assets") && assets.length > 0 && (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {assetSummary.map(entry => <div key={entry.name} className="rounded-lg bg-slate-50 p-2"><dt>{entry.name}</dt><dd className="font-semibold">{entry.value}</dd></div>)}
            </dl>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="font-semibold">Monthly Attendance</h2>
          <p className="mt-2 text-xs text-slate-500">Present, absent and late records for up to six months.</p>
          {loading ? <p className="mt-3 text-sm text-slate-500">Loading attendance data…</p> : unavailable.includes("attendance") ? (
            <p className="mt-3 text-sm text-slate-500">Attendance data is unavailable.</p>
          ) : !loading && monthly.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No present, absent or late records to chart.</p>
          ) : <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#10b981" />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" />
                <Line type="monotone" dataKey="late" stroke="#f59e0b" />
              </LineChart>
            </ResponsiveContainer>
          </div>}
          {!loading && !unavailable.includes("attendance") && monthly.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Monthly attendance record counts</caption>
                <thead><tr><th scope="col">Month</th><th scope="col">Present</th><th scope="col">Absent</th><th scope="col">Late</th></tr></thead>
                <tbody>{monthly.map(row => <tr className="border-t border-slate-100" key={row.month}><th scope="row">{row.month}</th><td>{row.present}</td><td>{row.absent}</td><td>{row.late}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
