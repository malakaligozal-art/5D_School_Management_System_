// ============================================================
// ثوابت وبيانات
// ============================================================
const MONTHS_NAMES=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const WEEK_DAYS=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس"];

const GRADES_OPTIONS=["الأول الثانوي","الثاني الثانوي","الثالث الثانوي"];
const SPEC_OPTIONS=["كهرباء","ألكترونيات","حاسب آلي"];
const RELIGION_OPTIONS=["مسلم","مسيحي","أخرى"];
const GENDER_OPTIONS=["ذكر","أنثى"];
const NATION_OPTIONS=["مصرية","أجنبية","أخرى"];
const GOV_OPTIONS=["القاهرة","الجيزة","الإسكندرية","الدقهلية","الشرقية","القليوبية","كفر الشيخ","الغربية","المنوفية","البحيرة","الإسماعيلية","بورسعيد","السويس","دمياط","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح","شمال سيناء","جنوب سيناء"];
const GUARDIAN_OPTIONS=["الأب","الأم","الجد","الجدة","الأخ","الأخت","عم","عمة","خال","خالة","وصي قانوني","أخرى"];
const FEES_STATUS_OPTIONS=["مسدد","غير مسدد","مسدد جزئياً"];

let appData={students:{1:[],2:[],3:[]},teachers:[],updates:[],archive:{}};
let currentGrade=1;
let currentStudentSubTab=null;
let currentTeacherSubTab='reg';
let activeModalEntity=null;
let activeSelectedMonth=null;

// ============================================================
// بدء التشغيل
// ============================================================
window.addEventListener('DOMContentLoaded',()=>{
    loadData();
    initArchive();
    renderDashboardStats();
    renderUpdatesList();
    generateMonthsGrid();
    renderStudentView();
    renderTeachersTable();
    setTimeout(()=>{const l=document.getElementById('loaderScreen');if(l)l.classList.add('hidden');},2200);
});
function loadData(){const s=localStorage.getItem('school5D_masterData');if(s){try{appData=JSON.parse(s);}catch(e){console.error(e);}}}
function saveData(){localStorage.setItem('school5D_masterData',JSON.stringify(appData));renderDashboardStats();}
function initArchive(){if(!appData.archive)appData.archive={};MONTHS_NAMES.forEach(m=>{if(!appData.archive[m])appData.archive[m]={g1:[],g2:[],g3:[],teachers:[]};});}

// ============================================================
// الشريط الجانبي
// ============================================================
function openSidebar(){document.getElementById('sidebar').classList.add('open');document.getElementById('sidebarOverlay').style.display='block';}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarOverlay').style.display='none';}

// ============================================================
// التبويبات الرئيسية
// ============================================================
function switchMainTab(tabId){
    document.querySelectorAll('.page-section').forEach(s=>s.classList.remove('active'));
    document.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'));
    const sec=document.getElementById(`page-${tabId}`);const tab=document.querySelector(`.tab-item[data-tab="${tabId}"]`);
    if(sec)sec.classList.add('active');if(tab)tab.classList.add('active');
    document.getElementById('updates-view').style.display=(tabId==='home')?'block':'none';
    document.getElementById('search-view').style.display='none';
    document.getElementById('globalSearch').value='';
    if(tabId==='students'){currentStudentSubTab=null;resetStuPills();changeGrade(currentGrade);}
    else if(tabId==='teachers'){toggleTeacherSubTab(currentTeacherSubTab);}
    else if(tabId==='reports'){closeMonthDetail();}
}

// ============================================================
// لوحة القيادة
// ============================================================
function renderDashboardStats(){
    const div=document.getElementById('dashboardStats');if(!div)return;
    let ts=appData.students[1].length+appData.students[2].length+appData.students[3].length;
    let tt=appData.teachers.length;
    let ef=0,pf=0;
    [1,2,3].forEach(g=>appData.students[g].forEach(s=>{if(s.feesSections)s.feesSections.forEach(f=>{ef+=(Number(f.amount)||0);pf+=(Number(f.paid)||0);});}));
    let rf=ef-pf;
    let tsal=appData.teachers.reduce((a,t)=>a+calcTeacherNet(t),0);
    div.innerHTML=`
        <div class="stat-card stat-blue"><div class="stat-icon-wrap"><i class="fas fa-user-graduate"></i></div><div class="stat-info"><div class="stat-value">${ts}</div><div class="stat-label">إجمالي الطلاب</div></div></div>
        <div class="stat-card stat-purple"><div class="stat-icon-wrap"><i class="fas fa-chalkboard-teacher"></i></div><div class="stat-info"><div class="stat-value">${tt}</div><div class="stat-label">إجمالي المعلمين</div></div></div>
        <div class="stat-card stat-gold"><div class="stat-icon-wrap"><i class="fas fa-money-bill-wave"></i></div><div class="stat-info"><div class="stat-value">${ef}</div><div class="stat-label">المصاريف المطلوبة</div></div></div>
        <div class="stat-card stat-green"><div class="stat-icon-wrap"><i class="fas fa-cash-register"></i></div><div class="stat-info"><div class="stat-value">${pf}</div><div class="stat-label">المصاريف المحصلة</div></div></div>
        <div class="stat-card stat-red"><div class="stat-icon-wrap"><i class="fas fa-exclamation-circle"></i></div><div class="stat-info"><div class="stat-value">${rf}</div><div class="stat-label">المصاريف المتبقية</div></div></div>
        <div class="stat-card stat-teal"><div class="stat-icon-wrap"><i class="fas fa-hand-holding-usd"></i></div><div class="stat-info"><div class="stat-value">${tsal}</div><div class="stat-label">رواتب المعلمين</div></div></div>`;
}
function pushUpdate(text){
    if(!appData.updates)appData.updates=[];
    const t=new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
    appData.updates.unshift(`${t} - ${text}`);
    if(appData.updates.length>25)appData.updates.pop();
    renderUpdatesList();
}
function renderUpdatesList(){
    const l=document.getElementById('updatesList');if(!l)return;
    if(!appData.updates||!appData.updates.length){l.innerHTML=`<div style="color:var(--text-muted);text-align:center;padding:15px;">لا توجد تحديثات.</div>`;return;}
    l.innerHTML=appData.updates.map(u=>`<div class="update-item"><i class="fas fa-info-circle" style="color:var(--gold);margin-left:8px;"></i>${u}</div>`).join('');
}

// ============================================================
// البحث الشامل
// ============================================================
function handleGlobalSearch(){
    const q=document.getElementById('globalSearch').value.trim().toLowerCase();
    const uv=document.getElementById('updates-view'),sv=document.getElementById('search-view'),con=document.getElementById('searchResultContainer');
    if(!q){uv.style.display='block';sv.style.display='none';return;}
    uv.style.display='none';sv.style.display='block';
    let sm=[];[1,2,3].forEach(g=>appData.students[g].forEach(s=>{if(s.name.toLowerCase().includes(q))sm.push({data:s,grade:g});}));
    let tm=appData.teachers.filter(t=>t.name.toLowerCase().includes(q));
    if(!sm.length&&!tm.length){con.innerHTML=`<div style="text-align:center;color:var(--text-muted);padding:30px;">لم يتم العثور على نتائج.</div>`;return;}
    let html='';
    if(sm.length){html+=`<div class="search-result-section"><div class="search-result-section-title"><i class="fas fa-user-graduate"></i> الطلاب (${sm.length})</div><div class="table-card"><table><thead><tr><th>#</th><th>الاسم</th><th>الصف</th><th>الهاتف</th><th>حذف</th></tr></thead><tbody>${sm.map((m,i)=>`<tr class="clickable-row" onclick="openMasterModal('student',${m.grade},${m.data.id})"><td style="color:var(--text-muted)">${i+1}</td><td style="font-weight:700;color:var(--gold)">${m.data.name}</td><td>${m.grade==1?'الأول':m.grade==2?'الثاني':'الثالث'}</td><td>${m.data.phone||'-'}</td><td><button class="del-btn" onclick="event.stopPropagation();deleteEntity('student',${m.grade},${m.data.id})">حذف</button></td></tr>`).join('')}</tbody></table></div></div>`;}
    if(tm.length){html+=`<div class="search-result-section"><div class="search-result-section-title"><i class="fas fa-chalkboard-teacher"></i> المعلمون (${tm.length})</div><div class="table-card"><table><thead><tr><th>#</th><th>الاسم</th><th>المادة</th><th>الهاتف</th><th>حذف</th></tr></thead><tbody>${tm.map((t,i)=>`<tr class="clickable-row" onclick="openMasterModal('teacher',null,${t.id})"><td style="color:var(--text-muted)">${i+1}</td><td style="font-weight:700;color:var(--gold)">${t.name}</td><td>${t.subject||'-'}</td><td>${t.phone||'-'}</td><td><button class="del-btn" onclick="event.stopPropagation();deleteEntity('teacher',null,${t.id})">حذف</button></td></tr>`).join('')}</tbody></table></div></div>`;}
    con.innerHTML=html;
}

