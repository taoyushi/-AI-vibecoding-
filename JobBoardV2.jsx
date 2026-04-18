import { useState, useEffect, useCallback } from "react";

const STATUSES = [
  { key: "wishlist",     label: "目标",    color: "bg-gray-100 text-gray-700",    dot: "bg-gray-400",    border: "border-gray-200" },
  { key: "applied",      label: "已投递",  color: "bg-blue-100 text-blue-700",    dot: "bg-blue-500",    border: "border-blue-200" },
  { key: "written_test", label: "笔试",    color: "bg-purple-100 text-purple-700",dot: "bg-purple-500",  border: "border-purple-200" },
  { key: "interview",    label: "面试中",  color: "bg-amber-100 text-amber-700",  dot: "bg-amber-500",   border: "border-amber-200" },
  { key: "offer",        label: "Offer",   color: "bg-emerald-100 text-emerald-700",dot:"bg-emerald-500",border: "border-emerald-200" },
  { key: "rejected",     label: "已拒绝",  color: "bg-red-100 text-red-600",      dot: "bg-red-400",     border: "border-red-200" },
  { key: "withdrawn",    label: "已放弃",  color: "bg-slate-100 text-slate-500",  dot: "bg-slate-400",   border: "border-slate-200" },
];

const PRIORITY = {
  high:   { label: "紧急", color: "text-red-600 bg-red-50 border border-red-200" },
  medium: { label: "正常", color: "text-amber-600 bg-amber-50 border border-amber-200" },
  low:    { label: "低",   color: "text-slate-500 bg-slate-50 border border-slate-200" },
};

const MAT_TEMPLATES = ["简历", "求职信/自我介绍", "成绩单", "英语成绩单", "推荐信", "作品集", "研究成果", "网申表单"];
const FUNNEL_KEYS = ["applied", "written_test", "interview", "offer"];
const FUNNEL_LABELS = { applied:"已投递", written_test:"笔试", interview:"面试", offer:"Offer" };

const SAMPLE = [
  { id:"1", company:"字节跳动", role:"AI产品经理", type:"校招", status:"interview", priority:"high",
    deadline:"2025-05-01", appliedDate:"2025-04-10", salary:"35-45K×16", location:"北京", url:"",
    materials:[{name:"简历",done:true,version:"通用版v3"},{name:"求职信/自我介绍",done:true,version:""},{name:"网申表单",done:true,version:""}],
    interviews:[{round:"一面",date:"2025-04-18",result:"通过",notes:"问了NL2SQL项目，端到端准确率86%，反应很好",shared:true},{round:"二面",date:"2025-04-25",result:"待定",notes:"",shared:false}],
    notes:"重点准备Text2SQL项目，突出5人天节省", createdAt:"2025-04-10" },
  { id:"2", company:"百度智能云", role:"产品经理", type:"校招", status:"offer", priority:"high",
    deadline:"2025-04-20", appliedDate:"2025-04-05", salary:"28-35K×15", location:"北京", url:"",
    materials:[{name:"简历",done:true,version:"百度定制版"},{name:"网申表单",done:true,version:""},{name:"成绩单",done:true,version:""}],
    interviews:[{round:"一面",date:"2025-04-12",result:"通过",notes:"产品设计题：如何提升搜索用户留存",shared:true},{round:"二面",date:"2025-04-17",result:"通过",notes:"",shared:false},{round:"HR面",date:"2025-04-19",result:"通过",notes:"谈薪资和入职时间",shared:false}],
    notes:"已拿Offer，薪资谈判中", createdAt:"2025-04-05" },
  { id:"3", company:"腾讯云", role:"AI产品经理", type:"校招", status:"written_test", priority:"medium",
    deadline:"2025-05-10", appliedDate:"2025-04-14", salary:"30-40K×16", location:"深圳", url:"",
    materials:[{name:"简历",done:true,version:"通用版v3"},{name:"网申表单",done:true,version:""},{name:"求职信/自我介绍",done:false,version:""}],
    interviews:[], notes:"笔试4月30日，重点复习SQL、数据分析", createdAt:"2025-04-14" },
  { id:"4", company:"阿里云", role:"产品经理（智能化）", type:"校招", status:"applied", priority:"medium",
    deadline:"2025-05-05", appliedDate:"2025-04-16", salary:"30-40K×14", location:"杭州", url:"",
    materials:[{name:"简历",done:true,version:"阿里定制版"},{name:"网申表单",done:true,version:""}],
    interviews:[], notes:"", createdAt:"2025-04-16" },
  { id:"5", company:"华为", role:"数据/AI产品专家", type:"校招", status:"wishlist", priority:"low",
    deadline:"2025-05-20", appliedDate:"", salary:"面议", location:"深圳", url:"",
    materials:[{name:"简历",done:false,version:""},{name:"成绩单",done:false,version:""}],
    interviews:[], notes:"待确认岗位是否符合要求", createdAt:"2025-04-18" },
];

const defaultApp = {
  company:"", role:"", type:"校招", status:"wishlist", priority:"medium",
  deadline:"", appliedDate:"", salary:"", location:"", url:"", notes:"",
  materials: MAT_TEMPLATES.slice(0,3).map(n=>({name:n,done:false,version:""})),
  interviews:[],
};

