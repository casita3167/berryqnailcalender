const layoutKey=()=> 'macaron-layout-'+month.getFullYear()+'-'+num()
let design={layers:{},extras:[]},selected='',hits=[],undoStack=[],dragging=null,assets={},activePage=0
const assetDB=new Promise((resolve,reject)=>{
 const req=indexedDB.open('MacaronFiles',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('images')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})
async function imageFile(key,file){
 const db=await assetDB
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('images',file?'readwrite':'readonly'),store=tx.objectStore('images')
 const req=file?store.put(file,key):store.get(key)
 tx.oncomplete=()=>resolve(req.result)
 tx.onabort=()=>reject(tx.error)
 })
}
function layoutData(){return {design,settings,enabled,t}}
function saveLayout(){
 if(!loadedLayout)return
 try{
 localStorage.setItem(layoutKey(),JSON.stringify({...layoutData(),days}))
 localStorage.setItem('macaron-times',JSON.stringify({off,hours}))
 }catch{alert('無法儲存，請檢查瀏覽器儲存空間')}
}
let loadedLayout=false
function restoreLayout(useLast=false){
 loadedLayout=false
 const record=JSON.parse(localStorage.getItem(layoutKey())||'null')
 const template=record||JSON.parse(localStorage.getItem('macaron-template')||'null')
 if(template){
 design=template.design;settings=template.settings;enabled=template.enabled;t=2
 }else if(useLast){
 for(const key of Object.keys(design.layers)){
 if(/^(日期|休息|時段|頁碼|清單)/.test(key))delete design.layers[key]
 else if(['月份','年份'].includes(key))delete design.layers[key].text
 }
 }else{
 design={layers:{},extras:[]};enabled=prompts.map(()=>true);settings={brand:'NAIL STUDIO',note:'',contact:'Send a DM to book',opacity:81}
 }
 const savedTimes=JSON.parse(localStorage.getItem('macaron-times')||'null')
 if(savedTimes){hours=savedTimes.hours;off=savedTimes.off}
 days=cache[+month]=record?.days||{}
 selected='';undoStack=[];activePage=0;photo=assets[design.photo]||null
 loadedLayout=true
 const current=design
 Promise.all([design.photo,settings.openFile,settings.restFile,...design.extras.map(x=>x.file)].filter(Boolean).map(async key=>{
 if(!assets[key])assets[key]=await createImageBitmap(await imageFile(key))
 })).then(()=>{if(current===design){photo=assets[design.photo]||null;if(tab===2&&document.querySelector('#pic'))draw()}}).catch(()=>alert('部分圖片未能載入，請重新上傳'))
}
function remember(){undoStack.push(JSON.stringify(layoutData()));if(undoStack.length>40)undoStack.shift()}
function undoEdit(){if(!undoStack.length)return;const back=JSON.parse(undoStack.pop());design=back.design;settings=back.settings;enabled=back.enabled;t=2;photo=assets[design.photo]||null;selected='';calendar()}
function templateSave(){
 const copy=structuredClone(layoutData())
 for(const key of Object.keys(copy.design.layers))if(/^(日期|休息|時段|頁碼|清單)/.test(key))delete copy.design.layers[key]
 else if(['月份','年份'].includes(key))delete copy.design.layers[key].text
 localStorage.setItem('macaron-template',JSON.stringify(copy))
 alert('已設為新月份的範本。每月的日期、時段及頁碼會自動更新。')
}
function insertExtra(file='',ratio=1){
 remember()
 const id='素材 '+Date.now()
 design.extras.push({id,file,ratio})
 design.layers[id]={dx:0,dy:0,...(!file?{text:'New text',color:'#492e61'}:{})}
 selected=id;draw()
}
async function uploadArt(input,bg=false){
 for(const file of Array.from(input.files)){
 try{
 const im=await createImageBitmap(file),key=crypto.randomUUID()
 await imageFile(key,file);assets[key]=im
 if(bg){remember();design.photo=key;photo=im;selected='背景';calendar()}
 else insertExtra(key,im.width/im.height)
 }catch{alert('圖片無法載入或儲存，請改用 PNG、JPG 或 WebP')}
 }
 input.value=''
}
function makeLayer(c,p){
 return function layer(id,x,y,w,h,fn,text){
 const o=design.layers[id]||{},scale=o.scale??1,X=x+(o.dx||0),Y=y+(o.dy||0)
 if(p===activePage)hits.push({id,x:X,y:Y,w:w*scale,h:h*scale,text,angle:o.angle||0,hidden:o.hidden})
 if(o.hidden)return
 c.save();c.translate(X,Y);c.rotate((o.angle||0)*Math.PI/180);c.scale(scale,scale);c.translate(-x,-y)
 c.globalAlpha=(o.alpha??100)/100
 fn(o.text??text,o)
 c.restore()
 }
}
function editorTools(){return `<div class="tools"><div class="choices"><label class="upload">＋ 上傳素材<input hidden multiple type=file accept="image/png,image/jpeg,image/webp" onchange="uploadArt(this)"></label><button onclick="insertExtra()">＋ 文字</button><button onclick="undoEdit()">復原</button></div>
 <small>點選物件後拖曳，或從圖層選單選取。素材可多選上傳。</small>
 <div id="fontBox"></div><div id="inspector"></div>
 <button style="width:100%" onclick="templateSave()">儲存為每月範本</button>
 <p><small>此月份自動儲存於目前瀏覽器。新月份沿用範本，空檔另填。</small></p></div>`}
