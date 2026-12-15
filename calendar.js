let month=new Date(),date=1,tab=1,days={},off=[],hours=['10:00','12:00','14:00','16:00','18:00','20:00'],draft='',rest=true
month.setDate(1);month.setHours(0,0,0,0)
const week='一二三四五六日',num=()=>month.getMonth()+1,count=()=>new Date(month.getFullYear(),num(),0).getDate(),weekday=i=>(((month.getDay()+6)%7)+i-1)%7
function setDay(v){days[date]=v;calendar()}
function toggle(h){let a=Array.isArray(days[date])?days[date]:[];setDay(a.includes(h)?a.filter(x=>x!=h):[...a,h].sort())}
function fill(){for(let i=1;i<=count();i++)if(days[i]===undefined)days[i]=off.includes(weekday(i))?'休':[...hours];calendar()}
function shift(n){saveLayout();month.setMonth(month.getMonth()+n);restoreLayout(true);date=1;calendar()}
const cache={[+month]:days}
function parseText(){
let rows=[...draft.replaceAll('：',':').matchAll(/(\d{1,2})[\/月](\d{1,2})日?([\s\S]*?)(?=\d{1,2}[\/月]\d{1,2}日?|$)/g)]
if(!rows.length)return alert('請輸入月、日及時段，例如 1/24 16:00、18:00')
let m=+rows[0][1],data={}
if(m<1||m>12)return alert('月份有誤')
for(let [,mm,dd,line] of rows){
let a=[...line.matchAll(/(?:^|\D)([01]?\d|2[0-3]):([0-5]\d)/g)].map(x=>x[1].padStart(2,'0')+':'+x[2])
if(+mm!==m||+dd<1||+dd>new Date(month.getFullYear(),m,0).getDate()||(!a.length&&!/[休滿]/.test(line)))return alert('請確認日期與時段，每次貼上一個月份')
data[+dd]=line.includes('休')?'休':line.includes('滿')?'滿':[...new Set(a)].sort()
}
shift(m-num());Object.assign(days,data);if(rest)for(let i=1;i<=count();i++)if(!data[i])days[i]='休'
date=+rows[0][2];tab=1;calendar()
}
function calendar(){saveLayout();if(tab!==2)example=false;language(true);
document.body.className='c'

let a=days[date],arr=Array.isArray(a)?a:[],listing=Object.keys(days).filter(i=>days[i].length).map(i=>auDate(new Date(month.getFullYear(),num()-1,i))+'  '+(Array.isArray(days[i])?days[i].map(slotTime).join(', '):days[i]==='休'?'Closed':'Full')).join('\n')
app.innerHTML=`<header><strong>空檔月曆</strong>${btn(tab===2?'編輯空檔':'預覽與下載','example=false;tab='+(tab===2?1:2)+';calendar()',true)}</header><div class="row tabs">${['空檔文字','月曆內容','設計畫布'].map((x,i)=>btn(x,'tab='+i+';calendar()',tab==i)).join('')}</div>
<div class="month row">${btn('‹','shift(-1)')}<b>${month.getFullYear()} 年 ${num()} 月</b>${btn('›','shift(1)')}</div>
${tab===0?`<h2>貼上空檔文字（月／日）</h2><textarea id="paste" placeholder="1/24（日）16:00、18:00&#10;1/27（三）10:00、12:00" oninput="draft=this.value"></textarea><label><input type=checkbox ${rest?'checked':''} onchange="rest=this.checked">沒列到的日期設為「休」</label> ${btn('套用到月曆','parseText()')}<h2>目前空檔（英文分享版）</h2><textarea readonly>${listing}</textarea>`:tab===2?`${storyPanel()}`:`
<p class="hint">點選日期，再選下方時段或公休。完成後按「預覽與下載」製作英文限動圖。</p><div class="cal">${[...week].map(x=>'<b>'+x+'</b>').join('')}${'<span></span>'.repeat(((month.getDay()+6)%7))}${Array.from({length:count()},(_,j)=>{let i=j+1,v=days[i];return btn('<b>'+i+'</b><br>'+(Array.isArray(v)?v.join('<br>'):v||''),'date='+i+';calendar()',i===date)}).join('')}</div>
<h2>${num()}/${date}（${week[weekday(date)]}）</h2>
<div class="choices">${[...new Set([...hours,...arr])].sort().map(h=>btn(h,"toggle('"+h+"')",arr.includes(h))).join('')}</div>
<div class="choices">${btn('全部時段','setDay([...hours])')+btn('約滿',"setDay('滿')",a==='滿')+btn('休',"setDay('休')",a==='休')+btn('空白','setDay([])')+btn('未設定 → 全部時段','fill()')+btn('清空本月',"if(confirm('清空本月空檔？')){cache[+month]=days={};calendar()}")}</div>
<h2>常用時段 · 固定公休</h2><input id="hrs" value="${hours.join(', ')}" onchange="updateHours(this)"><div class="choices">${[...week].map((x,j)=>btn('週'+x,'off=off.includes('+j+')?off.filter(x=>x!=='+j+'):[...off,'+j+'];calendar()',off.includes(j))).join('')}</div><small>固定公休會套用到「未設定 → 全部時段」。已手動編輯的日期會保留。</small>`}
<p><small>設計、素材和字型只儲存在這部裝置的目前瀏覽器。清除網站資料後會移除，請保留原始檔。</small></p>`
if(!tab)document.getElementById('paste').value=draft
if(tab===2)draw()
}
function updateHours(el){let a=el.value.trim().split(/[,，、\s]+/);if(!a.every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x)))alert('請使用 10:00, 12:00 格式');else hours=[...new Set(a)].sort();calendar()}
let photo=null,example=location.search==='?story',settings={brand:'NAIL STUDIO',note:'',contact:'Send a DM to book',opacity:81}
const tipLines=[['Specify your','service and','nail design.'],['Send us a','nail inspo','photo.'],['A deposit is','required and','non-refundable.'],['To cancel, give','at least 24','hours’ notice.']]
const prompts=tipLines.map(x=>x.join(' '))
let enabled=prompts.map(()=>true)
function storyPanel(){return `<style>.story{display:grid;grid-template-columns:1fr 1fr;gap:24px}.story canvas{width:100%;display:block;margin:auto}.story label{display:block;margin:14px 0}.story input{display:block;width:100%;padding:10px;font:inherit;border:1px solid #99897955;border-radius:10px;background:white}.story a{display:block;text-align:center;padding:12px;background:var(--accent);color:white;border-radius:var(--r)}@media(max-width:680px){.story{display:flex;flex-direction:column}.story canvas{width: min(100%,30vh)}}</style>
<div class="story"><div><div class="stage"><canvas id="pic" width="1080" height="1920"></canvas><div hidden id="selection"></div></div><div id="pager" class="choices"></div><p id="download"></p></div><div>${editorTools()}
${example?'<b>示範時段 · 不會寫入月曆</b>':''}
<div class="choices">${btn(example?'使用我的空檔':'預覽示範時段','example=!example;calendar()')+btn('編輯空檔','example=false;tab=1;calendar()')}</div>
<label>背景照片（只在本機使用）<input type=file accept="image/jpeg,image/png,image/webp" onchange="uploadArt(this,true)"></label>
${photo?btn('還原預設背景','remember();delete design.photo;photo=null;calendar()'):''}
<label>底板不透明度<input type=range min=55 max=100 value="${settings.opacity}" oninput="settings.opacity=this.value;draw()"></label>
${[['brand','英文店名',36],['contact','預約方式',48],['handle','帳號（選填）',40],['note','英文預約須知',64]].map(([k,l,n])=>`<label>${l}<input maxlength="${n}" value="${escapeText(settings[k]||'')}" oninput="settings.${k}=this.value;draw()"></label>`).join('')}
<fieldset style="border:1px solid #aa997766;border-radius:14px;margin:15px 0"><legend>時段下方的英文提醒</legend>${prompts.map((v,i)=>`<label style="display:flex;gap:10px;align-items:center"><input style="width:auto;accent-color:var(--accent)" type=checkbox ${enabled[i]?'checked':''} onchange="enabled[${i}]=this.checked;draw()"><span>${['🩷 請告知服務項目及美甲款式。','🩵 請提供想要的美甲參考圖。','💛 預約需支付訂金，訂金恕不退還。','💚 如需取消預約，請至少提前 24 小時通知。'][i]}<br><small>${v}</small></span></label>`).join('')}</fieldset><small>1080 × 1920 · 圖案不會更改可約時段。單日超過 3–4 個時段時，依當月週數分張下載。</small></div></div>`}
async function loadPhoto(el){if(!el.files[0])return;try{photo=await createImageBitmap(el.files[0]);calendar()}catch{alert('請改用 JPG、PNG 或 WebP 照片')}}
let rev=0
async function draw(quiet=false){
await fontsReady
if(!dragging)saveLayout()
const id=++rev,canvas=document.querySelector('#pic'),out=document.querySelector('#download'),face=family('titleFont')?'400 32px '+family('titleFont'):t===2?'400 32px "Cherry Bomb One"':'700 32px "Cormorant Garamond"'
await Promise.all([document.fonts.load(face),document.fonts.load("700 32px Quicksand")])
if(id!==rev||!canvas.isConnected)return
const data=example?Object.fromEntries(Array.from({length:count()},(_,j)=>[j+1,j<12?[]:weekday(j+1)===0?'休':j===19?'滿':[['10:00','13:00','19:00'],['13:00','16:00'],['10:00','16:00','19:00']][j%3]])):days
window.markerData=data
const limit=Math.ceil((((month.getDay()+6)%7)+count())/7)===6?3:4
const pages=Math.max(1,...Object.values(data).map(a=>Math.ceil(a.length/limit)))
activePage=Math.min(activePage,pages-1)
hits=[]
if(!dragging)out.replaceChildren()
if(!quiet)document.getElementById('pager').innerHTML=pages>1?Array.from({length:pages},(_,n)=>btn('第 '+(n+1)+' 張','activePage='+n+';draw()',n===activePage)).join(''):''
for(let p=0;p<pages;p++){
if(dragging&&p!==activePage)continue
const sheet=p!==activePage?canvas.cloneNode():canvas,c=sheet.getContext('2d'),ink=['#47352b','#1d2324','#492e61'][t],mark=['#50392e','#171d1d','#a72e75'][t]
c.clearRect(0,0,1080,1920);c.textAlign="center";c.textBaseline="middle"
const layer=makeLayer(c,p)
function word(id,v,x,y,size,col=ink,max=800,spacing=0){
 layer(id,x,y,Math.min(max,Math.max(80,String(design.layers[id]?.text??v).length*size*.66)),size*1.2,(txt,o)=>label(txt,x,y,size,o.color||col,max,spacing),v)
}
function label(v,x,y,size,col=ink,max=800,spacing=0){
c.fillStyle=col;c.font=face.replace('32px',size+'px');c.textAlign='center';c.textBaseline='middle';c.letterSpacing=spacing+'px';c.fillText(v,x,y,max)}
function stroke(x,y,w,col=ink){c.fillStyle=col;c.fillRect(x,y,w,1.6)}
layer("背景",540,960,1080,1920,()=>{if(photo){let z=Math.max(1080/photo.width,1920/photo.height);c.drawImage(photo,(1080-photo.width*z)/2,(1920-photo.height*z)/2,photo.width*z,photo.height*z)}
else{
let g=c.createLinearGradient(0,0,970,1920)
;[['#b9a28b','#fff3dc','#ae9279'],['#b4c0c0','#f9faf7','#bec6c3'],['#ff9dcb','#d6baff','#86defa']][t].forEach((v,j)=>g.addColorStop(j/2,v))
c.fillStyle=g;c.fillRect(0,0,1080,1920)
if(t!==2)for(let x=0;x<1080;x++){let a=Math.sin(x*.033+Math.sin(x*.017)*2)+.46*Math.sin(x*.059)+.22*Math.sin(x*.112);c.fillStyle=a<0?'rgba(72,45,27,'+(-a*.09)+')':'rgba(255,255,255,'+a*.28+')';c.fillRect(x,0,1,1920)}
}
})
const pop=t===2,pal=['#ffafd7','#ffcf9a','#ffeb81','#94edce','#98dfff','#c9b5ff','#ffb4d4']
function pill(x,y,w,h,r,fill,border=ink,l=3){
 c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fillStyle=fill;c.fill()
 if(l){c.lineWidth=l;c.strokeStyle=border;c.stroke()}
}
let charmIndex=0
function charm(x,y,z,color,flower=false){
layer('裝飾 '+(++charmIndex),x,y,96*z,96*z,()=>{
 c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round'
 c.beginPath()
 for(let j=0;j<160;j++){
 let a=j*Math.PI/80,r=flower?38+8*Math.cos(5*a):12+34*Math.pow(Math.cos(2*a),6)
 c.lineTo(r*Math.cos(a),r*Math.sin(a))
 }
 c.closePath();c.strokeStyle='white';c.lineWidth=12;c.stroke();c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke()
 if(flower)pill(0,0,29,29,15,'#ffe561')
 c.restore()
})}
if(pop&&!photo)layer("棋盤格",540,960,1080,1920,()=>{if(pop&&!photo){
 c.fillStyle='#ffffff38'
 for(let i=0;i<24;i++)for(let j=0;j<42;j++)if((i+j)%2)c.fillRect(i*48,j*48,48,48)
}
})
if(pop){
 layer("底板",540,934,954,1628,()=>{pill(545,944,956,1628,77,'#7146a555',ink,0)
 c.save();c.globalAlpha=settings.opacity/100;pill(540,934,954,1628,77,'#fffaff',ink,0);c.restore()
 c.beginPath();c.roundRect(63,120,954,1628,77);c.strokeStyle=ink;c.lineWidth=4;c.stroke()
 })
 charm(103,158,1.42,pal[2],true);charm(982,1722,1.24,pal[0],true)
 charm(972,148,.95,'#fff195');charm(76,1708,.95,'#fff195')
 word("店名",settings.brand,540,207,50,ink,690,3)
 let title=month.toLocaleDateString('en-AU',{month:'long'})
 layer("月份",540,327,672,123,(txt,o)=>{title=txt; c.save();c.font=face.replace('32px','124px');c.lineJoin='round'
 c.lineWidth=22;c.strokeStyle='white';c.strokeText(title,540,328,682)
 c.lineWidth=10;c.strokeStyle=ink;c.strokeText(title,540,334,682);c.strokeText(title,540,327,682)
 let paint=c.createLinearGradient(0,267,0,366);paint.addColorStop(0,'#fff0fc');paint.addColorStop(.48,'#ff9ed6');paint.addColorStop(1,'#ff69b2')
 c.fillStyle=o.color||paint;c.fillText(title,540,327,682);c.restore()},title)
 charm(151,305,1.04,pal[4],true);charm(913,317,1.12,pal[2]);charm(956,272,.42,pal[0])
 layer("年份底色",540,434,438,54,()=>pill(540,434,438,54,28,pal[2]))
 word('年份','AVAILABILITY   /   '+month.getFullYear(),540,434,26,ink,395,3)
 
}else{
layer("底板",540,934,944,1620,()=>{for(let pad of [0,15]){
c.beginPath();c.roundRect(68+pad,124+pad,944-2*pad,1620-2*pad,[t===0?472-pad:t===1?0:78, t===0?472-pad:t===1?0:78, t===2?78:0,t===2?78:0])
if(!pad){c.fillStyle=['#fffbf5','#ffffff','#fffafa'][t];c.globalAlpha=settings.opacity/100;c.fill();c.globalAlpha=1}
c.strokeStyle=ink+(pad?'55':'99');c.lineWidth=pad?1:2;c.stroke()}})
word("店名",settings.brand,540,242,44,ink,490,3)
word('年份','AVAILABILITY   /   '+month.getFullYear(),540,304,24,ink,550,5)
word("月份",month.toLocaleDateString('en-AU',{month:'long'}),540,386,t===2?84:102,ink,705)
layer("標題分隔線",540,454,290,24,()=>{stroke(395,453,115);stroke(570,453,115);c.save();c.translate(540,454);c.rotate(.785);c.fillStyle=ink;c.fillRect(-7,-7,14,14);c.restore()})
}
const offset=((month.getDay()+6)%7),rows=Math.ceil((offset+count())/7)
let heights=Array.from({length:rows},(_,k)=>Math.max(1,...Array.from({length:7},(_,j)=>{let a=data[7*k+j-offset+1];return Array.isArray(a)?a.slice(p*limit,(p+1)*limit).length:1})))
const tips=tipLines.map((lines,i)=>({lines,i})).filter(x=>enabled[x.i])
const contactY=pages>1?1588:1615
const bodyEnd=contactY-(settings.contact?(pop?80:60):0)
const rule=bodyEnd-(tips.length?225:0)-(settings.note?58:0)
const space=Math.min(915,rule-632)
const step=Math.min(39,(space-rows*55)/heights.reduce((a,b)=>a+b,0)),gap=Math.min(165,(space-step*heights.reduce((a,b)=>a+b,0))/rows)
for(let j=0;j<7;j++)layer('星期 '+(j+1),168+j*124,522,116,62,(txt,o)=>{if(pop)pill(168+j*124,522,116,62,22,pal[j],ink,2);label(txt,168+j*124,522,t===2?39:43,o.color||ink,108,1)},['MON','TUE','WED','THU','FRI','SAT','SUN'][j])
layer('星期分隔線',540,567,842,18,()=>stroke(119,567,842,ink+'44'))
let y=632
for(let k=0;k<rows;k++){
for(let j=0;j<7;j++){
let i=k*7+j-offset+1;if(i<1||i>count())continue
let x=168+j*124,v=data[i],times=Array.isArray(v)?v.slice(p*limit,(p+1)*limit):[]
const style=design.layers['日期 '+i]||{}
const shape=style.shape||settings.shape||'heart',rest=style.rest||settings.rest||'moon'
const highlighted=shape!=='none'&&(times.length||(!v&&style.shape))
layer("日期 "+i,x,y,72,55,(txt,o)=>{
 if(highlighted)dateBadge(c,x,y,shape,pop?pal[j]:mark,pop?ink:mark)
 if(highlighted&&shape==='custom'){c.beginPath();c.arc(x,y,17,0,Math.PI*2);c.fillStyle='#ffffffcf';c.fill()}
 label(txt,x,y-(highlighted&&shape==='heart'?3:0),highlighted?27:31,o.color||(highlighted?(pop?ink:'white'):times.length?ink:ink+'99'),highlighted?35:108)
},String(i))
if(times.length)times.forEach((h,n)=>word("時段 "+i+"-"+(n+1+p*limit),slotTime(h).replace(":00 "," "),x,y+31+step*(n+.5),Math.min(28,step*.92),ink,103,0))
else if(v==='休')layer('休息 '+i,x,y+47,58,44,()=>restBadge(c,x,y+47,rest,ink,pop?'#ffde7d':'#fff3dc'))
else if(typeof v==='string')word('時段 '+i,'Full',x,y+46,26,ink+'bb',111)
}
y+=gap+step*heights[k]}
c.save()
c.font=family('noteFont')?'400 29px '+family('noteFont'):'700 29px Quicksand, sans-serif'
c.letterSpacing='0px'
const icons=[
'M-20 -17H20V20H-20Z M-20 -6H20 M-10 -23V-12 M10 -23V-12 M-9 6L-3 12L10 0',
'M-22 -18H22V18H-22Z M-22 12L-9 0L0 9L10 -2L22 10 M-2 -9A4 4 0 1 0 -10 -9A4 4 0 1 0 -2 -9',
'M18 -11V-20L-18 -12Q-22 -11 -22 -6V16Q-22 20 -18 20H20V-11H-18 M21 -1H9A6 6 0 0 0 9 11H21Z',
'M0 -21A21 21 0 1 0 .01 -21 M0 -13V0L10 6']
if(tips.length){
 c.fillStyle=mark+'0c';c.strokeStyle=mark+'33';c.lineWidth=1.6
 if(!pop)layer("提醒底框",540,rule+117,876,207,()=>{c.beginPath();c.roundRect(102,rule+14,876,207,32);c.fill();c.stroke()})
 const w=876/tips.length
 tips.forEach(({lines,i},n)=>{
 const x=102+w*(n+.5)
 if(pop)layer("卡片 "+(i+1),x,rule+119,w-8,202,()=>{
 const col=pal[[0,4,2,3][i]]
 pill(x,rule+119,w-8,202,25,col,ink,2.5)
 })
 if(n&&!pop)layer('區隔 '+i,x-w/2,rule+102,12,124,()=>{c.fillStyle=mark+'50';c.fillRect(x-w/2,rule+40,1.7,157)})
 layer('圖示 '+(i+1),x,rule+59,75,75,()=>{if(pop){pill(x,rule+59,70,70,35,'#fffefa',ink,2)
 }

 c.save();c.translate(x,rule+59);c.strokeStyle=ink;c.lineWidth=3.2;c.lineJoin='round';c.lineCap='round';if(pop){c.fillStyle=pal[[0,4,2,3][i]];c.fill(new Path2D(icons[i]))}c.stroke(new Path2D(icons[i]));c.restore()})
 c.fillStyle=ink
 lines.forEach((line,k)=>layer('提醒 '+(i+1)+'-'+(k+1),x,rule+115+k*35,w-8,35,(txt,o)=>{c.fillStyle=o.color||ink;c.fillText(txt,x,rule+115+k*35,w-(pop?31:18))},line))
 })
}
if(settings.note)layer("備註",540,bodyEnd-17,820,32,(txt,o)=>{c.fillStyle=o.color||ink;c.fillText(txt,540,bodyEnd-17,820)},settings.note)
c.restore()
if(pop&&settings.contact){
 layer("聯絡底色",540,contactY,500,78,()=>pill(540,contactY,Math.min(836,Math.max(494,settings.contact.length*22+88)),78,44,ink))
 word("聯絡方式",settings.contact,540,contactY,38,'white',756)
}else if(settings.contact)word("聯絡方式",settings.contact,540,contactY,38,mark,800)
if(settings.handle)layer('帳號',540,contactY+73,350,46,(txt,o)=>{c.font=family("noteFont")?"400 36px "+family("noteFont"):"700 36px Quicksand";c.fillStyle=o.color||ink;c.letterSpacing="1px";c.fillText(txt,540,contactY+73,800)},settings.handle)
if(pages>1)word("頁碼",(p+1)+' / '+pages,540,1704,26,ink,790,3)
for(const a of design.extras){
 const w=Math.min(380,420*a.ratio),h=w/a.ratio
 if(a.file){if(assets[a.file])layer(a.id,540,960,w,h,()=>c.drawImage(assets[a.file],540-w/2,960-h/2,w,h))}
 else word(a.id,'New text',540,960,52)
}
if(dragging)continue
let link=document.createElement('a');link.href=sheet.toDataURL();link.download=(example?'sample-':'')+'availability-'+month.getFullYear()+'-'+num()+'-'+(p+1)+'.png';link.textContent='下載'+(example?'示範圖':'月曆')+' PNG'+(pages>1?' '+(p+1)+' / '+pages:'');out.append(link)
}
bindCanvas(canvas);outline();if(!quiet)inspectLayer()
}
restoreLayout();if(example||location.search==="?design")tab=2;calendar()