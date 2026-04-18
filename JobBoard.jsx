import { useState, useEffect, useRef } from "react";

const STATUSES = [
  { key: "wishlist", label: "目标", color: "bg-gray-100 text-gray-700", dot: "bg-gray-400", border: "border-gray-200" },
  { key: "applied", label: "已投递", color: "bg-blue-100 text-blue-700", dot: "bg-blue-500", border: "border-blue-200" },
  { key: "written_test", label: "笔试/测评", color: "bg-purple-100 text-purple-700", dot: "bg-purple-500", border: "border-purple-200" },
  { key: "interview", label: "面试中", color: "bg-amber-100 text-amber-700", dot: "bg-amber-500", border: "border-amber-200" },
  { key: "offer", label: "Offer", color: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500", border: "border-emerald-200" },
  { key: "rejected", label: "已拒绝", color: "bg-red-100 text-red-600", dot: "bg-red-400", border: "border-red-200" },
  { key: "withdrawn", label: "已放弃", color: "bg-slate-100 text-slate-500", dot: "bg-slate-400", border: "border-slate-200" },
];

const PRIORITY = {
  high: { label: "紧急", color: "text-red-600 bg-red-50 border border-red-200" },
  medium: { label: "正常", color: "text-amber-600 bg-amber-50 border border-amber-200" },
  low: { label: "低", color: "text-slate-500 bg-slate-50 border border-slate-200" },
};

const MATERIAL_TEMPLATES = ["简历", "求职信/自我介绍", "成绩单", "英语成绩单", "推荐信", "作品集", "研究成果", "网申表单"];

const SAMPLE_DATA = [
  {
    id: "1", company: "字节跳动", role: "AI产品经理", type: "校招", status: "interview",
    priority: "high", deadline: "2025-05-01", appliedDate: "2025-04-10",
    salary: "35-45K×16", location: "北京", url: "",
    materials: [{ name: "简历", done: true }, { name: "求职信/自我介绍", done: true }, { name: "网申表单", done: true }],
    interviews: [
      { round: "一面", date: "2025-04-18", result: "通过", notes: "技术面，问了NL2SQL项目细节" },
      { round: "二面", date: "2025-04-25", result: "待定", notes: "" },
    ],
    notes: "重点准备Text2SQL项目，突出端到端准确率86%和5人天节省",
    createdAt: "2025-04-10",
  },
  {
    id: "2", company: "百度智能云", role: "产品经理", type: "校招", status: "offer",
    priority: "high", deadline: "2025-04-20", appliedDate: "2025-04-05",
    salary: "28-35K×15", location: "北京",
    materials: [{ name: "简历", done: true }, { name: "网申表单", done: true }, { name: "成绩单", done: true }],
    interviews: [
      { round: "一面", date: "2025-04-12", result: "通过", notes: "" },
      { round: "二面", date: "2025-04-17", result: "通过", notes: "" },
      { round: "HR面", date: "2025-04-19", result: "通过", notes: "" },
    ],
    notes: "已拿Offer，薪资谈判中",
    createdAt: "2025-04-05",
  },
  {
    id: "3", company: "腾讯云", role: "AI产品经理", type: "校招", status: "written_test",
    priority: "medium", deadline: "2025-05-10", appliedDate: "2025-04-14",
    salary: "30-40K×16", location: "深圳",
    materials: [{ name: "简历", done: true }, { name: "网申表单", done: true }, { name: "求职信/自我介绍", done: false }],
    interviews: [],
    notes: "笔试4月30日，重点复习SQL、数据分析",
    createdAt: "2025-04-14",
  },
  {
    id: "4", company: "阿里云", role: "产品经理（智能化）", type: "校招", status: "applied",
    priority: "medium", deadline: "2025-05-05", appliedDate: "2025-04-16",
    salary: "30-40K×14", location: "杭州",
    materials: [{ name: "简历", done: true }, { name: "网申表单", done: true }],
    interviews: [],
    notes: "",
    createdAt: "2025-04-16",
  },
  {
    id: "5", company: "华为", role: "数据/AI产品专家", type: "校招", status: "wishlist",
    priority: "low", deadline: "2025-05-20", appliedDate: "",
    salary: "面议", location: "深圳",
    materials: [{ name: "简历", done: false }, { name: "成绩单", done: false }],
    interviews: [],
    notes: "待确认岗位是否符合要求",
    createdAt: "2025-04-18",
  },
];

const defaultApp = {
  company: "", role: "", type: "校招", status: "wishlist", priority: "medium",
  deadline: "", appliedDate: "", salary: "", location: "", url: "", notes: "",
  materials: MATERIAL_TEMPLATES.slice(0, 3).map(n => ({ name: n, done: false })),
  interviews: [],
};

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function getStatusMeta(key) {
  return STATUSES.find(s => s.key === key) || STATUSES[0];
}

function Initials({ name, size = 36 }) {
  const colors = ["bg-blue-500", "bg-purple-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-teal-500", "bg-indigo-500"];
  const idx = name.charCodeAt(0) % colors.length;
  const char = name.charAt(0);
  return (
    <div className={`${colors[idx]} text-white rounded-lg flex items-center justify-center font-semibold shrink-0`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {char}
    </div>
  );
}

function StatusBadge({ status }) {
  const m = getStatusMeta(status);
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${m.color}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />{m.label}
  </span>;
}

function DeadlineBadge({ date }) {
  if (!date) return null;
  const days = daysUntil(date);
  if (days === null) return null;
  const urgent = days <= 3;
  const soon = days <= 7;
  const passed = days < 0;
  const cls = passed ? "text-slate-400" : urgent ? "text-red-600 bg-red-50 font-semibold" : soon ? "text-amber-600 bg-amber-50" : "text-slate-500";
  return <span className={`text-xs px-1.5 py-0.5 rounded ${cls}`}>
    {passed ? "已过期" : days === 0 ? "今天截止!" : `${days}天后截止`}
  </span>;
}

function ProgressBar({ materials }) {
  if (!materials.length) return null;
  const done = materials.filter(m => m.done).length;
  const pct = Math.round((done / materials.length) * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-slate-100 rounded-full h-1.5">
        <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-slate-400">{done}/{materials.length}</span>
    </div>
  );
}

export default function JobBoard() {
  const [apps, setApps] = useState([]);
  const [view, setView] = useState("kanban");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editApp, setEditApp] = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(defaultApp);
  const [newMatName, setNewMatName] = useState("");
  const [newIntRound, setNewIntRound] = useState("");
  const [newIntDate, setNewIntDate] = useState("");
  const [sortBy, setSortBy] = useState("deadline");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("job_apps");
        if (res && res.value) setApps(JSON.parse(res.value));
        else setApps(SAMPLE_DATA);
      } catch { setApps(SAMPLE_DATA); }
    })();
  }, []);

  const save = async (data) => {
    setSaving(true);
    try { await window.storage.set("job_apps", JSON.stringify(data)); } catch {}
    setTimeout(() => setSaving(false), 600);
  };

  const updateApps = (newApps) => { setApps(newApps); save(newApps); };

  const filtered = apps.filter(a => {
    const q = search.toLowerCase();
    const matchQ = !q || a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.location?.toLowerCase().includes(q);
    const matchS = filterStatus === "all" || a.status === filterStatus;
    const matchT = filterType === "all" || a.type === filterType;
    return matchQ && matchS && matchT;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "deadline") return (a.deadline || "9999") < (b.deadline || "9999") ? -1 : 1;
    if (sortBy === "company") return a.company.localeCompare(b.company);
    if (sortBy === "created") return b.createdAt > a.createdAt ? 1 : -1;
    return 0;
  });

  const stats = {
    total: apps.length,
    active: apps.filter(a => !["rejected", "withdrawn"].includes(a.status)).length,
    interviews: apps.filter(a => a.status === "interview").length,
    offers: apps.filter(a => a.status === "offer").length,
    upcoming: apps.filter(a => { const d = daysUntil(a.deadline); return d !== null && d >= 0 && d <= 7; }).length,
  };

  const openAdd = () => {
    setEditApp(null);
    setForm({ ...defaultApp, createdAt: new Date().toISOString().split("T")[0] });
    setShowModal(true);
  };

  const openEdit = (app) => {
    setEditApp(app);
    setForm({ ...app });
    setShowModal(true);
    setDetail(null);
  };

  const submitForm = () => {
    if (!form.company || !form.role) return;
    let newApps;
    if (editApp) {
      newApps = apps.map(a => a.id === editApp.id ? { ...form, id: editApp.id, updatedAt: new Date().toISOString().split("T")[0] } : a);
    } else {
      newApps = [...apps, { ...form, id: Date.now().toString(), createdAt: new Date().toISOString().split("T")[0] }];
    }
    updateApps(newApps);
    setShowModal(false);
    setDetail(editApp ? { ...form, id: editApp.id } : null);
  };

  const deleteApp = (id) => {
    if (!confirm("确认删除这条申请记录？")) return;
    const newApps = apps.filter(a => a.id !== id);
    updateApps(newApps);
    setDetail(null);
  };

  const changeStatus = (id, status) => {
    const newApps = apps.map(a => a.id === id ? { ...a, status } : a);
    updateApps(newApps);
    if (detail?.id === id) setDetail(prev => ({ ...prev, status }));
  };

  const toggleMaterial = (appId, idx) => {
    const newApps = apps.map(a => {
      if (a.id !== appId) return a;
      const mats = a.materials.map((m, i) => i === idx ? { ...m, done: !m.done } : m);
      return { ...a, materials: mats };
    });
    updateApps(newApps);
    if (detail?.id === appId) {
      setDetail(prev => ({ ...prev, materials: prev.materials.map((m, i) => i === idx ? { ...m, done: !m.done } : m) }));
    }
  };

  const addFormMaterial = () => {
    if (!newMatName.trim()) return;
    setForm(f => ({ ...f, materials: [...f.materials, { name: newMatName.trim(), done: false }] }));
    setNewMatName("");
  };

  const addFormInterview = () => {
    if (!newIntRound.trim()) return;
    setForm(f => ({ ...f, interviews: [...f.interviews, { round: newIntRound.trim(), date: newIntDate, result: "待定", notes: "" }] }));
    setNewIntRound(""); setNewIntDate("");
  };

  const urgentApps = apps.filter(a => { const d = daysUntil(a.deadline); return d !== null && d >= 0 && d <= 5 && !["rejected", "withdrawn", "offer"].includes(a.status); });

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 mr-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <span className="font-bold text-slate-800 text-base">求职看板</span>
          </div>
          <input type="text" placeholder="搜索公司、职位、城市…" value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 max-w-xs px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" />
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="all">全部类型</option>
            <option value="校招">校招</option>
            <option value="社招">社招</option>
            <option value="实习">实习</option>
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="all">全部状态</option>
            {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden ml-1">
            {[["kanban","看板"],["list","列表"],["timeline","时间线"]].map(([v,l]) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${view===v ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}>{l}</button>
            ))}
          </div>
          {saving && <span className="text-xs text-slate-400">已保存</span>}
          <button onClick={openAdd}
            className="ml-auto flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            新增申请
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Stats */}
        <div className="grid grid-cols-5 gap-3 mb-4">
          {[
            { label: "全部投递", val: stats.total, color: "text-slate-700" },
            { label: "进行中", val: stats.active, color: "text-blue-600" },
            { label: "面试中", val: stats.interviews, color: "text-amber-600" },
            { label: "已获Offer", val: stats.offers, color: "text-emerald-600" },
            { label: "7天内截止", val: stats.upcoming, color: stats.upcoming > 0 ? "text-red-600" : "text-slate-400" },
          ].map(s => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
              <div className={`text-2xl font-bold ${s.color}`}>{s.val}</div>
              <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Urgent alert */}
        {urgentApps.length > 0 && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" /></svg>
            <span className="text-sm text-red-700 font-medium">截止日期预警：</span>
            {urgentApps.map(a => (
              <button key={a.id} onClick={() => setDetail(a)}
                className="text-sm text-red-600 bg-red-100 px-2 py-0.5 rounded-full hover:bg-red-200 transition-colors">
                {a.company} · {a.role} <span className="font-semibold">({daysUntil(a.deadline) === 0 ? "今天!" : `${daysUntil(a.deadline)}天`})</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-4">
          {/* Main content */}
          <div className={`flex-1 min-w-0 ${detail ? "max-w-[calc(100%-360px)]" : ""}`}>
            {view === "kanban" && <KanbanView apps={sorted} onCard={setDetail} onChangeStatus={changeStatus} detail={detail} />}
            {view === "list" && <ListView apps={sorted} onCard={setDetail} sortBy={sortBy} setSortBy={setSortBy} detail={detail} />}
            {view === "timeline" && <TimelineView apps={sorted} onCard={setDetail} detail={detail} />}
          </div>

          {/* Detail panel */}
          {detail && (
            <DetailPanel
              app={apps.find(a => a.id === detail.id) || detail}
              onClose={() => setDetail(null)}
              onEdit={openEdit}
              onDelete={deleteApp}
              onToggleMaterial={toggleMaterial}
              onChangeStatus={changeStatus}
            />
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <FormModal
          form={form} setForm={setForm} isEdit={!!editApp}
          newMatName={newMatName} setNewMatName={setNewMatName}
          newIntRound={newIntRound} setNewIntRound={setNewIntRound}
          newIntDate={newIntDate} setNewIntDate={setNewIntDate}
          onAddMat={addFormMaterial}
          onAddInt={addFormInterview}
          onSubmit={submitForm}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function KanbanView({ apps, onCard, onChangeStatus, detail }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {STATUSES.map(col => {
        const colApps = apps.filter(a => a.status === col.key);
        return (
          <div key={col.key} className={`shrink-0 w-52 bg-white rounded-xl border ${col.border} overflow-hidden`}>
            <div className={`px-3 py-2 flex items-center justify-between border-b ${col.border}`}>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                <span className="text-sm font-semibold text-slate-700">{col.label}</span>
              </div>
              <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">{colApps.length}</span>
            </div>
            <div className="p-2 flex flex-col gap-2 min-h-[120px]">
              {colApps.map(app => (
                <KanbanCard key={app.id} app={app} onClick={() => onCard(app)} active={detail?.id === app.id} onChangeStatus={onChangeStatus} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function KanbanCard({ app, onClick, active, onChangeStatus }) {
  const [showMove, setShowMove] = useState(false);
  const days = daysUntil(app.deadline);
  return (
    <div className={`rounded-lg border p-2.5 cursor-pointer transition-all hover:shadow-sm ${active ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
      onClick={onClick}>
      <div className="flex items-start gap-2 mb-1.5">
        <Initials name={app.company} size={28} />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-slate-800 truncate">{app.company}</div>
          <div className="text-xs text-slate-500 truncate">{app.role}</div>
        </div>
        <span className={`text-xs px-1 py-0.5 rounded font-medium shrink-0 ${PRIORITY[app.priority]?.color}`}>{PRIORITY[app.priority]?.label}</span>
      </div>
      {app.deadline && (
        <div className="flex items-center gap-1 mb-1.5">
          <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span className="text-xs text-slate-400">{formatDate(app.deadline)}</span>
          {days !== null && days >= 0 && days <= 7 && (
            <span className={`text-xs font-semibold ${days <= 3 ? "text-red-500" : "text-amber-500"}`}>·{days}天</span>
          )}
        </div>
      )}
      <ProgressBar materials={app.materials} />
      {app.interviews.length > 0 && (
        <div className="mt-1.5 flex gap-1 flex-wrap">
          {app.interviews.map((inv, i) => (
            <span key={i} className={`text-xs px-1.5 py-0.5 rounded-full ${inv.result === "通过" ? "bg-emerald-100 text-emerald-700" : inv.result === "未通过" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>
              {inv.round}
            </span>
          ))}
        </div>
      )}
      <div className="mt-2 relative" onClick={e => e.stopPropagation()}>
        <button onClick={() => setShowMove(!showMove)}
          className="text-xs text-slate-400 hover:text-blue-600 transition-colors">更改状态 ▾</button>
        {showMove && (
          <div className="absolute left-0 top-5 z-20 bg-white border border-slate-200 rounded-lg shadow-lg py-1 w-28">
            {STATUSES.filter(s => s.key !== app.status).map(s => (
              <button key={s.key} onClick={() => { onChangeStatus(app.id, s.key); setShowMove(false); }}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ListView({ apps, onCard, sortBy, setSortBy, detail }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-3 text-xs text-slate-500">
        <span className="w-8" />
        <span className="flex-1">公司 / 职位</span>
        <span className="w-20">类型</span>
        <span className="w-24">状态</span>
        <button onClick={() => setSortBy("deadline")} className={`w-24 text-left ${sortBy==="deadline"?"text-blue-600 font-medium":""}`}>截止日期 {sortBy==="deadline"&&"↑"}</button>
        <span className="w-20">材料</span>
        <span className="w-16">面试</span>
        <span className="w-14">优先级</span>
        <span className="w-8" />
      </div>
      {apps.length === 0 && <div className="py-12 text-center text-slate-400 text-sm">暂无申请记录</div>}
      {apps.map(app => (
        <div key={app.id} onClick={() => onCard(app)}
          className={`px-4 py-3 border-b border-slate-50 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-colors ${detail?.id===app.id?"bg-blue-50 hover:bg-blue-50":""}`}>
          <Initials name={app.company} size={32} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-800">{app.company}</div>
            <div className="text-xs text-slate-500">{app.role} {app.location && `· ${app.location}`} {app.salary && `· ${app.salary}`}</div>
          </div>
          <span className="w-20 text-xs text-slate-500">{app.type}</span>
          <span className="w-24"><StatusBadge status={app.status} /></span>
          <div className="w-24">
            {app.deadline ? <>
              <div className="text-xs text-slate-600">{app.deadline}</div>
              <DeadlineBadge date={app.deadline} />
            </> : <span className="text-xs text-slate-300">—</span>}
          </div>
          <div className="w-20">
            <ProgressBar materials={app.materials} />
          </div>
          <div className="w-16 text-xs text-slate-500">
            {app.interviews.length > 0 ? `${app.interviews.length}轮` : "—"}
          </div>
          <span className={`w-14 text-xs px-1.5 py-0.5 rounded ${PRIORITY[app.priority]?.color}`}>{PRIORITY[app.priority]?.label}</span>
          <button onClick={e => { e.stopPropagation(); onCard(app); }} className="w-8 text-slate-300 hover:text-blue-500">›</button>
        </div>
      ))}
    </div>
  );
}

function TimelineView({ apps, onCard, detail }) {
  const withDeadline = apps.filter(a => a.deadline).sort((a, b) => a.deadline < b.deadline ? -1 : 1);
  const noDeadline = apps.filter(a => !a.deadline);
  const today = new Date().toISOString().split("T")[0];
  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">截止日期时间线</h3>
        {withDeadline.length === 0 && <div className="text-sm text-slate-400">暂无设置截止日期的申请</div>}
        <div className="relative">
          <div className="absolute left-16 top-0 bottom-0 w-px bg-slate-200" />
          <div className="space-y-3">
            {withDeadline.map(app => {
              const days = daysUntil(app.deadline);
              const passed = days < 0;
              const urgent = days !== null && days >= 0 && days <= 3;
              const done = ["offer", "rejected", "withdrawn"].includes(app.status);
              return (
                <div key={app.id} className={`flex items-start gap-3 cursor-pointer group`} onClick={() => onCard(app)}>
                  <div className="w-16 text-right shrink-0">
                    <div className="text-xs text-slate-500">{formatDate(app.deadline)}</div>
                    {!passed && days !== null && <div className={`text-xs font-semibold ${urgent && !done ? "text-red-500" : "text-slate-400"}`}>{done ? "已结束" : days === 0 ? "今天!" : `${days}d`}</div>}
                  </div>
                  <div className={`relative z-10 w-3 h-3 rounded-full mt-1 shrink-0 transition-transform group-hover:scale-125 ${done ? "bg-slate-300" : urgent ? "bg-red-500" : app.deadline <= today ? "bg-slate-400" : "bg-blue-500"}`} style={{ marginLeft: 6.5 }} />
                  <div className={`flex-1 rounded-lg border p-2.5 transition-colors ${detail?.id===app.id ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white group-hover:border-slate-300"} ${done?"opacity-50":""}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">{app.company}</span>
                      <span className="text-xs text-slate-500">{app.role}</span>
                      <StatusBadge status={app.status} />
                      {urgent && !done && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold">紧急!</span>}
                    </div>
                    <div className="mt-1"><ProgressBar materials={app.materials} /></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {noDeadline.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-400 mb-2">未设置截止日期 ({noDeadline.length})</h3>
          <div className="flex flex-wrap gap-2">
            {noDeadline.map(app => (
              <button key={app.id} onClick={() => onCard(app)}
                className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:border-blue-300 transition-colors">
                <Initials name={app.company} size={20} />
                <span className="text-sm text-slate-700">{app.company} · {app.role}</span>
                <StatusBadge status={app.status} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailPanel({ app, onClose, onEdit, onDelete, onToggleMaterial, onChangeStatus }) {
  const m = getStatusMeta(app.status);
  return (
    <div className="w-80 shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col" style={{ maxHeight: "calc(100vh - 140px)", position: "sticky", top: 80 }}>
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Initials name={app.company} size={28} />
          <div>
            <div className="text-sm font-bold text-slate-800">{app.company}</div>
            <div className="text-xs text-slate-500">{app.role}</div>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg leading-none">×</button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Status + actions */}
        <div className="flex flex-wrap gap-2 items-center">
          <StatusBadge status={app.status} />
          <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY[app.priority]?.color}`}>{PRIORITY[app.priority]?.label}</span>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{app.type}</span>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {app.deadline && <div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">截止日期</div><div className="font-medium text-slate-700">{app.deadline}</div><DeadlineBadge date={app.deadline} /></div>}
          {app.salary && <div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">薪资</div><div className="font-medium text-slate-700">{app.salary}</div></div>}
          {app.location && <div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">地点</div><div className="font-medium text-slate-700">{app.location}</div></div>}
          {app.appliedDate && <div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">投递日期</div><div className="font-medium text-slate-700">{app.appliedDate}</div></div>}
        </div>

        {/* Change status */}
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-1.5">快速更改状态</div>
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map(s => (
              <button key={s.key} onClick={() => onChangeStatus(app.id, s.key)}
                className={`text-xs px-2 py-1 rounded-full border transition-colors ${app.status === s.key ? `${s.color} border-current font-semibold` : "border-slate-200 text-slate-500 hover:border-slate-300"}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Materials */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="text-xs font-semibold text-slate-500">材料准备</div>
            <div className="text-xs text-slate-400">{app.materials.filter(m => m.done).length}/{app.materials.length}</div>
          </div>
          <div className="space-y-1.5">
            {app.materials.map((mat, i) => (
              <label key={i} className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" checked={mat.done} onChange={() => onToggleMaterial(app.id, i)} className="rounded" />
                <span className={`text-sm transition-colors ${mat.done ? "line-through text-slate-400" : "text-slate-700"}`}>{mat.name}</span>
              </label>
            ))}
            {app.materials.length === 0 && <div className="text-xs text-slate-400">暂无材料清单</div>}
          </div>
          {app.materials.length > 0 && <div className="mt-2"><ProgressBar materials={app.materials} /></div>}
        </div>

        {/* Interviews */}
        {app.interviews.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">面试进展</div>
            <div className="space-y-2">
              {app.interviews.map((inv, i) => (
                <div key={i} className={`rounded-lg border p-2.5 text-xs ${inv.result === "通过" ? "border-emerald-200 bg-emerald-50" : inv.result === "未通过" ? "border-red-200 bg-red-50" : "border-slate-200 bg-slate-50"}`}>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-semibold text-slate-700">{inv.round}</span>
                    <span className={`px-1.5 py-0.5 rounded-full ${inv.result === "通过" ? "bg-emerald-100 text-emerald-700" : inv.result === "未通过" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>{inv.result}</span>
                  </div>
                  {inv.date && <div className="text-slate-400">{inv.date}</div>}
                  {inv.notes && <div className="text-slate-600 mt-1">{inv.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {app.notes && (
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">备注</div>
            <div className="text-sm text-slate-600 bg-yellow-50 border border-yellow-200 rounded-lg p-2.5 whitespace-pre-wrap">{app.notes}</div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-slate-100 flex gap-2">
        <button onClick={() => onEdit(app)} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">编辑</button>
        <button onClick={() => onDelete(app.id)} className="px-3 text-sm border border-red-200 text-red-500 hover:bg-red-50 py-2 rounded-lg transition-colors">删除</button>
      </div>
    </div>
  );
}

function FormModal({ form, setForm, isEdit, newMatName, setNewMatName, newIntRound, setNewIntRound, newIntDate, setNewIntDate, onAddMat, onAddInt, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">{isEdit ? "编辑申请" : "新增申请"}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">公司名称 *</label>
              <input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：字节跳动" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">投递职位 *</label>
              <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：AI产品经理" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">类型</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {["校招","社招","实习"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">优先级</label>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="high">紧急</option>
                <option value="medium">正常</option>
                <option value="low">低</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">申请状态</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">截止日期</label>
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">投递日期</label>
              <input type="date" value={form.appliedDate} onChange={e => setForm(f => ({ ...f, appliedDate: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">薪资</label>
              <input value={form.salary} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：35-45K×16" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">工作地点</label>
              <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：北京" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">职位链接</label>
              <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://..." />
            </div>
          </div>

          {/* Materials */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">材料清单</label>
            <div className="space-y-1.5 mb-2">
              {form.materials.map((m, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="checkbox" checked={m.done} onChange={() => setForm(f => ({ ...f, materials: f.materials.map((mm, ii) => ii === i ? { ...mm, done: !mm.done } : mm) }))} />
                  <span className={`text-sm flex-1 ${m.done ? "line-through text-slate-400" : "text-slate-700"}`}>{m.name}</span>
                  <button onClick={() => setForm(f => ({ ...f, materials: f.materials.filter((_, ii) => ii !== i) }))} className="text-slate-300 hover:text-red-400 text-sm">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newMatName} onChange={e => setNewMatName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && onAddMat()}
                className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="添加材料项目" />
              <button onClick={onAddMat} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm transition-colors">添加</button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {MATERIAL_TEMPLATES.filter(t => !form.materials.find(m => m.name === t)).map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, materials: [...f.materials, { name: t, done: false }] }))}
                  className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition-colors">+ {t}</button>
              ))}
            </div>
          </div>

          {/* Interviews */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">面试记录</label>
            <div className="space-y-2 mb-2">
              {form.interviews.map((inv, i) => (
                <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                  <span className="text-sm font-medium text-slate-700 w-16">{inv.round}</span>
                  <input value={inv.date} onChange={e => setForm(f => ({ ...f, interviews: f.interviews.map((ii, idx) => idx === i ? { ...ii, date: e.target.value } : ii) }))}
                    type="date" className="border border-slate-200 rounded px-2 py-1 text-xs" />
                  <select value={inv.result} onChange={e => setForm(f => ({ ...f, interviews: f.interviews.map((ii, idx) => idx === i ? { ...ii, result: e.target.value } : ii) }))}
                    className="border border-slate-200 rounded px-2 py-1 text-xs">
                    <option>待定</option><option>通过</option><option>未通过</option>
                  </select>
                  <input value={inv.notes} onChange={e => setForm(f => ({ ...f, interviews: f.interviews.map((ii, idx) => idx === i ? { ...ii, notes: e.target.value } : ii) }))}
                    className="flex-1 border border-slate-200 rounded px-2 py-1 text-xs" placeholder="面试备注" />
                  <button onClick={() => setForm(f => ({ ...f, interviews: f.interviews.filter((_, ii) => ii !== i) }))} className="text-slate-300 hover:text-red-400">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newIntRound} onChange={e => setNewIntRound(e.target.value)}
                className="w-24 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：一面" />
              <input type="date" value={newIntDate} onChange={e => setNewIntDate(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button onClick={onAddInt} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm transition-colors">添加</button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">备注 / 准备要点</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="记录准备思路、注意事项、面试反馈…" />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">取消</button>
          <button onClick={onSubmit} disabled={!form.company || !form.role}
            className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors">
            {isEdit ? "保存修改" : "添加申请"}
          </button>
        </div>
      </div>
    </div>
  );
}
