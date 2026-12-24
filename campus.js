const el=id=>document.getElementById(id)
const svg=(key,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[key]}</svg>`
const portals={
 student:['学生','林同学',[
 ['desk','House','工作台'],['discover','Trophy','竞赛广场'],['calendar','CalendarDays','竞赛日历'],['saved','Star','我的收藏'],['plans','ClipboardList','我的备赛'],['ai','Bot','AI 助手'],['profile','UserRound','个人资料'],['home','Orbit','星球首页'],['signup','ClipboardCheck','我的报名'],['org','Landmark','组织中心']]],
 organizer:['组织者','陈老师',[
 ['orgHome','House','工作台'],['orgManage','Trophy','竞赛管理'],['orgPublish','SquarePlus','发布竞赛'],['orgEnroll','ClipboardList','报名管理'],['members','UsersRound','成员管理'],['orgProfile','Landmark','组织资料'],['messages','Bell','消息中心']]],
 admin:['管理员','管理员',[
 ['adminHome','House','工作台'],['adminUsers','UsersRound','用户管理'],['adminOrg','Landmark','组织审核'],['records','Layers','竞赛管理'],['adminReview','ClipboardCheck','竞赛审核'],['crawlerHome','Database','采集中心'],['adminCategories','LayoutGrid','分类管理'],['logs','FileText','操作日志']]]
}
const crawl=['crawlerSources','crawlerTasks','crawlerExtract','crawlerReview','crawlerLogs']
const links=(id,name,cls='')=>`<button class="${cls}" onclick="go('${id}')">${name}</button>`
const pop=el('pop')
function modal(title,html){
 pop.innerHTML=`<button class="dismiss" aria-label="关闭" onclick="pop.close()">×</button><h2>${title}</h2>${html}`
 if(!pop.open)pop.showModal()
}
function go(id){
 const role=Object.keys(portals).find(k=>portals[k][2].some(x=>x[0]===id))||'admin'
 const hash='#'+role+'/'+id
 if(location.hash===hash)route();else location.hash=hash
}
function switchView(id){go(id)}
function menu(open){
 el('picker').hidden=!open;el('who').setAttribute('aria-expanded',open)
}
el('picker').innerHTML=Object.values(portals).map(([role,,items])=>links(items[0][0],role+'工作台')).join('')+'<small>v1.3 · 演示数据</small>'
el('hamb').innerHTML=svg('Menu')
el('bell').innerHTML=svg('Bell',22)
document.addEventListener('click',e=>{
 menu(!!e.target.closest('#who')&&el('picker').hidden)
 if(e.target.closest('#hamb'))document.body.classList.toggle('expanded')
 else if(!e.target.closest('.sidebar'))document.body.classList.remove('expanded')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);document.body.classList.remove('expanded')}})
function route(){
 pop.close();menu(false);document.body.classList.remove('expanded')
 const [,key,id]=location.hash.match(/^#(student|organizer|admin)(?:\/([a-zA-Z]+))?$/)||[]
 const [role,user,nav]=portals[key||'student']
 const items=nav.slice()
 if(key==='admin'&&['crawlerHome',...crawl].includes(id))items.splice(6,0,...crawl.map(k=>[k,'ChevronRight',workspacePages[k].title]))
 const [view,,name]=items.find(i=>i[0]===id)||nav[0]
 el('roleNav').innerHTML=items.filter(([k])=>key!=='organizer'||k!=='messages').map(([k,i,t])=>links(k,svg(i)+t,(k===view?'active ':'')+(crawl.includes(k)?'sub':''))).join('')
 el('who').innerHTML='<span class="face">'+user[0]+'</span>'+user+svg('ChevronDown',16)
 el('bell').onclick=()=>key==='admin'?go('adminReview'):key==='organizer'?go('messages'):go('calendar')
 document.title=(el('crumb').textContent=view===nav[0][0]?role+'工作台':name)+' · 竞赛星球'
 document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'))
 if(pages[view]){
  el('board').classList.add('active')
  el('board').innerHTML=pages[view]()
 }else if(workspacePages[view]){
  el('roleWorkspace').classList.add('active');renderWorkspace(view)
  if(view==='orgManage')el('workspaceAction').onclick=()=>go('orgPublish')
 }else el(view).classList.add('active')
 window.scrollTo(0,0)
}
function stats(data){
 return '<div class="numbers">'+data.map(([icon,title,n,target])=>links(target,svg(icon,37)+'<span>'+title+'<strong>'+n+'</strong></span>')).join('')+'</div>'
}
function box(title,body,action=''){
 return `<section class="block"><div class="bar"><h2>${title}</h2>${action}</div>${body}</section>`
}
const more=id=>links(id,'查看全部 '+svg('ChevronRight',16),'minor')
const tasks=['完成第 3 套模拟赛','整理建模数据','提交作品初稿']
const plans=[0,2,1]
const saved=new Set([0,1,2,3])
const done=new Set()
function showEvent(i){
 const c=competitions[i]
 modal(c.name,`<p>${c.cat} · ${c.level} · ${c.state}</p><p>${c.desc}</p><p>赛事日期　${c.date}</p>
 <button class="blue" onclick="save(${i})">${saved.has(i)?'取消收藏':'加入收藏'}</button> ${links('ai','咨询 AI','minor')}`)
}
function save(i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 pop.close();route();toast(saved.has(i)?'已收藏':'已取消收藏')
}
function planList(){
 return plans.map((id,i)=>{
 const n=done.has(i)?100:[75,50,30][i]
 return `<button class="project" onclick="showEvent(${id})"><span class="pic p${i}">${svg(['CodeXml','ChartSpline','MonitorPlay'][i],46)}</span>
 <span class="project-name"><b>${['蓝桥杯程序设计大赛','全国大学生数学建模竞赛','中国大学生计算机设计大赛'][i]}</b>
 <span class="progress"><progress max="100" value="${n}"></progress>${n}%</span></span>
 <span class="next"><small>本周任务</small>${done.has(i)?'已完成':tasks[i]}</span>${svg('ChevronRight',16)}</button>`
 }).join('')
}
function checklist(){
 return tasks.map((t,i)=>`<label class="check"><input type="checkbox" ${done.has(i)?'checked':''} onchange="checkTask(${i})"><span>${t}</span><time>2027-03-${22+i*2}</time></label>`).join('')
}
function checkTask(i){
 if(done.has(i))done.delete(i);else done.add(i)
 el('board').innerHTML=location.hash.endsWith('/plans')?pages.plans():student()
}
function student(){
 const left=3-done.size
 return `<div class="campus"><h1>你好，林同学</h1><p>本周有 <b>${left}</b> 项备赛任务待完成</p></div>
 ${stats([['Star','我的收藏',saved.size,'saved'],['Layers','正在备赛',3,'plans'],['CalendarDays','即将截止',2,'calendar'],['CircleCheck','已完成任务',done.size,'plans']])}
 <div class="split">
 ${box('我的备赛',planList(),more('plans'))}
 <div class="stack">${box('本周待办',checklist())}
 <div class="coach"><h2>AI 备赛助手</h2><p>分析赛题，规划备赛路径</p>${links('ai','制定计划 '+svg('ChevronRight',16),'blue')}${svg('Bot',86)}</div></div></div>`
}
function table(head,rows){
 return '<div class="scroll"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
let period=7,tab='adminReview'
function chart(admin=false){
 const values=admin?(period===7?[[5800,6100,6800,6400,7200,8400,7900],[2400,2600,3100,2900,3300,3900,3600]]:[[4600,5500,4900,6500,7300,6600,7900],[1700,2400,2200,3000,3600,2800,3600]]):[[480,620,550,830,1030,950,1210]]
 const max=admin?10000:1500,x=i=>59+i*84,y=v=>185-v/max*164
 const dates=admin?(period===7?[1,2,3,4,5,6,7]:[1,6,11,16,21,26,30]):[15,16,17,18,19,20,21]
 return `<svg class="trend" viewBox="0 0 594 219" role="img" aria-label="${admin?'访问量和活跃用户':'浏览量'}趋势">
 ${Array.from({length:6},(_,i)=>`<path stroke="#e2e9f3" d="M55 ${y(max*i/5)}H569"/><text x="43" text-anchor="end" y="${y(max*i/5)+5}">${max*i/5}</text>`).join('')}
 ${dates.map((d,i)=>`<text x="${x(i)}" y="211" text-anchor="middle">03.${('0'+d).slice(-2)}</text>`).join('')}
 ${values.map((row,k)=>{
 const color=k?'#efa52e':'#3c70de',pts=row.map((v,i)=>x(i)+','+y(v)).join(' ')
 return `<polygon points="59,185 ${pts} 563,185" fill="${color}" opacity=".09"/><polyline points="${pts}" stroke="${color}" stroke-width="3" fill="none"/>${row.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4.7" fill="white" stroke="${color}" stroke-width="2.5"><title>3月${dates[i]}日　${v}</title></circle>`).join('')}`
 }).join('')}</svg>`
}
const orgRows=[['校园程序设计挑战赛','03-28','3,562','已发布'],['人工智能应用创新赛','03-25','2,108','审核中'],['软件项目实践赛','03-31','2,972','待修改']]
function recent(){
 return table(['竞赛名称','报名截止','浏览量','审核状态','操作'],orgRows.map(([title,date,n,state],i)=>[title,'2027-'+date+' 23:59',n,`<span class="flag f${i}">${state}</span>`,`<button class="minor" onclick="modal('${title}','<p>报名截止　2027-${date} 23:59</p><p>${state} · ${n} 次浏览</p>')">查看</button>　`+links('orgManage','管理','minor')]))
}
function pending(){
 return [['Undo2','竞赛退回修改',1],['PencilLine','待完善草稿',3],['CalendarDays','即将截止',2]].map(([i,t,n],j)=>links(j===1?'orgPublish':'orgManage',svg(i,25)+t+'<em>'+n+'</em>'+svg('ChevronRight',15),'pending')).join('')
}
function organizer(){
 return `<section class="block orgbar">${svg('GraduationCap',44)}<div><h2>计算机学院科创中心 ${svg('BadgeCheck',19)}</h2>组织管理员</div>${links('orgPublish',svg('Plus')+'发布竞赛','blue')}</section>
 ${stats([['Trophy','已发布竞赛',12,'orgManage'],['ClipboardCheck','待审核',3,'orgManage'],['FileText','草稿箱',5,'orgPublish'],['Eye','累计浏览','8,642','orgManage']])}
 <div class="split">${box('近七日浏览趋势',chart())}${box('待处理事项',pending())}</div>
 ${box('最近竞赛',recent(),more('orgManage'))}`
}