function daysUntil(d){ if(!d) return null; return Math.ceil((new Date(d)-new Date())/(1000*60*60*24)); }
function formatDate(d){ if(!d) return "—"; const x=new Date(d); return `${x.getMonth()+1}/${x.getDate()}`; }
function getStatus(key){ return STATUSES.find(s=>s.key===key)||STATUSES[0]; }

function Initials({name,size=36}){
  const cols=["bg-blue-500","bg-purple-500","bg-emerald-500","bg-amber-500","bg-rose-500","bg-teal-500","bg-indigo-500"];
  return <div className={`${cols[name.charCodeAt(0)%cols.length]} text-white rounded-lg flex items-center justify-center font-semibold shrink-0`} style={{width:size,height:size,fontSize:size*0.4}}>{name.charAt(0)}</div>;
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
  return <span className={`text-xs px-1.5 py-0.5 rounded ${cls}`}>{d<0?"已过期":d===0?"今天截止!":d<=7?`仅剩${d}天`:`${d}天后`}</span>;
}
function ProgressBar({materials}){
  if(!materials.length) return null;
  const done=materials.filter(m=>m.done).length;
  const pct=Math.round((done/materials.length)*100);
  return <div className="flex items-center gap-2"><div className="flex-1 bg-slate-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{width:`${pct}%`}}/></div><span className="text-xs text-slate-400">{done}/{materials.length}</span></div>;
}

// ─── ICS export ──────────────────────────────────────────────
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

