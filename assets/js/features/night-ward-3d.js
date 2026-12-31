/* NEXORA Engine v2 — Night Ward 3D feature module.
 * The gameplay and its bundled offline renderer were moved together.
 * This module loads before the desktop runtime because the game registry refers to playHorror3D.
 */
(function(){
'use strict';
// ===== GAME 18: NIGHT WARD - HORROR SURVIVAL 3D MAP =====
    let horror3D = null;
    let selectedHorrorMap = 'hospital';
    function playHorror3D() {
      selectedHorrorMap = 'hospital';
      const host = document.getElementById('active-game-content');
      if (!host) return;
      host.innerHTML = `
        <style>
          #h3-wrap{position:relative;width:100%;height:100%;min-height:560px;background:#02050a;border:1px solid #334155;border-radius:18px;overflow:hidden;color:#e5e7eb;isolation:isolate}
          #h3-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;touch-action:none}
          #h3-hud{position:absolute;inset:0;pointer-events:none;font-family:Inter, sans-serif}
          .h3-panel{background:rgba(3,8,15,.84);border:1px solid rgba(148,163,184,.28);backdrop-filter:blur(8px);border-radius:12px;padding:9px 11px;box-shadow:0 8px 24px #0005}
          #h3-top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
          #h3-objective{font-size:11px;line-height:1.45;margin-top:4px;max-width:360px}
          #h3-status{min-width:190px}
          #h3-bottom{position:absolute;bottom:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:end;gap:8px}
          #h3-inventory{display:flex;gap:5px;flex-wrap:wrap;max-width:56%;max-height:86px;overflow:auto;pointer-events:auto}
          .h3-item{font-size:10px;border:1px solid #475569;background:#0f172acc;padding:5px 7px;border-radius:7px;color:#cbd5e1}
          .h3-item.active{border-color:#fbbf24;color:#fde68a;background:#422006aa}
          #h3-actions{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;pointer-events:auto}
          .h3-btn{pointer-events:auto;border:1px solid #475569;background:#172033;color:#e2e8f0;border-radius:9px;padding:7px 10px;font-size:11px;font-weight:800;cursor:pointer}
          .h3-btn:hover{background:#334155}
          .h3-btn:disabled{opacity:.4;cursor:not-allowed}
          #h3-map-select{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0 4px;text-align:left}
          #h3-map-select .h3-map-choice{min-height:42px;display:flex;align-items:center;justify-content:flex-start;gap:8px;padding:9px 10px;font-size:11px}
          #h3-map-select .h3-map-choice.active{border-color:#67e8f9;background:linear-gradient(145deg,#164e63,#123044);box-shadow:0 0 0 1px #67e8f955,0 0 20px #06b6d433}
          #h3-map-caption{font-size:10px;color:#9fb5c5;text-align:left;margin-top:4px}
          #h3-cross{position:absolute;left:50%;top:50%;width:8px;height:8px;border:1px solid #d1d5db;border-radius:50%;transform:translate(-50%,-50%);opacity:.8}
          #h3-prompt{position:absolute;left:50%;bottom:112px;transform:translateX(-50%);font-size:12px;color:#fff;text-shadow:0 2px 8px #000;background:#020617d9;border:1px solid #64748b;padding:7px 12px;border-radius:9px;opacity:0;transition:opacity .15s;white-space:nowrap;text-align:center}
          #h3-toast{position:absolute;top:25%;left:50%;transform:translateX(-50%);background:#111827ee;border:1px solid #64748b;padding:9px 14px;border-radius:10px;font-size:12px;opacity:0;transition:opacity .2s;max-width:88%;text-align:center;line-height:1.5;white-space:pre-line}
          #h3-radar-panel{position:absolute;right:12px;top:104px;width:158px;padding:8px;border-radius:12px;background:#020914df;border:1px solid #38bdf866;display:none}
          #h3-radar-panel b{display:block;font-size:9px;color:#67e8f9;letter-spacing:.12em;margin-bottom:5px}
          #h3-radar{display:block;width:140px;height:140px}
          #h3-thermal{position:absolute;left:50%;top:17%;transform:translateX(-50%);padding:6px 12px;border:1px solid #fb7185;background:#450a0acc;color:#fecdd3;font-size:10px;letter-spacing:.12em;border-radius:7px;display:none}
          #h3-help{position:absolute;left:50%;bottom:75px;transform:translateX(-50%);text-align:center;font-size:10px;color:#cbd5e1;background:#020617c9;padding:6px 11px;border-radius:9px;white-space:nowrap;max-width:95%;}
          #h3-modal{position:absolute;inset:0;background:#020617e8;display:flex;align-items:center;justify-content:center;padding:18px;z-index:5;overflow:auto}
          #h3-modal-card{max-width:590px;width:100%;background:#0f172a;border:1px solid #475569;border-radius:18px;padding:22px;text-align:center;box-shadow:0 25px 80px #000b}
          #h3-modal-card h2{font-size:25px;font-weight:900;color:#f87171;margin-bottom:8px;letter-spacing:.06em}
          #h3-modal-card p{font-size:12px;line-height:1.7;color:#cbd5e1}
          #h3-mobile{display:none;position:absolute;bottom:110px;left:10px;pointer-events:auto}
          #h3-mobile button{width:39px;height:39px;margin:2px;border-radius:9px;background:#0f172acc;border:1px solid #64748b;color:white;touch-action:none}
          .h3-bar{height:8px;background:#1e293b;border-radius:99px;overflow:hidden;width:158px;margin-top:4px}
          .h3-fill{height:100%;background:#22c55e;width:100%;transition:width .12s}
          @media(max-width:700px){#h3-wrap{min-height:520px}#h3-mobile{display:block}#h3-help{display:none}.h3-bar{width:95px}#h3-status{min-width:122px}#h3-inventory{max-width:47%}#h3-radar-panel{top:100px;right:7px;transform:scale(.82);transform-origin:top right}#h3-prompt{bottom:150px;font-size:10px;max-width:90%;white-space:normal}}
          #h3-wrap{background:radial-gradient(ellipse at 50% 55%,#142435 0%,#08111c 56%,#02060c 100%);border:1px solid rgba(94,177,202,.45);box-shadow:0 22px 70px rgba(0,0,0,.48),inset 0 0 55px rgba(58,124,151,.12)}
          #h3-canvas{filter:none;transform:translateZ(0)}
          #h3-wrap:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;background:linear-gradient(180deg,rgba(3,10,18,.18),transparent 22%,transparent 72%,rgba(1,5,10,.22));mix-blend-mode:normal}
          #h3-hud{z-index:2}
          .h3-panel{background:linear-gradient(145deg,rgba(8,20,31,.88),rgba(3,10,18,.78));border:1px solid rgba(111,188,204,.28);backdrop-filter:blur(13px);box-shadow:0 12px 30px rgba(0,0,0,.34),inset 0 1px 0 rgba(210,242,249,.06)}
          .h3-btn{border-color:rgba(119,186,204,.34);background:linear-gradient(145deg,#1a3546,#102331);box-shadow:inset 0 1px rgba(255,255,255,.07),0 5px 14px rgba(0,0,0,.18);transition:transform .18s,border-color .18s,background .18s}
          .h3-btn:hover{background:linear-gradient(145deg,#28536a,#17384b);border-color:rgba(125,224,239,.7);transform:translateY(-1px)}
          .h3-item{border-color:rgba(111,163,177,.32);background:rgba(8,22,34,.88)}
          .h3-item.active{border-color:#e6b55f;color:#ffe2a2;background:rgba(94,55,15,.7);box-shadow:0 0 16px rgba(230,181,95,.14)}
          #h3-cross{width:11px;height:11px;border-color:rgba(230,245,249,.9);box-shadow:0 0 12px rgba(127,211,227,.45)}
          #h3-prompt{background:rgba(5,17,27,.92);border-color:rgba(112,210,225,.5);box-shadow:0 8px 28px rgba(0,0,0,.4)}
          #h3-modal{background:radial-gradient(ellipse at 50% 35%,rgba(45,17,26,.72),rgba(2,7,14,.96));backdrop-filter:blur(8px)}
          #h3-modal-card{background:linear-gradient(150deg,rgba(20,33,47,.97),rgba(6,13,23,.98));border-color:rgba(226,111,113,.42);box-shadow:0 28px 100px rgba(0,0,0,.72),inset 0 1px rgba(255,255,255,.06)}
          #h3-modal-card h2{color:#fca5a5;text-shadow:0 0 22px rgba(248,113,113,.3)}
          #h3-radar-panel{background:linear-gradient(145deg,rgba(4,21,32,.94),rgba(3,11,21,.9));border-color:rgba(56,189,248,.44);box-shadow:0 12px 34px rgba(0,0,0,.45),0 0 22px rgba(14,165,233,.08)}
          .h3-bar{background:#182b36;border:1px solid rgba(148,190,202,.15)}
          @media(prefers-reduced-motion:reduce){#h3-wrap:after,.h3-btn{transition:none!important}}

        </style>
        <div id="h3-wrap">
          <canvas id="h3-canvas" tabindex="0" aria-label="Bản đồ game kinh dị 3D Night Ward"></canvas>
          <div id="h3-hud">
            <div id="h3-top">
              <div class="h3-panel"><b style="color:#fca5a5;letter-spacing:.08em">NIGHT WARD · 5 KHU VỰC · MỤC TIÊU 60 FPS · TỰ ĐỘNG TỐI ƯU</b><div id="h3-objective">Tìm 3 cầu chì, giải câu đố cầu dao và mở cổng thoát hiểm.</div><div style="font-size:9px;color:#94a3b8;margin-top:4px">Khu vực: <b id="h3-zone" style="color:#bae6fd">Sảnh chính</b></div></div>
              <div class="h3-panel" id="h3-status"><div style="font-size:10px">THỂ LỰC <b id="h3-stamina-num" style="color:#86efac">12.0 / 12s</b></div><div class="h3-bar"><div id="h3-stamina" class="h3-fill"></div></div><div style="font-size:10px;margin-top:6px">Pin đèn: <b id="h3-battery">100%</b> · Cầu chì: <b id="h3-fuses">0/3</b></div><div style="font-size:9px;color:#94a3b8;margin-top:4px">Cầu dao: <b id="h3-breakers">0/3</b> · Nước: <b id="h3-water">0</b></div><div style="font-size:9px;color:#7dd3fc;margin-top:4px">FPS: <b id="h3-fps">—</b> / 60 · Đồ họa tự thích ứng</div></div>
            </div>
            <div id="h3-cross"></div><div id="h3-toast"></div><div id="h3-prompt"></div><div id="h3-thermal">CAMERA NHIỆT · PHÁT HIỆN CHUYỂN ĐỘNG</div>
            <div id="h3-radar-panel"><b>RADAR · QUÉT KHU VỰC</b><canvas id="h3-radar" width="140" height="140"></canvas></div>
            <div id="h3-help">W/A/S/D di chuyển · Chuột trái/phải nhìn cùng chiều · ←/→ xoay · Ctrl ngồi · Space nhảy · Z chạy nhanh (giữ) · Shift khóa/nhả · E tương tác · F đèn pin · Q đổi đồ</div>
            <div id="h3-mobile">
              <div style="text-align:center"><button data-move="w">▲</button></div>
              <div><button data-move="a">◀</button><button data-move="s">▼</button><button data-move="d">▶</button></div>
            </div>
            <div id="h3-bottom">
              <div class="h3-panel" id="h3-inventory"><span class="h3-item">🎒 Đang tải túi đồ...</span></div>
              <div class="h3-panel" id="h3-actions">
                <button class="h3-btn" id="h3-use">Dùng đồ (F)</button><button class="h3-btn" id="h3-map">Radar</button><button class="h3-btn" id="h3-lock" title="Khóa chuột để nhìn xung quanh">Khóa chuột (Shift)</button><button class="h3-btn" id="h3-pause">Tạm dừng</button>
              </div>
            </div>
          </div>
          <div id="h3-modal"><div id="h3-modal-card"><h2>SẢNH CHỌN BẢN ĐỒ · NIGHT WARD</h2><p>Bạn tỉnh dậy trong một bệnh viện bỏ hoang rộng lớn. Hãy khám phá <b>các phòng bệnh, kho vật tư, phòng hồ sơ, phòng thí nghiệm và phòng máy</b>. Tìm 3 cầu chì, đọc sách ghi chú, bật 3 cầu dao theo đúng thứ tự rồi nhập mật mã để mở cổng.<br><br><b>Vật phẩm:</b> đèn pin, sách ghi chú, đèn quay tay, đèn lồng. Các rương có thể chứa pin, nước, máy quét từ trường, camera nhiệt, radar và cầu chì.<br><br><b>Điều khiển:</b> W/A/S/D di chuyển · ←/→ xoay trái/phải · Ctrl ngồi · Space nhảy · Giữ Z để chạy nhanh (tối đa 12 giây) · Shift khóa/nhả chuột để nhìn 360° · E mở rương/trốn/tương tác · F dùng vật phẩm hoặc đèn pin · Q đổi dụng cụ · I thả chuột.<br><br>Đi chậm hoặc đứng yên để hồi thể lực. Uống nước để hồi nhanh. Trốn trong tủ hoặc dưới giường khi nghe tiếng bước chân.</p><div style="font-size:11px;font-weight:900;letter-spacing:.12em;color:#a5f3fc;text-align:left;margin-top:13px">CHỌN BẢN ĐỒ / KHU VỰC BẮT ĐẦU</div><div id="h3-map-select">
              <button type="button" class="h3-btn h3-map-choice active" data-h3-map="hospital">🏥 Sảnh bệnh viện</button>
              <button type="button" class="h3-btn h3-map-choice" data-h3-map="research">🧬 Khu nghiên cứu</button>
              <button type="button" class="h3-btn h3-map-choice" data-h3-map="metro">🚇 Ga tàu điện</button>
              <button type="button" class="h3-btn h3-map-choice" data-h3-map="basement">🗄️ Tầng hầm lưu trữ</button>
              <button type="button" class="h3-btn h3-map-choice" data-h3-map="upper" style="grid-column:1/-1">🏢 Tầng 2 · Lầu quan sát</button>
            </div><div id="h3-map-caption">Sảnh bệnh viện · Khu vực trung tâm, nối tới các cánh phòng và lối xuống tầng hầm.</div><button id="h3-start" class="h3-btn" style="font-size:14px;padding:12px 24px;background:#7f1d1d;margin-top:12px">VÀO GAME TỪ SẢNH</button></div></div>
        </div>`;

      // Defer engine setup one frame so the game panel has a measurable size.
      // Always prefer PTOS's bundled offline renderer; no network library is required.
      requestAnimationFrame(() => {
        try {
          if (typeof initOfflineThreeEngine === 'function') initOfflineThreeEngine();
          if (!window.THREE) throw new Error('Bộ dựng 3D ngoại tuyến chưa sẵn sàng.');
          horror3DInit();
          if (!horror3D) throw new Error('Không tạo được vòng lặp game. Hãy đóng game rồi thử lại.');
        } catch(error) { showHorror3DInitError(error); }
      });
    }

    function showHorror3DInitError(error){
      console.error('PTOS Game 18 không thể khởi tạo:',error);
      const card=document.getElementById('h3-modal-card');
      if(!card)return;
      card.innerHTML='<h2>CHƯA KHỞI TẠO ĐƯỢC GAME</h2><p>Game gặp lỗi khi dựng màn chơi 3D. Hãy đóng Game 18 rồi mở lại. Chi tiết lỗi đã được ghi trong Console.</p><button id="h3-init-retry" class="h3-btn" style="font-size:14px;padding:11px 22px;margin-top:12px">THỬ KHỞI ĐỘNG LẠI</button>';
      const retry=document.getElementById('h3-init-retry');
      if(retry)retry.onclick=()=>playHorror3D();
    }

    function horror3DInit(){
      if(horror3D&&horror3D.dispose)horror3D.dispose();
      const canvas=document.getElementById('h3-canvas');if(!canvas||!window.THREE)return;
      const T=THREE,scene=new T.Scene();scene.background=new T.Color(0x03060a);scene.fog=new T.FogExp2(0x03060a,.0082);
      const camera=new T.PerspectiveCamera(66,1,.1,300);camera.position.set(0,1.68,12);
      const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:"high-performance",depth:true,stencil:false,preserveDrawingBuffer:false});renderer.setPerformanceLevel(renderer.gl?2:0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,renderer.gl?.70:.46));renderer.shadowMap.enabled=false;
      if(renderer.info)renderer.info.autoReset=true;
      if('outputColorSpace' in renderer&&T.SRGBColorSpace)renderer.outputColorSpace=T.SRGBColorSpace;
      const hemi=new T.HemisphereLight(0x91a9c1,0x090b10,.34);scene.add(hemi);
      const ambient=new T.AmbientLight(0x1b2636,.28);scene.add(ambient);
      const flashlight=new T.SpotLight(0xdcecff,2.45,29,Math.PI/7,.42,1.25);flashlight.castShadow=false;scene.add(flashlight);scene.add(flashlight.target);
      const lanternLight=new T.PointLight(0xffc477,0,11,2);scene.add(lanternLight);

      const player={x:0,z:12,yaw:0,pitch:0,jumpY:0,jumpVelocity:0,floorY:0,crouched:false,stamina:12,battery:100,hidden:false,hiddenReturn:null,run:false,keys:{},inventory:['Đèn pin','Sách ghi chú','Đèn quay tay','Đèn lồng'],selected:0,water:0,batteryPacks:0,fuses:0,breakers:0,hasScanner:false,hasCamera:false,hasRadar:false,lantern:false,flash:true,scannerUntil:0,cameraUntil:0,notesRead:0,gateOpened:false,won:false,dead:false,paused:true,lastTime:0,zone:'Sảnh chính',noise:0};
      const mapSpawns={hospital:{x:0,z:12,yaw:0},research:{x:-95,z:-34,yaw:0},metro:{x:78,z:-34,yaw:Math.PI},basement:{x:0,z:-130,yaw:0},upper:{x:-65,z:-35,yaw:Math.PI}};
      const initialSpawn=mapSpawns[selectedHorrorMap]||mapSpawns.hospital;player.x=initialSpawn.x;player.z=initialSpawn.z;player.yaw=initialSpawn.yaw;
      // Điều khiển nhìn: chuột sang trái -> nhìn trái; chuột sang phải -> nhìn phải. Độ nhạy thấp và nội suy nhẹ để giảm chóng mặt.
      let lookTargetYaw=player.yaw,lookTargetPitch=player.pitch;const LOOK_SENSITIVITY=.0010,LOOK_SMOOTHING=13.5;
      const mats={
        wall:new T.MeshStandardMaterial({color:0x303842,roughness:.96}),wallDark:new T.MeshStandardMaterial({color:0x1a222b,roughness:.98}),floor:new T.MeshStandardMaterial({color:0x24282b,roughness:1}),tile:new T.MeshStandardMaterial({color:0x33383a,roughness:1}),dark:new T.MeshStandardMaterial({color:0x080b10}),metal:new T.MeshStandardMaterial({color:0x5b6874,metalness:.62,roughness:.58}),metalDark:new T.MeshStandardMaterial({color:0x252e38,metalness:.55,roughness:.72}),wood:new T.MeshStandardMaterial({color:0x49352b,roughness:.94}),woodLight:new T.MeshStandardMaterial({color:0x72513b,roughness:.92}),mattress:new T.MeshStandardMaterial({color:0x9a978a,roughness:1}),paper:new T.MeshStandardMaterial({color:0xb8ad8d,roughness:1}),glass:new T.MeshStandardMaterial({color:0x7696a8,transparent:true,opacity:.22,roughness:.15}),red:new T.MeshStandardMaterial({color:0x571b22,emissive:0x260308}),glow:new T.MeshStandardMaterial({color:0x641923,emissive:0x8a101c}),switchOff:new T.MeshStandardMaterial({color:0x5b3d13,emissive:0x281604}),switchOn:new T.MeshStandardMaterial({color:0x16804b,emissive:0x0b6b38}),green:new T.MeshStandardMaterial({color:0x34d399,emissive:0x16804b})
      };
      const colliders=[],wallColliders=[],interactables=[],roomLights=[],chestTargets=[];
      function box(x,y,z,w,h,d,mat,collide=true,wall=false){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);if(collide){const c={x,z,hw:w/2,hd:d/2,minY:y-h/2,maxY:y+h/2};colliders.push(c);if(wall)wallColliders.push(c);}return mesh;}
      function wall(x,z,w,d,h=4.25){return box(x,h/2,z,w,h,d,mats.wall,true,true);}
      function verticalWall(x,zA,zB,doors=[],thick=.62){
        const lo=Math.min(zA,zB),hi=Math.max(zA,zB);let cursor=lo;
        doors.slice().sort((a,b)=>a.center-b.center).forEach(g=>{const start=g.center-g.width/2,end=g.center+g.width/2;if(start>cursor)wall(x,(cursor+start)/2,thick,start-cursor);cursor=Math.max(cursor,end);});
        if(cursor<hi)wall(x,(cursor+hi)/2,thick,hi-cursor);
      }
      function horizontalWall(z,xA,xB,doors=[],thick=.62){
        const lo=Math.min(xA,xB),hi=Math.max(xA,xB);let cursor=lo;
        doors.slice().sort((a,b)=>a.center-b.center).forEach(g=>{const start=g.center-g.width/2,end=g.center+g.width/2;if(start>cursor)wall((cursor+start)/2,z,start-cursor,thick);cursor=Math.max(cursor,end);});
        if(cursor<hi)wall((cursor+hi)/2,z,hi-cursor,thick);
      }
      function sign(x,y,z,text,rot=0){
        const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#101923';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#718096';ctx.lineWidth=5;ctx.strokeRect(5,5,502,118);ctx.fillStyle='#dbeafe';ctx.font='bold 36px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,66,470);const tex=new T.CanvasTexture(c);tex.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(4.2,1.05),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rot;scene.add(m);return m;
      }
      function pointLamp(x,z,color=0x91aec6,intensity=.52,range=15){let l=null;if(roomLights.length<7){l=new T.PointLight(color,intensity,Math.min(range,13),2);l.position.set(x,3.55,z);scene.add(l);roomLights.push({light:l,base:intensity});}box(x,4.14,z,1.6,.12,.45,new T.MeshStandardMaterial({color:0x303842,emissive:color,emissiveIntensity:.2}),false);return l;}

      // Bản đồ rộng: sảnh trung tâm và 8 khu phòng nối bằng các cửa thông.
      box(0,-.22,-39,100,.42,118,mats.floor,false);
      const grid=new T.GridHelper(112,56,0x303945,0x202832);grid.position.set(0,.012,-39);scene.add(grid);
      horizontalWall(17,-49,49,[],.8);verticalWall(-49,17,-98,[{center:-34,width:9}],.8);verticalWall(49,17,-98,[{center:-34,width:9}],.8);horizontalWall(-98,-49,49,[{center:0,width:9}],.8);
      // Ba cánh bản đồ nối trực tiếp với bệnh viện: khu nghiên cứu phía tây, ga tàu phía đông và tầng hầm phía nam.
      box(-80,-.22,-35,62,.42,72,mats.floor,false);box(80,-.22,-35,62,.42,72,mats.floor,false);box(0,-.22,-132,100,.42,68,mats.floor,false);
      const westGrid=new T.GridHelper(72,36,0x253c48,0x172934);westGrid.position.set(-80,.012,-35);scene.add(westGrid);
      const eastGrid=new T.GridHelper(72,36,0x263b49,0x172733);eastGrid.position.set(80,.012,-35);scene.add(eastGrid);
      const basementGrid=new T.GridHelper(100,50,0x3a3038,0x211c25);basementGrid.position.set(0,.012,-132);scene.add(basementGrid);
      // Vỏ ngoài của các khu mở rộng; cửa nối nằm trên vách ranh giới với khu bệnh viện.
      verticalWall(-111,1,-71,[],.8);horizontalWall(1,-111,-49,[],.8);horizontalWall(-71,-111,-49,[],.8);
      verticalWall(111,1,-71,[],.8);horizontalWall(1,49,111,[],.8);horizontalWall(-71,49,111,[],.8);
      verticalWall(-49,-98,-166,[],.8);verticalWall(49,-98,-166,[],.8);horizontalWall(-166,-49,49,[{center:0,width:8}],.8);
      // Hai vách dọc tạo hành lang giữa; mỗi cửa mở vào một cánh phòng.
      const doorZ=[-7,-34,-60,-84];verticalWall(-7,16,-97,doorZ.map(center=>({center,width:5.3})));verticalWall(7,16,-97,doorZ.map(center=>({center,width:5.3})));
      // Vách chia phòng bên trái và phải, để cửa nối giữa từng cụm phòng.
      [-22,-48,-74].forEach(z=>{horizontalWall(z,-48,-7,[{center:-28,width:5.2}]);horizontalWall(z,7,48,[{center:28,width:5.2}]);});
      // Các tường ngắn tạo hốc phụ, nhà vệ sinh và buồng dụng cụ trong từng phòng.
      [[-42,-12,0,8],[-14,-12,0,7],[42,-12,0,8],[14,-12,0,7],[-42,-38,0,8],[42,-38,0,8],[-42,-64,0,8],[42,-64,0,8],[-42,-88,0,7],[42,-88,0,7]].forEach(a=>wall(a[0],a[1],.42,a[3]));
      // Khung cửa và cánh cửa hé mở giúp nhận biết lối đi giữa các khu.
      function openDoorX(x,z,angle=.22){const hinge=new T.Group();hinge.position.set(x,0,z);const leaf=new T.Mesh(new T.BoxGeometry(.15,3.45,2.1),mats.woodLight);leaf.position.set(0,1.72,1.0);leaf.rotation.y=angle;leaf.castShadow=true;hinge.add(leaf);scene.add(hinge);box(x,3.6,z, .28,.28,2.8,mats.metal,false);}
      [-7,-34,-60,-84].forEach(z=>{openDoorX(-7.2,z,.7);openDoorX(7.2,z,-.7);});
      [-22,-48,-74].forEach(z=>{const d1=box(-28,1.72,z,2.0,3.44,.14,mats.woodLight,false);d1.rotation.y=.75;const d2=box(28,1.72,z,2.0,3.44,.14,mats.woodLight,false);d2.rotation.y=-.75;});

      // Vật trang trí trong bệnh viện: quầy, tủ, giường, kệ, xe đẩy, ống dẫn và dấu vết.
      function bed(x,z){
        box(x,.42,z,2.65,.42,1.22,mats.metal,true);box(x,.68,z,2.52,.2,1.12,mats.mattress,false);box(x,.82,z-.35,.72,.16,.48,mats.paper,false);box(x,1.13,z+.49,2.65,1.0,.12,mats.metal,false);box(x,.92,z-.56,2.3,.06,.07,mats.wood,false);
        interactables.push({x:x,z:z+1.55,r:2.6,type:'bedhide',label:'Gầm giường',enterX:x,enterZ:z+.35,hideY:.58});
      }
      function wardrobe(x,z){
        const body=box(x,1.38,z,1.55,2.76,.9,mats.wood,true);box(x-.36,1.38,z-.47,.72,2.55,.08,mats.woodLight,false);box(x+.36,1.38,z-.47,.72,2.55,.08,mats.woodLight,false);box(x,1.38,z-.53,.05,2.5,.04,mats.metal,false);[-.18,.18].forEach(dx=>box(x+dx,1.42,z-.6,.045,.25,.04,mats.metal,false));
        interactables.push({x,z:z+1.2,r:2.45,type:'hide',mesh:body,label:'Tủ quần áo',enterX:x,enterZ:z+.12,hideY:1.0});
      }
      function chest(x,z,loot){
        const group=new T.Group();const base=new T.Mesh(new T.BoxGeometry(1.42,.78,1.05),mats.wood);base.position.set(x,.48,z);base.castShadow=true;base.receiveShadow=true;group.add(base);
        const lid=new T.Mesh(new T.BoxGeometry(1.48,.18,1.1),mats.woodLight);lid.position.set(x,.96,z-.02);lid.castShadow=true;group.add(lid);
        const clasp=new T.Mesh(new T.BoxGeometry(.2,.24,.08),mats.metal);clasp.position.set(x,.72,z-.56);group.add(clasp);scene.add(group);colliders.push({x,z,hw:.76,hd:.58});
        const itemList=loot.slice();const obj={x,z:z+1.35,r:2.55,type:'chest',mesh:group,lid,loot:itemList,opened:false,label:'Rương tiếp tế'};interactables.push(obj);chestTargets.push(obj);
        const glow=new T.PointLight(0xb45309,.18,4);glow.position.set(x,.85,z-.8);scene.add(glow);obj.glow=glow;return obj;
      }
      function shelf(x,z){box(x,1.2,z,2.3,2.4,.55,mats.wood,true);[-.6,0,.6].forEach(y=>box(x, y+1.0,z-.32,2.2,.08,.5,mats.metal,false));for(let i=0;i<5;i++)box(x-0.8+i*.38,1.55,z-.37,.22,.72,.25,i%2?mats.paper:mats.red,false);}
      function trolley(x,z){box(x,.55,z,1.35,.16,.7,mats.metal,true);box(x,.96,z,1.3,.12,.65,mats.paper,false);[[-.5,-.25],[.5,-.25],[-.5,.25],[.5,.25]].forEach(p=>{const wheel=new T.Mesh(new T.CylinderGeometry(.12,.12,.09,10),mats.dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x+p[0],.18,z+p[1]);scene.add(wheel);});}
      function desk(x,z){box(x,.9,z,2.5,.16,1.1,mats.wood,true);[-1,1].forEach(dx=>[-.4,.4].forEach(dz=>box(x+dx,.45,z+dz,.12,.9,.12,mats.metal,true)));}
      function machine(x,z){box(x,1.2,z,1.8,2.4,1.1,mats.metalDark,true);box(x,.9,z-.58,1.2,.55,.06,mats.glow,false);[-.48,0,.48].forEach(dx=>{const g=new T.Mesh(new T.SphereGeometry(.1,10,8),mats.green);g.position.set(x+dx,1.75,z-.58);scene.add(g);});}
      function pipeRun(x,z,length,axis='z'){const g=new T.CylinderGeometry(.09,.09,length,8);const p=new T.Mesh(g,mats.metalDark);p.position.set(x,3.85,z);if(axis==='z')p.rotation.x=Math.PI/2;else if(axis==='x')p.rotation.z=Math.PI/2;scene.add(p);}

      const annexCeilingMat=new T.MeshStandardMaterial({color:0x151d27,roughness:1,side:T.DoubleSide});

      // SẢNH CHÍNH: quầy tiếp tân, cột đá, ghế chờ và cụm đèn trần.
      box(0,.58,2.4,4.8,1.16,1.25,mats.wood,true);box(0,1.22,1.76,4.5,.12,.12,mats.metal,false);
      box(-1.15,1.36,1.68,.72,.46,.08,mats.metalDark,false);box(1.15,1.36,1.68,.72,.46,.08,mats.metalDark,false);
      [-5.9,5.9].forEach(x=>[13,-1].forEach(z=>{box(x,2.1,z,.72,4.2,.72,mats.metalDark,false);box(x,4.18,z,1.05,.18,1.05,mats.metal,false);}));
      [-3.9,3.9].forEach(x=>{box(x,.48,-3.7,2.2,.82,.9,mats.wood,true);box(x,.91,-3.7,2.05,.12,.82,mats.mattress,false);});
      box(0,4.08,8,3.7,.16,.8,mats.metalDark,false);[-1.2,0,1.2].forEach(x=>{const lamp=new T.PointLight(0xe4c78e,.48,10,2);lamp.position.set(x,3.65,8);scene.add(lamp);roomLights.push({light:lamp,base:.48,phase:Math.random()*8});});
      sign(0,3.25,15,'SẢNH CHÍNH · TIẾP TÂN',0);

      // KHU NGHIÊN CỨU (phía tây): phòng thí nghiệm, buồng kính và kho mẫu.
      box(-80,9.15,-35,62,.28,72,annexCeilingMat,false);
      [-103,-88,-73,-58].forEach(x=>[-18,-47].forEach(z=>box(x,2.05,z,.55,4.1,.55,mats.metalDark,false)));
      [-96,-65].forEach(x=>{box(x,1.1,-29,5.2,2.2,1.8,mats.metalDark,true);box(x,1.45,-29.96,4.45,.62,.08,mats.glow,false);[-1.5,0,1.5].forEach(dx=>{const orb=new T.Mesh(new T.SphereGeometry(.18,12,10),mats.green);orb.position.set(x+dx,2.05,-30);scene.add(orb);});});
      [-93,-69].forEach(x=>{const tank=box(x,1.75,-51,2.5,3.5,2.3,mats.glass,true);box(x,3.55,-51,2.65,.18,2.45,mats.metal,false);const glow=new T.PointLight(0x4dd9c6,.52,8);glow.position.set(x,2,-51);scene.add(glow);});
      shelf(-101,-58);machine(-61,-56);chest(-101,-42,['Pin','Cầu chì','Máy quét từ trường']);
      sign(-80,3.1,-4,'KHỐI NGHIÊN CỨU',0);pointLamp(-80,-13,0x57b6c8,.5,22);pointLamp(-80,-46,0x4ed7b0,.38,18);

      // GA TÀU ĐIỆN NGẦM (phía đông): sân ga, đường ray, cột đèn và toa tàu bỏ hoang.
      box(80,4.55,-35,62,.28,72,annexCeilingMat,false);
      [-102,-86,-70,-54].forEach(x=>[-12,-58].forEach(z=>box(x,2.0,z,.65,4,.65,mats.metalDark,false)));
      box(83,1.55,-54,38,3.1,5.8,mats.metalDark,true);box(83,3.12,-54,36,.18,5.5,mats.metal,false);
      for(let i=0;i<7;i++){const x=68+i*5;box(x,1.45,-50.98,3.2,1.35,.1,mats.glass,false);box(x,1.0,-57.05,3.0,.12,.12,mats.metal,false);}
      box(80,.12,-63,54,.16,.5,mats.metal,true);box(80,.12,-65,54,.16,.5,mats.metal,true);
      for(let x=55;x<=105;x+=5)box(x,.08,-64,.22,.16,4.5,mats.metal,false);
      [-99,-61].forEach(x=>{box(x,1.15,-22,3.8,2.3,1.2,mats.metalDark,true);box(x,2.36,-22,3.7,.12,1.15,mats.metal,false);});
      chest(101,-31,['Pin','Nước','Camera nhiệt']);sign(80,3.1,-4,'GA TÀU ĐIỆN · SÂN GA B',0);pointLamp(80,-15,0x7bc8dc,.62,24);pointLamp(80,-45,0xefa86b,.45,20);

      // TẦNG HẦM LƯU TRỮ (phía nam): kệ hồ sơ, đường ống và phòng máy dự phòng.
      box(0,4.55,-132,100,.28,68,annexCeilingMat,false);
      [-34,-24,24,34].forEach(x=>[-113,-132,-151].forEach(z=>shelf(x,z)));
      [-12,12].forEach(x=>{pipeRun(x,-132,58,'z');box(x,1.35,-143,2.7,2.7,2.0,mats.metalDark,true);});
      machine(-5,-148);chest(0,-154,['Cầu chì','Pin','Nước']);
      sign(0,3.1,-103,'TẦNG HẦM · KHO LƯU TRỮ',0);pointLamp(-25,-122,0x9a607d,.42,20);pointLamp(25,-145,0xb97846,.48,20);
      // Cửa thông cuối tầng hầm dẫn tới sân kỹ thuật ngoài trời.
      box(-7,.9,-162,1,.16,1,mats.metal,false);box(7,.9,-162,1,.16,1,mats.metal,false);

      // LẦU 2 trong khối nghiên cứu: cầu thang 12 bậc, hành lang trên cao và ban công quan sát.
      box(-66.5,4.08,-35.5,31,.28,57,mats.tile,false);
      for(let i=0;i<12;i++){const x=-103.1+i*1.85,top=(i+1)*(4.22/12);box(x,top-.12,-15,1.9,.24,5.25,mats.metalDark,false);box(x,top+.01,-17.5,1.9,.06,.12,mats.metal,false);}
      const stairAngle=Math.atan2(4.22,22.2);[-17.9,-12.1].forEach(z=>{const rail=box(-92,2.15,z,22.5,.13,.13,mats.metal,false);rail.rotation.z=stairAngle;for(let i=0;i<7;i++){const x=-101+i*3.1,y=(x+104.2)/22.2*4.22+1.1;box(x,y,z,.12,2.1,.12,mats.metal,false);}});
      [-62,-41].forEach(z=>box(-66.5,6.22,z,30,.16,.3,mats.metalDark,false));
      [-79,-54].forEach(x=>box(x,6.15,-35, .3,3.9,56,mats.wallDark,false));
      [-75,-60].forEach(x=>{const l=new T.PointLight(0x8cd9e9,.42,18);l.position.set(x,8.3,-35);scene.add(l);roomLights.push({light:l,base:.42,phase:Math.random()*8});});
      box(-61,4.65,-34,3.2,.72,1.1,mats.wood,false);box(-61,5.15,-34,.18,.28,.18,mats.green,false);
      sign(-66,7.2,-8,'LẦU 2 · PHÒNG QUAN SÁT',0);

      // Phòng bệnh A và văn phòng trực B.
      bed(-36,-7);bed(36,-7);wardrobe(-15,-8);wardrobe(15,-8);trolley(-27,-14);desk(28,-9);shelf(40,-5);chest(-39,-15,['Pin','Máy quét từ trường','Cầu chì']);chest(39,-15,['Nước','Camera nhiệt']);
      sign(-8.0,3.25,-4,'KHU BỆNH A',Math.PI/2);sign(8.0,3.25,-4,'PHÒNG TRỰC',-Math.PI/2);
      // Kho vật tư và phòng y tế.
      shelf(-39,-29);shelf(-15,-30);bed(35,-30);wardrobe(16,-35);chest(-39,-43,['Pin','Radar','Cầu chì']);chest(39,-43,['Nước','Đèn lồng','Pin']);trolley(27,-39);
      sign(-8.0,3.25,-31,'KHO VẬT TƯ',Math.PI/2);sign(8.0,3.25,-31,'PHÒNG Y TẾ',-Math.PI/2);
      // Phòng hồ sơ và phòng thí nghiệm.
      shelf(-39,-55);shelf(-15,-57);desk(-28,-63);machine(28,-56);shelf(40,-63);wardrobe(-15,-66);bed(36,-66);chest(-39,-69,['Cầu chì','Nước','Sách ghi chú']);chest(39,-69,['Máy quét từ trường','Pin']);
      sign(-8.0,3.25,-57,'PHÒNG HỒ SƠ',Math.PI/2);sign(8.0,3.25,-57,'PHÒNG THÍ NGHIỆM',-Math.PI/2);
      // Khu nhà xác và phòng máy phát điện.
      bed(-36,-82);bed(36,-82);wardrobe(-15,-84);shelf(40,-84);machine(25,-82);trolley(-27,-88);chest(-39,-91,['Cầu chì','Nước','Pin']);chest(39,-91,['Camera nhiệt','Radar']);
      sign(-8.0,3.25,-82,'KHU LƯU TRỮ',Math.PI/2);sign(8.0,3.25,-82,'PHÒNG MÁY',-Math.PI/2);
      // Hành lang trung tâm có ghế chờ, đèn khẩn cấp và vệt sơn cũ.
      for(let z=8;z>-91;z-=13){box(-2.6,.34,z,1.0,.65,1.7,mats.metal,true);box(2.6,.34,z-3,1.0,.65,1.7,mats.metal,true);}
      [-1,1].forEach(side=>{for(let z=12;z>-90;z-=18){box(side*6.2,3.9,z,.12,.14,2.2,mats.red,false);}});
      for(let i=0;i<35;i++){const x=(Math.random()-.5)*90,z=13-Math.random()*105;const debris=box(x,.025,z,.15+Math.random()*.45,.05,.15+Math.random()*.35,i%4===0?mats.red:mats.dark,false);debris.rotation.y=Math.random()*Math.PI;}
      // Đèn phòng và đèn hành lang. Một số đèn sẽ chập chờn khi chơi.
      [[0,9,0x7894b0,.65],[-26,-8,0x8ba1b6,.38],[26,-8,0x8ba1b6,.36],[-27,-34,0x7c94aa,.32],[27,-34,0x7c94aa,.32],[-27,-61,0x7890a7,.28],[27,-61,0x7890a7,.24],[-26,-85,0x9b3544,.38],[26,-85,0xb45309,.35],[0,-48,0x8ca0b4,.48],[0,-79,0xb45309,.42]].forEach(p=>pointLamp(p[0],p[1],p[2],p[3],18));
      pipeRun(-5.2,-27,70,'z');pipeRun(5.2,-27,70,'z');
      // Mảng trần thấp giữ cảm giác bệnh viện kín và làm hành lang tối hơn.
      const ceilingMat=new T.MeshStandardMaterial({color:0x171d25,roughness:1,side:T.DoubleSide});
      box(0,4.55,-40,14,.28,114,ceilingMat,false);
      [-28,28].forEach(x=>[-2.5,-35,-61,-86].forEach(z=>box(x,4.55,z,40,.28,z===-2.5?37:24,ceilingMat,false)));
      // Dầm trần và vài tấm trần hỏng tạo chiều sâu cho các căn phòng.
      [-5.2,5.2].forEach(x=>{for(let z=12;z>-92;z-=18)box(x,4.24,z,.22,.22,5.5,mats.metalDark,false);});

      // Ghi chú rải trong các phòng cho manh mối câu đố.
      function note(x,z,text,title='Trang hồ sơ'){const m=box(x,.82,z,.48,.035,.68,mats.paper,false);interactables.push({x,z,r:2.3,type:'note',mesh:m,label:title,note:text,read:false});}
      note(-25,-18,'MẬT MÃ CỔNG: 5 - 2 - 8. Không ghi mã lên bảng điều khiển trước khi lắp đủ cầu chì.','Sổ trực đêm');
      note(26,-46,'CẦU DAO PHÒNG MÁY: bật theo thứ tự II → I → III. Nếu sai, hệ thống sẽ tự đặt lại.','Hướng dẫn điện');
      note(-25,-65,'Khi nghe tiếng kéo lê, tắt đèn pin và nấp vào tủ hoặc dưới giường. Thực thể phản ứng với ánh sáng và tiếng chạy.','Ghi chú cảnh báo');
      note(25,-88,'BẢO TRÌ: ba cầu chì nằm trong các rương ở các khu khác nhau. Dùng radar để dò thực thể, không phải để mở cửa.','Tài liệu bảo trì');

      // Bảng cầu dao có ba công tắc độc lập.
      box(0,1.35,-78,7.2,2.7,.55,mats.metalDark,true);box(0,1.55,-78.32,6.5,1.55,.08,mats.dark,false);
      const breakerSequence=[2,1,3];
      const breakerMeshes=[];
      [1,2,3].forEach((n,i)=>{const x=(i-1)*2.3;const sw=box(x,1.5,-78.43,.52,.7,.22,mats.switchOff,false);const lamp=new T.Mesh(new T.SphereGeometry(.12,10,8),mats.glow);lamp.position.set(x,2.15,-78.42);scene.add(lamp);breakerMeshes.push({sw,lamp});interactables.push({x,z:-76.3,r:1.5,type:'breaker',number:n,mesh:sw,label:'Cầu dao số '+n});});
      const terminal=box(0,1.35,-86,2.0,2.7,.55,mats.metal,true);box(0,1.72,-86.32,1.35,.85,.08,mats.glow,false);interactables.push({x:0,z:-83.6,r:3.2,type:'terminal',mesh:terminal,label:'Bảng điều khiển mật mã'});
      const gate=box(0,2,-94.0,8.6,4.0,.7,mats.glow,true);const gateText=sign(0,3.55,-93.55,'CỔNG THOÁT HIỂM',0);interactables.push({x:0,z:-91.1,r:4.5,type:'gate',mesh:gate,label:'Cổng thoát hiểm'});

      // Quái vật hình người cao lớn, mắt đỏ; chuyển động và truy đuổi trong hành lang.
      const monster=new T.Group();const monsterMat=new T.MeshStandardMaterial({color:0x07090d,roughness:1});
      const body=new T.Mesh(new T.CylinderGeometry(.48,.67,1.85,10),monsterMat);body.position.y=1.18;monster.add(body);
      const hump=new T.Mesh(new T.SphereGeometry(.56,10,8),monsterMat);hump.position.set(0,1.75,.03);hump.scale.set(1.1,.8,.8);monster.add(hump);
      const head=new T.Mesh(new T.SphereGeometry(.43,12,10),new T.MeshStandardMaterial({color:0x1b1016,roughness:1}));head.position.set(0,2.28,-.08);monster.add(head);
      const eyeMat=new T.MeshBasicMaterial({color:0xff1838});[-.16,.16].forEach(x=>{const e=new T.Mesh(new T.SphereGeometry(.065,8,8),eyeMat);e.position.set(x,2.32,-.47);monster.add(e);});
      [-.42,.42].forEach(x=>{const arm=new T.Mesh(new T.CylinderGeometry(.12,.18,1.35,8),monsterMat);arm.position.set(x,.95,-.06);arm.rotation.z=x<0?-.18:.18;monster.add(arm);});
      monster.position.set(0,0,-49);scene.add(monster);
      const monsterGlow=new T.PointLight(0x9f1239,.35,5);monsterGlow.position.set(0,2,-49);scene.add(monsterGlow);
      const patrol=[{x:0,z:-42},{x:-25,z:-37},{x:0,z:-62},{x:25,z:-63},{x:0,z:-82}];let patrolIndex=0,enemyAlert=0,enemyStun=0;

      const ray=new T.Raycaster();let pointerLocked=false,lockRequestInProgress=false,toastTimer=null,radarOn=false,lastRadarDraw=0,lastHudUpdate=0,lastPromptUpdate=0,inventorySignature='';
      function toast(msg){const el=document.getElementById('h3-toast');if(!el)return;el.textContent=msg;el.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(el)el.style.opacity=0;},3100);}
      function updateInventory(){
        const el=document.getElementById('h3-inventory');if(!el)return;
        const signature=player.inventory.join('|')+'::'+player.water+'::'+player.batteryPacks+'::'+player.selected;if(signature===inventorySignature)return;inventorySignature=signature;
        const list=player.inventory.filter((v,i,a)=>a.indexOf(v)===i);
        el.innerHTML=list.map(v=>{const i=player.inventory.indexOf(v);const label=v==='Nước'?`Nước ×${player.water}`:v==='Pin'?`Pin ×${player.batteryPacks}`:v;return `<span class="h3-item ${i===player.selected?'active':''}">${i+1}. ${label}</span>`;}).join('');
      }
      function refreshHUD(){
        const st=document.getElementById('h3-stamina');if(!st)return;
        st.style.width=(player.stamina/12*100)+'%';st.style.background=player.stamina<3?'#ef4444':player.stamina<6?'#f59e0b':'#22c55e';
        document.getElementById('h3-stamina-num').textContent=player.stamina.toFixed(1)+' / 12s';document.getElementById('h3-battery').textContent=Math.round(player.battery)+'%';document.getElementById('h3-fuses').textContent=player.fuses+'/3';document.getElementById('h3-breakers').textContent=player.breakers+'/3';document.getElementById('h3-water').textContent=player.water;
        document.getElementById('h3-zone').textContent=player.zone;
        document.getElementById('h3-objective').textContent=player.fuses<3?`Tìm 3 cầu chì (${player.fuses}/3) · Lục soát phòng bệnh, kho và phòng máy.`:player.breakers<3?`Đã có 3 cầu chì. Tìm bảng cầu dao và bật theo thứ tự II → I → III (${player.breakers}/3).`:player.gateOpened?'Cổng đã mở! Đi đến cổng thoát hiểm và nhấn E.':'Đã cấp điện! Đến bảng điều khiển và nhập mật mã 528.';
        updateInventory();
        const radarPanel=document.getElementById('h3-radar-panel');if(radarPanel)radarPanel.style.display=radarOn?'block':'none';
      }
      function addItem(name){
        if(name==='Cầu chì'){player.fuses=Math.min(3,player.fuses+1);toast('Đã tìm thấy cầu chì! '+player.fuses+'/3');refreshHUD();return;}
        if(name==='Nước'){player.water++;if(!player.inventory.includes('Nước'))player.inventory.push('Nước');toast('Nhặt được nước uống. Có thể dùng để hồi thể lực.');refreshHUD();return;}
        if(name==='Pin'){player.batteryPacks++;if(!player.inventory.includes('Pin'))player.inventory.push('Pin');toast('Nhặt được pin dự phòng.');refreshHUD();return;}
        if(name==='Máy quét từ trường')player.hasScanner=true;
        if(name==='Camera nhiệt')player.hasCamera=true;
        if(name==='Radar')player.hasRadar=true;
        if(!player.inventory.includes(name))player.inventory.push(name);
        toast('Đã nhặt: '+name);refreshHUD();
      }
      function findNearby(){const nearest=interactables.map(o=>({obj:o,dist:Math.hypot(o.x-player.x,o.z-player.z)})).filter(v=>v.dist<v.obj.r).sort((a,b)=>a.dist-b.dist)[0];return nearest?nearest.obj:null;}
      function enterHideSpot(p){player.hiddenReturn={x:player.x,z:player.z};player.hidden=true;player.crouched=false;player.x=p.enterX;player.z=p.enterZ;player.hiddenY=p.hideY||.7;toast('Bạn đã trốn trong '+p.label+'. Nhấn E để rời chỗ trốn.');}
      function exitHideSpot(){player.hidden=false;if(player.hiddenReturn){player.x=player.hiddenReturn.x;player.z=player.hiddenReturn.z;}player.hiddenReturn=null;toast('Bạn rời khỏi chỗ trốn. Hãy di chuyển cẩn thận.');}
      function openChest(p){
        if(p.opened){toast('Rương này đã được mở.');return;}
        p.opened=true;p.lid.rotation.x=-1.02;p.lid.position.z-=.16;p.glow.intensity=0;
        const contents=p.loot.splice(0);contents.forEach(addItem);
        toast(contents.length?'Đã mở rương! Nhặt được: '+contents.join(', '):'Rương trống.');refreshHUD();
      }
      function interact(){
        if(player.hidden){exitHideSpot();return;}
        const p=findNearby();if(!p){toast('Không có vật thể nào đủ gần để tương tác.');return;}
        if(p.type==='hide'||p.type==='bedhide'){enterHideSpot(p);return;}
        if(p.type==='chest'){openChest(p);return;}
        if(p.type==='note'){p.read=true;player.notesRead++;toast(p.note);return;}
        if(p.type==='breaker'){
          if(player.fuses<3){toast('Cần lắp đủ 3 cầu chì trước khi bật cầu dao.');return;}
          if(player.breakers>=3){toast('Cả ba cầu dao đã bật.');return;}
          const expected=breakerSequence[player.breakers];
          if(p.number===expected){player.breakers++;p.mesh.material=mats.switchOn;const item=breakerMeshes[p.number-1];if(item){item.sw.material=mats.switchOn;item.lamp.material=mats.green;}toast('Cầu dao số '+p.number+' đã bật đúng! '+player.breakers+'/3');}
          else{player.breakers=0;breakerMeshes.forEach(v=>{v.sw.material=mats.switchOff;v.lamp.material=mats.glow;});toast('Sai thứ tự! Hệ thống đã đặt lại. Đọc ghi chú: II → I → III.');}
          refreshHUD();return;
        }
        if(p.type==='terminal'){
          if(player.fuses<3){toast('Thiếu cầu chì. Cần đủ 3 chiếc.');return;}
          if(player.breakers<3){toast('Điện chưa ổn định. Hãy bật cầu dao II → I → III.');return;}
          const code=window.prompt('BẢNG ĐIỀU KHIỂN NIGHT WARD\nNhập mật mã 3 chữ số (manh mối trong sổ trực):');
          if(code==='528'){player.gateOpened=true;gate.visible=false;gateText.visible=false;toast('Mật mã chính xác! Cổng thoát hiểm đã mở. Hãy chạy đến cổng!');refreshHUD();}
          else if(code!==null)toast('Mật mã không đúng. Hãy tìm trang hồ sơ có ghi mật mã.');return;
        }
        if(p.type==='gate'){if(player.gateOpened){player.won=true;finish(true);}else toast('Cổng đang khóa. Hãy lắp 3 cầu chì, bật cầu dao và nhập mã.');}
      }
      function useTool(){
        const item=player.inventory[player.selected];
        if(item==='Nước'&&player.water>0){player.water--;player.stamina=Math.min(12,player.stamina+7);if(player.water===0)player.inventory.splice(player.inventory.indexOf('Nước'),1);player.selected=Math.min(player.selected,player.inventory.length-1);toast('Uống nước: hồi 7 giây thể lực!');refreshHUD();return;}
        if(item==='Pin'&&player.batteryPacks>0){player.batteryPacks--;player.battery=Math.min(100,player.battery+48);if(player.batteryPacks===0)player.inventory.splice(player.inventory.indexOf('Pin'),1);player.selected=Math.min(player.selected,player.inventory.length-1);toast('Đã thay pin: +48% năng lượng đèn.');refreshHUD();return;}
        if(item==='Đèn quay tay'){player.battery=Math.min(100,player.battery+24);player.stamina=Math.min(12,player.stamina+1.5);toast('Quay tay phát điện: pin đèn +24%.');refreshHUD();return;}
        if(item==='Đèn lồng'){player.lantern=!player.lantern;toast(player.lantern?'Đã thắp đèn lồng.':'Đã tắt đèn lồng.');return;}
        if(item==='Máy quét từ trường'&&player.hasScanner){
          player.scannerUntil=performance.now()+6500;const candidates=chestTargets.filter(c=>!c.opened).map(c=>({c,d:Math.hypot(c.x-player.x,c.z-player.z)})).sort((a,b)=>a.d-b.d);const nearest=candidates[0];
          toast(nearest?'Máy quét bắt được tín hiệu kim loại: '+nearest.d.toFixed(0)+'m, hướng '+(nearest.c.x<player.x?'TÂY':'ĐÔNG')+'.':'Không còn tín hiệu kim loại rõ trong khu vực.');return;
        }
        if(item==='Camera nhiệt'&&player.hasCamera){player.cameraUntil=performance.now()+8500;enemyStun=Math.max(enemyStun,2.2);toast('Camera nhiệt bật trong 8 giây. Thực thể sẽ hiện dấu đỏ khi nằm trong phạm vi.');return;}
        if(item==='Radar'&&player.hasRadar){radarOn=!radarOn;refreshHUD();toast(radarOn?'Radar đang quét. Chấm đỏ là thực thể, chấm xanh là rương.':'Đã tắt radar.');return;}
        if(item==='Đèn pin'){player.flash=!player.flash;toast(player.flash?'Đèn pin bật. Ánh sáng có thể thu hút thực thể.':'Đèn pin đã tắt.');return;}
        if(item==='Sách ghi chú'){toast('Ghi chú: mật mã cổng 528. Cầu dao bật theo thứ tự II → I → III. Tắt đèn và trốn khi nghe tiếng kéo lê.');return;}
        toast('Chọn một vật phẩm có thể sử dụng hoặc tìm thêm thiết bị trong rương.');
      }
      function finish(win){
        player.paused=true;player.keys={};document.exitPointerLock?.();const modal=document.getElementById('h3-modal');const card=document.getElementById('h3-modal-card');if(!modal||!card)return;modal.style.display='flex';
        card.innerHTML=win?'<h2 style="color:#86efac">BẠN ĐÃ THOÁT KHỎI NIGHT WARD!</h2><p>Bạn đã tìm đủ cầu chì, giải câu đố cầu dao, mở được cổng và sống sót qua ca trực kinh hoàng.</p><button id="h3-restart" class="h3-btn">CHƠI LẠI</button>':'<h2>CA TRỰC KẾT THÚC</h2><p>Thực thể đã bắt được bạn. Hãy tìm vật phẩm, dùng thiết bị dò tìm và tận dụng tủ hoặc gầm giường để trốn.</p><button id="h3-restart" class="h3-btn">THỬ LẠI</button>';
        document.getElementById('h3-restart').onclick=()=>playHorror3D();
      }
      function resize(){const w=canvas.clientWidth||900,h=canvas.clientHeight||560;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
      const resizeObs=new ResizeObserver(resize);resizeObs.observe(canvas.parentElement);resize();
      function requestLookLock(){
        if(player.paused){toast('Hãy bắt đầu ca trực trước khi khóa chuột.');return;}
        if(document.pointerLockElement===canvas){pointerLocked=true;toast('Chuột đã khóa. Di chuyển để nhìn xung quanh · Nhấn Shift lần nữa hoặc I để nhả.');return;}
        if(typeof canvas.requestPointerLock!=='function'){toast('Trình duyệt này không hỗ trợ khóa chuột. Hãy dùng Chrome hoặc Edge mới.');return;}
        if(lockRequestInProgress)return;lockRequestInProgress=true;
        try{try{canvas.focus({preventScroll:true});}catch(_){canvas.focus();}let req;try{req=canvas.requestPointerLock({unadjustedMovement:false});}catch(_){req=canvas.requestPointerLock();}
          if(req&&typeof req.then==='function'){req.then(()=>{lockRequestInProgress=false;}).catch(err=>{lockRequestInProgress=false;console.warn(err);toast('Trình duyệt từ chối khóa chuột. Hãy bấm nút Khóa chuột hoặc thử lại bằng Shift.');});}else setTimeout(()=>{lockRequestInProgress=false;},500);
        }catch(err){lockRequestInProgress=false;console.warn(err);toast('Không thể khóa chuột. Hãy nhấn nút Khóa chuột.');}
      }
      function releaseLookLock(){if(document.pointerLockElement===canvas)document.exitPointerLock?.();else toast('Chuột đang ở chế độ tự do.');}
      function pointerLockChanged(){pointerLocked=document.pointerLockElement===canvas;lockRequestInProgress=false;lookTargetYaw=player.yaw;lookTargetPitch=player.pitch;const b=document.getElementById('h3-lock');if(b)b.textContent=pointerLocked?'Đã khóa · Shift để nhả':'Khóa chuột (Shift)';if(pointerLocked)toast('Đã khóa chuột mức nhạy thấp: kéo chuột trái để nhìn trái, kéo phải để nhìn phải. Shift hoặc I để nhả.');}
      function pointerLockError(){pointerLocked=false;lockRequestInProgress=false;toast('Trình duyệt không cấp quyền khóa chuột. Hãy bấm nút Khóa chuột.');}
      function keydown(e){
        const k=(e.key||'').toLowerCase();
        if((k==='shift'||e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat){e.preventDefault();e.stopPropagation();if(!player.paused){if(document.pointerLockElement===canvas)releaseLookLock();else requestLookLock();}return;}
        if((k==='o'||e.code==='KeyO')&&!e.repeat){e.preventDefault();e.stopPropagation();if(!player.paused)requestLookLock();return;}
        if((k==='i'||e.code==='KeyI'||k==='escape')&&!e.repeat){e.preventDefault();e.stopPropagation();if(!player.paused)releaseLookLock();return;}
        if([' ','arrowup','arrowdown','arrowleft','arrowright','z'].includes(k)&&!player.paused)e.preventDefault();
        if(player.paused)return;player.keys[k]=true;
        if(k===' '&&!e.repeat){if(!player.hidden&&player.jumpY<=.001)player.jumpVelocity=5.3;return;}
        if(k==='e'&&!e.repeat)interact();if(k==='f'&&!e.repeat)useTool();
        if(k==='q'&&!e.repeat){player.selected=(player.selected+1)%player.inventory.length;refreshHUD();}
        if('12345'.includes(k)&&!e.repeat){player.selected=Math.min(player.inventory.length-1,Number(k)-1);refreshHUD();}
      }
      function keyup(e){const released=(e.key||'').toLowerCase();player.keys[released]=false;if(released==='z')player.keys.z=false;}
      function clearMovementKeys(){player.keys={};if(document.pointerLockElement===canvas){lookTargetYaw=player.yaw;lookTargetPitch=player.pitch;}}
      function mousemove(e){if(document.pointerLockElement!==canvas||player.paused)return;const dx=Number.isFinite(e.movementX)?e.movementX:0,dy=Number.isFinite(e.movementY)?e.movementY:0;
        // movementX âm (chuột sang trái) làm yaw tăng => camera nhìn trái; movementX dương làm yaw giảm => camera nhìn phải.
        lookTargetYaw-=dx*LOOK_SENSITIVITY;lookTargetPitch=Math.max(-.68,Math.min(.68,lookTargetPitch-dy*LOOK_SENSITIVITY*.72));}
      document.addEventListener('keydown',keydown,true);document.addEventListener('keyup',keyup,true);window.addEventListener('blur',clearMovementKeys);document.addEventListener('mousemove',mousemove);document.addEventListener('pointerlockchange',pointerLockChanged);document.addEventListener('pointerlockerror',pointerLockError);
      document.querySelectorAll('#h3-mobile button').forEach(b=>{const k=b.dataset.move;b.addEventListener('touchstart',e=>{e.preventDefault();player.keys[k]=true;},{passive:false});b.addEventListener('touchend',()=>player.keys[k]=false);b.addEventListener('touchcancel',()=>player.keys[k]=false);});
      function floorHeightAt(x,z){
        if(x>=-82.2&&x<=-51.0&&z>=-64.2&&z<=-6.8)return 4.22;
        if(x>=-104.3&&x< -82.2&&Math.abs(z+15)<=2.8)return 4.22*Math.max(0,Math.min(1,(x+104.3)/22.1));
        return 0;
      }
      const mapInfo={hospital:{name:'Sảnh chính',caption:'Sảnh bệnh viện · Trung tâm của khu điều trị, kết nối các cánh phòng và tầng hầm.'},research:{name:'Khu nghiên cứu',caption:'Khu nghiên cứu · Buồng thí nghiệm, bể mẫu sinh học và lối cầu thang lên lầu 2.'},metro:{name:'Ga tàu điện',caption:'Ga tàu điện · Sân ga B, toa tàu bỏ hoang và đường ray bảo trì.'},basement:{name:'Tầng hầm lưu trữ',caption:'Tầng hầm · Kho hồ sơ, máy phát điện dự phòng và hành lang kỹ thuật.'},upper:{name:'Lầu 2 · Phòng quan sát',caption:'Lầu 2 · Ban công quan sát trên cao, có thể đi xuống bằng cầu thang 12 bậc.'}};
      document.querySelectorAll('#h3-map-select [data-h3-map]').forEach(btn=>btn.addEventListener('click',()=>{
        const id=btn.dataset.h3Map;if(!mapInfo[id])return;selectedHorrorMap=id;const sp=mapSpawns[id]||mapSpawns.hospital;player.x=sp.x;player.z=sp.z;player.yaw=sp.yaw;player.pitch=0;player.floorY=floorHeightAt(player.x,player.z);player.zone=mapInfo[id].name;
        document.querySelectorAll('#h3-map-select [data-h3-map]').forEach(b=>b.classList.toggle('active',b===btn));const cap=document.getElementById('h3-map-caption');if(cap)cap.textContent=mapInfo[id].caption;refreshHUD();toast('Đã chọn bản đồ: '+mapInfo[id].name);
      }));
      document.querySelectorAll('#h3-map-select [data-h3-map]').forEach(btn=>{if(btn.dataset.h3Map===selectedHorrorMap){btn.classList.add('active');const cap=document.getElementById('h3-map-caption');if(cap)cap.textContent=mapInfo[selectedHorrorMap].caption;}});
      const startButton=document.getElementById('h3-start');if(startButton)startButton.onclick=()=>{player.paused=false;document.getElementById('h3-modal').style.display='none';resize();renderer.render(scene,camera);try{canvas.focus({preventScroll:true});}catch(_){canvas.focus();}lookTargetYaw=player.yaw;lookTargetPitch=player.pitch;toast('Đã bật tối ưu hiệu năng tự động · FPS thực tế hiển thị ở góc trên. Shift khóa/nhả chuột.');};
      document.getElementById('h3-use').onclick=useTool;document.getElementById('h3-lock').onclick=()=>{if(document.pointerLockElement===canvas)releaseLookLock();else requestLookLock();};
      document.getElementById('h3-map').onclick=()=>{if(!player.hasRadar){toast('Bạn cần tìm Radar trong một chiếc rương.');return;}radarOn=!radarOn;refreshHUD();toast(radarOn?'Radar đang quét: đỏ = thực thể, xanh = rương.':'Đã tắt radar.');};
      document.getElementById('h3-pause').onclick=()=>{
        if(!player.paused){player.paused=true;player.keys={};document.exitPointerLock?.();document.getElementById('h3-modal').style.display='flex';document.getElementById('h3-modal-card').innerHTML='<h2>ĐÃ TẠM DỪNG</h2><p>Đang tạm dừng ca trực. Nhấn tiếp tục để quay lại bệnh viện. Nhớ dùng tủ hoặc gầm giường để trốn.</p><button id="h3-resume" class="h3-btn">TIẾP TỤC</button>';
          document.getElementById('h3-resume').onclick=()=>{player.paused=false;document.getElementById('h3-modal').style.display='none';toast('Tiếp tục ca trực!');};}
      };

      function isBlocked(x,z,r=.40,arr=colliders,feetY=floorHeightAt(x,z),bodyHeight=1.82){
        return arr.some(c=>{
          if(c.minY!==undefined&&(c.maxY<=feetY+.08||c.minY>=feetY+bodyHeight))return false;
          const qx=Math.max(c.x-c.hw,Math.min(x,c.x+c.hw)),qz=Math.max(c.z-c.hd,Math.min(z,c.z+c.hd));
          const dx=x-qx,dz=z-qz;return dx*dx+dz*dz<r*r;
        });
      }
      function movePlayerWithCollision(dx,dz){
        const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.10));
        const sx=dx/steps,sz=dz/steps;
        for(let i=0;i<steps;i++){
          const nx=player.x+sx,nyFloor=floorHeightAt(nx,player.z);
          if(!isBlocked(nx,player.z,.40,colliders,nyFloor,1.82))player.x=nx;
          const nz=player.z+sz,nzFloor=floorHeightAt(player.x,nz);
          if(!isBlocked(player.x,nz,.40,colliders,nzFloor,1.82))player.z=nz;
        }
      }
      function drawRadar(){
        const el=document.getElementById('h3-radar');if(!el)return;const ctx=el.getContext('2d');ctx.clearRect(0,0,140,140);ctx.fillStyle='rgba(3,18,29,.92)';ctx.fillRect(0,0,140,140);ctx.strokeStyle='rgba(34,211,238,.3)';ctx.lineWidth=1;
        for(let r=22;r<=66;r+=22){ctx.beginPath();ctx.arc(70,70,r,0,Math.PI*2);ctx.stroke();}ctx.beginPath();ctx.moveTo(70,4);ctx.lineTo(70,136);ctx.moveTo(4,70);ctx.lineTo(136,70);ctx.stroke();
        const scale=.88;const toRadar=(x,z)=>({x:70+(x-player.x)*scale,y:70+(z-player.z)*scale});
        chestTargets.filter(c=>!c.opened).forEach(c=>{const p=toRadar(c.x,c.z);if(p.x>5&&p.x<135&&p.y>5&&p.y<135){ctx.fillStyle='#38bdf8';ctx.fillRect(p.x-2,p.y-2,4,4);}});
        const ep=toRadar(monster.position.x,monster.position.z);if(ep.x>3&&ep.x<137&&ep.y>3&&ep.y<137){ctx.fillStyle='#fb375d';ctx.beginPath();ctx.arc(ep.x,ep.y,4,0,Math.PI*2);ctx.fill();}
        ctx.save();ctx.translate(70,70);ctx.rotate(-player.yaw);ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-5,5);ctx.lineTo(0,3);ctx.lineTo(5,5);ctx.closePath();ctx.fill();ctx.restore();
      }
      function zoneName(){if(floorHeightAt(player.x,player.z)>2)return 'Lầu 2 · Phòng quan sát';if(player.x< -49&&player.z<2&&player.z>-72)return 'Khu nghiên cứu mở rộng';if(player.x>49&&player.z<2&&player.z>-72)return 'Ga tàu điện ngầm';if(player.z< -98)return 'Tầng hầm lưu trữ';if(player.z>-20)return Math.abs(player.x)<8?'Sảnh chính':player.x<0?'Khu bệnh A':'Phòng trực';if(player.z>-46)return player.x<0?'Kho vật tư':'Phòng y tế';if(player.z>-72)return player.x<0?'Phòng hồ sơ':'Phòng thí nghiệm';return player.x<0?'Khu lưu trữ':'Phòng máy';}
      function updatePrompt(){
        const el=document.getElementById('h3-prompt');if(!el)return;if(player.hidden){el.textContent='E · Rời khỏi chỗ trốn';el.style.opacity=1;return;}
        const p=findNearby();if(!p){el.style.opacity=0;return;}
        const action=p.type==='hide'||p.type==='bedhide'?'Trốn vào':p.type==='chest'?(p.mesh&&p.opened?'Rương đã mở':'Mở rương'):p.type==='note'?'Đọc ghi chú':p.type==='breaker'?'Bật cầu dao '+p.number:p.type==='terminal'?'Nhập mật mã':p.type==='gate'?'Mở cổng':'Tương tác';
        el.textContent='E · '+action+' · '+p.label;el.style.opacity=1;
      }
      const TARGET_FRAME_MS=1000/60;let lastFrameStamp=0,fpsWindowStart=0,fpsWindowFrames=0;
      let slowRenderFrames=0,fastRenderFrames=0,lastQualityAdjust=0;
      function tick(t){
        if(!document.getElementById('h3-canvas')){dispose();return;}
        if(lastFrameStamp&&t-lastFrameStamp<TARGET_FRAME_MS-.35){horror3D.raf=requestAnimationFrame(tick);return;}
        const elapsed=lastFrameStamp?Math.max(1,t-lastFrameStamp):TARGET_FRAME_MS;lastFrameStamp=t;
        const dt=Math.min(.05,elapsed/1000);player.lastTime=t;
        if(!player.paused&&!player.dead&&!player.won){
          const k=player.keys;const forward=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0);const side=(k.d?1:0)-(k.a?1:0);const turn=(k.arrowleft?1:0)-(k.arrowright?1:0);lookTargetYaw+=turn*1.8*dt;const lookEase=1-Math.exp(-LOOK_SMOOTHING*dt);const yawDelta=Math.atan2(Math.sin(lookTargetYaw-player.yaw),Math.cos(lookTargetYaw-player.yaw));player.yaw+=yawDelta*lookEase;player.pitch+=(lookTargetPitch-player.pitch)*lookEase;
          player.crouched=!!(k.control||k.ctrl)&&!player.hidden;const moving=!!(forward||side);const running=!!k.z&&moving&&player.stamina>0&&!player.hidden&&!player.crouched;player.run=running;
          const speed=running?7.2:(player.crouched?1.55:3.05);if(running)player.stamina=Math.max(0,player.stamina-dt);else player.stamina=Math.min(12,player.stamina+dt*(moving?.92:(player.crouched?1.15:1.65)));
          player.noise=running?1:moving?.25:0;
          if(player.jumpY>0||player.jumpVelocity>0){player.jumpVelocity-=13.8*dt;player.jumpY+=player.jumpVelocity*dt;if(player.jumpY<=0){player.jumpY=0;player.jumpVelocity=0;}}
          if(!player.hidden){const inputLen=Math.hypot(forward,side)||1;const fwd=forward/inputLen,strafe=side/inputLen;const moveX=(-Math.sin(player.yaw)*fwd+Math.cos(player.yaw)*strafe)*speed*dt;const moveZ=(-Math.cos(player.yaw)*fwd-Math.sin(player.yaw)*strafe)*speed*dt;movePlayerWithCollision(moveX,moveZ);}
          const eyeHeight=player.hidden?(player.hiddenY||.7):(player.crouched?1.02:1.68);player.floorY=floorHeightAt(player.x,player.z);camera.position.set(player.x,player.floorY+eyeHeight+player.jumpY,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
          flashlight.position.copy(camera.position);flashlight.target.position.set(player.x-Math.sin(player.yaw)*10,player.floorY+1.1,player.z-Math.cos(player.yaw)*10);flashlight.intensity=player.flash&&player.battery>0?3.0:0;
          if(player.flash&&player.battery>0)player.battery=Math.max(0,player.battery-dt*.42);lanternLight.position.copy(camera.position);lanternLight.intensity=player.lantern?1.35:0;
          roomLights.forEach(o=>{o.light.intensity=o.base;});
          const mdx=player.x-monster.position.x,mdz=player.z-monster.position.z,dist=Math.hypot(mdx,mdz),effectiveDist=Math.hypot(mdx,mdz,player.floorY);const detection=(player.run?39:(player.flash?31:21));
          if(enemyStun>0)enemyStun-=dt;
          if(!player.hidden&&effectiveDist<detection){enemyAlert=Math.min(1,enemyAlert+dt*.75);}else enemyAlert=Math.max(0,enemyAlert-dt*.25);
          if(enemyStun<=0){let tx,tz,ms;if(enemyAlert>.1&&!player.hidden){tx=player.x;tz=player.z;ms=dist<10?2.7:1.85+enemyAlert*.6;}else{const target=patrol[patrolIndex];tx=target.x;tz=target.z;ms=.8;if(Math.hypot(tx-monster.position.x,tz-monster.position.z)<2)patrolIndex=(patrolIndex+1)%patrol.length;}
            const ex=monster.position.x,ez=monster.position.z,dx=tx-ex,dz=tz-ez,len=Math.hypot(dx,dz)||1;const step=ms*dt;const nx=ex+dx/len*step,nz=ez+dz/len*step;if(!isBlocked(nx,ez,.48,wallColliders,floorHeightAt(nx,ez),2.35))monster.position.x=nx;if(!isBlocked(monster.position.x,nz,.48,wallColliders,floorHeightAt(monster.position.x,nz),2.35))monster.position.z=nz;monster.lookAt(player.x,0,player.z);}
          monsterGlow.position.set(monster.position.x,2.0,monster.position.z);
          if(effectiveDist<1.38&&!player.hidden){player.dead=true;finish(false);}
          const now=performance.now();const thermal=document.getElementById('h3-thermal');if(thermal)thermal.style.display=player.cameraUntil>now&&dist<34?'block':'none';monsterGlow.intensity=player.cameraUntil>now?2.4:.35;
          if(player.scannerUntil>now){chestTargets.forEach(c=>{if(!c.opened)c.glow.intensity=.82;});}else chestTargets.forEach(c=>{if(!c.opened)c.glow.intensity=.08;});
          if(t-lastHudUpdate>120){player.zone=zoneName();refreshHUD();lastHudUpdate=t;}if(t-lastPromptUpdate>120){updatePrompt();lastPromptUpdate=t;}if(radarOn&&t-lastRadarDraw>150){drawRadar();lastRadarDraw=t;}
        }
        const renderStarted=performance.now();
        renderer.render(scene,camera);
        const renderCost=performance.now()-renderStarted;
        // Adaptive render scale responds to actual render cost; it never changes the game's
        // simulation speed or falsely reports a target FPS as achieved FPS.
        if(t-lastQualityAdjust>650){
          if(renderCost>38){slowRenderFrames+=2;fastRenderFrames=0;}
          else if(renderCost>20){slowRenderFrames++;fastRenderFrames=0;}
          else if(renderCost<8){fastRenderFrames++;slowRenderFrames=0;}
          else{slowRenderFrames=Math.max(0,slowRenderFrames-1);fastRenderFrames=0;}
          if(slowRenderFrames>=2&&renderer.pixelRatio>.38){
            const nextScale=Math.max(.38,renderer.pixelRatio-(renderCost>38?.16:.10));
            renderer.setPixelRatio(nextScale);
            if(renderer.performanceLevel>0)renderer.setPerformanceLevel(renderer.performanceLevel-1);
            resize();slowRenderFrames=0;lastQualityAdjust=t;
          }else if(fastRenderFrames>=120&&renderer.pixelRatio<.82){
            renderer.setPixelRatio(Math.min(.82,renderer.pixelRatio+.03));
            if(renderer.performanceLevel<2)renderer.setPerformanceLevel(renderer.performanceLevel+1);
            resize();fastRenderFrames=0;lastQualityAdjust=t;
          }
        }
        fpsWindowFrames++;if(!fpsWindowStart)fpsWindowStart=t;
        if(t-fpsWindowStart>=500){
          const fps=Math.round(fpsWindowFrames*1000/(t-fpsWindowStart));
          const fpsEl=document.getElementById('h3-fps');
          if(fpsEl){fpsEl.textContent=String(fps)+' FPS · '+renderer.backend;fpsEl.style.color=fps>=55?'#86efac':fps>=45?'#fbbf24':'#fca5a5';}
          fpsWindowFrames=0;fpsWindowStart=t;
        }
        horror3D.raf=requestAnimationFrame(tick);
      }
      function dispose(){cancelAnimationFrame(horror3D?.raf);resizeObs.disconnect();document.removeEventListener('keydown',keydown,true);document.removeEventListener('keyup',keyup,true);window.removeEventListener('blur',clearMovementKeys);document.removeEventListener('mousemove',mousemove);document.removeEventListener('pointerlockchange',pointerLockChanged);document.removeEventListener('pointerlockerror',pointerLockError);if(document.pointerLockElement===canvas)document.exitPointerLock?.();renderer.dispose();horror3D=null;}
      horror3D={dispose,raf:requestAnimationFrame(tick)};refreshHUD();
    }