// ============================================================
// مساعد: قوائم select
// ============================================================
function makeSelect(id,options,val,onch=''){
    return `<select id="${id}" ${onch?`onchange="${onch}"`:''}>${options.map(o=>`<option value="${o}" ${val===o?'selected':''}>${o}</option>`).join('')}</select>`;
}

// ============================================================
// إدارة الطلاب - العرض
// ============================================================
function changeGrade(g){currentGrade=g;document.querySelectorAll('.grade-pill').forEach((p,i)=>p.classList.toggle('active',i===(g-1)));renderStudentView();}
function resetStuPills(){['reg','data','fees'].forEach(s=>document.getElementById(`btn-s-${s}`)?.classList.remove('active'));}
function toggleStudentSubTab(sub){
    currentStudentSubTab=(currentStudentSubTab===sub)?null:sub;
    resetStuPills();
    if(currentStudentSubTab)document.getElementById(`btn-s-${currentStudentSubTab}`)?.classList.add('active');
    renderStudentView();
}
function renderStudentView(){
    const hv=document.getElementById('honor-roll-view'),tv=document.getElementById('students-table-view');
    const inp=document.getElementById('student-input-div'),arc=document.getElementById('student-archive-btns');
    const adb=document.getElementById('arch-data-btn'),afb=document.getElementById('arch-fees-btn'),exb=document.getElementById('export-students-btn');
    if(!currentStudentSubTab){hv.style.display='block';tv.style.display='none';arc.style.display='none';renderHonorRoll();return;}
    hv.style.display='none';tv.style.display='block';arc.style.display='flex';
    if(currentStudentSubTab==='reg'){inp.style.display='block';adb.style.display='none';afb.style.display='none';exb.style.display='inline-flex';renderStudentsRegTable();}
    else if(currentStudentSubTab==='data'){inp.style.display='none';adb.style.display='inline-flex';afb.style.display='none';exb.style.display='inline-flex';renderStudentsDataTable();}
    else{inp.style.display='none';adb.style.display='none';afb.style.display='inline-flex';exb.style.display='inline-flex';renderStudentsFeesTable();}
}

// جدول التسجيل: رقم + اسم + كود + هاتف + الرقم القومي
function renderStudentsRegTable(){
    const head=document.getElementById('s-table-head'),body=document.getElementById('s-table-body');
    const list=appData.students[currentGrade]||[];
    head.innerHTML=`<tr><th>#</th><th>الاسم</th><th>الكود / رقم التسجيل</th><th>رقم الهاتف</th><th>الرقم القومي</th><th>حذف</th></tr>`;
    if(!list.length){body.innerHTML=`<tr><td colspan="6" class="center" style="color:var(--text-muted)">لا يوجد طلاب. اكتب اسماً بالأعلى للإضافة.</td></tr>`;return;}
    body.innerHTML=list.map((s,i)=>`<tr class="clickable-row" onclick="openMasterModal('student',${currentGrade},${s.id})">
        <td style="color:var(--text-muted)">${i+1}</td>
        <td style="font-weight:700;color:var(--gold)">${s.name}</td>
        <td>${s.regNumber||s.code||'-'}</td>
        <td>${s.phone||'-'}</td>
        <td>${s.nationalId||'-'}</td>
        <td><button class="del-btn" onclick="event.stopPropagation();deleteEntity('student',${currentGrade},${s.id})">حذف</button></td>
    </tr>`).join('');
}

// جدول البيانات: رقم + اسم + حضور + غياب + نسبة الغياب + درجات
function renderStudentsDataTable(){
    const head=document.getElementById('s-table-head'),body=document.getElementById('s-table-body');
    const list=appData.students[currentGrade]||[];
    head.innerHTML=`<tr><th>#</th><th>الاسم</th><th>أيام الحضور</th><th>أيام الغياب</th><th>نسبة الغياب</th><th>نسبة الدرجات</th></tr>`;
    if(!list.length){body.innerHTML=`<tr><td colspan="6" class="center" style="color:var(--text-muted)">لا يوجد طلاب.</td></tr>`;return;}
    body.innerHTML=list.map((s,i)=>{
        let p=0,a=0;if(s.attendance)Object.values(s.attendance).forEach(v=>{if(v==='P')p++;else if(v==='A')a++;});
        const total=p+a;const absPct=total>0?((a/total)*100).toFixed(1)+'%':'0%';
        let tM=0,tS=0;if(s.exams)s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
        const pct=tM>0?(tS/tM)*100:0;
        const badge=tM===0?`<span style="color:var(--text-muted)">لا توجد</span>`:`<span class="pct-badge ${pct>=85?'pct-excellent':pct>=75?'pct-good':pct>=50?'pct-avg':'pct-fail'}">${pct.toFixed(1)}%</span>`;
        return `<tr class="clickable-row" onclick="openMasterModal('student',${currentGrade},${s.id},'attendance')">
            <td style="color:var(--text-muted)">${i+1}</td>
            <td style="font-weight:700;color:var(--gold)">${s.name}</td>
            <td style="color:var(--green);font-weight:700;">${p}</td>
            <td style="color:var(--red);font-weight:700;">${a}</td>
            <td style="color:var(--red);font-weight:700;">${absPct}</td>
            <td>${badge}</td>
        </tr>`;
    }).join('');
}

// جدول المصاريف
function renderStudentsFeesTable(){
    const head=document.getElementById('s-table-head'),body=document.getElementById('s-table-body');
    const list=appData.students[currentGrade]||[];
    head.innerHTML=`<tr><th>#</th><th>الاسم</th><th>المطلوب</th><th>المدفوع</th><th>المتبقي</th><th>حالة السداد</th></tr>`;
    if(!list.length){body.innerHTML=`<tr><td colspan="6" class="center" style="color:var(--text-muted)">لا يوجد طلاب.</td></tr>`;return;}
    body.innerHTML=list.map((s,i)=>{
        let req=0,paid=0;if(s.feesSections)s.feesSections.forEach(f=>{req+=(Number(f.amount)||0);paid+=(Number(f.paid)||0);});
        const rem=req-paid;
        const status=s.feesStatus||'غير مسدد';
        const sc=status==='مسدد'?'var(--green)':status==='مسدد جزئياً'?'var(--gold)':'var(--red)';
        return `<tr class="clickable-row" onclick="openMasterModal('student',${currentGrade},${s.id},'fees')">
            <td style="color:var(--text-muted)">${i+1}</td>
            <td style="font-weight:700;color:var(--gold)">${s.name}</td>
            <td style="color:var(--gold);font-weight:700;">${req}</td>
            <td style="color:var(--green);font-weight:700;">${paid}</td>
            <td style="color:${rem>0?'var(--red)':'#fff'};font-weight:700;">${rem}</td>
            <td><span style="color:${sc};font-weight:700;">${status}</span></td>
        </tr>`;
    }).join('');
}

