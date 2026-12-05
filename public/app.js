const $=s=>document.querySelector(s);
let state={artworks:[],products:[],categories:[],banners:[],selected:null,category:"Të gjitha",roomMode:false,settings:{}};
const tr=(x,k)=>window.DADALanguage?.field(x,k)??x?.[k]??"";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(t){const x=$("#toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),3500)}
async function api(url,opt={}){const r=await fetch(url,opt),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Ndodhi një gabim.");return d}
function ratioStyle(x){const w=Number(x.width),h=Number(x.height);return w>0&&h>0?`--media-ratio:${w}/${h}`:"--media-ratio:4/5"}
function card(x){const title=tr(x,"title")||"Pa titull",category=tr(x,"category"),description=tr(x,"description"),img=x.image||"/images/dada-hero-3d.png";const dims=x.dimensions||((x.width&&x.height)?`${x.width} × ${x.height} cm`:"");return `<article class="artcard" data-id="${esc(x.id)}" tabindex="0" role="button" aria-label="Shiko ${esc(title)}"><div class="artimg" style="${ratioStyle(x)}"><img src="${esc(img)}" alt="${esc(title)}" loading="lazy"></div><div class="artmeta"><small>${esc(category||"DADA Collection")}</small><h3>${esc(title)}</h3><p>${esc(tr(x,"artist")||description||"Zbuloni më shumë rreth kësaj vepre.")}</p>${dims?`<p class="card-dimensions">PËRMASAT · ${esc(dims)}</p>`:""}</div></article>`}
function renderCategoryBanner(category){const host=$("#categoryBannerHost");if(!host)return;const items=state.banners.filter(b=>b.target==="category:"+category);host.innerHTML=items.map(b=>`<section class="bannerstrip category-banner" ${b.image?`style="background-image:linear-gradient(90deg,#160d07ed,#382417a8),url('${esc(b.image)}');background-size:cover;background-position:center"`:""}><div><div class="eyebrow">${esc(tr(b,"title")||"Njoftim nga galeria")}</div><h2>${esc(tr(b,"description")||"")}</h2></div>${b.link?`<a class="goldbtn" href="${esc(b.link)}">Zbulo më shumë ↗</a>`:""}</section>`).join("")}
function renderArts(){const q=$("#artSearch").value.trim().toLocaleLowerCase("sq"),cat=state.category;const items=state.artworks.filter(x=>(cat==="Të gjitha"||x.category===cat)&&(!q||[x.title,x.artist,x.category,x.description].join(" ").toLocaleLowerCase("sq").includes(q)));renderCategoryBanner(cat);$("#artGrid").innerHTML=items.length?items.map(card).join(""):'<div class="empty-state"><h3>Nuk ka ende vepra në këtë kategori.</h3><p>Veprat e reja do të publikohen këtu nga DADA Art Gallery.</p></div>';$("#collectionCount").textContent=`${items.length} ${items.length===1?"VEPËR":"VEPRA"}`;document.querySelectorAll("#artGrid .artcard").forEach(el=>{const open=()=>openDetail(state.artworks.find(x=>x.id===el.dataset.id));el.onclick=open;el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}}});window.DADALanguage?.apply()}
function setRoomArtwork(x){
 const image=x.image||"/images/dada-hero-3d.png";
 const parsed=String(x.dimensions||"").match(/(\d+(?:[.,]\d+)?)\s*(?:×|x|X|\*)\s*(\d+(?:[.,]\d+)?)/);
 const toNum=v=>Number(String(v??"").replace(",","."));
 const w=toNum(x.width)||toNum(parsed?.[1])||50;
 const h=toNum(x.height)||toNum(parsed?.[2])||70;
 const roomW=6;
 const roomH=3;
 $("#roomArtworkImage").src=image;$("#roomZoomImage").src=image;$("#inlineRoomImage").src=image;
 // Remove the white/off-white background connected to the image edges. Interior white details stay intact.
 const cleanArtworkBackground=()=>{const imgEl=$("#roomArtworkImage");imgEl.dataset.cleanedSrc="";const source=new Image();if(!/^data:|^blob:|^(?:https?:)?\/\//i.test(image))source.crossOrigin="anonymous";source.onload=()=>{try{const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;ctx.drawImage(source,0,0);const frame=ctx.getImageData(0,0,canvas.width,canvas.height),d=frame.data,wid=canvas.width,hei=canvas.height,total=wid*hei,seen=new Uint8Array(total),queue=new Int32Array(total);let head=0,tail=0;const add=(i)=>{if(i<0||i>=total||seen[i])return;const k=i*4,r=d[k],g=d[k+1],b=d[k+2],bright=Math.min(r,g,b),spread=Math.max(r,g,b)-bright;if(d[k+3]>0&&bright>218&&spread<34){seen[i]=1;queue[tail++]=i;}};for(let xx=0;xx<wid;xx++){add(xx);add((hei-1)*wid+xx)}for(let yy=0;yy<hei;yy++){add(yy*wid);add(yy*wid+wid-1)}while(head<tail){const i=queue[head++],x0=i%wid,y0=(i/wid)|0;d[i*4+3]=0;if(x0>0)add(i-1);if(x0<wid-1)add(i+1);if(y0>0)add(i-wid);if(y0<hei-1)add(i+wid)}ctx.putImageData(frame,0,0);const cleaned=canvas.toDataURL("image/png");if(imgEl.dataset.sourceImage===image){imgEl.src=cleaned;imgEl.dataset.cleanedSrc=image;}}catch(e){/* Keep the original if canvas processing is blocked by the image host. */}};imgEl.dataset.sourceImage=image;imgEl.src=image;source.src=image;};
 cleanArtworkBackground();
 $("#roomArtworkLabel").textContent=tr(x,"title")||"DADA artwork";
 const dims=x.dimensions||`${w} × ${h} cm`;
 $("#roomDimensionLabel").textContent=dims;
 const roomSize=`DHOMA · ${roomW} × ${roomH} m`;
 $("#roomSizeLabel").textContent=roomSize;$("#roomSizeConsole").textContent=roomSize;
 $("#roomViewArtworkTitle").textContent=tr(x,"title")||"DADA artwork";
 $("#roomViewArtworkDimensions").textContent=`VEPRA · ${dims}`;
 $("#roomZoomTitle").textContent=tr(x,"title")||"DADA artwork";
 $("#roomZoomSpecs").textContent=[x.artist,dims,x.medium,x.year].filter(Boolean).join(" · ");
 // Calibrate the artwork against the visible wall in room-view-lounge.png.
 // The wall occupies approximately 79.2% of the room width and 56.5% of its height.
 // Both axes use one identical px/cm scale so a 300 × 200 cm work is exactly
 // half the 6 m wall width and two-thirds of the 3 m wall height.
 const room=$("#virtualRoom"),frame=$("#roomArtworkHotspot"),mount=$(".room-art-frame"),art=$("#roomArtworkImage");
 const vw=room?.clientWidth||window.innerWidth,vh=room?.clientHeight||window.innerHeight;
 const wallWidthPx=vw*.792,wallHeightPx=vh*.565;
 const pxPerCm=Math.min(wallWidthPx/(roomW*100),wallHeightPx/(roomH*100));
 const frameW=Math.max(1,w*pxPerCm),frameH=Math.max(1,h*pxPerCm);
 mount.style.width=`${frameW}px`;mount.style.height=`${frameH}px`;
 mount.style.aspectRatio=`${w} / ${h}`;
 art.style.display="block";art.style.width="100%";art.style.height="100%";
 // Physical dimensions define the visible canvas bounds, not the uploaded file's aspect ratio.
 art.style.objectFit="fill";art.style.objectPosition="center";art.style.background="transparent";
 frame.style.width=`${frameW}px`;frame.style.height=`${frameH}px`;
 frame.style.left="47.3%";frame.style.top="40.8%";
 frame.style.transform="translate(-50%,-50%)";frame.style.maxWidth="none";frame.style.maxHeight="none";

}
function openDetail(x){if(!x)return;state.selected={...x,type:"art"};state.roomMode=false;$("#detailImage").src=x.image||"/images/dada-hero-3d.png";$("#detailImage").alt=x.title||"Vepër artistike";$("#detailPhotoWrap").style.display="grid";$("#roomInline").classList.remove("show");$("#roomSwitch").classList.remove("active");$("#detailTitle").textContent=tr(x,"title");$("#detailCategory").textContent=tr(x,"category")||"DADA";$("#detailDescription").textContent=tr(x,"description");const specs=[x.dimensions||((x.width&&x.height)?`${x.width} × ${x.height} cm`:""),x.medium,x.material,x.year,x.frame].filter(Boolean);$("#detailSpecs").innerHTML=specs.map(v=>`<span>${esc(v)}</span>`).join("");setRoomArtwork(x);$("#detailModal").classList.add("show");$("#detailModal").setAttribute("aria-hidden","false");window.DADALanguage?.apply()}
function closeModal(){$("#detailModal").classList.remove("show");$("#detailModal").setAttribute("aria-hidden","true");}
function closeOrder(){$("#orderModal").classList.remove("show")}
function order(x){state.selected=x;$("#orderItemName").textContent=(window.DADALanguage?.get()==="en"?"Artwork: ":"Vepra: ")+(tr(x,"title")||tr(x,"name"));$("#detailModal").classList.remove("show");$("#orderModal").classList.add("show")}
function enterRoom(){if(state.selected?.type==="art")setRoomArtwork(state.selected);$("#roomExperience").classList.add("show");$("#roomExperience").setAttribute("aria-hidden","false");document.body.style.overflow="hidden"}
function exitRoom(){$("#roomExperience").classList.remove("show");$("#roomExperience").setAttribute("aria-hidden","true");$("#roomZoom").classList.remove("show");document.body.style.overflow=""}
$("#roomSwitch").onclick=()=>enterRoom();
$("#inlineRoomArtwork").onclick=enterRoom;$("#roomArtworkHotspot").onclick=()=>{$("#roomZoom").classList.add("show")};$("#roomZoomClose").onclick=()=>$("#roomZoom").classList.remove("show");$("#roomExit").onclick=exitRoom;window.addEventListener("resize",()=>{if(state.selected?.type==="art")setRoomArtwork(state.selected)});
$("#orderArtwork").onclick=()=>order(state.selected);$("#orderForm").onsubmit=async e=>{e.preventDefault();if(!state.selected)return;const b=Object.fromEntries(new FormData(e.target));b.artworkId=state.selected.id;try{const d=await api("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)});closeOrder();e.target.reset();toast(d.message)}catch(err){toast(err.message)}};
$("#contactForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});e.target.reset();toast("Mesazhi u dërgua. Faleminderit!")}catch(err){toast(err.message)}};
$("#mobileToggle").onclick=()=>$("#navLinks").classList.toggle("open");$("#artSearch").addEventListener("input",renderArts);
async function init(){try{const [site,cat]=await Promise.all([api("/api/site?section=home"),api("/api/catalog")]);state.artworks=cat.artworks||[];state.products=cat.products||[];state.categories=site.categories||[];state.banners=site.banners||[];const s=site.settings||{};state.settings=s;const virtualRoom=$("#virtualRoom");if(virtualRoom&&s.roomImage)virtualRoom.style.backgroundImage=`url("${s.roomImage}")`;if(s.logoImage){const brand=$(".brand");brand.innerHTML=`<img src="${esc(s.logoImage)}" alt="DADA Art Gallery logo">`;brand.classList.add("brand-image");}
if(s.heroImage)$("#homeHero").style.setProperty("--hero-image",`url("${s.heroImage}")`);if(s.introTitleEn&&window.DADALanguage?.get()==="en")$("#introTitle").textContent=s.introTitleEn;else if(s.introTitle)$("#introTitle").textContent=s.introTitle;if(s.introDescriptionEn&&window.DADALanguage?.get()==="en")$("#introDescription").textContent=s.introDescriptionEn;else if(s.introDescription)$("#introDescription").textContent=s.introDescription;if(s.manifestoEyebrowEn&&window.DADALanguage?.get()==="en")$("#manifestoEyebrow").textContent=s.manifestoEyebrowEn;else if(s.manifestoEyebrow)$("#manifestoEyebrow").textContent=s.manifestoEyebrow;if(s.manifestoTitleEn&&window.DADALanguage?.get()==="en")$("#manifestoTitleText").textContent=s.manifestoTitleEn;else if(s.manifestoTitle)$("#manifestoTitleText").textContent=s.manifestoTitle;if(s.manifestoDescriptionEn&&window.DADALanguage?.get()==="en")$("#manifestoDescription").textContent=s.manifestoDescriptionEn;else if(s.manifestoDescription)$("#manifestoDescription").textContent=s.manifestoDescription;if(s.heroEyebrowEn&&window.DADALanguage?.get()==="en")$("#heroEyebrow").textContent=s.heroEyebrowEn;else if(s.heroEyebrow)$("#heroEyebrow").textContent=s.heroEyebrow;if(s.heroTitleEn&&window.DADALanguage?.get()==="en")$("#heroTitleText").textContent=s.heroTitleEn;else if(s.heroTitle)$("#heroTitleText").textContent=s.heroTitle;if(s.heroDescriptionEn&&window.DADALanguage?.get()==="en")$("#heroDescription").textContent=s.heroDescriptionEn;else if(s.heroDescription)$("#heroDescription").textContent=s.heroDescription;
const homeBanners=state.banners.filter(b=>!b.target||b.target==="all"||b.target==="home");$("#homeBannerHost").innerHTML=homeBanners.map(b=>`<section class="bannerstrip home-banner" ${b.image?`style="background-image:linear-gradient(90deg,#160d07ed,#382417a8),url('${esc(b.image)}');background-size:cover;background-position:center"`:""}><div><div class="eyebrow">${esc(tr(b,"title")||"Njoftim nga galeria")}</div><h2>${esc(tr(b,"description")||"")}</h2></div>${b.link?`<a class="goldbtn" href="${esc(b.link)}">Zbulo më shumë ↗</a>`:""}</section>`).join("");const cats=[{value:"Të gjitha",label:"Të gjitha"},...state.categories.map(x=>({value:x.name,label:tr(x,"name")||x.name}))];$("#categories").innerHTML=cats.map((x,i)=>`<button class="chip ${i===0?"active":""}" data-category="${esc(x.value)}" type="button">${esc(x.label)}</button>`).join("");document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.category=b.dataset.category;renderArts()});renderArts();
$("#footerTagline").textContent=(window.DADALanguage?.get()==="en"&&s.taglineEn)||s.tagline||"Arti që i jep hapësirës një shpirt.";$("#contactName").textContent=(window.DADALanguage?.get()==="en"&&s.nameEn)||s.name||"DADA Art Gallery";const enContact=window.DADALanguage?.get()==="en";$("#contactDetails").textContent=[s.phone,s.email,(enContact&&s.addressEn)||s.address,(enContact&&s.municipalityEn)||s.municipality,(enContact&&s.countryEn)||s.country].filter(Boolean).join(" · ");$("#footerContact").textContent=[s.phone,s.email,(enContact&&s.addressEn)||s.address].filter(Boolean).join(" · ");$("#contactLinks").innerHTML=[s.phone?`<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>`:"",s.email?`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`:""].filter(Boolean).join("");document.title=(s.name||"DADA Art Gallery")+" — Art Gallery";window.DADALanguage?.apply();
window.renderDadaLocalized?.();
}catch(e){toast("Nuk u ngarkuan të dhënat: "+e.message)}}
api("/api/visit",{method:"POST"}).catch(()=>{});init();$("#year").textContent=new Date().getFullYear();
document.addEventListener("keydown",e=>{if(e.key==="Escape"){exitRoom();closeModal();closeOrder()}});

$("#roomExperience").addEventListener("pointermove",e=>{const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/r.width*70;const y=(e.clientY-r.top-r.height/2)/r.height*55;e.currentTarget.style.setProperty("--room-pan-x",`${x}px`);e.currentTarget.style.setProperty("--room-pan-y",`${y}px`)});

window.renderDadaLocalized=()=>{
 const cats=[{value:"Të gjitha",label:window.DADALanguage?.get()==="en"?"All":"Të gjitha"},...state.categories.map(x=>({value:x.name,label:tr(x,"name")||x.name}))];
 const host=$("#categories");if(!host)return;
 const current=state.category;
 host.innerHTML=cats.map((x,i)=>`<button class="chip ${x.value===current?"active":""}" data-category="${esc(x.value)}" type="button">${esc(x.label)}</button>`).join("");
 host.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{state.category=b.dataset.category;window.renderDadaLocalized();renderArts()});
};

window.onDadaLanguageChange=()=>{
 if(!state.categories.length)return;
 const s=state.settings||{},en=window.DADALanguage?.get()==="en";
 const val=(key)=>en&&s[key+"En"]?s[key+"En"]:(en?(window.DADALanguage?.translate(s[key]||"")||s[key]||""):(s[key]||""));
 if(val("heroEyebrow"))$("#heroEyebrow").textContent=val("heroEyebrow");
 if(val("heroTitle"))$("#heroTitleText").textContent=val("heroTitle");
 if(val("heroDescription"))$("#heroDescription").textContent=val("heroDescription");
 if(val("introTitle"))$("#introTitle").textContent=val("introTitle");
 if(val("introDescription"))$("#introDescription").textContent=val("introDescription");
 if(val("manifestoEyebrow"))$("#manifestoEyebrow").textContent=val("manifestoEyebrow");
 if(val("manifestoTitle"))$("#manifestoTitleText").textContent=val("manifestoTitle");
 if(val("manifestoDescription"))$("#manifestoDescription").textContent=val("manifestoDescription");
 $("#footerTagline").textContent=(en&&s.taglineEn)||s.tagline||"Arti që i jep hapësirës një shpirt.";$("#contactName").textContent=(en&&s.nameEn)||s.name||"DADA Art Gallery";$("#contactDetails").textContent=[s.phone,s.email,(en&&s.addressEn)||s.address,(en&&s.municipalityEn)||s.municipality,(en&&s.countryEn)||s.country].filter(Boolean).join(" · ");$("#footerContact").textContent=[s.phone,s.email,(en&&s.addressEn)||s.address].filter(Boolean).join(" · ");
 window.renderDadaLocalized?.();
 renderArts();
};