function distribution(){
 const cats=['程序设计类','数学建模类','创新创业类','艺术设计类','综合类'],nums=[40,28,24,20,16],colors=['#4071db','#ffc24e','#6dcddd','#af9bec','#2f4e8a']
 let angle=0
 const stops=nums.map((n,i)=>colors[i]+' '+angle+'% '+(angle+=n/128*100)+'%')
 return `<div class="distribution"><div class="donut" style="background:conic-gradient(${stops})"><div><b>128</b>已发布竞赛</div></div><div>${cats.map((t,i)=>`<p><i style="background:${colors[i]}"></i>${t}<span>${nums[i]} · ${(nums[i]/1.28).toFixed(1)}%</span></p>`).join('')}</div></div>`
}
function review(){
 const [,cols,rows]=workspacePages[tab].table
 return `<div class="tabs">${['adminReview','adminOrg'].map((k,i)=>`<button class="${tab===k?'blue':''}" onclick="tab='${k}';el('board').innerHTML=adminDesk()">${i?'组织':'竞赛'}审核</button>`).join('')}</div>`+
 table([...cols,'操作'],rows.map(row=>[...row.slice(0,-1),'<span class="flag">'+row.at(-1)+'</span>',links(tab,'去审核 ›','minor')]))
}
function adminDesk(){
 return `<div class="bar"><h2>平台概览</h2><select aria-label="访问趋势周期" onchange="period=+this.value;el('board').innerHTML=adminDesk()"><option value="7">近 7 天</option><option value="30" ${period===30?'selected':''}>近 30 天</option></select></div>
 ${stats([['UsersRound','注册用户','2,846','adminUsers'],['Landmark','入驻组织',36,'adminOrg'],['Trophy','已发布竞赛',128,'records'],['ClipboardCheck','待审核',15,'adminReview']])}
 <div class="split adminsplit">${box('平台访问趋势',chart(true),'<small class="legend">访问量　　 活跃用户</small>')}${box('竞赛分类分布',distribution())}</div>
 ${box('审核待办',review(),more(tab))}`
}
const pages={
 desk:student,orgHome:organizer,adminHome:adminDesk,
 plans:()=>box('我的备赛',planList())+box('本周待办',checklist()),
 saved:()=>box('我的收藏',saved.size?'<div class="cards">'+[...saved].map(i=>card(competitions[i])).join('')+'</div>':'暂未收藏竞赛',links('discover','浏览竞赛','minor')),
 calendar:()=>box('竞赛日历',table(['赛事日期','竞赛名称','状态'],[...competitions].sort((a,b)=>a.date.localeCompare(b.date)).map(c=>[c.date,c.name,c.state]))),
 profile:()=>box('个人资料','<p>林同学　·　软件工程　·　大三</p>',links('org','组织中心','minor')),
 messages:()=>box('消息中心',pending()),
 members:()=>box('成员管理',table(['姓名','身份'],[['陈老师','组织管理员'],['王同学','成员']])),
 records:()=>box('竞赛管理',table(['竞赛名称','分类','状态'],competitions.map(c=>[c.name,c.cat,c.state])),more('adminReview')),
 logs:()=>box('操作日志',table(['日期','事件'],[['2027-03-07','完成竞赛内容审核'],['2027-03-06','更新采集任务']]))
}
window.addEventListener('hashchange',route)
renderCards()
route()