function handleStudentEnter(e){
    if(e.key!=='Enter')return;
    const inp=document.getElementById('newStudentName');const name=inp.value.trim();if(!name)return;
    appData.students[currentGrade].push({
        id:Date.now()+Math.floor(Math.random()*1000),name,
        nationalId:'',regNumber:'',birthDate:'',gradeClass:'',specialization:'',
        religion:'',gender:'',nationality:'',governorate:'',
        guardianRelation:'',guardianName:'',
        phone:'',parentPhone:'',address:'',notes:'',
        feesStatus:'غير مسدد',code:'',
        photo:'',idPhoto:'',birthCertPhoto:'',
        attendance:{},exams:[],feesSections:[]
    });
    pushUpdate(`تم تسجيل الطالب "${name}" في الصف ${currentGrade==1?'الأول':currentGrade==2?'الثاني':'الثالث'}`);
    saveData();inp.value='';renderStudentView();
}

function renderHonorRoll(){
    const tb=document.getElementById('honorBody');if(!tb)return;
    let list=appData.students[currentGrade].map(s=>{
        let tM=0,tS=0;if(s.exams)s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
        return{name:s.name,pct:tM>0?(tS/tM)*100:0,has:tM>0};
    }).filter(x=>x.has).sort((a,b)=>b.pct-a.pct).slice(0,3);
    if(!list.length){tb.innerHTML=`<tr><td colspan="3" class="center" style="color:var(--text-muted)">لا توجد اختبارات بعد.</td></tr>`;return;}
    const medals=['#ffd700','#c0c0c0','#cd7f32'];
    tb.innerHTML=list.map((s,i)=>`<tr><td class="center"><i class="fas fa-medal" style="color:${medals[i]}"></i> ${i+1}</td><td><strong>${s.name}</strong></td><td><span class="pct-badge pct-excellent">${s.pct.toFixed(1)}%</span></td></tr>`).join('');
}

// ============================================================
// إدارة المعلمين
// ============================================================
function calcTeacherNet(t){
    const daily=Number(t.dailyRate)||0;
    const reqDays=(Number(t.requiredDaysPerWeek)||5)*4;
    let absent=0;if(t.attendance)Object.values(t.attendance).forEach(v=>{if(v==='A')absent++;});
    const full=daily*reqDays;const abDeduct=daily*absent;
    return Math.max(0,full-abDeduct+(Number(t.bonus)||0)-(Number(t.deduction)||0));
}
function calcTeacherAttStats(t){let p=0,a=0;if(t.attendance)Object.values(t.attendance).forEach(v=>{if(v==='P')p++;else if(v==='A')a++;});return{present:p,absent:a};}

function toggleTeacherSubTab(sub){
    currentTeacherSubTab=sub;
    document.getElementById('btn-t-reg').classList.toggle('active',sub==='reg');
    document.getElementById('btn-t-data').classList.toggle('active',sub==='data');
    document.getElementById('teacher-input-div').style.display=sub==='reg'?'block':'none';
    document.getElementById('teacher-archive-btns').style.display=sub==='data'?'flex':'none';
    renderTeachersTable();
}
function handleTeacherEnter(e){
    if(e.key!=='Enter')return;
    const inp=document.getElementById('newTeacherName');const name=inp.value.trim();if(!name)return;
    appData.teachers.push({id:Date.now()+Math.floor(Math.random()*1000),name,phone:'',subject:'',nationalId:'',address:'',notes:'',photo:'',dailyRate:0,requiredDaysPerWeek:5,bonus:0,deduction:0,attendance:{},salaryHistory:{}});
    pushUpdate(`تم تسجيل المعلم "${name}"`);saveData();inp.value='';renderTeachersTable();
}
function renderTeachersTable(){
    const head=document.getElementById('t-table-head'),body=document.getElementById('t-table-body');if(!head||!body)return;
    const list=appData.teachers||[];
    if(currentTeacherSubTab==='reg'){
        head.innerHTML=`<tr><th>#</th><th>اسم المعلم</th><th>المادة</th><th>حضور</th><th>غياب</th><th>نسبة الغياب</th><th>حذف</th></tr>`;
        if(!list.length){body.innerHTML=`<tr><td colspan="7" class="center" style="color:var(--text-muted)">لا يوجد معلمين.</td></tr>`;return;}
        body.innerHTML=list.map((t,i)=>{
            const st=calcTeacherAttStats(t);const tot=st.present+st.absent;const abPct=tot>0?((st.absent/tot)*100).toFixed(1)+'%':'0%';
            return `<tr class="clickable-row" onclick="openMasterModal('teacher',null,${t.id})">
                <td style="color:var(--text-muted)">${i+1}</td>
                <td style="font-weight:700;color:var(--gold)">${t.name}</td>
                <td>${t.subject||'-'}</td>
                <td style="color:var(--green);font-weight:700;">${st.present}</td>
                <td style="color:var(--red);font-weight:700;">${st.absent}</td>
                <td style="color:var(--red);font-weight:700;">${abPct}</td>
                <td><button class="del-btn" onclick="event.stopPropagation();deleteEntity('teacher',null,${t.id})">حذف</button></td>
            </tr>`;
        }).join('');
    }else{
        head.innerHTML=`<tr><th>#</th><th>اسم المعلم</th><th>الهاتف</th><th>أيام الحضور</th><th>خصم الغياب</th><th>الراتب الصافي</th></tr>`;
        if(!list.length){body.innerHTML=`<tr><td colspan="6" class="center" style="color:var(--text-muted)">لا توجد بيانات.</td></tr>`;return;}
        body.innerHTML=list.map((t,i)=>{
            const st=calcTeacherAttStats(t);const net=calcTeacherNet(t);const daily=Number(t.dailyRate)||0;
            return `<tr class="clickable-row" onclick="openMasterModal('teacher',null,${t.id},'salary')">
                <td style="color:var(--text-muted)">${i+1}</td>
                <td style="font-weight:700;color:var(--gold)">${t.name}</td>
                <td>${t.phone||'-'}</td>
                <td style="color:var(--green);font-weight:700;">${st.present} يوم</td>
                <td style="color:var(--red);font-weight:700;">${daily*st.absent} ج.م</td>
                <td style="color:var(--green);font-weight:700;font-size:1rem;">${net} ج.م</td>
            </tr>`;
        }).join('');
    }
}

// ============================================================
// حذف
// ============================================================
function deleteEntity(type,grade,id){
    if(!confirm('هل أنت متأكد من الحذف النهائي؟'))return;
    if(type==='student'){const idx=appData.students[grade].findIndex(s=>s.id===id);if(idx>-1){pushUpdate(`حذف الطالب "${appData.students[grade][idx].name}"`);appData.students[grade].splice(idx,1);}renderStudentView();}
    else{const idx=appData.teachers.findIndex(t=>t.id===id);if(idx>-1){pushUpdate(`حذف المعلم "${appData.teachers[idx].name}"`);appData.teachers.splice(idx,1);}renderTeachersTable();}
    saveData();handleGlobalSearch();
}