// ==================== OFFLINE 3D ENGINE CHO GAME 18 (HORROR 3D) ====================
    function initOfflineThreeEngine() {
      if (window.THREE) return;
      class Vec3 {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
        copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
        clone() { return new Vec3(this.x, this.y, this.z); }
        add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
        multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
        length() { return Math.hypot(this.x, this.y, this.z); }
        normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
        distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
        applyEuler(e) {
          const cy = Math.cos(e.y || 0), sy = Math.sin(e.y || 0);
          const cp = Math.cos(e.x || 0), sp = Math.sin(e.x || 0);
          const y1 = this.y * cp - this.z * sp;
          const z1 = this.y * sp + this.z * cp;
          const x2 = this.x * cy + z1 * sy;
          const z2 = -this.x * sy + z1 * cy;
          this.x = x2; this.y = y1; this.z = z2;
          return this;
        }
      }
      class Obj3D {
        constructor() {
          this.position = new Vec3();
          this.rotation = { x: 0, y: 0, z: 0, order: 'YXZ' };
          this.scale = new Vec3(1, 1, 1);
          this.children = [];
          this.parent = null;
          this.visible = true;
          this.userData = {};
          this.target = null;
        }
        add(...objs) { objs.forEach(o => { if (o) { o.parent = this; this.children.push(o); } }); }
        remove(o) { this.children = this.children.filter(c => c !== o); }
        lookAt(x, y, z) {
          const tx = typeof x === 'object' ? x.x : x;
          const tz = typeof x === 'object' ? x.z : z;
          this.rotation.y = Math.atan2(tx - this.position.x, tz - this.position.z);
        }
        getWorldPosition(target = new Vec3()) {
          let x = this.position.x, y = this.position.y, z = this.position.z, p = this.parent;
          while (p) { x += p.position.x; y += p.position.y; z += p.position.z; p = p.parent; }
          return target.set(x, y, z);
        }
      }
      class Mesh extends Obj3D {
        constructor(geometry, material) { super(); this.geometry = geometry || {}; this.material = material || {}; this.castShadow = false; this.receiveShadow = false; }
      }
      class Scene extends Obj3D {
        constructor() { super(); this.background = { hex: 0x03060a }; this.fog = null; }
      }
      class PerspectiveCamera extends Obj3D {
        constructor(fov = 75, aspect = 1, near = 0.1, far = 200) { super(); this.fov = fov; this.aspect = aspect; this.near = near; this.far = far; }
        updateProjectionMatrix() {}
      }
      class Raycaster {
        constructor() { this.ray = { origin: new Vec3(), direction: new Vec3(0, 0, -1) }; this.far = 100; }
        setFromCamera(coords, camera) {
          this.ray.origin.copy(camera.position);
          const dir = new Vec3(coords.x * 0.6, coords.y * 0.6, -1).normalize().applyEuler(camera.rotation);
          this.ray.direction.copy(dir);
        }
        intersectObjects(objs, recursive = false) {
          const hits = [];
          const visit = (list) => {
            for (const o of list) {
              if (!o.visible) continue;
              if (o.geometry) {
                const wp = o.getWorldPosition();
                const toObj = wp.clone().sub(this.ray.origin);
                const dist = toObj.length();
                if (dist <= this.far) {
                  const proj = toObj.x * this.ray.direction.x + toObj.y * this.ray.direction.y + toObj.z * this.ray.direction.z;
                  if (proj > 0) {
                    const perp = Math.sqrt(Math.max(0, dist * dist - proj * proj));
                    if (perp < 1.35) hits.push({ distance: dist, object: o, point: wp });
                  }
                }
              }
              if (recursive && o.children.length) visit(o.children);
            }
          };
          visit(objs);
          return hits.sort((a, b) => a.distance - b.distance);
        }
      }
      class WebGLRenderer {
        constructor({ canvas }) {
          this.domElement=canvas;this.gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false})||canvas.getContext('experimental-webgl');this.ctx=this.gl?null:canvas.getContext('2d',{alpha:false,desynchronized:true});
          // Match the small subset of the Three.js renderer API used by the game.
          // The offline renderer does not expose renderer.info by default; provide it
          // so the game's renderer.info.autoReset assignment cannot abort startup.
          this.info={autoReset:true,render:{calls:0,triangles:0,points:0,lines:0},memory:{geometries:0,textures:0}};
          this.shadowMap={enabled:false,type:null};this.pixelRatio=1;this._frame=0;this._dust=Array.from({length:18},(_,i)=>({x:((i*73)%997)/997,y:((i*193)%991)/991,r:.35+(i%4)*.2,a:.08+(i%5)*.025,s:.0005+(i%7)*.00018}));
          this._geometryCache=new Map();this._glProgram=null;this._glBuffer=null;this._frameData=new Float32Array(131072);this._frameLength=0;this._canvasRenderDistance=72;this._canvasFaceLimit=1800;this.backend=this.gl?"WebGL":"Canvas2D";this.performanceLevel=2;
          if(this.gl)this._initWebGL();
        }
        _initWebGL(){
          const gl=this.gl;
          const compile=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh)||'Shader compile failed';gl.deleteShader(sh);throw new Error(msg);}return sh;};
          const vs=compile(gl.VERTEX_SHADER,'attribute vec4 aClip; attribute vec4 aColor; varying vec4 vColor; void main(){gl_Position=aClip;vColor=aColor;}');
          const fs=compile(gl.FRAGMENT_SHADER,'precision mediump float; varying vec4 vColor; void main(){gl_FragColor=vColor;}');
          const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
          if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'WebGL program link failed');
          this._glProgram=program;this._glBuffer=gl.createBuffer();this._glAClip=gl.getAttribLocation(program,'aClip');this._glAColor=gl.getAttribLocation(program,'aColor');
          gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.006,.012,.021,1);
        }
        _geometryTemplate(geo){
          const key=[geo.shape,geo.w,geo.h,geo.d].join(':');if(this._geometryCache.has(key))return this._geometryCache.get(key);
          const out=[];const tri=(a,b,c,shade)=>{for(const v of [a,b,c])out.push(v[0],v[1],v[2],shade);};
          if(geo.shape==='box'){
            const x=(geo.w||1)*.5,y=(geo.h||1)*.5,z=(geo.d||1)*.5;
            const f=[
              {v:[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z]],s:.83},
              {v:[[x,-y,z],[-x,-y,z],[-x,y,z],[x,y,z]],s:.78},
              {v:[[-x,-y,z],[-x,-y,-z],[-x,y,-z],[-x,y,z]],s:.66},
              {v:[[x,-y,-z],[x,-y,z],[x,y,z],[x,y,-z]],s:.72},
              {v:[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]],s:1.12},
              {v:[[-x,-y,z],[x,-y,z],[x,-y,-z],[-x,-y,-z]],s:.55}
            ];
            for(const face of f){tri(face.v[0],face.v[1],face.v[2],face.s);tri(face.v[0],face.v[2],face.v[3],face.s);}
          }else if(geo.shape==='plane'){
            const x=(geo.w||1)*.5,y=(geo.h||1)*.5;const a=[-x,-y,0],b=[x,-y,0],c=[x,y,0],d=[-x,y,0];tri(a,b,c,1);tri(a,c,d,1);
          }else if(geo.shape==='sphere'){
            const rx=(geo.w||1)*.5,ry=(geo.h||1)*.5,rz=(geo.d||1)*.5,segments=10,rings=7;
            const point=(u,v)=>{const phi=v*Math.PI,theta=u*Math.PI*2;return[rx*Math.sin(phi)*Math.cos(theta),ry*Math.cos(phi),rz*Math.sin(phi)*Math.sin(theta)];};
            for(let y=0;y<rings;y++)for(let x=0;x<segments;x++){const u=x/segments,v=y/rings,u1=(x+1)/segments,v1=(y+1)/rings;const a=point(u,v),b=point(u1,v),c=point(u1,v1),d=point(u,v1);const shade=.76+.24*Math.max(0,Math.cos((v+.5/rings)*Math.PI));tri(a,b,d,shade);tri(b,c,d,shade);}
          }else if(geo.shape==='cyl'){
            const rx=(geo.w||1)*.5,rz=(geo.d||geo.w||1)*.5,y=(geo.h||1)*.5,segments=10;
            for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;const p0=[Math.cos(a)*rx,-y,Math.sin(a)*rz],p1=[Math.cos(b)*rx,-y,Math.sin(b)*rz],p2=[Math.cos(b)*rx,y,Math.sin(b)*rz],p3=[Math.cos(a)*rx,y,Math.sin(a)*rz];tri(p0,p1,p2,.78);tri(p0,p2,p3,.78);tri([0,y,0],p3,p2,1);tri([0,-y,0],p1,p0,.58);}
          }
          const data=new Float32Array(out);this._geometryCache.set(key,data);return data;
        }
        _renderWebGL(scene,camera){
          const gl=this.gl,w=this.domElement.width,h=this.domElement.height;if(!gl||!w||!h)return;
          this._frame++;gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this._glProgram);
          let frameData=this._frameData,frameLength=0;const push8=(a,b,c,d,e,f,g,h)=>{const need=frameLength+8;if(need>frameData.length){let size=frameData.length;while(size<need)size*=2;const grown=new Float32Array(size);grown.set(frameData);frameData=grown;this._frameData=grown;}frameData[frameLength++]=a;frameData[frameLength++]=b;frameData[frameLength++]=c;frameData[frameLength++]=d;frameData[frameLength++]=e;frameData[frameLength++]=f;frameData[frameLength++]=g;frameData[frameLength++]=h;};const tan=Math.tan(((camera.fov||66)*Math.PI/180)*.5),aspect=w/h,near=.14,far=300;
          const cy=Math.cos(camera.rotation.y||0),sy=Math.sin(camera.rotation.y||0),cp=Math.cos(-(camera.rotation.x||0)),sp=Math.sin(-(camera.rotation.x||0));
          const camX=camera.position.x,camY=camera.position.y,camZ=camera.position.z;
          const clip=(x,y,z)=>{const dx=x-camX,dy=y-camY,dz=z-camZ;const rx=dx*cy-dz*sy,rz1=dx*sy+dz*cy,ry=dy*cp-rz1*sp,rz=dy*sp+rz1*cp,depth=-rz;if(depth<=near||depth>=far)return null;const inv=1/depth;return[(rx*inv)/(tan*aspect),(ry*inv)/tan,(far+near)/(far-near)-(2*far*near/(far-near))*inv,1,depth];};
          const bg=(x,y,r,g,b)=>push8(x,y,1,1,r,g,b,1);
          // Two triangles form a subtle dark sky-to-floor gradient behind all geometry.
          bg(-1,1,.012,.025,.043);bg(1,1,.012,.025,.043);bg(1,-1,.035,.047,.058);
          bg(-1,1,.012,.025,.043);bg(1,-1,.035,.047,.058);bg(-1,-1,.012,.020,.031);
          let flashOn=false,lanternOn=false;
          const rotate=(x,y,z,rx,ry,rz)=>{if(rz){const c=Math.cos(rz),s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];}if(rx){const c=Math.cos(rx),s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];}if(ry){const c=Math.cos(ry),s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];}return[x,y,z];};
          const appendMesh=(obj,wx,wy,wz,wrx,wry,wrz,wsx,wsy,wsz)=>{
            const mat=obj.material||{},geo=obj.geometry;if(!geo||obj.isGrid)return;
            const template=this._geometryTemplate(geo),hex=mat.color!==undefined?mat.color:0x526477,em=mat.emissive||0;
            const baseR=(hex>>16)&255,baseG=(hex>>8)&255,baseB=hex&255,emR=(em>>16)&255,emG=(em>>8)&255,emB=em&255;
            const alpha=mat.transparent?Math.max(.32,Math.min(1,mat.opacity??1)):1;
            const len=template.length;
            for(let i=0;i<len;i+=12){
              const start=frameLength;let ok=true;
              for(let k=0;k<12;k+=4){
                let lx=template[i+k]*wsx,ly=template[i+k+1]*wsy,lz=template[i+k+2]*wsz;
                const rr=rotate(lx,ly,lz,wrx,wry,wrz);const p=clip(wx+rr[0],wy+rr[1],wz+rr[2]);
                if(!p){ok=false;break;}
                const shade=template[i+k+3],fog=Math.max(.18,Math.min(1,1-p[4]/(flashOn?92:68))),boost=flashOn?1.18:(lanternOn?1.06:.78),mul=fog*shade*boost;
                push8(p[0],p[1],p[2],1,Math.min(255,baseR*mul+emR*.72)/255,Math.min(255,baseG*mul+emG*.72)/255,Math.min(255,baseB*mul+emB*.72)/255,alpha);
              }
              if(!ok)frameLength=start;
            }
          };
          const walk=(obj,px,py,pz,prx,pry,prz,psx,psy,psz)=>{
            if(!obj.visible)return;
            const ox=obj.position.x*psx,oy=obj.position.y*psy,oz=obj.position.z*psz;
            const off=rotate(ox,oy,oz,prx,pry,prz),wx=px+off[0],wy=py+off[1],wz=pz+off[2];
            const wrx=prx+(obj.rotation?.x||0),wry=pry+(obj.rotation?.y||0),wrz=prz+(obj.rotation?.z||0);
            const wsx=psx*(obj.scale?.x||1),wsy=psy*(obj.scale?.y||1),wsz=psz*(obj.scale?.z||1);
            if(obj.target&&obj.intensity>.5)flashOn=true;
            if(!obj.target&&obj.intensity>.8&&obj.distance===11)lanternOn=true;
            if(obj!==scene){const dx=wx-camX,dz=wz-camZ;if(dx*dx+dz*dz>96*96)return;}
            if(obj.geometry&&obj.material&&!obj.isGrid)appendMesh(obj,wx,wy,wz,wrx,wry,wrz,wsx,wsy,wsz);
            for(const child of obj.children)walk(child,wx,wy,wz,wrx,wry,wrz,wsx,wsy,wsz);
          };
          walk(scene,0,0,0,0,0,0,1,1,1);
          const array=frameData.subarray(0,frameLength);this._frameLength=frameLength;gl.bindBuffer(gl.ARRAY_BUFFER,this._glBuffer);gl.bufferData(gl.ARRAY_BUFFER,array,gl.DYNAMIC_DRAW);
          const stride=8*4;gl.enableVertexAttribArray(this._glAClip);gl.vertexAttribPointer(this._glAClip,4,gl.FLOAT,false,stride,0);gl.enableVertexAttribArray(this._glAColor);gl.vertexAttribPointer(this._glAColor,4,gl.FLOAT,false,stride,16);
          gl.drawArrays(gl.TRIANGLES,0,array.length/8);
          this.info.render.calls=1;this.info.render.triangles=Math.max(0,array.length/24-2);
        }
        setPixelRatio(r){this.pixelRatio=Math.max(.38,Math.min(.92,Number(r)||1));if(this.ctx){this.ctx.imageSmoothingEnabled=true;this.ctx.imageSmoothingQuality="low";}}
        setPerformanceLevel(level){const n=Math.max(0,Math.min(2,Math.round(Number(level)||0)));this.performanceLevel=n;this._canvasRenderDistance=[38,54,72][n];this._canvasFaceLimit=[700,1100,1800][n];return n;}
        setSize(w,h,updateStyle){const rw=Math.max(1,Math.round(w*this.pixelRatio)),rh=Math.max(1,Math.round(h*this.pixelRatio));if(this.domElement.width!==rw)this.domElement.width=rw;if(this.domElement.height!==rh)this.domElement.height=rh;if(this.gl)this.gl.viewport(0,0,rw,rh);if(updateStyle!==false){this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';}}
        dispose(){if(this.gl){if(this._glBuffer)this.gl.deleteBuffer(this._glBuffer);if(this._glProgram)this.gl.deleteProgram(this._glProgram);}}
        render(scene,camera){if(this.gl){this._renderWebGL(scene,camera);return;}this._renderCanvas(scene,camera);}
        _renderCanvas(scene,camera){
          const ctx=this.ctx,w=this.domElement.width,h=this.domElement.height;if(!ctx||!w||!h)return;
          this._frame++;const frame=this._frame,now=frame*.016;
          const fovScale=(h*.5)/Math.tan(((camera.fov||74)*Math.PI/180)*.5);
          const cy=Math.cos(camera.rotation.y||0),sy=Math.sin(camera.rotation.y||0),cp=Math.cos(-(camera.rotation.x||0)),sp=Math.sin(-(camera.rotation.x||0));
          // Convert world coordinates into camera space. Yaw uses the camera's forward rotation,
          // not the opposite sign: this keeps rendered left/right and forward/back aligned with WASD.
          const viewPoint=(wx,wy,wz)=>{const dx=wx-camera.position.x,dy=wy-camera.position.y,dz=wz-camera.position.z;const rx=dx*cy-dz*sy,rz1=dx*sy+dz*cy,ry=dy*cp-rz1*sp,rz=dy*sp+rz1*cp,depth=-rz;return{x:rx,y:ry,depth};};
          const projectView=(v)=>v.depth<=.14?null:{x:w*.5+(v.x/v.depth)*fovScale,y:h*.5-(v.y/v.depth)*fovScale,depth:v.depth};
          const project=(wx,wy,wz)=>projectView(viewPoint(wx,wy,wz));
          const clipNear=(poly)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ain=a.depth>.14,bin=b.depth>.14;if(ain&&bin)out.push(b);else if(ain&&!bin){const t=(.14-a.depth)/(b.depth-a.depth);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,depth:.14001});}else if(!ain&&bin){const t=(.14-a.depth)/(b.depth-a.depth);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,depth:.14001},b);}}return out;};
          const horizon=Math.max(0,Math.min(h,h*.5+Math.tan(camera.rotation.x||0)*fovScale));
          // Atmospheric sky and a distant emergency-light haze.
          let g=ctx.createLinearGradient(0,0,0,Math.max(1,horizon));g.addColorStop(0,'#030811');g.addColorStop(.48,'#091522');g.addColorStop(1,'#1a202a');ctx.fillStyle=g;ctx.fillRect(0,0,w,horizon);
          ctx.fillStyle='rgba(104,145,166,.05)';ctx.fillRect(0,horizon-18,w,42);
          g=ctx.createLinearGradient(0,horizon,0,h);g.addColorStop(0,'#141d25');g.addColorStop(.48,'#202a31');g.addColorStop(1,'#080e14');ctx.fillStyle=g;ctx.fillRect(0,horizon,w,h-horizon);
          // Floor tiling recedes in perspective, adding readable depth without external textures.
          const gx0=Math.floor(camera.position.x/3)*3,gz0=Math.floor(camera.position.z/3)*3;
          ctx.lineWidth=Math.max(.7,w/1500);ctx.strokeStyle='rgba(148,177,190,.095)';
          for(let gx=gx0-21;gx<=gx0+21;gx+=4.2){const p1=project(gx,0,gz0-48),p2=project(gx,0,gz0+20);if(p1&&p2){ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();}}
          for(let gz=gz0-36;gz<=gz0+12;gz+=4){const p1=project(gx0-30,0,gz),p2=project(gx0+30,0,gz);if(p1&&p2){ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();}}
          // A few broken tile seams and stains make the abandoned ward feel less procedural.
          for(let i=0;i<7;i++){const x=((i*137+Math.floor(camera.position.x*3))%w+w)%w,y=horizon+((i*71+Math.floor(camera.position.z*5))%(Math.max(1,h-horizon)));const r=2+(i%5)*1.6;ctx.fillStyle=i%3===0?'rgba(120,38,42,.055)':'rgba(160,178,184,.035)';ctx.beginPath();ctx.ellipse(x,y,r*1.8,r*.55,(i%7)*.17,0,Math.PI*2);ctx.fill();}
          let flashOn=false,lanternOn=false;const faces=this._faces||(this._faces=[]),shadows=this._shadows||(this._shadows=[]);faces.length=0;shadows.length=0;
          const rotateLocal=(x,y,z,o)=>{let rx=x,ry=y,rz=z;if(o.rotation?.z){const a=o.rotation.z,c=Math.cos(a),s=Math.sin(a);[rx,ry]=[rx*c-ry*s,rx*s+ry*c];}if(o.rotation?.x){const a=o.rotation.x,c=Math.cos(a),s=Math.sin(a);[ry,rz]=[ry*c-rz*s,ry*s+rz*c];}if(o.rotation?.y){const a=o.rotation.y,c=Math.cos(a),s=Math.sin(a);[rx,rz]=[rx*c+rz*s,-rx*s+rz*c];}return[rx,ry,rz];};
          const quadZPos={idx:[5,4,7,6],shade:.78,face:'side'},quadZNeg={idx:[0,1,2,3],shade:.83,face:'side'};
          const quadXPos={idx:[1,5,6,2],shade:.72,face:'side'},quadXNeg={idx:[4,0,3,7],shade:.66,face:'side'};
          const quadTop={idx:[3,2,6,7],shade:1.12,face:'top'};
          const collect=(obj,ox,oy,oz)=>{
            if(!obj.visible)return;
            if(obj.target&&obj.intensity>.5)flashOn=true;
            if(!obj.target&&obj.intensity>.8&&obj.distance===11)lanternOn=true;
            const wx=ox+obj.position.x,wy=oy+obj.position.y,wz=oz+obj.position.z;
            if(obj!==scene){const cdx=wx-camera.position.x,cdz=wz-camera.position.z;const renderLimit=this._canvasRenderDistance||52;if(cdx*cdx+cdz*cdz>renderLimit*renderLimit)return;}
            if(obj.geometry&&obj.material&&!obj.isGrid){
              const geo=obj.geometry,m=obj.material;
              if(geo.shape==='sphere'){
                const c=project(wx,wy,wz);if(c&&c.depth<92){const radius=Math.max(1.5,(geo.w||.3)*.5*(fovScale/c.depth));faces.push({kind:'sphere',c,rad:radius,depth:c.depth,m,wx,wy,wz});}
              }else{
                const hw=(geo.w||1)*.5*(obj.scale?.x||1),hh=(geo.h||1)*.5*(obj.scale?.y||1),hd=(geo.d||1)*.5*(obj.scale?.z||1);
                if(hh<.04&&wy<.05){for(const child of obj.children)collect(child,wx,wy,wz);return;}
                const local=[[-hw,-hh,-hd],[hw,-hh,-hd],[hw,hh,-hd],[-hw,hh,-hd],[-hw,-hh,hd],[hw,-hh,hd],[hw,hh,hd],[-hw,hh,hd]];
                const corners=local.map(v=>{const r=rotateLocal(v[0],v[1],v[2],obj);return viewPoint(wx+r[0],wy+r[1],wz+r[2]);});
                const rotY=obj.rotation?.y||0,cc=Math.cos(rotY),ss=Math.sin(rotY);
                const camDX=camera.position.x-wx,camDZ=camera.position.z-wz;
                const localCamX=camDX*cc-camDZ*ss,localCamZ=camDX*ss+camDZ*cc;
                const q0=localCamZ>=0?quadZPos:quadZNeg,q1=localCamX>=0?quadXPos:quadXNeg;
                for(let qi=0;qi<3;qi++){
                  const q=qi===0?q0:(qi===1?q1:quadTop);
                  const clipped=clipNear(q.idx.map(k=>corners[k]));if(clipped.length<3)continue;
                  const pts=clipped.map(projectView).filter(Boolean);if(pts.length<3)continue;
                  const d=pts.reduce((a,p)=>a+p.depth,0)/pts.length;
                  if(d>.15&&d<105)faces.push({kind:'quad',pts,depth:d,shade:q.shade,m,face:q.face});
                }
/* Contact shadows are disabled in the lightweight renderer to avoid per-object radial gradients. */
              }
            }
            for(const child of obj.children)collect(child,wx,wy,wz);
          };
          collect(scene,0,0,0);
          // Lightweight painter's pass: flat material fills avoid hundreds of CanvasGradient
          // allocations per frame (the previous main source of multi-second frame times).
          faces.sort((a,b)=>b.depth-a.depth);
          const lightBoost=flashOn?1.20:(lanternOn?1.08:.76);
          const firstFace=Math.max(0,faces.length-(this._canvasFaceLimit||1200));
          for(let faceIndex=firstFace;faceIndex<faces.length;faceIndex++){const f=faces[faceIndex];
            const m=f.m||{},hex=m.color!==undefined?m.color:0x334155,em=m.emissive||0;
            const r=(hex>>16)&255,gr=(hex>>8)&255,b=hex&255;
            const er=(em>>16)&255,eg=(em>>8)&255,eb=em&255;
            const fog=Math.max(.16,Math.min(1,1-f.depth/(flashOn?82:60)));
            const mult=fog*(f.shade||1)*lightBoost;
            const cr=Math.min(255,Math.round(r*mult+er*.72));
            const cg=Math.min(255,Math.round(gr*mult+eg*.72));
            const cb=Math.min(255,Math.round(b*mult+eb*.72));
            ctx.globalAlpha=m.opacity!==undefined?m.opacity:1;
            if(f.kind==='sphere'){
              ctx.fillStyle=`rgb(${cr},${cg},${cb})`;
              ctx.beginPath();ctx.arc(f.c.x,f.c.y,f.rad,0,Math.PI*2);ctx.fill();
            }else{
              const p=f.pts;
              ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
              for(let i=1;i<p.length;i++)ctx.lineTo(p[i].x,p[i].y);
              ctx.closePath();
              if(m.mapCanvas){
                ctx.save();ctx.clip();
                const minX=Math.min(...p.map(v=>v.x)),maxX=Math.max(...p.map(v=>v.x));
                const minY=Math.min(...p.map(v=>v.y)),maxY=Math.max(...p.map(v=>v.y));
                if(maxX-minX>4&&maxY-minY>4)ctx.drawImage(m.mapCanvas,minX,minY,maxX-minX,maxY-minY);
                ctx.restore();
              }else{
                ctx.fillStyle=`rgb(${cr},${cg},${cb})`;ctx.fill();
              }
              // A single thin outline keeps room edges legible without glow/shadow passes.
              /* Per-face outline intentionally omitted in performance mode. */
            }
          }
          ctx.globalAlpha=1;
          // Minimal atmosphere: no full-screen radial gradients or animated film-grain loop.
          if(flashOn){ctx.fillStyle='rgba(190,220,235,.035)';ctx.fillRect(w*.24,h*.2,w*.52,h*.62);}
          if(lanternOn){ctx.fillStyle='rgba(255,181,91,.025)';ctx.fillRect(w*.32,h*.35,w*.36,h*.4);}
          // Small dust count preserves atmosphere while keeping frame cost predictable.
          ctx.save();ctx.globalCompositeOperation='screen';
          for(const d of this._dust){
            const px=(d.x*w+frame*d.s*w*.42)%w;
            const py=(d.y*h+Math.sin(frame*.012+d.x*18)*3)%h;
            if(py>horizon-8){ctx.globalAlpha=d.a*(flashOn?1.25:.6);ctx.fillStyle='#b8c8d0';ctx.fillRect(px,py,1,1);}
          }
          ctx.restore();ctx.globalAlpha=1;
        }
      }
      window.THREE = {
        Color: function (c) { this.hex = c; },
        FogExp2: function (c, d) { this.color = c; this.density = d; },
        Scene, PerspectiveCamera, WebGLRenderer, Group: Obj3D, Mesh, Raycaster, Vector3: Vec3,
        AmbientLight: Obj3D, HemisphereLight: Obj3D,
        PointLight: function (c, i, r) { const o = new Obj3D(); o.color = c; o.intensity = i || 1; o.distance = r || 10; return o; },
        SpotLight: function (c, i, r) { const o = new Obj3D(); o.color = c; o.intensity = i || 1; o.distance = r || 20; o.target = new Obj3D(); return o; },
        BoxGeometry: function (w, h, d) { return { shape: 'box', w, h, d }; },
        PlaneGeometry: function (w, h) { return { shape: 'plane', w, h, d: 0.1 }; },
        SphereGeometry: function (r) { return { shape: 'sphere', w: r * 2, h: r * 2, d: r * 2 }; },
        CylinderGeometry: function (rt, rb, h) { return { shape: 'cyl', w: Math.max(rt, rb) * 2, h, d: Math.max(rt, rb) * 2 }; },
        GridHelper: function () { const o = new Obj3D(); o.isGrid = true; return o; },
        MeshStandardMaterial: function (opts) { return Object.assign({ color: 0x334155 }, opts || {}); },
        MeshBasicMaterial: function (opts) { const m = Object.assign({ color: 0xffffff }, opts || {}); if (m.map && m.map.canvas) m.mapCanvas = m.map.canvas; return m; },
        CanvasTexture: function (canvas) { return { canvas }; },
        DoubleSide: 2, PCFSoftShadowMap: 2, SRGBColorSpace: 'srgb'
      };
    }


window.playHorror3D = playHorror3D;
window.initOfflineThreeEngine = initOfflineThreeEngine;
Object.defineProperty(window, 'horror3D', {
  configurable: true,
  get: function(){ return horror3D; },
  set: function(value){ horror3D = value; }
});
})();
