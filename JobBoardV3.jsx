import { useState, useEffect } from "react";

// ─── Constants ────────────────────────────────────────────────
const STATUSES = [
  { key:"wishlist",     label:"目标",    color:"bg-gray-100 text-gray-700",      dot:"bg-gray-400",   border:"border-gray-200" },
  { key:"applied",      label:"已投递",  color:"bg-blue-100 text-blue-700",      dot:"bg-blue-500",   border:"border-blue-200" },
  { key:"written_test", label:"笔试",    color:"bg-purple-100 text-purple-700",  dot:"bg-purple-500", border:"border-purple-200" },
  { key:"interview",    label:"面试中",  color:"bg-amber-100 text-amber-700",    dot:"bg-amber-500",  border:"border-amber-200" },
  { key:"offer",        label:"Offer",   color:"bg-emerald-100 text-emerald-700",dot:"bg-emerald-500",border:"border-emerald-200" },
  { key:"rejected",     label:"已拒绝",  color:"bg-red-100 text-red-600",        dot:"bg-red-400",    border:"border-red-200" },
  { key:"withdrawn",    label:"已放弃",  color:"bg-slate-100 text-slate-500",    dot:"bg-slate-400",  border:"border-slate-200" },
];
const PRIORITY = {
  high:   { label:"紧急", color:"text-red-600 bg-red-50 border border-red-200" },
  medium: { label:"正常", color:"text-amber-600 bg-amber-50 border border-amber-200" },
  low:    { label:"低",   color:"text-slate-500 bg-slate-50 border border-slate-200" },
};
const MAT_TEMPLATES = ["简历","求职信/自我介绍","成绩单","英语成绩单","推荐信","作品集","研究成果","网申表单"];
const FUNNEL_KEYS = ["applied","written_test","interview","offer"];
const FUNNEL_LABELS = { applied:"已投递", written_test:"笔试", interview:"面试", offer:"Offer" };

// 失败原因标签 (multi-select)
const FAIL_REASONS = [
  { key:"resume",    label:"简历/背景筛选", icon:"📄", tip:"被简历/学历/背景卡住，未进入下一轮" },
  { key:"written",   label:"笔试失利",      icon:"✏️", tip:"笔试/测评未达线" },
  { key:"interview", label:"面试发挥",      icon:"🎤", tip:"面试现场表达/答题不够好" },
  { key:"fitment",   label:"岗位不匹配",    icon:"🔍", tip:"方向/技能与岗位要求偏差大" },
  { key:"salary",    label:"薪资未达预期",  icon:"💰", tip:"Offer薪资低于预期，主动放弃" },
  { key:"prep",      label:"准备不充分",    icon:"📚", tip:"材料、项目介绍、测验准备不足" },
  { key:"timing",    label:"时机/竞争",     icon:"⏰", tip:"当期竞争激烈或名额已满" },
  { key:"other",     label:"其他",          icon:"💬", tip:"" },
];

// 阶段自评维度
const STAGE_DIMS = [
  { key:"resume_quality",  label:"简历质量",     stage:"applied" },
  { key:"test_performance",label:"笔试发挥",     stage:"written_test" },
  { key:"interview_prep",  label:"面试准备充分度",stage:"interview" },
  { key:"expression",      label:"现场表达",     stage:"interview" },
];

const ENDED = ["rejected","withdrawn","offer"];

const SAMPLE = [
  { id:"1", company:"字节跳动", role:"AI产品经理", type:"校招", status:"interview", priority:"high",
    deadline:"2025-05-01", appliedDate:"2025-04-10", salary:"35-45K×16", location:"北京",
    materials:[{name:"简历",done:true,version:"通用版v3"},{name:"求职信/自我介绍",done:true,version:""},{name:"网申表单",done:true,version:""}],
    interviews:[{round:"一面",date:"2025-04-18",result:"通过",notes:"问了NL2SQL项目，端到端86%，反应很好",shared:true},{round:"二面",date:"2025-04-25",result:"待定",notes:"",shared:false}],
    notes:"重点准备Text2SQL项目", createdAt:"2025-04-10", review:null },
  { id:"2", company:"百度智能云", role:"产品经理", type:"校招", status:"offer", priority:"high",
    deadline:"2025-04-20", appliedDate:"2025-04-05", salary:"28-35K×15", location:"北京",
    materials:[{name:"简历",done:true,version:"百度定制版"},{name:"网申表单",done:true,version:""},{name:"成绩单",done:true,version:""}],
    interviews:[{round:"一面",date:"2025-04-12",result:"通过",notes:"产品设计题：如何提升搜索用户留存",shared:true},{round:"二面",date:"2025-04-17",result:"通过",notes:"",shared:false},{round:"HR面",date:"2025-04-19",result:"通过",notes:"谈薪资",shared:false}],
    notes:"已拿Offer，薪资谈判中", createdAt:"2025-04-05",
    review:{ outcome:"offer", reasons:[], stageRatings:{ resume_quality:5, test_performance:4, interview_prep:5, expression:4 }, note:"项目准备充分，Text2SQL数据打动了面试官", aiSuggestion:"", completedAt:"2025-04-20" } },
  { id:"3", company:"腾讯云", role:"AI产品经理", type:"校招", status:"written_test", priority:"medium",
    deadline:"2025-05-10", appliedDate:"2025-04-14", salary:"30-40K×16", location:"深圳",
    materials:[{name:"简历",done:true,version:"通用版v3"},{name:"网申表单",done:true,version:""},{name:"求职信/自我介绍",done:false,version:""}],
    interviews:[], notes:"笔试4月30日", createdAt:"2025-04-14", review:null },
  { id:"4", company:"阿里云", role:"产品经理（智能化）", type:"校招", status:"applied", priority:"medium",
    deadline:"2025-05-05", appliedDate:"2025-04-16", salary:"30-40K×14", location:"杭州",
    materials:[{name:"简历",done:true,version:"阿里定制版"},{name:"网申表单",done:true,version:""}],
    interviews:[], notes:"", createdAt:"2025-04-16", review:null },
  { id:"5", company:"美团", role:"产品经理（AI方向）", type:"校招", status:"rejected", priority:"high",
    deadline:"2025-04-15", appliedDate:"2025-04-01", salary:"28-38K×15", location:"北京",
    materials:[{name:"简历",done:true,version:"通用版v2"},{name:"网申表单",done:true,version:""}],
    interviews:[{round:"一面",date:"2025-04-10",result:"未通过",notes:"案例题回答逻辑不够清晰，数据支撑弱",shared:true}],
    notes:"", createdAt:"2025-04-01",
    review:{ outcome:"rejected", reasons:["interview","prep"], stageRatings:{ resume_quality:3, interview_prep:2, expression:2 }, note:"案例题没有提前系统准备，现场数据估算出错", aiSuggestion:"", completedAt:"2025-04-16" } },
  { id:"6", company:"华为", role:"数据/AI产品专家", type:"校招", status:"wishlist", priority:"low",
    deadline:"2025-05-20", appliedDate:"", salary:"面议", location:"深圳",
    materials:[{name:"简历",done:false,version:""},{name:"成绩单",done:false,version:""}],
    interviews:[], notes:"待确认岗位是否符合要求", createdAt:"2025-04-18", review:null },
  { id:"7", company:"网易", role:"产品经理", type:"校招", status:"rejected", priority:"medium",
    deadline:"2025-04-05", appliedDate:"2025-03-20", salary:"22-30K×14", location:"杭州",
    materials:[{name:"简历",done:true,version:"通用版v2"}],
    interviews:[], notes:"简历筛选未通过", createdAt:"2025-03-20", review:null },
];