// ============================================================
// المودال الموحد
// ============================================================
function openMasterModal(type,grade,id,preferredTab=null){
    activeModalEntity={type,grade,id};
    const overlay=document.getElementById('masterModal');
    const dc=document.getElementById('modal-dynamic-content');

    if(type==='student'){
        const s=appData.students[grade].find(x=>x.id===id);if(!s)return;
        const tab=preferredTab||'personal';
        dc.innerHTML=`
        <div class="db-title"><i class="fas fa-user-graduate"></i> ملف الطالب: ${s.name}</div>
        <div class="modal-sub-tabs">
            <button class="modal-sub-tab ${tab==='personal'?'active':''}"   onclick="switchModalSub('s-personal')"   id="mst-s-personal">البيانات الشخصية</button>
            <button class="modal-sub-tab ${tab==='academic'?'active':''}"   onclick="switchModalSub('s-academic')"   id="mst-s-academic">البيانات الأكاديمية</button>
            <button class="modal-sub-tab ${tab==='attendance'?'active':''}" onclick="switchModalSub('s-attendance')" id="mst-s-attendance">الحضور والغياب</button>
            <button class="modal-sub-tab ${tab==='exams'?'active':''}"      onclick="switchModalSub('s-exams')"      id="mst-s-exams">الدرجات</button>
            <button class="modal-sub-tab ${tab==='fees'?'active':''}"       onclick="switchModalSub('s-fees')"       id="mst-s-fees">المصاريف</button>
        </div>

        <!-- البيانات الشخصية -->
        <div id="msec-s-personal" class="modal-tab-content ${tab==='personal'?'active':''}">
            <div class="db-grid" style="margin-bottom:18px;">
                <div class="field-column">
                    <div class="field-group"><label>اسم الطالب كاملاً</label><input type="text" id="m_s_name" value="${s.name||''}"></div>
                    <div class="field-group"><label>الرقم القومي</label><input type="text" id="m_s_nid" value="${s.nationalId||''}"></div>
                    <div class="field-group"><label>رقم التسجيل</label><input type="text" id="m_s_rnum" value="${s.regNumber||''}"></div>
                    <div class="field-group"><label>تاريخ الميلاد</label><input type="date" id="m_s_bdate" value="${s.birthDate||''}"></div>
                    <div class="field-group"><label>النوع</label>${makeSelect('m_s_gender',GENDER_OPTIONS,s.gender||'')}</div>
                    <div class="field-group"><label>الديانة</label>${makeSelect('m_s_religion',RELIGION_OPTIONS,s.religion||'')}</div>
                </div>
                <div class="field-column">
                    <div class="field-group"><label>الجنسية</label>${makeSelect('m_s_nation',NATION_OPTIONS,s.nationality||'')}</div>
                    <div class="field-group"><label>المحافظة</label>${makeSelect('m_s_gov',GOV_OPTIONS,s.governorate||GOV_OPTIONS[0])}</div>
                    <div class="field-group"><label>صفة ولي الأمر</label>${makeSelect('m_s_grel',GUARDIAN_OPTIONS,s.guardianRelation||'')}</div>
                    <div class="field-group"><label>اسم ولي الأمر</label><input type="text" id="m_s_gname" value="${s.guardianName||''}"></div>
                    <div class="field-group"><label>هاتف الطالب</label><input type="text" id="m_s_phone" value="${s.phone||''}"></div>
                    <div class="field-group"><label>هاتف ولي الأمر</label><input type="text" id="m_s_pphone" value="${s.parentPhone||''}"></div>
                </div>
            </div>
            <div class="db-grid" style="margin-bottom:18px;">
                <div class="field-group"><label>العنوان السكني</label><input type="text" id="m_s_address" value="${s.address||''}"></div>
                <div class="field-group"><label>ملاحظات إدارية</label><input type="text" id="m_s_notes" value="${s.notes||''}"></div>
            </div>
            <!-- الصور -->
            <label class="gold-text" style="font-size:.85rem;font-weight:700;display:block;margin-bottom:10px;">الصور الرسمية</label>
            <div class="photos-grid">
                <div>
                    <div class="photo-slot" onclick="triggerPhoto('m_s_file_photo')" style="margin-bottom:6px;">
                        <img id="m_s_img_photo" src="${s.photo||''}" style="${s.photo?'':'display:none'}">
                        <div class="photo-slot-label">صورة الطالب</div>
                        <div class="photo-slot-txt" id="m_s_txt_photo" style="${s.photo?'display:none':''}">اضغط لرفع</div>
                    </div>
                    <input type="file" id="m_s_file_photo" accept="image/*" style="display:none" onchange="handlePhoto(this,'m_s_img_photo','m_s_txt_photo')">
                </div>
                <div>
                    <div class="photo-slot" onclick="triggerPhoto('m_s_file_id')" style="margin-bottom:6px;">
                        <img id="m_s_img_id" src="${s.idPhoto||''}" style="${s.idPhoto?'':'display:none'}">
                        <div class="photo-slot-label">صورة البطاقة</div>
                        <div class="photo-slot-txt" id="m_s_txt_id" style="${s.idPhoto?'display:none':''}">اضغط لرفع</div>
                    </div>
                    <input type="file" id="m_s_file_id" accept="image/*" style="display:none" onchange="handlePhoto(this,'m_s_img_id','m_s_txt_id')">
                </div>
                <div>
                    <div class="photo-slot" onclick="triggerPhoto('m_s_file_bc')" style="margin-bottom:6px;">
                        <img id="m_s_img_bc" src="${s.birthCertPhoto||''}" style="${s.birthCertPhoto?'':'display:none'}">
                        <div class="photo-slot-label">صورة شهادة الميلاد</div>
                        <div class="photo-slot-txt" id="m_s_txt_bc" style="${s.birthCertPhoto?'display:none':''}">اضغط لرفع</div>
                    </div>
                    <input type="file" id="m_s_file_bc" accept="image/*" style="display:none" onchange="handlePhoto(this,'m_s_img_bc','m_s_txt_bc')">
                </div>
            </div>
        </div>

        <!-- البيانات الأكاديمية -->
        <div id="msec-s-academic" class="modal-tab-content ${tab==='academic'?'active':''}">
            <div class="db-grid-3" style="margin-bottom:16px;">
                <div class="field-group"><label>الصف الدراسي</label>${makeSelect('m_s_grade_class',GRADES_OPTIONS,s.gradeClass||'')}</div>
                <div class="field-group"><label>التخصص</label>${makeSelect('m_s_spec',SPEC_OPTIONS,s.specialization||'')}</div>
                <div class="field-group"><label>كود الطالب</label><input type="text" id="m_s_code" value="${s.code||''}"></div>
            </div>
            <div class="db-grid" style="margin-bottom:16px;">
                <div class="field-group"><label>حالة سداد الرسوم المدرسية</label>${makeSelect('m_s_fees_status',FEES_STATUS_OPTIONS,s.feesStatus||'غير مسدد')}</div>
                <div class="field-group"><label>ملاحظات أكاديمية</label><input type="text" id="m_s_acnotes" value="${s.acNotes||''}"></div>
            </div>
        </div>

        <!-- الحضور والغياب -->
        <div id="msec-s-attendance" class="modal-tab-content ${tab==='attendance'?'active':''}">
            <p style="color:var(--text-muted);font-size:.85rem;margin:0 0 12px">
                <span style="color:var(--green)"><i class="fas fa-check"></i> حضور</span> &nbsp;|&nbsp;
                <span style="color:var(--red)"><i class="fas fa-times"></i> غياب</span> — يُحفظ تلقائياً
            </p>
            <div class="attendance-scroll-wrap" id="m_s_att_con"></div>
        </div>

        <!-- الدرجات -->
        <div id="msec-s-exams" class="modal-tab-content ${tab==='exams'?'active':''}">
            <div class="grades-panel">
                <h4>إضافة اختبار جديد</h4>
                <div class="add-grade-row">
                    <input type="text"   id="newExamTitle" placeholder="اسم الاختبار">
                    <input type="number" id="newExamMax"   placeholder="الدرجة العظمى" style="max-width:100px">
                    <input type="number" id="newExamScore" placeholder="الدرجة المحققة" style="max-width:100px">
                    <button class="add-grade-btn" onclick="addExamRow()">+ إضافة</button>
                </div>
                <div class="grades-scroll-wrap"><div id="m_s_exams_list"></div></div>
                <div class="grades-total-bar"><span id="m_s_exams_total">المعدل: 0%</span></div>
            </div>
        </div>

        <!-- المصاريف -->
        <div id="msec-s-fees" class="modal-tab-content ${tab==='fees'?'active':''}">
            <div class="fee-summary">
                <div class="fee-stat-card total"><div class="fs-label">المطلوب</div><div class="fs-val" id="fee_total">0</div></div>
                <div class="fee-stat-card paid"> <div class="fs-label">المدفوع</div><div class="fs-val" id="fee_paid">0</div></div>
                <div class="fee-stat-card due">  <div class="fs-label">المتبقي</div><div class="fs-val" id="fee_due">0</div></div>
            </div>
            <div style="max-height:230px;overflow-y:auto;padding-left:4px;">
                <div id="m_s_fees_list" class="fee-sections-list"></div>
            </div>
            <button class="add-fee-section-btn" onclick="addFeeRow()">+ إضافة بند مالي</button>
        </div>`;

        buildAttendance(s.attendance||{},'m_s_att_con','student');
        buildExams(s.exams||[]);
        buildFees(s.feesSections||[]);

    }else{
        // معلم
        const t=appData.teachers.find(x=>x.id===id);if(!t)return;
        const tab=preferredTab||'personal';
        const st=calcTeacherAttStats(t);const net=calcTeacherNet(t);
        const daily=Number(t.dailyRate)||0;const reqDays=(Number(t.requiredDaysPerWeek)||5)*4;
        const fullSal=daily*reqDays;const abDeduct=daily*st.absent;
        dc.innerHTML=`
        <div class="db-title"><i class="fas fa-chalkboard-teacher"></i> ملف المعلم: ${t.name}</div>
        <div class="modal-sub-tabs">
            <button class="modal-sub-tab ${tab==='personal'?'active':''}"   onclick="switchModalSub('t-personal')"   id="mst-t-personal">البيانات الشخصية</button>
            <button class="modal-sub-tab ${tab==='attendance'?'active':''}" onclick="switchModalSub('t-attendance')" id="mst-t-attendance">الحضور والغياب</button>
            <button class="modal-sub-tab ${tab==='salary'?'active':''}"     onclick="switchModalSub('t-salary')"     id="mst-t-salary">الراتب</button>
        </div>

        <div id="msec-t-personal" class="modal-tab-content ${tab==='personal'?'active':''}">
            <div class="db-grid" style="margin-bottom:16px;">
                <div class="field-column">
                    <div class="field-group"><label>الاسم الكامل</label><input type="text" id="m_t_name"    value="${t.name||''}"></div>
                    <div class="field-group"><label>التخصص / المادة</label><input type="text" id="m_t_subject" value="${t.subject||''}"></div>
                    <div class="field-group"><label>رقم الهاتف</label><input type="text" id="m_t_phone"   value="${t.phone||''}"></div>
                    <div class="field-group"><label>الرقم القومي</label><input type="text" id="m_t_nid"     value="${t.nationalId||''}"></div>
                    <div class="field-group"><label>العنوان</label><input type="text" id="m_t_address" value="${t.address||''}"></div>
                    <div class="field-group"><label>ملاحظات</label><input type="text" id="m_t_notes"   value="${t.notes||''}"></div>
                </div>
                <div class="field-column" style="align-items:flex-start;">
                    <label class="gold-text" style="font-size:.85rem;font-weight:700;margin-bottom:8px;">الصورة الرسمية</label>
                    <div class="photo-slot" onclick="triggerPhoto('m_t_file')" style="width:100%;aspect-ratio:1;">
                        <img id="m_t_img" src="${t.photo||''}" style="${t.photo?'':'display:none'}">
                        <div class="photo-slot-label">صورة المعلم</div>
                        <div class="photo-slot-txt" id="m_t_slot_txt" style="${t.photo?'display:none':''}">اضغط لرفع</div>
                    </div>
                    <input type="file" id="m_t_file" accept="image/*" style="display:none" onchange="handlePhoto(this,'m_t_img','m_t_slot_txt')">
                </div>
            </div>
        </div>

        <div id="msec-t-attendance" class="modal-tab-content ${tab==='attendance'?'active':''}">
            <p style="color:var(--text-muted);font-size:.85rem;margin:0 0 12px">سجّل الحضور والغياب — يُخصم الغياب تلقائياً من الراتب</p>
            <div class="attendance-scroll-wrap" id="m_t_att_con"></div>
        </div>

        <div id="msec-t-salary" class="modal-tab-content ${tab==='salary'?'active':''}">
            <div class="db-grid">
                <div class="salary-panel">
                    <h4>إعدادات الراتب</h4>
                    <div class="field-group" style="margin-bottom:12px;"><label>الأجر اليومي (ج.م)</label><input type="number" id="m_t_daily" value="${t.dailyRate||0}" oninput="recalcSalary()"></div>
                    <div class="field-group" style="margin-bottom:12px;"><label>أيام العمل في الأسبوع</label>
                        <select id="m_t_reqdays" onchange="recalcSalary()">${[1,2,3,4,5].map(d=>`<option value="${d}" ${(t.requiredDaysPerWeek||5)==d?'selected':''}>${d} أيام</option>`).join('')}</select>
                    </div>
                    <div class="field-group" style="margin-bottom:12px;"><label>مكافآت إضافية (ج.م)</label><input type="number" id="m_t_bonus" value="${t.bonus||0}" oninput="recalcSalary()"></div>
                    <div class="field-group" style="margin-bottom:12px;"><label>خصومات إضافية (ج.م)</label><input type="number" id="m_t_cut" value="${t.deduction||0}" oninput="recalcSalary()"></div>
                </div>
                <div class="salary-panel" style="background:#0a0a10;border:1px solid #1e1e26;">
                    <h4>ملخص الراتب الحالي</h4>
                    <div class="salary-row"><span class="s-label">الراتب الكامل (${reqDays} يوم × الأجر):</span><span class="s-val gold" id="m_t_lbl_full">${fullSal} ج.م</span></div>
                    <div class="salary-row"><span class="s-label">أيام الحضور الفعلي:</span><span class="s-val green" id="m_t_lbl_present">${st.present} يوم</span></div>
                    <div class="salary-row"><span class="s-label">أيام الغياب:</span><span class="s-val red" id="m_t_lbl_absent">${st.absent} يوم</span></div>
                    <div class="salary-row"><span class="s-label">خصم الغياب:</span><span class="s-val red" id="m_t_lbl_abdeduct">${abDeduct} ج.م</span></div>
                    <div class="salary-row" style="border-top:1px solid var(--gold);margin-top:8px;padding-top:10px;">
                        <span class="s-label" style="font-weight:700;color:#ccc;">صافي الراتب المستحق:</span>
                        <span class="s-val green" id="m_t_lbl_net" style="font-size:1.2rem;">${net} ج.م</span>
                    </div>
                </div>
            </div>
        </div>`;

        buildAttendance(t.attendance||{},'m_t_att_con','teacher');
        recalcSalary();
    }
    overlay.style.display='flex';
}