function inspectLayer(){
 const el=document.querySelector('#inspector')
 if(!el)return
 const hit=hits.find(x=>x.id===selected),o=design.layers[selected]||{}
 const opt=hits.slice().reverse().map(h=>`<option value="${h.id}" ${h.id===selected?'selected':''}>${h.hidden?'已隱藏 · ':''}${h.id.startsWith('素材')?escapeText(h.text||'上傳圖片')+' '+h.id.slice(-4):h.id}</option>`).join('')
 fontPanel();el.innerHTML=markerPanel()+`<select aria-label="選取圖層" onchange="selected=this.value;inspectLayer();outline()"><option value="">選取圖層</option>${opt}</select>`
 if(!hit)return
 const extra=design.extras.find(x=>x.id===selected)
 el.innerHTML+=`${hit.text!=null?`<label>文字<input value="${escapeText(String(o.text??hit.text))}" onfocus="remember()" oninput="modify('text',this.value)"></label><label>文字色<input type=color value="${o.color||'#492e61'}" onfocus="remember()" oninput="modify('color',this.value)"></label>`:''}
 ${[['scale','大小',.2,3,.01,1],['angle','旋轉',-180,180,1,0],['alpha','透明度',0,100,1,100]].map(([k,l,min,max,step,def])=>`<label>${l}<input type=range min="${min}" max="${max}" step="${step}" value="${o[k]??def}" onpointerdown="remember()" oninput="modify('${k}',+this.value)"></label>`).join('')}
 <div class="choices"><button onclick="remember();delete design.layers[selected];draw()">重設</button>
 <button onclick="remember();modify('hidden',${!o.hidden},true)">${o.hidden?'顯示':'隱藏'}</button>
 ${extra?'<button onclick="remember();design.extras=design.extras.filter(x=>x.id!==selected);selected=\'\';draw()">刪除</button>':''}</div>`
}
function modify(key,v,refresh=false){(design.layers[selected]??={})[key]=v;draw(!refresh)}
function outline(){
 const box=document.querySelector('#selection'),h=hits.find(x=>x.id===selected)
 if(!box)return
 box.hidden=!h||h.hidden
 if(h)box.style.cssText='left:'+((h.x-h.w/2)/10.8)+'%;top:'+((h.y-h.h/2)/19.2)+'%;width:'+h.w/10.8+'%;height:'+h.h/19.2+'%;transform:rotate('+h.angle+'deg)'
}
function bindCanvas(canvas){
 const pt=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*1080/r.width,(e.clientY-r.top)*1920/r.height]}
 canvas.onpointerdown=e=>{
 const [x,y]=pt(e)
 const inside=h=>{const a=h.angle*Math.PI/180,u=x-h.x,v=y-h.y;return !h.hidden&&Math.abs(u*Math.cos(a)+v*Math.sin(a))<=h.w/2&&Math.abs(v*Math.cos(a)-u*Math.sin(a))<=h.h/2}
 let h=hits.slice().reverse().find(inside);if(h&&['背景','底板','棋盤格'].includes(h.id)&&h.id!==selected)h=hits.find(v=>v.id===selected&&inside(v)&&['背景','底板','棋盤格'].includes(v.id))
 selected=h?.id||'';inspectLayer();outline()
 if(!h)return
 const o=design.layers[selected]??={}
 dragging={x,y,o,dx:o.dx||0,dy:o.dy||0,h};canvas.setPointerCapture(e.pointerId);remember()
 }
 canvas.onpointermove=e=>{
 if(!dragging)return
 const [x,y]=pt(e),a=dragging
 a.o.dx=a.dx+Math.max(0,Math.min(1080,a.h.x+x-a.x))-a.h.x
 a.o.dy=a.dy+Math.max(0,Math.min(1920,a.h.y+y-a.y))-a.h.y
 draw(true)
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{dragging=null;draw()}
}
function markerPanel(){
 const list=(key,options,current)=>'<div class="choices">'+options.map(([id,name])=>btn(name,"setMarker('"+key+"','"+id+"')",current===id)).join('')+'</div>'
 const shapes=[['heart','♥ 愛心'],['star','★ 星星'],['circle','● 圓形'],['flower','✿ 小花'],['none','無底圖']]
 const rests=[['moon','☾ 月亮'],['cup','☕ 咖啡']]
 if(settings.openFile)shapes.push(['custom','自訂圖'])
 if(settings.restFile)rests.push(['custom','自訂圖'])
 const n=/^(日期|休息) (\d+)$/.exec(selected)?.[2]
 return `<div class="markers"><div class="line"><b>可約日期標亮</b>${fileBtn('openFile')}</div>${list('shape',shapes,settings.shape||'heart')}
 <div class="line"><b>公休標記</b>${fileBtn('restFile')}</div>${list('rest',rests,settings.rest||'moon')}
 ${n?`<b>只改 ${n} 日</b>${list('single',[['auto','跟隨整月'],...(window.markerData[n]==='休'?rests:shapes)],design.layers['日期 '+n]?.[window.markerData[n]==='休'?'rest':'shape']||'auto')}`:'<small>點畫布上的日期可單獨換圖案。</small>'}</div>`
}
function setMarker(key,value){
 remember()
 if(key==='single'){
 const n=selected.split(' ')[1],o=design.layers['日期 '+n]??={},k=window.markerData[n]==='休'?'rest':'shape'
 if(value==='auto')delete o[k];else o[k]=value
 }else settings[key]=value
 draw()
}
function dateBadge(c,x,y,shape,fill,edge){
 if(shape==='custom'&&assets[settings.openFile]){fitArt(c,assets[settings.openFile],x,y,82,60);return}
 c.save();c.translate(x,y);c.beginPath()
 if(shape==='heart'){
 c.moveTo(0,29);c.bezierCurveTo(-63,-9,-27,-42,0,-20);c.bezierCurveTo(27,-42,63,-9,0,29)
 }else if(shape==='circle')c.arc(0,0,26,0,2*Math.PI)
 else if(shape==='star'){
 for(let k=0;k<10;k++){const a=(k*36-90)*Math.PI/180,r=k%2?21:32;c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.91)}
 }else for(let k=0;k<120;k++){let a=k*Math.PI/60,r=27+4*Math.cos(6*a);c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.94)}
 c.closePath();c.lineJoin='round';c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=2.2;c.stroke();c.restore()
}
function restBadge(c,x,y,kind,col,fill){
 c.save();c.translate(x,y);c.strokeStyle=col;c.fillStyle=fill;c.lineWidth=3;c.lineJoin=c.lineCap='round'
 if(kind==='custom'&&assets[settings.restFile])fitArt(c,assets[settings.restFile],0,0,68,48)
 else if(kind==='cup'){
 let path=new Path2D('M-19 -6H13V3Q13 17 -3 17Q-19 17 -19 3Z');c.fill(path);c.stroke(path);c.stroke(new Path2D('M13 -5C29 -9 27 9 13 8M-20 20H19M-10 -12Q-14 -16 -10 -21M0 -12Q-4 -16 0 -21'))
 }else{
 let path=new Path2D('M-3 -19A20 20 0 1 0 19 6Q-7 10 -3 -19Z');c.fill(path);c.stroke(path);c.stroke(new Path2D('M12 -20V-7M6 -14H18'))
 }
 c.restore()
}