const defaultApp = { company:"", role:"", type:"校招", status:"wishlist", priority:"medium", deadline:"", appliedDate:"", salary:"", location:"", url:"", notes:"", materials:MAT_TEMPLATES.slice(0,3).map(n=>({name:n,done:false,version:""})), interviews:[], review:null };
const defaultReview = { outcome:"", reasons:[], stageRatings:{}, note:"", aiSuggestion:"", completedAt:"" };

// ─── Helpers ──────────────────────────────────────────────────
const daysUntil = d => d ? Math.ceil((new Date(d)-new Date())/(864e5)) : null;
const fmtDate   = d => { if(!d) return "—"; const x=new Date(d); return `${x.getMonth()+1}/${x.getDate()}`; };
const getStatus = k => STATUSES.find(s=>s.key===k)||STATUSES[0];

// ─── Health Score ─────────────────────────────────────────────
function calcHealth(apps) {
  if(!apps.length) return { score:0, grade:"—", factors:[] };
  const ended   = apps.filter(a=>ENDED.includes(a.status));
  const offers  = apps.filter(a=>a.status==="offer").length;
  const rejected= apps.filter(a=>a.status==="rejected").length;
  const reviewed= ended.filter(a=>a.review).length;
  const matDone = apps.filter(a=>{ const d=a.materials.filter(m=>m.done).length; return a.materials.length>0&&d/a.materials.length>=0.8; }).length;
  const intNotes= apps.filter(a=>a.interviews.some(i=>i.notes)).length;
  const deadlineSet=apps.filter(a=>a.deadline).length;

  const factors = [
    { label:"Offer率",         score: ended.length>0?Math.min(30,Math.round(offers/ended.length*30)):15, max:30, tip:`${offers}/${ended.length} 已结束申请` },
    { label:"材料完备度",       score: apps.length>0?Math.min(25,Math.round(matDone/apps.length*25)):0,  max:25, tip:`${matDone}/${apps.length} 申请材料≥80%` },
    { label:"复盘覆盖率",       score: ended.length>0?Math.min(25,Math.round(reviewed/ended.length*25)):0,max:25, tip:`${reviewed}/${ended.length} 已结束申请完成复盘` },
    { label:"面试记录质量",     score: apps.filter(a=>a.interviews.length>0).length>0?Math.min(10,Math.round(intNotes/Math.max(1,apps.filter(a=>a.interviews.length>0).length)*10)):5, max:10, tip:`${intNotes} 条申请有面试笔记` },
    { label:"截止日期管理",     score: apps.length>0?Math.min(10,Math.round(deadlineSet/apps.length*10)):0, max:10, tip:`${deadlineSet}/${apps.length} 申请已设截止日期` },
  ];
  const score = factors.reduce((s,f)=>s+f.score, 0);
  const grade = score>=85?"A":score>=70?"B":score>=55?"C":"D";
  return { score, grade, factors };
}