function closeModal(){document.getElementById('masterModal').style.display='none';activeModalEntity=null;}

function switchModalSub(key){
    document.querySelectorAll('.modal-sub-tab').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.modal-tab-content').forEach(c=>c.classList.remove('active'));
    const pre=key[0];const core=key.slice(2);
    document.getElementById(`mst-${pre}-${core}`)?.classList.add('active');
    document.getElementById(`msec-${pre}-${core}`)?.classList.add('active');
}
function triggerPhoto(fid){document.getElementById(fid).click();}
function handlePhoto(inp,imgId,txtId){
    const f=inp.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=e=>{document.getElementById(imgId).src=e.target.result;document.getElementById(imgId).style.display='block';document.getElementById(txtId).style.display='none';};
    r.readAsDataURL(f);
}

// ============================================================
// الحضور
// ============================================================
function buildAttendance(attObj,containerId,entityType){
    const con=document.getElementById(containerId);if(!con)return;
    let html='';
    for(let w=1;w<=4;w++){
        html+=`<div class="attendance-box"><h4>الأسبوع ${w}</h4><div class="week-days-grid">`;
        WEEK_DAYS.forEach((day,di)=>{
            const key=`w${w}d${di}`;const val=attObj[key]||'';
            html+=`<div class="day-col"><div class="day-name">${day}</div><div class="day-dots">
                <button class="dot p ${val==='P'?'active':''}" onclick="setAtt('${key}','P',this,'${entityType}')"><i class="fas fa-check"></i></button>
                <button class="dot a ${val==='A'?'active':''}" onclick="setAtt('${key}','A',this,'${entityType}')"><i class="fas fa-times"></i></button>
            </div></div>`;
        });
        html+=`</div></div>`;
    }
    con.innerHTML=html;
}
function setAtt(key,state,btn,entityType){
    if(!activeModalEntity)return;
    let entity=entityType==='student'?appData.students[activeModalEntity.grade].find(s=>s.id===activeModalEntity.id):appData.teachers.find(t=>t.id===activeModalEntity.id);
    if(!entity)return;
    if(!entity.attendance)entity.attendance={};
    if(entity.attendance[key]===state){delete entity.attendance[key];btn.classList.remove('active');}
    else{entity.attendance[key]=state;btn.parentElement.querySelectorAll('.dot').forEach(b=>b.classList.remove('active'));btn.classList.add('active');}
    saveData();
    if(entityType==='teacher'){const st=calcTeacherAttStats(entity);const ep=document.getElementById('m_t_lbl_present');const ea=document.getElementById('m_t_lbl_absent');if(ep)ep.innerText=`${st.present} يوم`;if(ea)ea.innerText=`${st.absent} يوم`;recalcSalary();}
}

