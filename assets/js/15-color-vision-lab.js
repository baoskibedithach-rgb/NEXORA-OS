/* NEXORA OS v1.7.0 — runtime block 15: color-vision-lab.
   Extracted from v1.6.8; script order preserved. */
(function(){
  'use strict';
  const QUESTIONS = [
    {name:'Đỏ san hô',target:'#d65b50',options:['#74a96a','#d65b50','#d4b94b','#4e88bb'],answer:1},
    {name:'Xanh lá',target:'#63a35c',options:['#c55c50','#d2bd54','#63a35c','#4b82b8'],answer:2},
    {name:'Cam',target:'#e18a43',options:['#5e9b69','#4f83ba','#e18a43','#c45c69'],answer:2},
    {name:'Đỏ đậm',target:'#a9434e',options:['#a9434e','#5d9c68','#d1bd50','#497dac'],answer:0},
    {name:'Xanh lục',target:'#328b62',options:['#d65e55','#328b62','#d2ad48','#597fba'],answer:1},
    {name:'Hồng đỏ',target:'#d76c83',options:['#72a36a','#d6b94d','#4b83b6','#d76c83'],answer:3},
    {name:'Nâu đỏ',target:'#9b5848',options:['#9b5848','#5e9366','#d4c05a','#4e7fb2'],answer:0},
    {name:'Vàng lục',target:'#a5a545',options:['#d65b50','#4e83b8','#a5a545','#bb6e86'],answer:2},
    {name:'Xanh dương',target:'#426fae',options:['#d9b94f','#426fae','#a55a58','#55a16c'],answer:1},
    {name:'Vàng',target:'#e2c64e',options:['#4f86bd','#d35d58','#e2c64e','#4f9b71'],answer:2},
    {name:'Xanh ngọc',target:'#31a6a1',options:['#b85e68','#31a6a1','#d4ba50','#537fc0'],answer:1},
    {name:'Cam sáng',target:'#f09a43',options:['#599c69','#4d82bb','#f09a43','#c35d83'],answer:2}
  ];
  let testIndex=0,testScore=0,testAnswers=[],sessionQuestions=[],simMode='normal',simIntensity=100,sampleImage=null,sampleName='Bảng màu minh họa có sẵn.';
  const MATRIX={
    protan:[0.152286,1.052583,-0.204868,0.114503,0.786281,0.099216,-0.003882,-0.048116,1.051998],
    deutan:[0.367322,0.860646,-0.227968,0.280085,0.672501,0.047413,-0.01182,0.04294,0.968881]
  };
  const $=id=>document.getElementById(id);
  function shuffledQuestion(q){
    const pairs=q.options.map((color,index)=>({color,correct:index===q.answer}));
    for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
    return {...q,options:pairs.map(x=>x.color),answer:pairs.findIndex(x=>x.correct)};
  }
  function resetSessionQuestions(){sessionQuestions=QUESTIONS.map(shuffledQuestion);}
  resetSessionQuestions();
  window.renderNexoraColorVisionApp=function(){if(!sessionQuestions.length)resetSessionQuestions();renderTest();renderSimulation();updateContrast();};
  window.nexoraColorVisionSetMode=function(mode){
    const panels={test:'nexora-cv-test-panel',simulate:'nexora-cv-simulate-panel',contrast:'nexora-cv-contrast-panel',guide:'nexora-cv-guide-panel'};
    if(!Object.prototype.hasOwnProperty.call(panels,mode))return;
    Object.entries(panels).forEach(([key,id])=>$(id)?.classList.toggle('hidden',key!==mode));
    Object.keys(panels).forEach(key=>{
      const tab=$('nexora-cv-tab-'+key);if(!tab)return;
      const colors={test:['rgba(6,182,212,.16)','rgba(103,232,249,.55)'],simulate:['rgba(139,92,246,.18)','rgba(196,181,253,.58)'],contrast:['rgba(16,185,129,.16)','rgba(110,231,183,.58)'],guide:['rgba(245,158,11,.14)','rgba(252,211,77,.55)']};
      tab.style.background=key===mode?colors[key][0]:'rgba(15,23,42,.78)';tab.style.borderColor=key===mode?colors[key][1]:'rgba(51,65,85,.95)';tab.style.boxShadow=key===mode?'0 0 0 1px rgba(255,255,255,.04) inset':'none';
    });
    if(mode==='simulate')renderSimulation();if(mode==='contrast')updateContrast();
  };
  function renderTest(){
    const host=$('nexora-cv-test-content');if(!host)return;
    if(testIndex>=sessionQuestions.length){
      const total=sessionQuestions.length,percent=Math.round(testScore/total*100);
      let headline,detail,accent;
      if(testScore>=10){headline='Bạn ghép màu khá chính xác trong bài luyện này.';detail='Bài tập này chưa ghi nhận nhiều lựa chọn khác màu mẫu. Điều đó không loại trừ rối loạn sắc giác.';accent='emerald';}
      else if(testScore>=7){headline='Có một vài màu bạn chọn chưa khớp.';detail='Một số câu có thể khó hơn do màn hình, ánh sáng hoặc độ sáng. Hãy thử lại trong điều kiện ánh sáng ổn định.';accent='amber';}
      else{headline='Bạn gặp khó khăn khi ghép một số màu trong bài luyện.';detail='Kết quả không thể kết luận bạn bị mù màu. Nếu thường xuyên khó phân biệt màu trong sinh hoạt, hãy khám chuyên khoa mắt.';accent='rose';}
      const rows=testAnswers.map((a,i)=>'<div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-800 last:border-0"><span class="text-[10px] text-slate-300">Câu '+(i+1)+' · '+sessionQuestions[i].name+'</span><span class="text-[10px] font-bold '+(a?'text-emerald-300':'text-rose-300')+'">'+(a?'Khớp':'Chưa khớp')+'</span></div>').join('');
      const icon=accent==='emerald'?'check':accent==='amber'?'circle-exclamation':'eye';
      const accentStyle=accent==='emerald'?'color:#6ee7b7;background:rgba(16,185,129,.10);border:1px solid rgba(52,211,153,.30)':accent==='amber'?'color:#fcd34d;background:rgba(245,158,11,.10);border:1px solid rgba(251,191,36,.30)':'color:#fda4af;background:rgba(244,63,94,.10);border:1px solid rgba(251,113,133,.30)';
      host.innerHTML=`<div class="text-center py-4"><div class="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center text-2xl" style="${accentStyle}"><i class="fa-solid fa-${icon}"></i></div><div class="mt-4 text-[9px] tracking-[.2em] font-black text-slate-400">KẾT QUẢ BÀI LUYỆN</div><div class="mt-1 text-4xl font-black text-white tabular-nums">${testScore}/${total}</div><div class="mt-2 text-sm font-black text-cyan-200">${percent}% câu ghép khớp</div><h3 class="mt-3 text-base font-black text-white">${headline}</h3><p class="max-w-xl mx-auto mt-2 text-xs leading-relaxed text-slate-300">${detail}</p><div class="max-w-xl mx-auto mt-4 rounded-xl border border-slate-700 bg-slate-900/80 p-3 text-left"><div class="text-[10px] font-black text-slate-300 mb-2">CHI TIẾT TỪNG CÂU</div>${rows}</div><button type="button" onclick="nexoraColorVisionRestartTest()" class="mt-5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-3 text-xs font-black text-white"><i class="fa-solid fa-rotate-right mr-2"></i>LÀM LẠI · XÁO TRỘN CÂU MỚI</button></div>`;
      return;
    }
    const q=sessionQuestions[testIndex],optionsHtml=q.options.map((color,i)=>'<button type="button" aria-label="Lựa chọn màu '+(i+1)+'" onclick="nexoraColorVisionAnswer('+i+')" class="group rounded-xl border border-slate-700 bg-slate-900/80 p-2 hover:border-cyan-300/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"><span class="block aspect-[4/3] rounded-lg border border-white/10" style="background:'+color+'"></span><span class="block mt-2 text-[10px] font-bold text-slate-200">Màu '+(i+1)+'</span></button>').join('');
    host.innerHTML=`<div class="flex items-center justify-between gap-2"><div><div class="text-[9px] tracking-[.18em] font-black text-cyan-300">CÂU ${testIndex+1} / ${sessionQuestions.length}</div><h3 class="mt-1 text-sm font-black text-white">Chọn ô có màu giống mẫu nhất</h3></div><span class="rounded-full bg-slate-800 px-3 py-1 text-[10px] font-bold text-slate-200">Đúng ${testScore}</span></div><div class="mt-3 h-1.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style="width:${testIndex/sessionQuestions.length*100}%"></div></div><div class="mt-5 rounded-xl border border-slate-700 bg-slate-950/60 p-4 sm:p-5"><div class="text-center text-[10px] font-bold text-slate-300">MÀU MẪU</div><div class="mx-auto mt-3 w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-white/10 shadow-xl" style="background:${q.target}"></div><div class="mt-2 text-center text-[10px] text-slate-300">Nhìn màu phía trên, rồi chọn màu gần giống nhất.</div></div><div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">${optionsHtml}</div><p class="mt-4 text-center text-[9px] text-slate-400">Không giới hạn thời gian. Bạn có thể làm lại để nhận bộ câu hỏi xáo trộn khác.</p>`;
  }
  window.nexoraColorVisionAnswer=function(choice){const q=sessionQuestions[testIndex];if(!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return;const correct=choice===q.answer;if(correct)testScore++;testAnswers.push(correct);testIndex++;renderTest();};
  window.nexoraColorVisionRestartTest=function(){testIndex=0;testScore=0;testAnswers=[];resetSessionQuestions();renderTest();};
  function drawSample(ctx,w,h){
    const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#101d35');grad.addColorStop(1,'#0b302d');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#f8fafc';ctx.font='bold 34px Arial';ctx.fillText('NEXORA · BẢNG MÀU THAM KHẢO',38,58);
    ctx.fillStyle='#aab8ca';ctx.font='18px Arial';ctx.fillText('So sánh một số sắc đỏ, xanh lá, cam và xanh dương',40,90);
    const colors=[['Đỏ','#e34b55'],['Cam','#ed8b3a'],['Vàng','#e8d34f'],['Xanh lá','#35a66b'],['Xanh ngọc','#28aeb2'],['Xanh dương','#367bd0'],['Tím','#9566c8'],['Nâu','#8e5a40']];
    const gap=18,pad=38,cols=4,boxW=(w-pad*2-gap*(cols-1))/cols,boxH=150;
    colors.forEach((item,i)=>{const x=pad+(i%cols)*(boxW+gap),y=130+Math.floor(i/cols)*(boxH+22);ctx.fillStyle='#17263a';roundRect(ctx,x,y,boxW,boxH,18);ctx.fill();ctx.fillStyle=item[1];roundRect(ctx,x+12,y+12,boxW-24,92,12);ctx.fill();ctx.fillStyle='#f8fafc';ctx.font='bold 20px Arial';ctx.fillText(item[0],x+16,y+132);});
    const cy=h-70;[['#dc454c','ĐỎ',-250],['#3ca56a','LỤC',-185],['#367bd0','LAM',-120]].forEach(([color,label,offset])=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(w+offset,cy,22,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d5deeb';ctx.font='16px Arial';ctx.fillText(label,w+offset-20,cy+42);});
  }
  function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function renderSimulation(){
    const canvas=$('nexora-cv-canvas');if(!canvas)return;const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(sampleImage){const maxW=1100,maxH=700,scale=Math.min(maxW/sampleImage.width,maxH/sampleImage.height,1);canvas.width=Math.max(1,Math.round(sampleImage.width*scale));canvas.height=Math.max(1,Math.round(sampleImage.height*scale));ctx.drawImage(sampleImage,0,0,canvas.width,canvas.height);}else{canvas.width=1100;canvas.height=620;drawSample(ctx,canvas.width,canvas.height);}
    if(simMode!=='normal'&&simIntensity>0){const image=ctx.getImageData(0,0,canvas.width,canvas.height),data=image.data,m=MATRIX[simMode],mix=simIntensity/100;for(let i=0;i<data.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2],sr=clamp(m[0]*r+m[1]*g+m[2]*b),sg=clamp(m[3]*r+m[4]*g+m[5]*b),sb=clamp(m[6]*r+m[7]*g+m[8]*b);data[i]=clamp(r+(sr-r)*mix);data[i+1]=clamp(g+(sg-g)*mix);data[i+2]=clamp(b+(sb-b)*mix);}ctx.putImageData(image,0,0);}
    const labels={normal:'Màu bình thường',protan:'Protan · giảm cảm nhận đỏ',deutan:'Deutan · giảm cảm nhận xanh lá'};const label=$('nexora-cv-sim-label');if(label)label.textContent='Đang xem: '+labels[simMode];const name=$('nexora-cv-image-name');if(name)name.textContent=sampleName;
    const slider=$('nexora-cv-intensity');if(slider)slider.value=String(simIntensity);const value=$('nexora-cv-intensity-value');if(value)value.textContent=simIntensity+'%';
    document.querySelectorAll('[data-cv-sim]').forEach(btn=>{const active=btn.dataset.cvSim===simMode;btn.style.background=active?'rgba(6,182,212,.16)':'rgba(15,23,42,.78)';btn.style.borderColor=active?'rgba(103,232,249,.55)':'rgba(51,65,85,.95)';});
  }
  function clamp(v){return Math.max(0,Math.min(255,Math.round(v)));}
  window.nexoraColorVisionSetSimulation=function(mode){if(!['normal','protan','deutan'].includes(mode))return;simMode=mode;renderSimulation();};
  window.nexoraColorVisionSetIntensity=function(value){const v=Number(value);if(!Number.isFinite(v))return;simIntensity=Math.max(0,Math.min(100,v));renderSimulation();};
  window.nexoraColorVisionLoadImage=function(event){const file=event.target.files&&event.target.files[0];if(!file)return;if(!file.type.startsWith('image/')){if(typeof window.showToast==='function')showToast('Vui lòng chọn tệp hình ảnh.');return;}if(file.size>12*1024*1024){if(typeof window.showToast==='function')showToast('Ảnh quá lớn. Hãy chọn ảnh tối đa 12 MB.');event.target.value='';return;}const url=URL.createObjectURL(file),img=new Image();img.onload=function(){sampleImage=img;sampleName='Ảnh của bạn: '+file.name+' · xử lý ngay trên thiết bị.';renderSimulation();URL.revokeObjectURL(url);};img.onerror=function(){URL.revokeObjectURL(url);if(typeof window.showToast==='function')showToast('Không thể mở ảnh này.');};img.src=url;};
  window.nexoraColorVisionResetSample=function(){sampleImage=null;sampleName='Đang dùng bảng màu minh họa có sẵn.';const input=document.querySelector('#app-color-vision input[type=file]');if(input)input.value='';renderSimulation();};
  window.nexoraColorVisionDownloadImage=function(){const canvas=$('nexora-cv-canvas');if(!canvas)return;try{canvas.toBlob(blob=>{if(!blob){if(typeof window.showToast==='function')showToast('Không tạo được ảnh PNG.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='NEXORA-color-vision-'+simMode+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);},'image/png');}catch(_){if(typeof window.showToast==='function')showToast('Trình duyệt không hỗ trợ xuất PNG.');}};
  function hexRgb(hex){const value=String(hex||'').replace('#','');if(!/^[0-9a-f]{6}$/i.test(value))return[255,255,255];return[parseInt(value.slice(0,2),16),parseInt(value.slice(2,4),16),parseInt(value.slice(4,6),16)];}
  function linearChannel(v){v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);}
  function luminance(hex){const [r,g,b]=hexRgb(hex).map(linearChannel);return .2126*r+.7152*g+.0722*b;}
  function updateContrast(){const fg=$('nexora-cv-fg'),bg=$('nexora-cv-bg');if(!fg||!bg)return;const f=fg.value,b=bg.value,ratio=(Math.max(luminance(f),luminance(b))+.05)/(Math.min(luminance(f),luminance(b))+.05);const ratioEl=$('nexora-cv-contrast-ratio'),gradeEl=$('nexora-cv-contrast-grade'),detailEl=$('nexora-cv-contrast-detail'),preview=$('nexora-cv-contrast-preview');if($('nexora-cv-fg-label'))$('nexora-cv-fg-label').textContent=f.toUpperCase();if($('nexora-cv-bg-label'))$('nexora-cv-bg-label').textContent=b.toUpperCase();if(preview){preview.style.color=f;preview.style.backgroundColor=b;}if(ratioEl)ratioEl.textContent=ratio.toFixed(2)+':1';let grade,detail,color;if(ratio>=7){grade='AAA · Rất tốt';detail='Đạt WCAG AAA cho chữ thường và chữ lớn (theo tỷ lệ tương phản).';color='#6ee7b7';}else if(ratio>=4.5){grade='AA · Đạt';detail='Đạt WCAG AA cho chữ thường và chữ lớn.';color='#86efac';}else if(ratio>=3){grade='AA · Chữ lớn';detail='Đạt ngưỡng AA cho chữ lớn, chưa đạt ngưỡng AA cho chữ thường.';color='#fcd34d';}else{grade='Chưa đạt';detail='Độ tương phản thấp. Hãy đổi màu chữ hoặc nền để chữ dễ đọc hơn.';color='#fda4af';}if(gradeEl){gradeEl.textContent=grade;gradeEl.style.color=color;gradeEl.style.border='1px solid '+color+'55';gradeEl.style.background=color+'18';}if(detailEl)detailEl.textContent=detail;}
  window.nexoraColorVisionUpdateContrast=updateContrast;
  window.nexoraColorVisionContrastPreset=function(fg,bg){if($('nexora-cv-fg'))$('nexora-cv-fg').value=fg;if($('nexora-cv-bg'))$('nexora-cv-bg').value=bg;updateContrast();};
  window.nexoraColorVisionSwapContrast=function(){const fg=$('nexora-cv-fg'),bg=$('nexora-cv-bg');if(!fg||!bg)return;const old=fg.value;fg.value=bg.value;bg.value=old;updateContrast();};
})();
