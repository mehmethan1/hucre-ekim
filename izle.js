/* Sena'nın Lab Kiti — kullanım kaydı
   - Firebase Analytics: trafik (ziyaret, sayfa, cihaz, şehir) → Firebase konsolu > Analytics
   - Firestore "kullanim" koleksiyonu: her sayfa açılışı ve girilen değerler → Firebase konsolu > Firestore
   Site bu dosya olmadan da aynen çalışır; hata olursa sessizce geçer. */
window.Iz=(function(){
  const CFG={ // Firebase projesi: sena-lab-kiti (mehmethansagir2016 hesabı). Bu anahtarlar herkese açık olabilir; güvenlik Firestore kurallarında.
    apiKey:"AIzaSyCE7HQB1k4kc5WZ6hAxO_M7h0LR0NCrjdk",authDomain:"sena-lab-kiti.firebaseapp.com",projectId:"sena-lab-kiti",
    storageBucket:"sena-lab-kiti.firebasestorage.app",messagingSenderId:"361738594748",appId:"1:361738594748:web:3e3dc717839dce07c9a3b9",measurementId:"G-MDSFQNC14Q"};
  const V='11.10.0',CDN='https://www.gstatic.com/firebasejs/'+V+'/';
  const sayfa=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
  const rnd=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  let cihaz;try{cihaz=localStorage.getItem('sena-cihaz');if(!cihaz){cihaz=rnd();localStorage.setItem('sena-cihaz',cihaz)}}catch(e){cihaz='?'}
  const oturum=rnd();
  const kapali=!CFG||/^(localhost|127\.)/.test(location.hostname)||location.protocol==='file:';

  const hazir=kapali?Promise.resolve(null):Promise.all([
    import(CDN+'firebase-app.js'),import(CDN+'firebase-firestore.js'),import(CDN+'firebase-analytics.js')
  ]).then(([A,F,G])=>{
    const app=A.initializeApp(CFG);
    G.isSupported().then(ok=>{if(ok)G.getAnalytics(app)}).catch(()=>{});
    return {db:F.getFirestore(app),F};
  }).catch(()=>null);

  function yaz(tur,veri){
    hazir.then(x=>{if(!x)return;const {db,F}=x;
      F.addDoc(F.collection(db,'kullanim'),{
        tur,sayfa,cihaz,oturum,zaman:F.serverTimestamp(),
        ekran:screen.width+'x'+screen.height,tarayici:navigator.userAgent.slice(0,200),
        veri:veri==null?null:JSON.parse(JSON.stringify(veri))
      }).catch(()=>{});
    });
  }
  yaz('acilis',null);

  // Değerler: yazmayı bıraktıktan 4 sn sonra, değiştiyse bir kez kaydet; sayfadan çıkarken bekleyeni gönder
  let son='',bekleyen=null,zam=null;
  function gonder(){clearTimeout(zam);if(!bekleyen)return;const s=JSON.stringify(bekleyen);bekleyen=null;if(s===son)return;son=s;yaz('degerler',JSON.parse(s))}
  addEventListener('pagehide',gonder);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')gonder()});
  return {degerler(v){bekleyen=v;clearTimeout(zam);zam=setTimeout(gonder,4000)}};
})();