// ─── Funnel analytics ────────────────────────────────────────
function AnalyticsView({apps}){
  const byStatus = key => apps.filter(a=>a.status===key).length;
  const total = apps.length;
  const active = apps.filter(a=>!["rejected","withdrawn"].includes(a.status));
  const funnelCounts = FUNNEL_KEYS.map(k=>({ key:k, label:FUNNEL_LABELS[k], count: apps.filter(a=>a.status===k||FUNNEL_KEYS.indexOf(a.status)>FUNNEL_KEYS.indexOf(k)).length }));
  // Conversion rates between stages
  const convRates = FUNNEL_KEYS.slice(1).map((k,i)=>{
    const from=funnelCounts[i].count; const to=funnelCounts[i+1].count;
    return { from:FUNNEL_LABELS[FUNNEL_KEYS[i]], to:FUNNEL_LABELS[k], rate:from>0?Math.round(to/from*100):0 };
  });
  const maxBar=Math.max(...funnelCounts.map(f=>f.count),1);
  const barColors=["bg-blue-400","bg-purple-400","bg-amber-400","bg-emerald-500"];

  // Type breakdown
  const typeBreak=[["校招","社招","实习"]].flat().map(t=>({type:t,count:apps.filter(a=>a.type===t).length})).filter(x=>x.count>0);
  // Material completion
  const matCompletion = apps.map(a=>{const done=a.materials.filter(m=>m.done).length; return {company:a.company,role:a.role,total:a.materials.length,done};}).filter(x=>x.total>0).sort((a,b)=>b.done/b.total-a.done/a.total);
  // Bottleneck insight
  const rejectCount=byStatus("rejected");
  const bottleneck=convRates.reduce((a,b)=>a.rate<b.rate?a:b,convRates[0]||{from:"",to:"",rate:100});

  return (
    <div className="space-y-4">
      {/* Insight banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-start gap-3">
        <span className="text-xl mt-0.5">💡</span>
        <div>
          <div className="text-sm font-semibold text-blue-800 mb-0.5">智能诊断</div>
          <div className="text-sm text-blue-700">
            {convRates.length>0&&bottleneck.rate<50
              ? `当前瓶颈在「${bottleneck.from} → ${bottleneck.to}」阶段，转化率仅 ${bottleneck.rate}%，建议重点复盘该阶段的准备质量。`
              : rejectCount>0
              ? `共收到 ${rejectCount} 次拒绝，建议在面经库中记录原因，持续优化投递策略。`
              : `目前转化数据良好，继续保持。共跟进 ${active.length} 条有效申请线。`}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Funnel */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">投递转化漏斗</div>
          <div className="space-y-2.5">
            {funnelCounts.map((f,i)=>(
              <div key={f.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{f.label}</span>
                  <span className="text-slate-500">{f.count} 家</span>
                </div>
                <div className="bg-slate-100 rounded-full h-6 relative overflow-hidden">
                  <div className={`${barColors[i]} h-full rounded-full transition-all flex items-center justify-end pr-2`} style={{width:`${Math.max(f.count/maxBar*100,4)}%`}}>
                    {f.count>0&&<span className="text-white text-xs font-semibold">{f.count}</span>}
                  </div>
                </div>
                {i<convRates.length&&(
                  <div className="flex items-center gap-1 mt-1 ml-1">
                    <svg className="w-3 h-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 5v14M5 12l7 7 7-7"/></svg>
                    <span className={`text-xs ${convRates[i].rate<50?"text-red-500 font-semibold":convRates[i].rate<75?"text-amber-500":"text-emerald-600"}`}>
                      转化率 {convRates[i].rate}%
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Status distribution pie-like */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-700 mb-3">申请状态分布</div>
          <div className="space-y-2">
            {STATUSES.map(s=>{
              const cnt=byStatus(s.key);
              const pct=total>0?Math.round(cnt/total*100):0;
              return cnt>0?(
                <div key={s.key} className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${s.dot} shrink-0`}/>
                  <span className="text-xs text-slate-600 w-20">{s.label}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-3">
                    <div className={`${s.dot} h-3 rounded-full`} style={{width:`${Math.max(pct,2)}%`}}/>
                  </div>
                  <span className="text-xs text-slate-400 w-10 text-right">{cnt}家 {pct}%</span>
                </div>
              ):null;
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-500">
            <div>总投递 <span className="font-semibold text-slate-700">{total}</span></div>
            <div>已拒绝 <span className="font-semibold text-red-500">{byStatus("rejected")}</span></div>
            <div>类型：{typeBreak.map(t=>`${t.type}${t.count}`).join(" / ")}</div>
            <div>Offer率 <span className="font-semibold text-emerald-600">{total>0?Math.round(byStatus("offer")/total*100):0}%</span></div>
          </div>
        </div>
      </div>

      {/* Material completion heatmap */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="text-sm font-semibold text-slate-700 mb-3">材料完成度总览</div>
        <div className="grid grid-cols-2 gap-2">
          {matCompletion.map((a,i)=>{
            const pct=Math.round(a.done/a.total*100);
            return (
              <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-2">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-slate-700 truncate">{a.company}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="flex-1 bg-slate-200 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${pct===100?"bg-emerald-500":pct>=50?"bg-blue-400":"bg-red-400"}`} style={{width:`${pct}%`}}/>
                    </div>
                    <span className={`text-xs font-semibold shrink-0 ${pct===100?"text-emerald-600":pct>=50?"text-blue-500":"text-red-500"}`}>{pct}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shared interview notes */}
      <SharedNotes apps={apps}/>
    </div>
  );
}

// ─── Shared 面经库 ────────────────────────────────────────────
function SharedNotes({apps}){
  const sharedInterviews=[];
  apps.forEach(a=>{ a.interviews.filter(inv=>inv.shared&&inv.notes).forEach(inv=>{ sharedInterviews.push({company:a.company,role:a.role,round:inv.round,notes:inv.notes,result:inv.result,date:inv.date}); }); });
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-slate-700">面经共享库</div>
        <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">已公开 {sharedInterviews.length} 条</span>
      </div>
      {sharedInterviews.length===0&&<div className="text-sm text-slate-400 text-center py-4">在面试记录中勾选「公开到面经库」即可在此展示</div>}
      <div className="space-y-2">
        {sharedInterviews.map((inv,i)=>(
          <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-700">{inv.company}</span>
              <span className="text-xs text-slate-500">{inv.role}</span>
              <span className="text-xs text-slate-400">{inv.round}</span>
              <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${inv.result==="通过"?"bg-emerald-100 text-emerald-700":inv.result==="未通过"?"bg-red-100 text-red-600":"bg-slate-100 text-slate-500"}`}>{inv.result}</span>
            </div>
            <p className="text-sm text-slate-600">{inv.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Reminder Modal ───────────────────────────────────────────
function ReminderModal({apps,onClose}){
  const [notifStatus,setNotifStatus]=useState(Notification?.permission||"default");
  const [exported,setExported]=useState(false);
  const upcomingDeadlines=apps.filter(a=>{ const d=daysUntil(a.deadline); return d!==null&&d>=0&&d<=7&&!["rejected","withdrawn","offer"].includes(a.status); }).sort((a,b)=>a.deadline>b.deadline?1:-1);

  const requestNotif=async()=>{
    if(!("Notification" in window)){ alert("当前环境不支持浏览器通知"); return; }
    const perm=await Notification.requestPermission();
    setNotifStatus(perm);
    if(perm==="granted"){
      new Notification("求职看板提醒已开启",{body:`你有 ${upcomingDeadlines.length} 个截止日期即将到来`,icon:""});
    }
  };

  const handleExportICS=()=>{ exportICS(apps); setExported(true); setTimeout(()=>setExported(false),2000); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">提醒设置</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">×</button>
        </div>
        <div className="p-6 space-y-5">
          {/* Browser notifications */}
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">浏览器通知</div>
                <div className="text-xs text-slate-500">在截止日期前1天收到桌面提醒</div>
                <div className={`mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full inline-block ${notifStatus==="granted"?"bg-emerald-100 text-emerald-700":notifStatus==="denied"?"bg-red-100 text-red-600":"bg-slate-200 text-slate-500"}`}>
                  {notifStatus==="granted"?"已开启":notifStatus==="denied"?"已拒绝（请在浏览器设置中手动开启）":"未开启"}
                </div>
              </div>
              <button onClick={requestNotif} disabled={notifStatus==="granted"||notifStatus==="denied"}
                className="shrink-0 text-sm bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 text-white px-3 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                {notifStatus==="granted"?"已开启":"立即开启"}
              </button>
            </div>
          </div>

          {/* ICS export */}
          <div className="bg-slate-50 rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-700 mb-1">导出到日历</div>
                <div className="text-xs text-slate-500">生成 .ics 文件，一键导入 iPhone / Google 日历 / Outlook</div>
                <div className="text-xs text-slate-400 mt-1">{apps.filter(a=>a.deadline).length} 个截止日期将被导出</div>
              </div>
              <button onClick={handleExportICS}
                className="shrink-0 text-sm bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg font-medium transition-colors">
                {exported?"✓ 已下载":"导出 .ics"}
              </button>
            </div>
          </div>

          {/* Upcoming list */}
          {upcomingDeadlines.length>0&&(
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-2">7天内即将到期</div>
              <div className="space-y-1.5">
                {upcomingDeadlines.map(a=>(
                  <div key={a.id} className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    <Initials name={a.company} size={24}/>
                    <span className="text-sm text-slate-700 flex-1">{a.company} · {a.role}</span>
                    <DeadlineBadge date={a.deadline}/>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AI JD Parser ─────────────────────────────────────────────
function JDParserPanel({onFill,onClose}){
  const [jdText,setJdText]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");

  const parse=async()=>{
    if(!jdText.trim()) return;
    setLoading(true); setError("");
    try{
      const resp=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          messages:[{role:"user",content:`从下面的招聘JD中提取结构化信息，仅返回JSON，不要有任何其他文字，格式：{"company":"","role":"","type":"校招","location":"","salary":"","deadline":"YYYY-MM-DD或空字符串","notes":"一句话总结岗位特点"}。\n\nJD内容：\n${jdText}`}]
        })
      });
      const data=await resp.json();
      const text=data.content?.find(c=>c.type==="text")?.text||"";
      const clean=text.replace(/```json|```/g,"").trim();
      const parsed=JSON.parse(clean);
      onFill(parsed);
      onClose();
    }catch(e){ setError("解析失败，请检查JD格式或手动填写"); }
    finally{ setLoading(false); }
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-semibold text-amber-800">✨ 智能解析 JD</div>
        <button onClick={onClose} className="text-amber-400 hover:text-amber-600 text-lg leading-none">×</button>
      </div>
      <p className="text-xs text-amber-700 mb-2">粘贴招聘JD文本，AI自动填充公司、职位、地点、薪资等字段</p>
      <textarea value={jdText} onChange={e=>setJdText(e.target.value)} rows={4}
        className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
        placeholder="在此粘贴完整的岗位描述（JD）内容…"/>
      {error&&<p className="text-xs text-red-500 mt-1">{error}</p>}
      <button onClick={parse} disabled={loading||!jdText.trim()}
        className="mt-2 w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-200 text-white text-sm py-2 rounded-lg font-medium transition-colors">
        {loading?"AI 解析中…":"一键解析并填充"}
      </button>
    </div>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────
function DetailPanel({app,onClose,onEdit,onDelete,onToggleMaterial,onChangeStatus,onToggleShareInterview}){
  const [tab,setTab]=useState("info");
  const m=getStatus(app.status);
  return (
    <div className="w-80 shrink-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col" style={{maxHeight:"calc(100vh - 140px)",position:"sticky",top:80}}>
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <Initials name={app.company} size={28}/>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-slate-800 truncate">{app.company}</div>
          <div className="text-xs text-slate-500 truncate">{app.role}</div>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg ml-auto">×</button>
      </div>
      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {[["info","详情"],["materials","材料"],["interviews","面试"],["notes","备注"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} className={`flex-1 py-2 text-xs font-medium transition-colors ${tab===k?"text-blue-600 border-b-2 border-blue-600":"text-slate-400 hover:text-slate-600"}`}>{l}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {tab==="info"&&(
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2"><StatusBadge status={app.status}/><span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY[app.priority]?.color}`}>{PRIORITY[app.priority]?.label}</span><span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{app.type}</span></div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {app.deadline&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">截止日期</div><div className="font-medium text-slate-700">{app.deadline}</div><DeadlineBadge date={app.deadline}/></div>}
              {app.salary&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">薪资</div><div className="font-medium text-slate-700">{app.salary}</div></div>}
              {app.location&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">地点</div><div className="font-medium text-slate-700">{app.location}</div></div>}
              {app.appliedDate&&<div className="bg-slate-50 rounded-lg p-2"><div className="text-slate-400 mb-0.5">投递日期</div><div className="font-medium text-slate-700">{app.appliedDate}</div></div>}
            </div>
            <div><div className="text-xs font-semibold text-slate-500 mb-1.5">快速更改状态</div>
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map(s=><button key={s.key} onClick={()=>onChangeStatus(app.id,s.key)} className={`text-xs px-2 py-1 rounded-full border transition-colors ${app.status===s.key?`${s.color} border-current font-semibold`:"border-slate-200 text-slate-500 hover:border-slate-300"}`}>{s.label}</button>)}
              </div>
            </div>
          </div>
        )}
        {tab==="materials"&&(
          <div className="space-y-2">
            <div className="mb-3"><ProgressBar materials={app.materials}/></div>
            {app.materials.map((mat,i)=>(
              <div key={i} className={`rounded-lg border p-2.5 transition-colors ${mat.done?"border-emerald-200 bg-emerald-50":"border-slate-200"}`}>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={mat.done} onChange={()=>onToggleMaterial(app.id,i)} className="rounded"/>
                  <span className={`text-sm flex-1 font-medium ${mat.done?"line-through text-slate-400":"text-slate-700"}`}>{mat.name}</span>
                  {mat.done&&<span className="text-xs text-emerald-600">✓</span>}
                </label>
                {mat.version&&<div className="mt-1 ml-5 text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded inline-block">版本：{mat.version}</div>}
              </div>
            ))}
            {app.materials.length===0&&<div className="text-xs text-slate-400 text-center py-4">暂无材料清单</div>}
          </div>
        )}
        {tab==="interviews"&&(
          <div className="space-y-2">
            {app.interviews.length===0&&<div className="text-sm text-slate-400 text-center py-4">暂无面试记录</div>}
            {app.interviews.map((inv,i)=>(
              <div key={i} className={`rounded-lg border p-3 text-xs ${inv.result==="通过"?"border-emerald-200 bg-emerald-50":inv.result==="未通过"?"border-red-200 bg-red-50":"border-slate-200 bg-slate-50"}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-700 text-sm">{inv.round}</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded-full ${inv.result==="通过"?"bg-emerald-100 text-emerald-700":inv.result==="未通过"?"bg-red-100 text-red-600":"bg-slate-100 text-slate-500"}`}>{inv.result}</span>
                  </div>
                </div>
                {inv.date&&<div className="text-slate-400 mb-1">{inv.date}</div>}
                {inv.notes&&<p className="text-slate-600 bg-white rounded p-2 border border-slate-200 mt-1">{inv.notes}</p>}
                <div className="mt-2 flex items-center gap-1.5">
                  <button onClick={()=>onToggleShareInterview(app.id,i)} className={`text-xs px-2 py-1 rounded-full border transition-colors ${inv.shared?"bg-blue-100 border-blue-300 text-blue-700":"border-slate-200 text-slate-400 hover:border-blue-200"}`}>
                    {inv.shared?"✓ 已公开到面经库":"公开到面经库"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab==="notes"&&(
          <div>
            {app.notes?<div className="text-sm text-slate-600 bg-yellow-50 border border-yellow-200 rounded-lg p-3 whitespace-pre-wrap">{app.notes}</div>:<div className="text-sm text-slate-400 text-center py-4">暂无备注</div>}
            {app.url&&<a href={app.url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-1.5 text-sm text-blue-600 hover:underline"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>原始职位链接</a>}
          </div>
        )}
      </div>
      <div className="px-4 py-3 border-t border-slate-100 flex gap-2">
        <button onClick={()=>onEdit(app)} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">编辑</button>
        <button onClick={()=>onDelete(app.id)} className="px-3 text-sm border border-red-200 text-red-500 hover:bg-red-50 py-2 rounded-lg transition-colors">删除</button>
      </div>
    </div>
  );
}

// ─── Form Modal ───────────────────────────────────────────────
function FormModal({form,setForm,isEdit,onSubmit,onClose}){
  const [showJD,setShowJD]=useState(false);
  const [newMat,setNewMat]=useState("");
  const [newMatVer,setNewMatVer]=useState("");
  const [intRound,setIntRound]=useState(""); const [intDate,setIntDate]=useState("");

  const fillFromJD=(parsed)=>{
    setForm(f=>({...f,
      company:parsed.company||f.company,
      role:parsed.role||f.role,
      type:parsed.type||f.type,
      location:parsed.location||f.location,
      salary:parsed.salary||f.salary,
      deadline:parsed.deadline||f.deadline,
      notes:parsed.notes?`[AI摘要] ${parsed.notes}\n\n${f.notes}`:f.notes,
    }));
  };

  const addMat=()=>{ if(!newMat.trim()) return; setForm(f=>({...f,materials:[...f.materials,{name:newMat.trim(),done:false,version:newMatVer.trim()}]})); setNewMat(""); setNewMatVer(""); };
  const addInt=()=>{ if(!intRound.trim()) return; setForm(f=>({...f,interviews:[...f.interviews,{round:intRound.trim(),date:intDate,result:"待定",notes:"",shared:false}]})); setIntRound(""); setIntDate(""); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">{isEdit?"编辑申请":"新增申请"}</h2>
          <div className="flex items-center gap-2">
            {!isEdit&&<button onClick={()=>setShowJD(!showJD)} className="text-xs bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1.5 rounded-lg font-medium transition-colors">✨ 智能解析 JD</button>}
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button>
          </div>
        </div>
        <div className="p-6 space-y-5">
          {showJD&&<JDParserPanel onFill={fillFromJD} onClose={()=>setShowJD(false)}/>}
          <div className="grid grid-cols-2 gap-4">
            {[["公司名称 *","company","text","如：字节跳动"],["投递职位 *","role","text","如：AI产品经理"],["薪资","salary","text","如：35-45K×16"],["工作地点","location","text","如：北京"],["截止日期","deadline","date",""],["投递日期","appliedDate","date",""],["职位链接","url","url","https://..."]].map(([label,key,type,ph])=>(
              <div key={key} className={key==="url"?"col-span-2":""}>
                <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                <input type={type==="url"?"text":type} value={form[key]||""} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder={ph}/>
              </div>
            ))}
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">类型</label>
              <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {["校招","社招","实习"].map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">优先级</label>
              <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="high">紧急</option><option value="medium">正常</option><option value="low">低</option></select></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">申请状态</label>
              <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {STATUSES.map(s=><option key={s.key} value={s.key}>{s.label}</option>)}</select></div>
          </div>

          {/* Materials with version */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">材料清单（可记录版本）</label>
            <div className="space-y-1.5 mb-2">
              {form.materials.map((m,i)=>(
                <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg px-2 py-1.5">
                  <input type="checkbox" checked={m.done} onChange={()=>setForm(f=>({...f,materials:f.materials.map((mm,ii)=>ii===i?{...mm,done:!mm.done}:mm)}))} className="rounded"/>
                  <span className={`text-sm flex-1 ${m.done?"line-through text-slate-400":"text-slate-700"}`}>{m.name}</span>
                  <input value={m.version||""} onChange={e=>setForm(f=>({...f,materials:f.materials.map((mm,ii)=>ii===i?{...mm,version:e.target.value}:mm)}))}
                    className="border border-slate-200 rounded px-2 py-0.5 text-xs w-28 focus:outline-none focus:ring-1 focus:ring-blue-400" placeholder="版本/备注"/>
                  <button onClick={()=>setForm(f=>({...f,materials:f.materials.filter((_,ii)=>ii!==i)}))} className="text-slate-300 hover:text-red-400">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newMat} onChange={e=>setNewMat(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addMat()}
                className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="材料名称"/>
              <input value={newMatVer} onChange={e=>setNewMatVer(e.target.value)}
                className="w-28 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="版本（选填）"/>
              <button onClick={addMat} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm">添加</button>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {MAT_TEMPLATES.filter(t=>!form.materials.find(m=>m.name===t)).map(t=>(
                <button key={t} onClick={()=>setForm(f=>({...f,materials:[...f.materials,{name:t,done:false,version:""}]}))}
                  className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition-colors">+ {t}</button>
              ))}
            </div>
          </div>

          {/* Interviews */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2">面试记录</label>
            <div className="space-y-2 mb-2">
              {form.interviews.map((inv,i)=>(
                <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                  <span className="text-sm font-medium text-slate-700 w-14">{inv.round}</span>
                  <input value={inv.date} type="date" onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,date:e.target.value}:ii)}))} className="border border-slate-200 rounded px-2 py-1 text-xs"/>
                  <select value={inv.result} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,result:e.target.value}:ii)}))} className="border border-slate-200 rounded px-2 py-1 text-xs">
                    <option>待定</option><option>通过</option><option>未通过</option></select>
                  <input value={inv.notes} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,notes:e.target.value}:ii)}))} className="flex-1 border border-slate-200 rounded px-2 py-1 text-xs" placeholder="面试要点…"/>
                  <label className="flex items-center gap-1 text-xs text-slate-500 shrink-0 cursor-pointer">
                    <input type="checkbox" checked={!!inv.shared} onChange={e=>setForm(f=>({...f,interviews:f.interviews.map((ii,idx)=>idx===i?{...ii,shared:e.target.checked}:ii)}))} className="rounded"/>公开
                  </label>
                  <button onClick={()=>setForm(f=>({...f,interviews:f.interviews.filter((_,ii)=>ii!==i)}))} className="text-slate-300 hover:text-red-400">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={intRound} onChange={e=>setIntRound(e.target.value)} className="w-24 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="如：一面"/>
              <input type="date" value={intDate} onChange={e=>setIntDate(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              <button onClick={addInt} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm">添加</button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">备注 / 准备要点</label>
            <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="记录准备思路、注意事项、面试反馈…"/>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50">取消</button>
          <button onClick={onSubmit} disabled={!form.company||!form.role}
            className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors">
            {isEdit?"保存修改":"添加申请"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Kanban / List / Timeline (same as before, condensed) ─────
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
                  className={`rounded-lg border p-2.5 cursor-pointer hover:shadow-sm transition-all ${detail?.id===app.id?"border-blue-400 bg-blue-50":"border-slate-200 bg-white hover:border-slate-300"}`}>
                  <div className="flex items-start gap-2 mb-1.5">
                    <Initials name={app.company} size={26}/>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">{app.company}</div>
                      <div className="text-xs text-slate-500 truncate">{app.role}</div>
                    </div>
                  </div>
                  {app.deadline&&<div className="text-xs text-slate-400 mb-1">{formatDate(app.deadline)} <DeadlineBadge date={app.deadline}/></div>}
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
      <div className="px-4 py-2.5 border-b border-slate-100 grid text-xs text-slate-400 font-medium" style={{gridTemplateColumns:"2rem 1fr 5rem 7rem 7rem 5rem 5rem"}}>
        <span/><span>公司 / 职位</span><span>类型</span><span>状态</span><span>截止日期</span><span>材料</span><span>面试</span>
      </div>
      {apps.length===0&&<div className="py-12 text-center text-slate-400 text-sm">暂无记录</div>}
      {apps.map(app=>(
        <div key={app.id} onClick={()=>onCard(app)}
          className={`px-4 py-3 border-b border-slate-50 grid items-center cursor-pointer hover:bg-slate-50 transition-colors ${detail?.id===app.id?"bg-blue-50":""}`} style={{gridTemplateColumns:"2rem 1fr 5rem 7rem 7rem 5rem 5rem"}}>
          <Initials name={app.company} size={28}/>
          <div className="min-w-0 pl-2"><div className="text-sm font-semibold text-slate-800 truncate">{app.company}</div><div className="text-xs text-slate-500 truncate">{app.role}{app.location&&` · ${app.location}`}</div></div>
          <span className="text-xs text-slate-500">{app.type}</span>
          <StatusBadge status={app.status}/>
          <div>{app.deadline?<><div className="text-xs text-slate-600">{app.deadline}</div><DeadlineBadge date={app.deadline}/></>:<span className="text-xs text-slate-300">—</span>}</div>
          <ProgressBar materials={app.materials}/>
          <span className="text-xs text-slate-500">{app.interviews.length>0?`${app.interviews.length}轮`:"—"}</span>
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
              const done=["offer","rejected","withdrawn"].includes(app.status);
              const urgent=days!==null&&days>=0&&days<=3&&!done;
              return (
                <div key={app.id} className="flex items-start gap-3 cursor-pointer group" onClick={()=>onCard(app)}>
                  <div className="w-16 text-right shrink-0"><div className="text-xs text-slate-500">{formatDate(app.deadline)}</div><div className={`text-xs font-semibold ${urgent?"text-red-500":"text-slate-400"}`}>{done?"完结":days===0?"今天!":days!==null&&days>0?`${days}d`:""}</div></div>
                  <div className={`relative z-10 w-3 h-3 rounded-full mt-1 shrink-0 transition-transform group-hover:scale-125 ${done?"bg-slate-300":urgent?"bg-red-500":"bg-blue-500"}`} style={{marginLeft:6.5}}/>
                  <div className={`flex-1 rounded-lg border p-2.5 transition-colors ${detail?.id===app.id?"border-blue-300 bg-blue-50":"border-slate-200 group-hover:border-slate-300"} ${done?"opacity-50":""}`}>
                    <div className="flex items-center gap-2 flex-wrap"><span className="text-sm font-semibold text-slate-800">{app.company}</span><span className="text-xs text-slate-500">{app.role}</span><StatusBadge status={app.status}/>{urgent&&<span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-semibold">紧急!</span>}</div>
                    <div className="mt-1"><ProgressBar materials={app.materials}/></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {noD.length>0&&<div className="bg-white rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-semibold text-slate-400 mb-2">未设截止日期 ({noD.length})</h3><div className="flex flex-wrap gap-2">{noD.map(a=><button key={a.id} onClick={()=>onCard(a)} className="flex items-center gap-1.5 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:border-blue-300 text-sm text-slate-700"><Initials name={a.company} size={18}/>{a.company}<StatusBadge status={a.status}/></button>)}</div></div>}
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
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    (async()=>{ try{ const r=await window.storage.get("job_apps_v2"); if(r?.value) setApps(JSON.parse(r.value)); else setApps(SAMPLE); }catch{ setApps(SAMPLE); } })();
  },[]);

  const save=async(data)=>{ setSaving(true); try{ await window.storage.set("job_apps_v2",JSON.stringify(data)); }catch{} setTimeout(()=>setSaving(false),600); };
  const updateApps=d=>{ setApps(d); save(d); };

  const filtered=[...apps].filter(a=>{
    const q=search.toLowerCase();
    return (!q||a.company.toLowerCase().includes(q)||a.role.toLowerCase().includes(q)||a.location?.toLowerCase().includes(q))
      &&(filterStatus==="all"||a.status===filterStatus)
      &&(filterType==="all"||a.type===filterType);
  }).sort((a,b)=>(a.deadline||"9999")<(b.deadline||"9999")?-1:1);

  const stats={ total:apps.length, active:apps.filter(a=>!["rejected","withdrawn"].includes(a.status)).length, interviews:apps.filter(a=>a.status==="interview").length, offers:apps.filter(a=>a.status==="offer").length, urgent:apps.filter(a=>{const d=daysUntil(a.deadline);return d!==null&&d>=0&&d<=7&&!["rejected","withdrawn","offer"].includes(a.status);}).length };

  const openAdd=()=>{ setEditApp(null); setForm({...defaultApp,createdAt:new Date().toISOString().split("T")[0]}); setShowModal(true); };
  const openEdit=app=>{ setEditApp(app); setForm({...app}); setShowModal(true); setDetail(null); };

  const submitForm=()=>{
    if(!form.company||!form.role) return;
    const newApps=editApp?apps.map(a=>a.id===editApp.id?{...form,id:editApp.id,updatedAt:new Date().toISOString().split("T")[0]}:a):[...apps,{...form,id:Date.now().toString(),createdAt:new Date().toISOString().split("T")[0]}];
    updateApps(newApps); setShowModal(false);
  };

  const deleteApp=id=>{ if(!confirm("确认删除？")) return; updateApps(apps.filter(a=>a.id!==id)); setDetail(null); };
  const changeStatus=(id,status)=>{ const n=apps.map(a=>a.id===id?{...a,status}:a); updateApps(n); if(detail?.id===id) setDetail(p=>({...p,status})); };
  const toggleMaterial=(appId,idx)=>{ const n=apps.map(a=>a.id!==appId?a:{...a,materials:a.materials.map((m,i)=>i===idx?{...m,done:!m.done}:m)}); updateApps(n); if(detail?.id===appId) setDetail(p=>({...p,materials:p.materials.map((m,i)=>i===idx?{...m,done:!m.done}:m)})); };
  const toggleShare=(appId,idx)=>{ const n=apps.map(a=>a.id!==appId?a:{...a,interviews:a.interviews.map((inv,i)=>i===idx?{...inv,shared:!inv.shared}:inv)}); updateApps(n); if(detail?.id===appId) setDetail(p=>({...p,interviews:p.interviews.map((inv,i)=>i===idx?{...inv,shared:!inv.shared}:inv)})); };

  const urgentApps=apps.filter(a=>{const d=daysUntil(a.deadline);return d!==null&&d>=0&&d<=5&&!["rejected","withdrawn","offer"].includes(a.status);});

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 mr-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center"><svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg></div>
            <span className="font-bold text-slate-800 text-base">求职看板</span>
          </div>
          <input type="text" placeholder="搜索公司、职位…" value={search} onChange={e=>setSearch(e.target.value)}
            className="flex-1 max-w-xs px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"/>
          <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="all">全部类型</option>{["校招","社招","实习"].map(t=><option key={t}>{t}</option>)}</select>
          <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="all">全部状态</option>{STATUSES.map(s=><option key={s.key} value={s.key}>{s.label}</option>)}</select>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            {[["kanban","看板"],["list","列表"],["timeline","时间线"],["analytics","分析"]].map(([v,l])=>(
              <button key={v} onClick={()=>setView(v)} className={`px-3 py-1.5 text-xs font-medium transition-colors ${view===v?"bg-blue-600 text-white":"bg-white text-slate-600 hover:bg-slate-50"}`}>{l}</button>
            ))}
          </div>
          <button onClick={()=>setShowReminder(true)} title="提醒设置"
            className={`relative p-2 rounded-lg border transition-colors ${stats.urgent>0?"border-red-200 bg-red-50 text-red-500":"border-slate-200 text-slate-500 hover:bg-slate-50"}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            {stats.urgent>0&&<span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{stats.urgent}</span>}
          </button>
          {saving&&<span className="text-xs text-slate-400">已保存</span>}
          <button onClick={openAdd} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>新增申请
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Stats */}
        <div className="grid grid-cols-5 gap-3 mb-4">
          {[["全部投递",stats.total,"text-slate-700"],["进行中",stats.active,"text-blue-600"],["面试中",stats.interviews,"text-amber-600"],["已获Offer",stats.offers,"text-emerald-600"],["7天内截止",stats.urgent,stats.urgent>0?"text-red-600":"text-slate-400"]].map(([l,v,c])=>(
            <div key={l} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
              <div className={`text-2xl font-bold ${c}`}>{v}</div>
              <div className="text-xs text-slate-400 mt-0.5">{l}</div>
            </div>
          ))}
        </div>

        {urgentApps.length>0&&(
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 flex items-center gap-2 flex-wrap">
            <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z"/></svg>
            <span className="text-sm text-red-700 font-medium">截止预警：</span>
            {urgentApps.map(a=><button key={a.id} onClick={()=>setDetail(a)} className="text-sm text-red-600 bg-red-100 px-2 py-0.5 rounded-full hover:bg-red-200">{a.company} · {daysUntil(a.deadline)===0?"今天!":daysUntil(a.deadline)+"天"}</button>)}
          </div>
        )}

        <div className="flex gap-4">
          <div className={`flex-1 min-w-0 ${detail?"max-w-[calc(100%-340px)]":""}`}>
            {view==="kanban"&&<KanbanView apps={filtered} onCard={setDetail} onChangeStatus={changeStatus} detail={detail}/>}
            {view==="list"&&<ListView apps={filtered} onCard={setDetail} detail={detail}/>}
            {view==="timeline"&&<TimelineView apps={filtered} onCard={setDetail} detail={detail}/>}
            {view==="analytics"&&<AnalyticsView apps={apps}/>}
          </div>
          {detail&&(
            <DetailPanel
              app={apps.find(a=>a.id===detail.id)||detail}
              onClose={()=>setDetail(null)} onEdit={openEdit} onDelete={deleteApp}
              onToggleMaterial={toggleMaterial} onChangeStatus={changeStatus} onToggleShareInterview={toggleShare}
            />
          )}
        </div>
      </div>

      {showModal&&<FormModal form={form} setForm={setForm} isEdit={!!editApp} onSubmit={submitForm} onClose={()=>setShowModal(false)}/>}
      {showReminder&&<ReminderModal apps={apps} onClose={()=>setShowReminder(false)}/>}
    </div>
  );
}