function fitArt(c,img,x,y,w,h){
 const z=Math.min(w/img.width,h/img.height)
 c.drawImage(img,x-img.width*z/2,y-img.height*z/2,img.width*z,img.height*z)
}
function fileBtn(key){
 return `<label class="upload">↑ ${settings[key]?'更換':'上傳'}圖案<input hidden type=file id="${key}" accept="image/png,image/jpeg,image/webp" onchange="markerFile(this)"></label>`
}
async function markerFile(input){
 const file=input.files[0];if(!file)return
 try{
 const im=await createImageBitmap(file),id=crypto.randomUUID()
 await imageFile(id,file);assets[id]=im;remember()
 settings[input.id]=id
 settings[input.id==='openFile'?'shape':'rest']='custom'
 draw()
 }catch{alert('圖片無法讀取或儲存，請使用 PNG、JPG 或 WebP。')}
}
let fontList=JSON.parse(localStorage.getItem('macaron-fonts')||'[]')
const customFamily=key=>'Macaron'+key.replaceAll('-','')
async function registerFont(id,file){
 const face=new FontFace(customFamily(id),await file.arrayBuffer())
 await face.load();document.fonts.add(face)
}
const fontsReady=Promise.all(fontList.map(async f=>{try{await registerFont(f.id,await imageFile(f.id))}catch{f.missing=true}}))
function fontPanel(){
 const box=document.getElementById('fontBox')
 if(!box)return
 box.innerHTML=`<div class="line"><b>我的字型</b><label class="upload">↑ 上傳字型<input id="fontFile" type=file hidden accept=".ttf,.otf,.woff,.woff2" onchange="fontUpload(this)"></label></div>
 <small>TTF、OTF、WOFF、WOFF2 · 請使用已授權的字型</small>
 ${[['titleFont','標題與日期'],['noteFont','提醒與帳號']].map(([k,v])=>`<label class="fontRow">${v}<select onchange="remember();settings.${k}=this.value;draw()"><option value="">預設字型</option>${fontList.map(f=>`<option value="${f.id}" ${settings[k]===f.id?'selected':''} ${f.missing?'disabled':''}>${escapeText(f.name)}${f.missing?'（無法讀取）':''}</option>`).join('')}</select></label>`).join('')}`
}
async function fontUpload(input){
 const f=input.files[0];if(!f)return
 try{
 const id=crypto.randomUUID()
 await registerFont(id,f);await imageFile(id,f)
 fontList.push({id,name:f.name});localStorage.setItem('macaron-fonts',JSON.stringify(fontList))
 remember();settings.titleFont=id;draw()
 }catch{alert('請確認字型格式及儲存空間。')}
}
function family(key){
 return fontList.some(f=>f.id===settings[key]&&!f.missing)?customFamily(settings[key]):''
}