// ============================================================
// الدرجات
// ============================================================
function buildExams(arr){
    const ld=document.getElementById('m_s_exams_list');if(!ld)return;
    if(!arr.length){ld.innerHTML=`<div style="text-align:center;color:#555;padding:10px;">لا توجد اختبارات.</div>`;document.getElementById('m_s_exams_total').innerText='المعدل: 0%';return;}
    let tM=0,tS=0;
    ld.innerHTML=arr.map((ex,i)=>{tM+=(Number(ex.maxScore)||0);tS+=(Number(ex.score)||0);return `<div class="grade-item-row"><label>${ex.title}</label><span style="font-size:.75rem;color:#666;">من</span><input type="number" class="max-in" value="${ex.maxScore}" oninput="updateExam(${i},'maxScore',this.value)"><span style="font-size:.75rem;color:#666;">درجة</span><input type="number" class="score-in" value="${ex.score}" oninput="updateExam(${i},'score',this.value)"><button class="grade-del-btn" onclick="delExam(${i})"><i class="fas fa-trash"></i></button></div>`;}).join('');
    const pct=tM>0?(tS/tM)*100:0;
    document.getElementById('m_s_exams_total').innerHTML=`المعدل: <span class="pct-badge ${pct>=85?'pct-excellent':pct>=75?'pct-good':pct>=50?'pct-avg':'pct-fail'}">${pct.toFixed(1)}%</span>`;
}
function addExamRow(){
    const ti=document.getElementById('newExamTitle'),mi=document.getElementById('newExamMax'),si=document.getElementById('newExamScore');
    const title=ti.value.trim(),maxV=Number(mi.value)||0,scr=Number(si.value)||0;
    if(!title||maxV<=0){alert('يرجى ملء الاسم والدرجة العظمى');return;}
    const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s)return;
    if(!s.exams)s.exams=[];s.exams.push({title,maxScore:maxV,score:scr});
    ti.value='';mi.value='';si.value='';buildExams(s.exams);
}
function updateExam(i,field,val){
    const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s||!s.exams)return;
    s.exams[i][field]=Number(val)||0;
    let tM=0,tS=0;s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
    const pct=tM>0?(tS/tM)*100:0;
    document.getElementById('m_s_exams_total').innerHTML=`المعدل: <span class="pct-badge ${pct>=85?'pct-excellent':pct>=75?'pct-good':pct>=50?'pct-avg':'pct-fail'}">${pct.toFixed(1)}%</span>`;
}
function delExam(i){const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s||!s.exams)return;s.exams.splice(i,1);buildExams(s.exams);}

// ============================================================
// المصاريف
// ============================================================
function buildFees(arr){
    const ld=document.getElementById('m_s_fees_list');if(!ld)return;
    if(!arr.length){ld.innerHTML=`<div style="text-align:center;color:#555;padding:15px;">لا توجد مصاريف.</div>`;['fee_total','fee_paid','fee_due'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerText='0';});return;}
    ld.innerHTML=arr.map((f,i)=>`<div class="fee-section-item"><div class="fee-section-header"><input type="text" class="sec-name" value="${f.name}" oninput="updateFee(${i},'name',this.value)" placeholder="البند"><input type="number" class="sec-amount" value="${f.amount}" oninput="updateFee(${i},'amount',this.value)" placeholder="المبلغ"><button class="sec-del" onclick="delFee(${i})"><i class="fas fa-trash-alt"></i></button></div><div class="fee-paid-row"><label>المدفوع:</label><input type="number" value="${f.paid}" oninput="updateFee(${i},'paid',this.value)" placeholder="المدفوع"></div><div class="fee-remaining" id="fee_rem_${i}">المتبقي: ${(Number(f.amount)||0)-(Number(f.paid)||0)} ج.م</div></div>`).join('');
    recalcFees(arr);
}
function addFeeRow(){const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s)return;if(!s.feesSections)s.feesSections=[];s.feesSections.push({name:'بند جديد',amount:0,paid:0});buildFees(s.feesSections);}
function updateFee(i,field,val){
    const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s||!s.feesSections)return;
    s.feesSections[i][field]=field==='name'?val:(Number(val)||0);
    const rem=document.getElementById(`fee_rem_${i}`);if(rem)rem.innerText=`المتبقي: ${(Number(s.feesSections[i].amount)||0)-(Number(s.feesSections[i].paid)||0)} ج.م`;
    recalcFees(s.feesSections);
}
function delFee(i){const {grade,id}=activeModalEntity;const s=appData.students[grade].find(x=>x.id===id);if(!s||!s.feesSections)return;s.feesSections.splice(i,1);buildFees(s.feesSections);}
function recalcFees(arr){let tot=0,pd=0;arr.forEach(f=>{tot+=(Number(f.amount)||0);pd+=(Number(f.paid)||0);});const d=document.getElementById;if(d('fee_total'))d('fee_total').innerText=tot;if(d('fee_paid'))d('fee_paid').innerText=pd;if(d('fee_due'))d('fee_due').innerText=tot-pd;}

// ============================================================
// حساب الراتب
// ============================================================
function recalcSalary(){
    const di=document.getElementById('m_t_daily');if(!di)return;
    if(!activeModalEntity||activeModalEntity.type!=='teacher')return;
    const t=appData.teachers.find(x=>x.id===activeModalEntity.id);if(!t)return;
    const daily=Number(di.value)||0,req=(Number(document.getElementById('m_t_reqdays')?.value)||5)*4;
    const bonus=Number(document.getElementById('m_t_bonus').value)||0,extraCut=Number(document.getElementById('m_t_cut').value)||0;
    const st=calcTeacherAttStats(t);
    const full=daily*req,abDeduct=daily*st.absent,net=Math.max(0,full-abDeduct+bonus-extraCut);
    const u=(id,txt)=>{const el=document.getElementById(id);if(el)el.innerText=txt;};
    u('m_t_lbl_full',`${full} ج.م`);u('m_t_lbl_present',`${st.present} يوم`);u('m_t_lbl_absent',`${st.absent} يوم`);u('m_t_lbl_abdeduct',`${abDeduct} ج.م`);u('m_t_lbl_net',`${net} ج.م`);
}