// ─── Shared UI ────────────────────────────────────────────────
function Initials({name,size=36}){
  const c=["bg-blue-500","bg-purple-500","bg-emerald-500","bg-amber-500","bg-rose-500","bg-teal-500","bg-indigo-500"];
  return <div className={`${c[name.charCodeAt(0)%c.length]} text-white rounded-lg flex items-center justify-center font-semibold shrink-0`} style={{width:size,height:size,fontSize:size*0.4}}>{name.charAt(0)}</div>;
}
function StatusBadge({status}){
  const m=getStatus(status);
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${m.color}`}><span className={`w-1.5 h-1.5 rounded-full ${m.dot}`}/>{m.label}</span>;
}
function DeadlineBadge({date}){
  if(!date) return null;
  const d=daysUntil(date);
  if(d===null) return null;
  const cls=d<0?"text-slate-400":d<=3?"text-red-600 bg-red-50 font-semibold":d<=7?"text-amber-600 bg-amber-50":"text-slate-400";
  return <span className={`text-xs px-1.5 py-0.5 rounded ${cls}`}>{d<0?"已过":d===0?"今天!":d<=7?`仅${d}天`:`${d}天`}</span>;
}
function ProgressBar({materials}){
  if(!materials?.length) return null;
  const done=materials.filter(m=>m.done).length, pct=Math.round(done/materials.length*100);
  return <div className="flex items-center gap-1.5"><div className="flex-1 bg-slate-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{width:`${pct}%`}}/></div><span className="text-xs text-slate-400">{done}/{materials.length}</span></div>;
}
function StarRating({value=0,onChange,size="sm"}){
  const s=size==="sm"?"text-base":"text-lg";
  return <div className="flex gap-0.5">{[1,2,3,4,5].map(n=><button key={n} type="button" onClick={()=>onChange&&onChange(n)} className={`${s} transition-transform hover:scale-110 ${n<=value?"text-amber-400":"text-slate-200"}`}>★</button>)}</div>;
}

// ─── ICS Export ───────────────────────────────────────────────
function exportICS(apps){
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//求职看板//CN"];
  apps.filter(a=>a.deadline&&!["rejected","withdrawn"].includes(a.status)).forEach(a=>{
    const d=a.deadline.replace(/-/g,"");
    lines.push("BEGIN:VEVENT",`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${d}`,`SUMMARY:截止：${a.company} ${a.role}`,`DESCRIPTION:状态：${getStatus(a.status).label}`,`UID:job-${a.id}@board`,"END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  const blob=new Blob([lines.join("\r\n")],{type:"text/calendar"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download="求职截止日期.ics"; a.click();
  URL.revokeObjectURL(url);
}

// ─── Review Modal ─────────────────────────────────────────────
function ReviewModal({app, onSave, onClose}){
  const [rev, setRev] = useState(app.review || { ...defaultReview, outcome: app.status });
  const [aiLoading, setAiLoading] = useState(false);
  const isOffer = app.status === "offer";

  const toggleReason = k => setRev(r=>({ ...r, reasons: r.reasons.includes(k)?r.reasons.filter(x=>x!==k):[...r.reasons,k] }));
  const setRating = (dim,val) => setRev(r=>({ ...r, stageRatings:{ ...r.stageRatings, [dim]:val } }));

  const genAI = async () => {
    setAiLoading(true);
    const reasonLabels = rev.reasons.map(k=>FAIL_REASONS.find(f=>f.key===k)?.label).join("、");
    const ratings = Object.entries(rev.stageRatings).map(([k,v])=>{
      const dim=STAGE_DIMS.find(d=>d.key===k); return `${dim?.label||k}：${v}/5分`;
    }).join("，");
    const prompt = `你是求职辅导专家。请根据以下求职复盘信息，给出3条具体、可操作的改进建议，每条50字以内，不要列标题，直接用"1. 2. 3."格式输出。
公司：${app.company}，岗位：${app.role}
结果：${isOffer?"获得Offer":"被拒绝/放弃"}
${!isOffer?`主要原因：${reasonLabels||"未标记"}`:""}
各阶段自评：${ratings||"未填写"}
本人复盘：${rev.note||"无"}`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:400, messages:[{role:"user",content:prompt}] }) });
      const data = await res.json();
      const text = data.content?.find(c=>c.type==="text")?.text||"";
      setRev(r=>({...r, aiSuggestion:text}));
    } catch(e){ setRev(r=>({...r,aiSuggestion:"生成失败，请稍后重试"})); }
    setAiLoading(false);
  };

  const save = () => {
    onSave({ ...rev, completedAt: new Date().toISOString().split("T")[0] });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">投递复盘</h2>
            <p className="text-xs text-slate-500 mt-0.5">{app.company} · {app.role}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">×</button>
        </div>

        <div className="p-6 space-y-6">
          {/* Outcome */}
          <div className={`rounded-xl p-3 flex items-center gap-3 ${isOffer?"bg-emerald-50 border border-emerald-200":"bg-red-50 border border-red-200"}`}>
            <span className="text-2xl">{isOffer?"🎉":"📋"}</span>
            <div>
              <div className={`text-sm font-semibold ${isOffer?"text-emerald-700":"text-red-700"}`}>{isOffer?"恭喜！获得 Offer":"申请结束"}</div>
              <div className="text-xs text-slate-500">完成这份复盘，帮助你持续优化求职策略</div>
            </div>
          </div>

          {/* Failure reasons (only for non-offer) */}
          {!isOffer && (
            <div>
              <div className="text-sm font-semibold text-slate-700 mb-2">主要失败原因 <span className="text-xs font-normal text-slate-400">（可多选）</span></div>
              <div className="grid grid-cols-2 gap-2">
                {FAIL_REASONS.map(f=>{
                  const sel=rev.reasons.includes(f.key);
                  return (
                    <button key={f.key} onClick={()=>toggleReason(f.key)}
                      className={`flex items-start gap-2 p-2.5 rounded-xl border text-left transition-all ${sel?"border-red-400 bg-red-50":"border-slate-200 hover:border-slate-300"}`}>
                      <span className="text-base shrink-0">{f.icon}</span>
                      <div>
                        <div className={`text-xs font-semibold ${sel?"text-red-700":"text-slate-700"}`}>{f.label}</div>
                        {f.tip&&<div className="text-xs text-slate-400 leading-relaxed mt-0.5">{f.tip}</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stage self-rating */}
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-2">各阶段自评</div>
            <div className="space-y-3">
              {STAGE_DIMS.map(dim=>(
                <div key={dim.key} className="flex items-center justify-between bg-slate-50 rounded-xl px-3 py-2.5">
                  <div>
                    <div className="text-sm text-slate-700">{dim.label}</div>
                    <div className="text-xs text-slate-400">
                      {rev.stageRatings[dim.key]
                        ? ["","非常差","较差","一般","良好","非常好"][rev.stageRatings[dim.key]]
                        : "未评分"}
                    </div>
                  </div>
                  <StarRating value={rev.stageRatings[dim.key]||0} onChange={v=>setRating(dim.key,v)} size="md"/>
                </div>
              ))}
            </div>
          </div>

          {/* Free text */}
          <div>
            <div className="text-sm font-semibold text-slate-700 mb-1">复盘小结 <span className="text-xs font-normal text-slate-400">（哪里出了问题？下次怎么改？）</span></div>
            <textarea value={rev.note} onChange={e=>setRev(r=>({...r,note:e.target.value}))} rows={3}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="如：案例题数据估算没练过，下次需要系统刷题…"/>
          </div>

          {/* AI suggestion */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-slate-700">AI 改进建议</div>
              <button onClick={genAI} disabled={aiLoading}
                className="text-xs bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1.5 rounded-lg font-medium disabled:opacity-50 hover:opacity-90 transition-opacity">
                {aiLoading?"生成中…":"✨ 一键生成"}
              </button>
            </div>
            {rev.aiSuggestion ? (
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-3 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{rev.aiSuggestion}</div>
            ) : (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center text-xs text-slate-400">填写以上信息后，点击「一键生成」获取个性化改进建议</div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50">取消</button>
          <button onClick={save} className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">保存复盘</button>
        </div>
      </div>
    </div>
  );
}

// ─── Analytics + Review Panel ─────────────────────────────────
function AnalyticsView({apps, onStartReview}){
  const health = calcHealth(apps);
  const ended  = apps.filter(a=>ENDED.includes(a.status));
  const reviewed = ended.filter(a=>a.review);
  const unreviewed = ended.filter(a=>!a.review);
  const total = apps.length;

  // Funnel
  const funnelCounts = FUNNEL_KEYS.map(k=>({ key:k, label:FUNNEL_LABELS[k], count:apps.filter(a=>a.status===k||FUNNEL_KEYS.indexOf(a.status)>FUNNEL_KEYS.indexOf(k)).length }));
  const convRates = FUNNEL_KEYS.slice(1).map((k,i)=>{ const from=funnelCounts[i].count,to=funnelCounts[i+1].count; return { from:FUNNEL_LABELS[FUNNEL_KEYS[i]], to:FUNNEL_LABELS[k], rate:from>0?Math.round(to/from*100):0 }; });
  const bottleneck = convRates.length ? convRates.reduce((a,b)=>a.rate<b.rate?a:b) : null;
  const barColors=["bg-blue-400","bg-purple-400","bg-amber-400","bg-emerald-500"];
  const maxBar = Math.max(...funnelCounts.map(f=>f.count),1);

  // Failure reason aggregation
  const reasonCounts = {};
  reviewed.filter(a=>a.status!=="offer").forEach(a=>{ (a.review.reasons||[]).forEach(r=>{ reasonCounts[r]=(reasonCounts[r]||0)+1; }); });
  const sortedReasons = FAIL_REASONS.map(f=>({...f,count:reasonCounts[f.key]||0})).filter(f=>f.count>0).sort((a,b)=>b.count-a.count);

  // Avg stage ratings
  const ratingTotals = {}; const ratingCounts2 = {};
  reviewed.forEach(a=>{ Object.entries(a.review.stageRatings||{}).forEach(([k,v])=>{ ratingTotals[k]=(ratingTotals[k]||0)+v; ratingCounts2[k]=(ratingCounts2[k]||0)+1; }); });
  const avgRatings = STAGE_DIMS.map(d=>({ ...d, avg:ratingCounts2[d.key]?+(ratingTotals[d.key]/ratingCounts2[d.key]).toFixed(1):null }));

  // Grade colors
  const gradeStyle = { A:"bg-emerald-100 text-emerald-700 border-emerald-300", B:"bg-blue-100 text-blue-700 border-blue-300", C:"bg-amber-100 text-amber-700 border-amber-300", D:"bg-red-100 text-red-600 border-red-300" };

  return (
    <div className="space-y-4">
      {/* ── 求职健康度 ── */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-sm font-bold text-slate-700 mb-0.5">求职健康度评分</div>
            <div className="text-xs text-slate-400">综合材料完备度、复盘覆盖率、面试质量、Offer率等维度</div>
          </div>
          <div className={`flex flex-col items-center px-4 py-2 rounded-xl border font-bold ${gradeStyle[health.grade]||gradeStyle.D}`}>
            <span className="text-3xl leading-none">{health.grade}</span>
            <span className="text-xs mt-0.5">{health.score}分</span>
          </div>
        </div>
        {/* Factor bars */}
        <div className="space-y-2.5">
          {health.factors.map(f=>{
            const pct=Math.round(f.score/f.max*100);
            return (
              <div key={f.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600">{f.label}</span>
                  <span className="text-slate-400">{f.tip} · {f.score}/{f.max}</span>
                </div>
                <div className="bg-slate-100 rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${pct>=80?"bg-emerald-500":pct>=50?"bg-blue-500":"bg-red-400"}`} style={{width:`${Math.max(pct,2)}%`}}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* ── 漏斗 ── */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">投递转化漏斗</div>
          <div className="space-y-2.5">
            {funnelCounts.map((f,i)=>(
              <div key={f.key}>
                <div className="flex justify-between text-xs mb-1"><span className="text-slate-600">{f.label}</span><span className="text-slate-400">{f.count}家</span></div>
                <div className="bg-slate-100 rounded-full h-5"><div className={`${barColors[i]} h-5 rounded-full flex items-center justify-end pr-2`} style={{width:`${Math.max(f.count/maxBar*100,4)}%`}}>{f.count>0&&<span className="text-white text-xs font-semibold">{f.count}</span>}</div></div>
                {i<convRates.length&&<div className={`text-xs mt-0.5 ml-1 ${convRates[i].rate<50?"text-red-500 font-semibold":convRates[i].rate<75?"text-amber-500":"text-emerald-600"}`}>↓ {convRates[i].rate}%</div>}
              </div>
            ))}
          </div>
          {bottleneck&&bottleneck.rate<75&&<div className="mt-3 text-xs bg-amber-50 border border-amber-200 rounded-lg p-2 text-amber-700"><span className="font-semibold">瓶颈：</span>{bottleneck.from}→{bottleneck.to} 转化率{bottleneck.rate}%</div>}
        </div>

        {/* ── 阶段自评均分 ── */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">阶段自评均分 <span className="text-xs font-normal text-slate-400">（来自{reviewed.length}份复盘）</span></div>
          {reviewed.length===0 ? (
            <div className="text-sm text-slate-400 text-center py-6">完成复盘后此处自动生成</div>
          ) : (
            <div className="space-y-3">
              {avgRatings.filter(d=>d.avg!==null).map(d=>{
                const pct=Math.round(d.avg/5*100);
                return (
                  <div key={d.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{d.label}</span>
                      <span className={`font-semibold ${d.avg>=4?"text-emerald-600":d.avg>=3?"text-amber-500":"text-red-500"}`}>{d.avg} / 5</span>
                    </div>
                    <div className="bg-slate-100 rounded-full h-3">
                      <div className={`h-3 rounded-full ${d.avg>=4?"bg-emerald-400":d.avg>=3?"bg-amber-400":"bg-red-400"}`} style={{width:`${pct}%`}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── 失败原因分布 ── */}
      {sortedReasons.length>0&&(
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">失败原因分布 <span className="text-xs font-normal text-slate-400">（{reviewed.filter(a=>a.status!=="offer").length}份失败复盘）</span></div>
          <div className="grid grid-cols-2 gap-2">
            {sortedReasons.map(f=>{
              const pct=Math.round(f.count/reviewed.filter(a=>a.status!=="offer").length*100);
              return (
                <div key={f.key} className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
                  <span className="text-lg">{f.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-slate-700 truncate">{f.label}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="flex-1 bg-slate-200 rounded-full h-1.5"><div className="bg-red-400 h-1.5 rounded-full" style={{width:`${pct}%`}}/></div>
                      <span className="text-xs text-red-500 font-semibold shrink-0">{f.count}次</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── 待复盘提醒 ── */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-slate-700">复盘进度</div>
          <div className="flex items-center gap-2">
            <div className="flex-none bg-slate-100 rounded-full px-2 py-0.5 text-xs text-slate-500">{reviewed.length}/{ended.length} 已完成</div>
            {ended.length>0&&<div className="w-20 bg-slate-100 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full" style={{width:`${Math.round(reviewed.length/ended.length*100)}%`}}/></div>}
          </div>
        </div>
        {unreviewed.length===0&&ended.length>0&&<div className="text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5 text-center">✓ 所有已结束申请均已完成复盘</div>}
        {unreviewed.length>0&&(
          <div className="space-y-2">
            <div className="text-xs text-slate-500 mb-1">以下申请尚未复盘：</div>
            {unreviewed.map(a=>(
              <div key={a.id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200">
                <Initials name={a.company} size={28}/>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-700 truncate">{a.company} · {a.role}</div>
                  <StatusBadge status={a.status}/>
                </div>
                <button onClick={()=>onStartReview(a)}
                  className="shrink-0 text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">开始复盘</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── 面经共享库 ── */}
      <SharedNotes apps={apps}/>
    </div>
  );
}

function SharedNotes({apps}){
  const notes=[];
  apps.forEach(a=>a.interviews.filter(i=>i.shared&&i.notes).forEach(i=>notes.push({company:a.company,role:a.role,round:i.round,notes:i.notes,result:i.result})));
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-slate-700">面经共享库</div>
        <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">已公开 {notes.length} 条</span>
      </div>
      {notes.length===0&&<div className="text-sm text-slate-400 text-center py-4">在面试记录中勾选「公开到面经库」即可展示</div>}
      <div className="space-y-2">
        {notes.map((n,i)=>(
          <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-xs font-semibold text-slate-700">{n.company}</span>
              <span className="text-xs text-slate-500">{n.role} · {n.round}</span>
              <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${n.result==="通过"?"bg-emerald-100 text-emerald-700":n.result==="未通过"?"bg-red-100 text-red-600":"bg-slate-100 text-slate-500"}`}>{n.result}</span>
            </div>
            <p className="text-sm text-slate-600">{n.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────
function DetailPanel({app, onClose, onEdit, onDelete, onToggleMaterial, onChangeStatus, onToggleShare, onStartReview}){
  const [tab,setTab]=useState("info");
  const isEnded = ENDED.includes(app.status);
  return (
    <div className="w-80 shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col" style={{maxHeight:"calc(100vh-140px)",position:"sticky",top:80}}>
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <Initials name={app.company} size={28}/>
        <div className="flex-1 min-w-0"><div className="text-sm font-bold text-slate-800 truncate">{app.company}</div><div className="text-xs text-slate-500 truncate">{app.role}</div></div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg ml-auto">×</button>
      </div>
      <div className="flex border-b border-slate-100 overflow-x-auto">
        {[["info","详情"],["materials","材料"],["interviews","面试"],["review","复盘"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} className={`flex-1 py-2 text-xs font-medium shrink-0 transition-colors ${tab===k?"text-blue-600 border-b-2 border-blue-600":"text-slate-400 hover:text-slate-600"} ${k==="review"&&app.review?"text-emerald-600":""}`}>{l}{k==="review"&&app.review&&" ✓"}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-4 min-h-0">
        {tab==="info"&&(
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2"><StatusBadge status={app.status}/><span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY[app.priority]?.color}`}>{PRIORITY[app.priority]?.label}</span><span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{app.type}</span></div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {app.deadline&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">截止日期</div><div className="font-medium text-slate-700">{app.deadline}</div><DeadlineBadge date={app.deadline}/></div>}
              {app.salary&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">薪资</div><div className="font-medium text-slate-700">{app.salary}</div></div>}
              {app.location&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">地点</div><div className="font-medium text-slate-700">{app.location}</div></div>}
              {app.appliedDate&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">投递日期</div><div className="font-medium text-slate-700">{app.appliedDate}</div></div>}
            </div>
            <div><div className="text-xs font-semibold text-slate-500 mb-1.5">更改状态</div><div className="flex flex-wrap gap-1.5">{STATUSES.map(s=><button key={s.key} onClick={()=>onChangeStatus(app.id,s.key)} className={`text-xs px-2 py-1 rounded-full border transition-colors ${app.status===s.key?`${s.color} border-current font-semibold`:"border-slate-200 text-slate-500 hover:border-slate-300"}`}>{s.label}</button>)}</div></div>
            {app.notes&&<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2.5 text-sm text-slate-600 whitespace-pre-wrap">{app.notes}</div>}
          </div>
        )}
        {tab==="materials"&&(
          <div className="space-y-2">
            <div className="mb-3"><ProgressBar materials={app.materials}/></div>
            {app.materials.map((m,i)=>(
              <div key={i} className={`rounded-lg border p-2.5 ${m.done?"border-emerald-200 bg-emerald-50":"border-slate-200"}`}>
                <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={m.done} onChange={()=>onToggleMaterial(app.id,i)} className="rounded"/><span className={`text-sm flex-1 font-medium ${m.done?"line-through text-slate-400":"text-slate-700"}`}>{m.name}</span></label>
                {m.version&&<div className="mt-1 ml-5 text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded inline-block">{m.version}</div>}
              </div>
            ))}
          </div>
        )}
        {tab==="interviews"&&(
          <div className="space-y-2">
            {app.interviews.length===0&&<div className="text-sm text-slate-400 text-center py-4">暂无面试记录</div>}
            {app.interviews.map((inv,i)=>(
              <div key={i} className={`rounded-lg border p-3 text-xs ${inv.result==="通过"?"border-emerald-200 bg-emerald-50":inv.result==="未通过"?"border-red-200 bg-red-50":"border-slate-200 bg-slate-50"}`}>
                <div className="flex items-center justify-between mb-1"><span className="font-semibold text-slate-700 text-sm">{inv.round}</span><span className={`px-1.5 py-0.5 rounded-full ${inv.result==="通过"?"bg-emerald-100 text-emerald-700":inv.result==="未通过"?"bg-red-100 text-red-600":"bg-slate-100 text-slate-500"}`}>{inv.result}</span></div>
                {inv.date&&<div className="text-slate-400 mb-1">{inv.date}</div>}
                {inv.notes&&<p className="text-slate-600 bg-white rounded p-2 border border-slate-200 mt-1">{inv.notes}</p>}
                <button onClick={()=>onToggleShare(app.id,i)} className={`mt-2 text-xs px-2 py-1 rounded-full border transition-colors ${inv.shared?"bg-blue-100 border-blue-300 text-blue-700":"border-slate-200 text-slate-400 hover:border-blue-200"}`}>{inv.shared?"✓ 已公开":"公开到面经库"}</button>
              </div>
            ))}
          </div>
        )}
        {tab==="review"&&(
          <div>
            {!app.review&&!isEnded&&<div className="text-sm text-slate-400 text-center py-6">申请结束后（拒绝/放弃/Offer）可进行复盘</div>}
            {!app.review&&isEnded&&(
              <div className="text-center py-6">
                <div className="text-3xl mb-2">📋</div>
                <div className="text-sm text-slate-600 mb-3">还没有复盘这条申请</div>
                <button onClick={()=>onStartReview(app)} className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors">开始复盘</button>
              </div>
            )}
            {app.review&&(
              <div className="space-y-3">
                {/* Reasons */}
                {app.review.reasons?.length>0&&(
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">失败原因</div>
                    <div className="flex flex-wrap gap-1.5">
                      {app.review.reasons.map(k=>{ const f=FAIL_REASONS.find(x=>x.key===k); return f?<span key={k} className="text-xs bg-red-50 border border-red-200 text-red-700 px-2 py-1 rounded-full">{f.icon} {f.label}</span>:null; })}
                    </div>
                  </div>
                )}
                {/* Ratings */}
                {Object.keys(app.review.stageRatings||{}).length>0&&(
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1.5">阶段自评</div>
                    <div className="space-y-1.5">
                      {STAGE_DIMS.filter(d=>app.review.stageRatings[d.key]).map(d=>(
                        <div key={d.key} className="flex items-center justify-between bg-slate-50 rounded-lg px-2.5 py-1.5">
                          <span className="text-xs text-slate-600">{d.label}</span>
                          <StarRating value={app.review.stageRatings[d.key]} size="sm"/>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {app.review.note&&<div><div className="text-xs font-semibold text-slate-500 mb-1">复盘小结</div><div className="text-sm text-slate-600 bg-yellow-50 border border-yellow-200 rounded-lg p-2.5 whitespace-pre-wrap">{app.review.note}</div></div>}
                {app.review.aiSuggestion&&<div><div className="text-xs font-semibold text-slate-500 mb-1">AI 建议</div><div className="text-sm text-slate-700 bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-2.5 whitespace-pre-wrap">{app.review.aiSuggestion}</div></div>}
                <button onClick={()=>onStartReview(app)} className="w-full text-xs border border-slate-200 text-slate-500 py-2 rounded-lg hover:bg-slate-50 transition-colors mt-2">编辑复盘</button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="px-4 py-3 border-t border-slate-100 flex gap-2">
        <button onClick={()=>onEdit(app)} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium">编辑</button>
        {isEnded&&!app.review&&<button onClick={()=>onStartReview(app)} className="flex-1 text-sm bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium">复盘</button>}
        <button onClick={()=>onDelete(app.id)} className="px-3 text-sm border border-red-200 text-red-500 hover:bg-red-50 py-2 rounded-lg">删除</button>
      </div>
    </div>
  );
}

// ─── Kanban / List / Timeline (unchanged) ─────────────────────
function KanbanView({apps,onCard,onChangeStatus,detail}){
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {STATUSES.map(col=>{
        const colApps=apps.filter(a=>a.status===col.key);
        return (
          <div key={col.key} className={`shrink-0 w-52 bg-white rounded-xl border ${col.border} overflow-hidden`}>
            <div className={`px-3 py-2 flex items-center justify-between border-b ${col.border}`}>
              <div className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${col.dot}`}/><span className="text-sm font-semibold text-slate-700">{col.label}</span></div>
              <span className="text-xs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">{colApps.length}</span>
            </div>
            <div className="p-2 flex flex-col gap-2 min-h-24">
              {colApps.map(app=>(
                <div key={app.id} onClick={()=>onCard(app)}
                  className={`rounded-lg border p-2.5 cursor-pointer hover:shadow-sm transition-all ${detail?.id===app.id?"border-blue-400 bg-blue-50":"border-slate-200 hover:border-slate-300"}`}>
                  <div className="flex items-start gap-2 mb-1.5">
                    <Initials name={app.company} size={26}/>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{app.company}</div>
                      <div className="text-xs text-slate-500 truncate">{app.role}</div>
                    </div>
                    {ENDED.includes(app.status)&&<span className={`text-xs px-1 py-0.5 rounded shrink-0 ${app.review?"bg-emerald-100 text-emerald-600":"bg-slate-100 text-slate-400"}`}>{app.review?"✓复盘":"待复盘"}</span>}
                  </div>
                  {app.deadline&&<div className="text-xs text-slate-400 mb-1.5">{fmtDate(app.deadline)}<DeadlineBadge date={app.deadline}/></div>}
                  <ProgressBar materials={app.materials}/>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ListView({apps,onCard,detail}){
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 grid text-xs text-slate-400 font-medium" style={{gridTemplateColumns:"2rem 1fr 5rem 7rem 7rem 5rem 5rem 5rem"}}>
        <span/><span>公司/职位</span><span>类型</span><span>状态</span><span>截止</span><span>材料</span><span>面试</span><span>复盘</span>
      </div>
      {apps.length===0&&<div className="py-12 text-center text-slate-400 text-sm">暂无记录</div>}
      {apps.map(app=>(
        <div key={app.id} onClick={()=>onCard(app)}
          className={`px-4 py-3 border-b border-slate-50 grid items-center cursor-pointer hover:bg-slate-50 ${detail?.id===app.id?"bg-blue-50":""}`} style={{gridTemplateColumns:"2rem 1fr 5rem 7rem 7rem 5rem 5rem 5rem"}}>
          <Initials name={app.company} size={28}/>
          <div className="pl-2 min-w-0"><div className="text-sm font-semibold text-slate-800 truncate">{app.company}</div><div className="text-xs text-slate-500 truncate">{app.role}</div></div>
          <span className="text-xs text-slate-500">{app.type}</span>
          <StatusBadge status={app.status}/>
          <div>{app.deadline?<><div className="text-xs">{app.deadline}</div><DeadlineBadge date={app.deadline}/></>:<span className="text-xs text-slate-300">—</span>}</div>
          <ProgressBar materials={app.materials}/>
          <span className="text-xs text-slate-500">{app.interviews.length>0?`${app.interviews.length}轮`:"—"}</span>
          {ENDED.includes(app.status)?<span className={`text-xs font-medium ${app.review?"text-emerald-600":"text-slate-400"}`}>{app.review?"✓":"待复盘"}</span>:<span className="text-xs text-slate-300">—</span>}
        </div>
      ))}
    </div>
  );
}

function TimelineView({apps,onCard,detail}){
  const withD=apps.filter(a=>a.deadline).sort((a,b)=>a.deadline<b.deadline?-1:1);
  const noD=apps.filter(a=>!a.deadline);
  return (
    <div className="space-y-3">
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">截止日期时间线</h3>
        {withD.length===0&&<div className="text-sm text-slate-400">暂无截止日期</div>}
        <div className="relative">
          <div className="absolute left-16 top-0 bottom-0 w-px bg-slate-200"/>
          <div className="space-y-3">
            {withD.map(app=>{
              const days=daysUntil(app.deadline);
              const done=ENDED.includes(app.status);
              const urgent=days!==null&&days>=0&&days<=3&&!done;
              return (
                <div key={app.id} className="flex items-start gap-3 cursor-pointer group" onClick={()=>onCard(app)}>
                  <div className="w-16 text-right shrink-0"><div className="text-xs text-slate-500">{fmtDate(app.deadline)}</div><div className={`text-xs font-semibold ${urgent?"text-red-500":"text-slate-400"}`}>{done?"完结":days===0?"今天!":days>0?`${days}d`:""}</div></div>
                  <div className={`relative z-10 w-3 h-3 rounded-full mt-1 shrink-0 ${done?"bg-slate-300":urgent?"bg-red-500":"bg-blue-500"}`} style={{marginLeft:6.5}}/>
                  <div className={`flex-1 rounded-lg border p-2.5 ${detail?.id===app.id?"border-blue-300 bg-blue-50":"border-slate-200 group-hover:border-slate-300"} ${done?"opacity-60":""}`}>
                    <div className="flex items-center gap-2 flex-wrap"><span className="text-sm font-semibold text-slate-800">{app.company}</span><span className="text-xs text-slate-500">{app.role}</span><StatusBadge status={app.status}/>{urgent&&<span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold">紧急!</span>}</div>
                    <div className="mt-1"><ProgressBar materials={app.materials}/></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {noD.length>0&&<div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-sm font-semibold text-slate-400 mb-2">未设截止日期 ({noD.length})</div><div className="flex flex-wrap gap-2">{noD.map(a=><button key={a.id} onClick={()=>onCard(a)} className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 hover:border-blue-300"><Initials name={a.company} size={18}/>{a.company}<StatusBadge status={a.status}/></button>)}</div></div>}
    </div>
  );
}

// ─── Form Modal ───────────────────────────────────────────────
function FormModal({form,setForm,isEdit,onSubmit,onClose}){
  const [showJD,setShowJD]=useState(false);
  const [jdText,setJdText]=useState("");
  const [jdLoading,setJdLoading]=useState(false);
  const [newMat,setNewMat]=useState(""); const [newMatVer,setNewMatVer]=useState("");
  const [intRound,setIntRound]=useState(""); const [intDate,setIntDate]=useState("");

  const parseJD=async()=>{
    if(!jdText.trim()) return; setJdLoading(true);
    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:500,messages:[{role:"user",content:`从JD提取信息，仅返回JSON无其他文字：{"company":"","role":"","type":"校招","location":"","salary":"","deadline":"YYYY-MM-DD或空","notes":"一句话岗位特点"}。JD：\n${jdText}`}]})});
      const d=await r.json(); const t=d.content?.find(c=>c.type==="text")?.text||"";
      const p=JSON.parse(t.replace(/```json|```/g,"").trim());
      setForm(f=>({...f,company:p.company||f.company,role:p.role||f.role,type:p.type||f.type,location:p.location||f.location,salary:p.salary||f.salary,deadline:p.deadline||f.deadline,notes:p.notes?`[AI] ${p.notes}\n\n${f.notes}`:f.notes}));
      setShowJD(false);
    }catch(e){}
    setJdLoading(false);
  };

  const addMat=()=>{ if(!newMat.trim()) return; setForm(f=>({...f,materials:[...f.materials,{name:newMat.trim(),done:false,version:newMatVer.trim()}]})); setNewMat(""); setNewMatVer(""); };
  const addInt=()=>{ if(!intRound.trim()) return; setForm(f=>({...f,interviews:[...f.interviews,{round:intRound.trim(),date:intDate,result:"待定",notes:"",shared:false}]})); setIntRound(""); setIntDate(""); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">{isEdit?"编辑申请":"新增申请"}</h2>
          <div className="flex items-center gap-2">
            {!isEdit&&<button onClick={()=>setShowJD(!showJD)} className="text-xs bg-amber-100 text-amber-700 hover:bg-amber-200 px-3 py-1.5 rounded-lg font-medium">✨ 解析 JD</button>}
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button>
          </div>
        </div>
        <div className="p-6 space-y-5">
          {showJD&&(
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <textarea value={jdText} onChange={e=>setJdText(e.target.value)} rows={4} className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none resize-none mb-2" placeholder="粘贴JD文本…"/>
              <button onClick={parseJD} disabled={jdLoading||!jdText.trim()} className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-200 text-white text-sm py-2 rounded-lg font-medium">{jdLoading?"解析中…":"解析并填充"}</button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            {[["公司名称 *","company","如：字节跳动"],["投递职位 *","role","如：AI产品经理"],["薪资","salary","如：35-45K×16"],["工作地点","location","如：北京"]].map(([l,k,p])=>(
              <div key={k}><label className="block text-xs font-semibold text-slate-500 mb-1">{l}</label><input value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder={p}/></div>
            ))}
            {[["截止日期","deadline"],["投递日期","appliedDate"]].map(([l,k])=>(
              <div key={k}><label className="block text-xs font-semibold text-slate-500 mb-1">{l}</label><input type="date" value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
            ))}
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">类型</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">{["校招","社招","实习"].map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">优先级</label><select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"><option value="high">紧急</option><option value="medium">正常</option><option value="low">低</option></select></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">申请状态</label><select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">{STATUSES.map(s=><option key={s.key} value={s.key}>{s.label}</option>)}</select></div>
            <div className="col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">职位链接</label><input value={form.url||""} onChange={e=>setForm(f=>({...f,url:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://..."/></div>
          </div>
          {/* Materials */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">材料清单（可记录版本）</label>
            <div className="space-y-1.5 mb-2">{form.materials.map((m,i)=>(
              <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
                <input type="checkbox" checked={m.done} onChange={()=>setForm(f=>({...f,materials:f.materials.map((mm,ii)=>ii===i?{...mm,done:!mm.done}:mm)}))} className="rounded"/>
                <span className={`text-sm flex-1 ${m.done?"line-through text-slate-400":"text-slate-700"}`}>{m.name}</span>
                <input value={m.version||""} onChange={e=>setForm(f=>({...f,materials:f.materials.map((mm,ii)=>ii===i?{...mm,version:e.target.value}:mm)}))} className="border border-slate-200 rounded px-2 py-0.5 text-xs w-28 focus:outline-none" placeholder="版本/备注"/>
                <button onClick={()=>setForm(f=>({...f,materials:f.materials.filter((_,ii)=>ii!==i)}))} className="text-slate-300 hover:text-red-400">×</button>
              </div>
            ))}</div>
            <div className="flex gap-2">
              <input value={newMat} onChange={e=>setNewMat(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addMat()} className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="材料名称"/>
              <input value={newMatVer} onChange={e=>setNewMatVer(e.target.value)} className="w-28 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="版本（选填）"/>
              <button onClick={addMat} className="px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm">添加</button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">{MAT_TEMPLATES.filter(t=>!form.materials.find(m=>m.name===t)).map(t=><button key={t} onClick={()=>setForm(f=>({...f,materials:[...f.materials,{name:t,done:false,version:""}]}))} className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100">+ {t}</button>)}</div>
          </div>
          {/* Interviews */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">面试记录</label>
            <div className="space-y-2 mb-2">{form.interviews.map((inv,i)=>(
              <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                <span className="text-sm font-medium text-slate-700 w-14">{inv.round}</span>
                <input type="date" value={inv.date} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,date:e.target.value}:ii)}))} className="border border-slate-200 rounded px-2 py-1 text-xs"/>
                <select value={inv.result} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,result:e.target.value}:ii)}))} className="border border-slate-200 rounded px-2 py-1 text-xs"><option>待定</option><option>通过</option><option>未通过</option></select>
                <input value={inv.notes} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,notes:e.target.value}:ii)}))} className="flex-1 border border-slate-200 rounded px-2 py-1 text-xs" placeholder="面试要点"/>
                <label className="flex items-center gap-1 text-xs text-slate-500 shrink-0 cursor-pointer"><input type="checkbox" checked={!!inv.shared} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,shared:e.target.checked}:ii)}))} className="rounded"/>公开</label>
                <button onClick={()=>setForm(f=>({...f,interviews:f.interviews.filter((_,ii)=>ii!==i)}))} className="text-slate-300 hover:text-red-400">×</button>
              </div>
            ))}</div>
            <div className="flex gap-2">
              <input value={intRound} onChange={e=>setIntRound(e.target.value)} className="w-24 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：一面"/>
              <input type="date" value={intDate} onChange={e=>setIntDate(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              <button onClick={addInt} className="px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm">添加</button>
            </div>
          </div>
          <div><label className="block text-xs font-semibold text-slate-500 mb-1">备注</label><textarea value={form.notes||""} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} rows={3} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="准备思路、注意事项…"/></div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50">取消</button>
          <button onClick={onSubmit} disabled={!form.company||!form.role} className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg font-medium">{isEdit?"保存":"添加"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Reminder Modal ───────────────────────────────────────────
function ReminderModal({apps,onClose}){
  const [status,setStatus]=useState(typeof Notification!=="undefined"?Notification.permission:"default");
  const [done,setDone]=useState(false);
  const urgent=apps.filter(a=>{const d=daysUntil(a.deadline);return d!==null&&d>=0&&d<=7&&!ENDED.includes(a.status);}).sort((a,b)=>a.deadline>b.deadline?1:-1);
  const requestNotif=async()=>{ if(!("Notification"in window)) return; const p=await Notification.requestPermission(); setStatus(p); if(p==="granted") new Notification("求职看板提醒已开启",{body:`${urgent.length}个截止日期即将到来`}); };
  const handleICS=()=>{ exportICS(apps); setDone(true); setTimeout(()=>setDone(false),2000); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between"><h2 className="text-base font-bold text-slate-800">提醒设置</h2><button onClick={onClose} className="text-slate-400 text-xl">×</button></div>
        <div className="p-6 space-y-4">
          <div className="bg-slate-50 rounded-xl p-4 flex items-start justify-between gap-3">
            <div><div className="text-sm font-semibold text-slate-700 mb-1">浏览器通知</div><div className="text-xs text-slate-500 mb-1.5">截止日期前桌面推送</div><span className={`text-xs px-2 py-0.5 rounded-full ${status==="granted"?"bg-emerald-100 text-emerald-700":status==="denied"?"bg-red-100 text-red-600":"bg-slate-200 text-slate-500"}`}>{status==="granted"?"已开启":status==="denied"?"已拒绝":"未开启"}</span></div>
            <button onClick={requestNotif} disabled={status==="granted"||status==="denied"} className="text-sm bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 text-white px-3 py-2 rounded-lg font-medium">{status==="granted"?"已开启":"开启"}</button>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 flex items-start justify-between gap-3">
            <div><div className="text-sm font-semibold text-slate-700 mb-1">导出到日历</div><div className="text-xs text-slate-500">.ics 文件，支持 iPhone / Google Calendar</div><div className="text-xs text-slate-400 mt-1">{apps.filter(a=>a.deadline).length} 个截止日期</div></div>
            <button onClick={handleICS} className="text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-medium">{done?"✓ 已下载":"导出 .ics"}</button>
          </div>
          {urgent.length>0&&<div><div className="text-xs font-semibold text-slate-500 mb-2">7天内截止</div><div className="space-y-1.5">{urgent.map(a=><div key={a.id} className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2"><Initials name={a.company} size={24}/><span className="text-sm text-slate-700 flex-1">{a.company} · {a.role}</span><DeadlineBadge date={a.deadline}/></div>)}</div></div>}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function JobBoard(){
  const [apps,setApps]=useState([]);
  const [view,setView]=useState("kanban");
  const [search,setSearch]=useState("");
  const [filterStatus,setFilterStatus]=useState("all");
  const [filterType,setFilterType]=useState("all");
  const [showModal,setShowModal]=useState(false);
  const [editApp,setEditApp]=useState(null);
  const [detail,setDetail]=useState(null);
  const [form,setForm]=useState(defaultApp);
  const [showReminder,setShowReminder]=useState(false);
  const [reviewTarget,setReviewTarget]=useState(null);
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ (async()=>{ try{ const r=await window.storage.get("job_apps_v3"); if(r?.value) setApps(JSON.parse(r.value)); else setApps(SAMPLE); }catch{ setApps(SAMPLE); } })(); },[]);

  const save=async d=>{ setSaving(true); try{ await window.storage.set("job_apps_v3",JSON.stringify(d)); }catch{} setTimeout(()=>setSaving(false),600); };
  const update=d=>{ setApps(d); save(d); };

  const filtered=[...apps].filter(a=>{
    const q=search.toLowerCase();
    return(!q||a.company.toLowerCase().includes(q)||a.role.toLowerCase().includes(q)||a.location?.toLowerCase().includes(q))&&(filterStatus==="all"||a.status===filterStatus)&&(filterType==="all"||a.type===filterType);
  }).sort((a,b)=>(a.deadline||"9999")<(b.deadline||"9999")?-1:1);

  const stats={ total:apps.length, active:apps.filter(a=>!ENDED.includes(a.status)).length, interviews:apps.filter(a=>a.status==="interview").length, offers:apps.filter(a=>a.status==="offer").length, urgent:apps.filter(a=>{const d=daysUntil(a.deadline);return d!==null&&d>=0&&d<=7&&!ENDED.includes(a.status);}).length };
  const needReview=apps.filter(a=>ENDED.includes(a.status)&&!a.review).length;
  const health=calcHealth(apps);

  const openAdd=()=>{ setEditApp(null); setForm({...defaultApp,createdAt:new Date().toISOString().split("T")[0]}); setShowModal(true); };
  const openEdit=app=>{ setEditApp(app); setForm({...app}); setShowModal(true); setDetail(null); };
  const submitForm=()=>{ if(!form.company||!form.role) return; const n=editApp?apps.map(a=>a.id===editApp.id?{...form,id:editApp.id}:a):[...apps,{...form,id:Date.now().toString(),createdAt:new Date().toISOString().split("T")[0]}]; update(n); setShowModal(false); };
  const deleteApp=id=>{ if(!confirm("确认删除？")) return; update(apps.filter(a=>a.id!==id)); setDetail(null); };
  const changeStatus=(id,status)=>{ const n=apps.map(a=>a.id===id?{...a,status}:a); update(n); if(detail?.id===id) setDetail(p=>({...p,status})); };
  const toggleMat=(appId,idx)=>{ const n=apps.map(a=>a.id!==appId?a:{...a,materials:a.materials.map((m,i)=>i===idx?{...m,done:!m.done}:m)}); update(n); if(detail?.id===appId) setDetail(p=>({...p,materials:p.materials.map((m,i)=>i===idx?{...m,done:!m.done}:m)})); };
  const toggleShare=(appId,idx)=>{ const n=apps.map(a=>a.id!==appId?a:{...a,interviews:a.interviews.map((inv,i)=>i===idx?{...inv,shared:!inv.shared}:inv)}); update(n); if(detail?.id===appId) setDetail(p=>({...p,interviews:p.interviews.map((inv,i)=>i===idx?{...inv,shared:!inv.shared}:inv)})); };
  const saveReview=(appId,rev)=>{ const n=apps.map(a=>a.id===appId?{...a,review:rev}:a); update(n); if(detail?.id===appId) setDetail(p=>({...p,review:rev})); };

  const urgentApps=apps.filter(a=>{const d=daysUntil(a.deadline);return d!==null&&d>=0&&d<=5&&!ENDED.includes(a.status);});
  const gradeStyle={A:"bg-emerald-100 text-emerald-700",B:"bg-blue-100 text-blue-700",C:"bg-amber-100 text-amber-700",D:"bg-red-100 text-red-600"};

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 mr-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center"><svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg></div>
            <span className="font-bold text-slate-800 text-base">求职看板</span>
          </div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜索公司、职位…" className="flex-1 max-w-xs px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"/>
          <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none"><option value="all">全部类型</option>{["校招","社招","实习"].map(t=><option key={t}>{t}</option>)}</select>
          <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none"><option value="all">全部状态</option>{STATUSES.map(s=><option key={s.key} value={s.key}>{s.label}</option>)}</select>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            {[["kanban","看板"],["list","列表"],["timeline","时间线"],["analytics","分析"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} className={`px-3 py-1.5 text-xs font-medium transition-colors ${view===v?"bg-blue-600 text-white":"bg-white text-slate-600 hover:bg-slate-50"}`}>{l}{v==="analytics"&&needReview>0&&<span className="ml-1 inline-flex items-center justify-center w-4 h-4 bg-red-500 text-white text-xs rounded-full">{needReview}</span>}</button>
            ))}
          </div>
          {/* Health badge */}
          <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${gradeStyle[health.grade]||gradeStyle.D}`} title={`求职健康度 ${health.score}分`}>健康度 {health.grade}</div>
          <button onClick={()=>setShowReminder(true)} className={`relative p-2 rounded-lg border ${stats.urgent>0?"border-red-200 bg-red-50 text-red-500":"border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            {stats.urgent>0&&<span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{stats.urgent}</span>}
          </button>
          {saving&&<span className="text-xs text-slate-400">已保存</span>}
          <button onClick={openAdd} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>新增
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="grid grid-cols-5 gap-3 mb-4">
          {[["全部投递",stats.total,"text-slate-700"],["进行中",stats.active,"text-blue-600"],["面试中",stats.interviews,"text-amber-600"],["已获Offer",stats.offers,"text-emerald-600"],["7天截止",stats.urgent,stats.urgent>0?"text-red-600":"text-slate-400"]].map(([l,v,c])=>(
            <div key={l} className="bg-white border border-slate-200 rounded-xl p-3 text-center"><div className={`text-2xl font-bold ${c}`}>{v}</div><div className="text-xs text-slate-400 mt-0.5">{l}</div></div>
          ))}
        </div>

        {/* Urgent & review nudge banners */}
        {urgentApps.length>0&&<div className="mb-3 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 flex items-center gap-2 flex-wrap"><svg className="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z"/></svg><span className="text-sm text-red-700 font-medium">截止预警：</span>{urgentApps.map(a=><button key={a.id} onClick={()=>setDetail(a)} className="text-sm text-red-600 bg-red-100 px-2 py-0.5 rounded-full hover:bg-red-200">{a.company} {daysUntil(a.deadline)===0?"今天!":daysUntil(a.deadline)+"天"}</button>)}</div>}
        {needReview>0&&<div className="mb-3 bg-purple-50 border border-purple-200 rounded-xl px-4 py-2.5 flex items-center justify-between"><div className="flex items-center gap-2"><span className="text-sm">📋</span><span className="text-sm text-purple-700">你有 <span className="font-bold">{needReview}</span> 条已结束申请尚未复盘，复盘有助于优化后续策略</span></div><button onClick={()=>setView("analytics")} className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg font-medium">去复盘</button></div>}

        <div className="flex gap-4">
          <div className={`flex-1 min-w-0 ${detail?"max-w-[calc(100%-340px)]":""}`}>
            {view==="kanban"&&<KanbanView apps={filtered} onCard={setDetail} onChangeStatus={changeStatus} detail={detail}/>}
            {view==="list"&&<ListView apps={filtered} onCard={setDetail} detail={detail}/>}
            {view==="timeline"&&<TimelineView apps={filtered} onCard={setDetail} detail={detail}/>}
            {view==="analytics"&&<AnalyticsView apps={apps} onStartReview={a=>{setReviewTarget(a);setDetail(null);}}/>}
          </div>
          {detail&&<DetailPanel app={apps.find(a=>a.id===detail.id)||detail} onClose={()=>setDetail(null)} onEdit={openEdit} onDelete={deleteApp} onToggleMaterial={toggleMat} onChangeStatus={changeStatus} onToggleShare={toggleShare} onStartReview={a=>{setReviewTarget(a);setDetail(null);}}/>}
        </div>
      </div>

      {showModal&&<FormModal form={form} setForm={setForm} isEdit={!!editApp} onSubmit={submitForm} onClose={()=>setShowModal(false)}/>}
      {showReminder&&<ReminderModal apps={apps} onClose={()=>setShowReminder(false)}/>}
      {reviewTarget&&<ReviewModal app={reviewTarget} onSave={rev=>saveReview(reviewTarget.id,rev)} onClose={()=>setReviewTarget(null)}/>}
    </div>
  );
}
