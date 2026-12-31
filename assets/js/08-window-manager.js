/* NEXORA OS v1.7.0 — runtime block 8: window-manager.
   Extracted from v1.6.8; script order preserved. */
(function(){
    if (window.__PTOS_V114_WINDOW_MANAGER__) return;
    window.__PTOS_V114_WINDOW_MANAGER__ = true;
    const storeId = 'app-download-center';
    function storeIsOpen(){
      const store=document.getElementById(storeId);
      return !!(store && !store.classList.contains('hidden') && !store.classList.contains('ptos-app-minimized') && !store.classList.contains('ptos-window-closing'));
    }
    function ensureStoreRestoreTab(){
      let tab=document.getElementById('ptos-store-restore-tab');
      if(!tab){
        tab=document.createElement('button'); tab.id='ptos-store-restore-tab'; tab.type='button';
        tab.innerHTML='<span class="ptos-store-tab-dot"></span><i class="fa-solid fa-store"></i><span>Kho ứng dụng</span>';
        tab.title='Đưa Kho ứng dụng lên trước';
        tab.addEventListener('click',()=>{ if(typeof window.openPTOSAppStore==='function') window.openPTOSAppStore(); });
        document.body.appendChild(tab);
      }
      const store=document.getElementById(storeId);
      const storeZ=Number(store?.style.zIndex||0);
      const otherOpen=[...document.querySelectorAll('.ptos-app-window')].some(w=>w.id!==storeId&&!w.classList.contains('hidden')&&!w.classList.contains('ptos-app-minimized')&&!w.classList.contains('ptos-window-closing')&&Number(w.style.zIndex||0)>storeZ);
      const wantedDisplay=storeIsOpen()&&otherOpen?'inline-flex':'none';
      if(tab.style.display!==wantedDisplay) tab.style.display=wantedDisplay;
    }
    const originalToggle=window.toggleApp;
    if(typeof originalToggle==='function'){
      window.toggleApp=function(appId,...args){
        const keepStoreOpen=appId!==storeId && storeIsOpen();
        const result=originalToggle.call(this,appId,...args);
        if(keepStoreOpen){
          const store=document.getElementById(storeId);
          if(store){
            if(store.__ptosWindowCloseTimer){clearTimeout(store.__ptosWindowCloseTimer);store.__ptosWindowCloseTimer=null;}
            store.classList.remove('hidden','ptos-app-minimized','ptos-window-closing');
            delete store.dataset.ptosMinimized;
            store.classList.add('ptos-window-overlay','ptos-window-open');
          }
        }
        requestAnimationFrame(ensureStoreRestoreTab);
        return result;
      };
    }
    const originalOpenStore=window.openPTOSAppStore;
    if(typeof originalOpenStore==='function'){
      window.openPTOSAppStore=function(...args){
        const result=originalOpenStore.apply(this,args);
        requestAnimationFrame(ensureStoreRestoreTab);
        return result;
      };
    }
    document.addEventListener('click',ev=>{
      if(ev.target.closest('.ptos-window-control')) requestAnimationFrame(ensureStoreRestoreTab);
    },true);
    const observer=new MutationObserver(()=>ensureStoreRestoreTab());
    observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','style']});
    window.addEventListener('resize',()=>{
      document.querySelectorAll('.ptos-app-window:not(.ptos-app-maximized) > .ptos-window-surface').forEach(surface=>{
        const app=surface.closest('.ptos-app-window'); if(app) applySavedPTOSWindowSize(app.id,surface);
      });
    });
    setTimeout(ensureStoreRestoreTab,0);
  })();