// ============================================================
// حفظ المودال
// ============================================================
function saveActiveData(){
    if(!activeModalEntity)return;
    const {type,grade,id}=activeModalEntity;
    if(type==='student'){
        const s=appData.students[grade].find(x=>x.id===id);if(!s)return;
        const oldName=s.name;
        const newName=document.getElementById('m_s_name').value.trim();if(!newName){alert('لا يمكن ترك الاسم فارغاً!');return;}
        s.name=newName;
        s.nationalId=document.getElementById('m_s_nid').value.trim();
        s.regNumber=document.getElementById('m_s_rnum').value.trim();
        s.birthDate=document.getElementById('m_s_bdate').value;
        s.gender=document.getElementById('m_s_gender').value;
        s.religion=document.getElementById('m_s_religion').value;
        s.nationality=document.getElementById('m_s_nation').value;
        s.governorate=document.getElementById('m_s_gov').value;
        s.guardianRelation=document.getElementById('m_s_grel').value;
        s.guardianName=document.getElementById('m_s_gname').value.trim();
        s.phone=document.getElementById('m_s_phone').value.trim();
        s.parentPhone=document.getElementById('m_s_pphone').value.trim();
        s.address=document.getElementById('m_s_address').value.trim();
        s.notes=document.getElementById('m_s_notes').value.trim();
        // الأكاديمية
        const gc=document.getElementById('m_s_grade_class');if(gc)s.gradeClass=gc.value;
        const sp=document.getElementById('m_s_spec');if(sp)s.specialization=sp.value;
        const cod=document.getElementById('m_s_code');if(cod)s.code=cod.value.trim();
        const fs=document.getElementById('m_s_fees_status');if(fs)s.feesStatus=fs.value;
        const acn=document.getElementById('m_s_acnotes');if(acn)s.acNotes=acn.value.trim();
        // الصور
        const ip=document.getElementById('m_s_img_photo');if(ip&&ip.src&&!ip.src.endsWith('#')&&ip.style.display!=='none')s.photo=ip.src;else if(!ip||ip.style.display==='none')s.photo=s.photo||'';
        const ii=document.getElementById('m_s_img_id');if(ii&&ii.src&&!ii.src.endsWith('#')&&ii.style.display!=='none')s.idPhoto=ii.src;
        const ib=document.getElementById('m_s_img_bc');if(ib&&ib.src&&!ib.src.endsWith('#')&&ib.style.display!=='none')s.birthCertPhoto=ib.src;
        pushUpdate(oldName!==newName?`تعديل اسم الطالب من "${oldName}" إلى "${newName}"`:`تحديث بيانات الطالب "${s.name}"`);
        renderStudentView();renderHonorRoll();
    }else{
        const t=appData.teachers.find(x=>x.id===id);if(!t)return;
        const oldName=t.name;
        const newName=document.getElementById('m_t_name').value.trim();if(!newName){alert('لا يمكن ترك الاسم فارغاً!');return;}
        t.name=newName;t.subject=document.getElementById('m_t_subject').value.trim();t.phone=document.getElementById('m_t_phone').value.trim();
        t.nationalId=document.getElementById('m_t_nid').value.trim();t.address=document.getElementById('m_t_address').value.trim();t.notes=document.getElementById('m_t_notes').value.trim();
        const de=document.getElementById('m_t_daily'),re=document.getElementById('m_t_reqdays'),be=document.getElementById('m_t_bonus'),ce=document.getElementById('m_t_cut');
        if(de)t.dailyRate=Number(de.value)||0;if(re)t.requiredDaysPerWeek=Number(re.value)||5;if(be)t.bonus=Number(be.value)||0;if(ce)t.deduction=Number(ce.value)||0;
        const img=document.getElementById('m_t_img');if(img&&img.src&&!img.src.endsWith('#')&&img.style.display!=='none')t.photo=img.src;
        pushUpdate(oldName!==newName?`تعديل اسم المعلم من "${oldName}" إلى "${newName}"`:`تحديث بيانات المعلم "${t.name}"`);
        renderTeachersTable();
    }
    saveData();closeModal();handleGlobalSearch();
}

// ============================================================
// الأرشفة
// ============================================================
let targetArchiveKey=null;
function sendToArchive(key){
    targetArchiveKey=key;
    const sel=document.getElementById('archiveMonthSelect');
    sel.innerHTML=MONTHS_NAMES.map(m=>`<option value="${m}">${m}</option>`).join('');
    document.getElementById('archiveModal').style.display='flex';
}
function closeArchiveModal(){document.getElementById('archiveModal').style.display='none';targetArchiveKey=null;}
function confirmArchive(){
    const m=document.getElementById('archiveMonthSelect').value;
    if(!appData.archive[m])appData.archive[m]={g1:[],g2:[],g3:[],teachers:[]};
    const dest=appData.archive[m];
    if(targetArchiveKey==='studentData'){
        dest[`g${currentGrade}`]=appData.students[currentGrade].map(s=>{
            let tM=0,tS=0;if(s.exams)s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
            const pct=tM>0?(tS/tM)*100:0;
            let p=0,a=0;if(s.attendance)Object.values(s.attendance).forEach(v=>{if(v==='P')p++;else if(v==='A')a++;});
            const tot=p+a;const absPct=tot>0?((a/tot)*100).toFixed(1)+'%':'0%';
            let req=0,paid=0;if(s.feesSections)s.feesSections.forEach(f=>{req+=(Number(f.amount)||0);paid+=(Number(f.paid)||0);});
            return {name:s.name,code:s.regNumber||s.code||'-',phone:s.phone||'-',absPct,pct:pct.toFixed(1)+'%',feesReq:req,feesPaid:paid,feesRem:req-paid,feesStatus:s.feesStatus||'-'};
        });
        pushUpdate(`أرشفة بيانات الصف ${currentGrade} لشهر [${m}]`);
    }else if(targetArchiveKey==='studentFees'){
        dest[`g${currentGrade}`]=appData.students[currentGrade].map(s=>{
            let req=0,paid=0;if(s.feesSections)s.feesSections.forEach(f=>{req+=(Number(f.amount)||0);paid+=(Number(f.paid)||0);});
            let p=0,a=0;if(s.attendance)Object.values(s.attendance).forEach(v=>{if(v==='P')p++;else if(v==='A')a++;});
            const tot=p+a;const absPct=tot>0?((a/tot)*100).toFixed(1)+'%':'0%';
            let tM=0,tS=0;if(s.exams)s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
            const pct=tM>0?(tS/tM)*100:0;
            return {name:s.name,code:s.regNumber||s.code||'-',phone:s.phone||'-',absPct,pct:pct.toFixed(1)+'%',feesReq:req,feesPaid:paid,feesRem:req-paid,feesStatus:s.feesStatus||'-'};
        });
        pushUpdate(`أرشفة مصاريف الصف ${currentGrade} لشهر [${m}]`);
    }else if(targetArchiveKey==='teacherData'){
        dest.teachers=appData.teachers.map(t=>{
            const net=calcTeacherNet(t);const st=calcTeacherAttStats(t);
            const tot=st.present+st.absent;const absPct=tot>0?((st.absent/tot)*100).toFixed(1)+'%':'0%';
            if(!t.salaryHistory)t.salaryHistory={};t.salaryHistory[m]=net;
            return {name:t.name,subject:t.subject||'-',phone:t.phone||'-',absPct,netSalary:net};
        });
        pushUpdate(`أرشفة رواتب المعلمين لشهر [${m}]`);
    }
    saveData();closeArchiveModal();generateMonthsGrid();
    alert(`تمت الأرشفة بنجاح لشهر [${m}]`);
}

// ============================================================
// الأرشيف الشهري - عرض كامل مع بيانات قابلة للنقر
// ============================================================
function generateMonthsGrid(){
    const g=document.getElementById('monthsGrid');if(!g)return;
    g.innerHTML=MONTHS_NAMES.map(m=>{
        const ar=appData.archive[m];const has=ar&&(ar.g1.length||ar.g2.length||ar.g3.length||ar.teachers.length);
        return `<div class="month-card" onclick="openMonthDetail('${m}')"><i class="fas fa-calendar-alt"></i><div class="mc-name">${m}</div><div class="mc-badge ${has?'':'empty'}">${has?'يوجد بيانات':'لا توجد بيانات'}</div></div>`;
    }).join('');
}
function openMonthDetail(mn){
    activeSelectedMonth=mn;
    document.getElementById('monthsGrid').style.display='none';
    document.getElementById('monthDetailView').style.display='block';
    document.getElementById('monthDetailTitle').innerText=mn;
    showMonthSection('g1');
}
function closeMonthDetail(){
    activeSelectedMonth=null;
    document.getElementById('monthsGrid').style.display='grid';
    document.getElementById('monthDetailView').style.display='none';
}
function showMonthSection(sec){
    ['g1','g2','g3','teachers'].forEach(s=>{const b=document.getElementById(`mb-${s}`);if(b)b.classList.toggle('active',s===sec);});
    const arch=appData.archive[activeSelectedMonth]||{g1:[],g2:[],g3:[],teachers:[]};
    const con=document.getElementById('monthSectionContent');
    const data=arch[sec]||[];
    if(!data.length){con.innerHTML=`<div style="text-align:center;color:var(--text-muted);padding:30px;">لا توجد بيانات مرصودة.</div>`;return;}

    if(sec==='teachers'){
        // جدول المعلمين: رقم، الاسم، التخصص، الهاتف، نسبة الغياب، الراتب
        con.innerHTML=`<div class="table-card" style="overflow-x:auto;"><table>
            <thead><tr>
                <th>#</th><th>اسم المعلم</th><th>التخصص</th><th>رقم الهاتف</th>
                <th>نسبة الغياب</th><th>الراتب الصافي</th>
            </tr></thead>
            <tbody>${data.map((t,i)=>`<tr>
                <td style="color:var(--text-muted)">${i+1}</td>
                <td style="font-weight:700;color:var(--gold)">${t.name}</td>
                <td>${t.subject||'-'}</td>
                <td>${t.phone||'-'}</td>
                <td style="color:var(--red);font-weight:700;">${t.absPct||'0%'}</td>
                <td style="color:var(--green);font-weight:700;">${t.netSalary||0} ج.م</td>
            </tr>`).join('')}</tbody>
        </table></div>`;
    }else{
        // جدول الطلاب: رقم، الاسم، الكود، الهاتف، نسبة الغياب، الدرجات، المصاريف
        const gn=sec==='g1'?'الأول':sec==='g2'?'الثاني':'الثالث';
        con.innerHTML=`<h4 class="gold-text" style="margin-bottom:12px;"><i class="fas fa-user-graduate"></i> الصف ${gn}</h4>
        <div class="table-card" style="overflow-x:auto;"><table>
            <thead><tr>
                <th>#</th><th>اسم الطالب</th><th>الكود/التسجيل</th><th>رقم الهاتف</th>
                <th>نسبة الغياب</th><th>الدرجات %</th>
                <th>المطلوب</th><th>المدفوع</th><th>المتبقي</th><th>حالة السداد</th>
            </tr></thead>
            <tbody>${data.map((s,i)=>{
                const rem=(Number(s.feesRem)||0);
                const sc=s.feesStatus==='مسدد'?'var(--green)':s.feesStatus==='مسدد جزئياً'?'var(--gold)':'var(--red)';
                return `<tr>
                    <td style="color:var(--text-muted)">${i+1}</td>
                    <td style="font-weight:700;color:var(--gold)">${s.name}</td>
                    <td>${s.code||'-'}</td>
                    <td>${s.phone||'-'}</td>
                    <td style="color:var(--red);font-weight:700;">${s.absPct||'0%'}</td>
                    <td><span class="pct-badge ${parseFloat(s.pct)>=85?'pct-excellent':parseFloat(s.pct)>=75?'pct-good':parseFloat(s.pct)>=50?'pct-avg':'pct-fail'}">${s.pct||'0%'}</span></td>
                    <td style="color:var(--gold);">${s.feesReq||0}</td>
                    <td style="color:var(--green);">${s.feesPaid||0}</td>
                    <td style="color:${rem>0?'var(--red)':'#fff'};">${rem}</td>
                    <td><span style="color:${sc};font-weight:700;">${s.feesStatus||'-'}</span></td>
                </tr>`;
            }).join('')}</tbody>
        </table></div>`;
    }
}

// ============================================================
// إعادة الضبط
// ============================================================
function showResetModal(){document.getElementById('resetConfirmModal').style.display='flex';}
function closeResetModal(){document.getElementById('resetConfirmModal').style.display='none';}
function executeReset(){
    appData={students:{1:[],2:[],3:[]},teachers:[],updates:[],archive:{}};
    initArchive();saveData();renderDashboardStats();renderUpdatesList();generateMonthsGrid();
    currentStudentSubTab=null;resetStuPills();renderStudentView();renderTeachersTable();closeResetModal();
    pushUpdate('تم إعادة ضبط جميع البيانات.');alert('تم حذف كافة البيانات بنجاح.');
}

// ============================================================
// تصدير Excel
// ============================================================
function exportStudentsToExcel(){
    const list=appData.students[currentGrade]||[];
    const gn=currentGrade==1?'الأول':currentGrade==2?'الثاني':'الثالث';
    const rows=list.map((s,i)=>{
        let req=0,paid=0;if(s.feesSections)s.feesSections.forEach(f=>{req+=(Number(f.amount)||0);paid+=(Number(f.paid)||0);});
        let tM=0,tS=0;if(s.exams)s.exams.forEach(e=>{tM+=(Number(e.maxScore)||0);tS+=(Number(e.score)||0);});
        const pct=tM>0?(tS/tM)*100:0;
        let p=0,a=0;if(s.attendance)Object.values(s.attendance).forEach(v=>{if(v==='P')p++;else if(v==='A')a++;});
        const tot=p+a;const absPct=tot>0?((a/tot)*100).toFixed(1)+'%':'0%';
        return {'#':i+1,'الاسم':s.name,'الرقم القومي':s.nationalId||'-','رقم التسجيل':s.regNumber||'-','تاريخ الميلاد':s.birthDate||'-','الصف':s.gradeClass||'-','التخصص':s.specialization||'-','الديانة':s.religion||'-','النوع':s.gender||'-','الجنسية':s.nationality||'-','المحافظة':s.governorate||'-','ولي الأمر':s.guardianName||'-','صفة ولي الأمر':s.guardianRelation||'-','هاتف الطالب':s.phone||'-','هاتف ولي الأمر':s.parentPhone||'-','العنوان':s.address||'-','حضور':p,'غياب':a,'نسبة الغياب':absPct,'نسبة الدرجات':pct.toFixed(1)+'%','المطلوب':req,'المدفوع':paid,'المتبقي':req-paid,'حالة السداد':s.feesStatus||'-'};
    });
    const ws=XLSX.utils.json_to_sheet(rows);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,`الصف ${gn}`);XLSX.writeFile(wb,`طلاب_الصف_${gn}.xlsx`);
}
function exportTeachersToExcel(){
    const rows=appData.teachers.map((t,i)=>{
        const st=calcTeacherAttStats(t);const net=calcTeacherNet(t);const tot=st.present+st.absent;const absPct=tot>0?((st.absent/tot)*100).toFixed(1)+'%':'0%';
        return {'#':i+1,'الاسم':t.name,'التخصص':t.subject||'-','الهاتف':t.phone||'-','الرقم القومي':t.nationalId||'-','الأجر اليومي':t.dailyRate||0,'حضور':st.present,'غياب':st.absent,'نسبة الغياب':absPct,'مكافآت':t.bonus||0,'خصومات':t.deduction||0,'الراتب الصافي':net};
    });
    const ws=XLSX.utils.json_to_sheet(rows);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'المعلمون');XLSX.writeFile(wb,'بيانات_المعلمين.xlsx');
}
function exportMonthToExcel(){
    if(!activeSelectedMonth)return;
    const arch=appData.archive[activeSelectedMonth]||{g1:[],g2:[],g3:[],teachers:[]};
    const wb=XLSX.utils.book_new();
    ['g1','g2','g3'].forEach((g,idx)=>{
        const data=arch[g]||[];if(!data.length)return;
        const gn=idx===0?'الأول':idx===1?'الثاني':'الثالث';
        const rows=data.map((s,i)=>({'#':i+1,'الاسم':s.name,'الكود':s.code||'-','الهاتف':s.phone||'-','نسبة الغياب':s.absPct||'0%','الدرجات%':s.pct||'0%','المطلوب':s.feesReq||0,'المدفوع':s.feesPaid||0,'المتبقي':s.feesRem||0,'حالة السداد':s.feesStatus||'-'}));
        XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),`الصف ${gn}`);
    });
    if(arch.teachers.length){
        const rows=arch.teachers.map((t,i)=>({'#':i+1,'الاسم':t.name,'التخصص':t.subject||'-','الهاتف':t.phone||'-','نسبة الغياب':t.absPct||'0%','الراتب الصافي':t.netSalary||0}));
        XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'المعلمون');
    }
    XLSX.writeFile(wb,`أرشيف_${activeSelectedMonth}.xlsx`);
}
