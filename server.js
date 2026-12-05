require("dotenv").config();
const express=require("express"), helmet=require("helmet"), rateLimit=require("express-rate-limit");
const multer=require("multer"), fs=require("fs"), path=require("path"), crypto=require("crypto");
const app=express(), PORT=process.env.PORT||3000, ROOT=__dirname;
const DATA_DIR=process.env.DATA_DIR||path.join(ROOT,"data"), UPLOAD_DIR=process.env.UPLOAD_DIR||path.join(ROOT,"uploads");
const DB_FILE=path.join(DATA_DIR,"db.json");
fs.mkdirSync(DATA_DIR,{recursive:true}); fs.mkdirSync(UPLOAD_DIR,{recursive:true});
const initial={artworks:[],orders:[],messages:[],visits:[],categories:[],exhibitions:[],products:[],banners:[],settings:{}};
function read(){try{return {...initial,...JSON.parse(fs.readFileSync(DB_FILE,"utf8"))}}catch{return structuredClone(initial)}}
let db=read();
for(const k of Object.keys(initial)) if(db[k]===undefined) db[k]=initial[k];
if(!db.categories.length) db.categories=[
{id:"cat-painting",name:"Pikturë",slug:"pikture",description:"Vepra artistike"},
{id:"cat-abstract",name:"Abstrakte",slug:"abstrakte",description:"Art abstrakt"},
{id:"cat-sculpture",name:"Skulpturë",slug:"skulpture",description:"Art tridimensional"},
{id:"cat-frames",name:"Korniza",slug:"korniza",description:"Korniza arti"}];
if(!db.settings.name) db.settings={name:"DADA Art Gallery",tagline:"Arti që i jep hapësirës një shpirt.",phone:process.env.GALLERY_PHONE||"",email:process.env.GALLERY_EMAIL||"",address:process.env.GALLERY_ADDRESS||"",municipality:process.env.GALLERY_MUNICIPALITY||"Prishtinë",country:"Kosovë",instagram:"",facebook:""};
if(!db.settings.heroImage) db.settings.heroImage="/images/dada-hero-3d.png";
if(!db.settings.heroEyebrow) db.settings.heroEyebrow="Një hapësirë për artin dhe emocionin";
if(!db.settings.heroTitle) db.settings.heroTitle="Arti që i jep shpirt hapësirës.";
if(!db.settings.heroDescription) db.settings.heroDescription="Zbuloni vepra që tregojnë histori, sjellin karakter dhe krijojnë lidhje të veçanta mes artit dhe ambientit tuaj.";
if(!db.settings.introTitle) db.settings.introTitle="Ku çdo vepër ka një histori";
if(!db.settings.introDescription) db.settings.introDescription="Një përzgjedhje artistike e krijuar për ata që e shohin artin si më shumë se dekor — si mënyrë për të shprehur identitetin dhe për të krijuar atmosferë.";
// Clearly labelled sample content gives the dedicated pages a complete layout until the gallery supplies official media.
if(!db.settings.demoContentSeeded&&!db.exhibitions.length) db.exhibitions=[
{id:"sample-exhibition-1",title:"Forma të heshtura",description:"Shembull konceptual i një ekspozite bashkëkohore. Përmbajtja dhe veprat zëvendësohen me materialet zyrtare të galerisë.",date:"Përmbajtje demonstrative",location:"DADA Art Gallery",image:"https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=85",visible:true,sample:true},
{id:"sample-exhibition-2",title:"Drita dhe tekstura",description:"Një prezantim ilustrues i mënyrës se si mund të paraqiten koleksionet tematike dhe ekspozitat e përkohshme.",date:"Përmbajtje demonstrative",location:"DADA Art Gallery",image:"https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=85",visible:true,sample:true},
{id:"sample-exhibition-3",title:"Dialog me hapësirën",description:"Model demonstrues për ekspozita të kuruara. Titulli, përshkrimi, fotografia dhe datat menaxhohen nga Admin Panel.",date:"Përmbajtje demonstrative",location:"DADA Art Gallery",image:"https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=85",visible:true,sample:true}];
function save(){fs.writeFileSync(DB_FILE,JSON.stringify(db,null,2))}
save();
app.disable("x-powered-by"); app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:"2mb"})); app.use(express.urlencoded({extended:true}));
const secret=process.env.SESSION_SECRET||"local-dev-change-this-secret";
const adminEmail=(process.env.ADMIN_EMAIL||"admin@dada.gallery").toLowerCase();
const adminPassword=process.env.ADMIN_PASSWORD||"ChangeThisPassword123!";
if(process.env.NODE_ENV==="production"&&(adminPassword==="ChangeThisPassword123!"||secret==="local-dev-change-this-secret")) throw Error("Set ADMIN_PASSWORD and SESSION_SECRET in production.");
const sign=p=>crypto.createHmac("sha256",secret).update(p).digest("hex");
function token(){let p=Buffer.from(JSON.stringify({admin:true,exp:Date.now()+8*3600000})).toString("base64url");return p+"."+sign(p)}
function cookie(req){let x=(req.headers.cookie||"").split(";").map(s=>s.trim()).find(s=>s.startsWith("dada_admin="));return x?decodeURIComponent(x.slice(11)):""}
function isAdmin(req,res,next){let t=cookie(req).split("."),ok=false;if(t.length===2){let expected=sign(t[0]);try{let a=Buffer.from(t[1]),b=Buffer.from(expected);ok=a.length===b.length&&crypto.timingSafeEqual(a,b)&&JSON.parse(Buffer.from(t[0],"base64url")).exp>Date.now()}catch{}}if(ok)return next();res.status(401).json({error:"Ju lutemi kyçuni si administrator."})}
const storage=multer.diskStorage({destination:(_,f,cb)=>cb(null,UPLOAD_DIR),filename:(_,f,cb)=>cb(null,Date.now()+"-"+crypto.randomBytes(5).toString("hex")+path.extname(f.originalname).toLowerCase())});
const upload=multer({storage,limits:{fileSize:50*1024*1024},fileFilter:(_,f,cb)=>cb(null,/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm|quicktime))$/.test(f.mimetype))});
const safe=v=>String(v??"").trim().slice(0,3000), id=()=>crypto.randomUUID();
app.use("/uploads",express.static(UPLOAD_DIR)); app.use(express.static(path.join(ROOT,"public")));
app.use("/api",rateLimit({windowMs:15*60*1000,limit:250,standardHeaders:true,legacyHeaders:false}));
app.get("/api/health",(_,r)=>r.json({ok:true}));
app.get("/api/site",(q,r)=>{const section=safe(q.query.section||"home");const banners=db.banners.filter(x=>x.visible!==false&&(!x.target||x.target==="all"||x.target===section||(section==="home"&&String(x.target).startsWith("category:"))));r.json({settings:db.settings,categories:db.categories,banners})});
app.get("/api/catalog",(_,r)=>r.json({artworks:db.artworks.filter(x=>x.visible!==false),products:db.products.filter(x=>x.visible!==false)}));
app.get("/api/exhibitions",(_,r)=>r.json(db.exhibitions.filter(x=>x.visible!==false)));
app.post("/api/visit",(q,r)=>{let v=String(q.headers["x-forwarded-for"]||q.ip||"unknown").split(",")[0].trim();let day=new Date().toISOString().slice(0,10);let prior=db.visits.find(x=>x.visitor===v);if(!db.visits.some(x=>x.visitor===v&&x.day===day)){db.visits.push({visitor:v,day,firstSeen:prior?.firstSeen||day});if(db.visits.length>20000)db.visits=db.visits.slice(-15000);save()}r.json({ok:true})});
app.post("/api/orders",(q,r)=>{let b=q.body||{},art=db.artworks.find(x=>x.id===safe(b.artworkId)&&x.visible!==false),prod=db.products.find(x=>x.id===safe(b.productId)&&x.visible!==false);if(!art&&!prod)return r.status(404).json({error:"Produkti ose vepra nuk u gjet."});
let o={id:id(),name:safe(b.name),phone:safe(b.phone),email:safe(b.email),address:safe(b.address),municipality:safe(b.municipality),city:safe(b.city),postalCode:safe(b.postalCode),country:safe(b.country||"Kosovë"),note:safe(b.note),itemType:art?"Vepër":"Produkt",artworkId:art?.id||"",productId:prod?.id||"",artworkTitle:art?.title||prod?.name||"",itemName:art?.title||prod?.name||"",itemCategory:art?.category||prod?.category||"",itemImage:art?.image||prod?.image||"",itemDimensions:art?.dimensions||"",status:"E re",createdAt:new Date().toISOString()};
if(!o.name||!o.phone||!o.email||!o.address||!o.municipality)return r.status(400).json({error:"Plotësoni të dhënat e kontaktit dhe adresës."});
db.orders.unshift(o);save();r.status(201).json({ok:true,message:"Porosia u regjistrua me sukses."})});
app.post("/api/contact",(q,r)=>{let b=q.body||{};if(!safe(b.name)||!safe(b.message))return r.status(400).json({error:"Plotësoni emrin dhe mesazhin."});db.messages.unshift({id:id(),name:safe(b.name),email:safe(b.email),phone:safe(b.phone),message:safe(b.message),createdAt:new Date().toISOString(),read:false});save();r.status(201).json({ok:true})});
app.post("/api/admin/login",(q,r)=>{let e=safe(q.body.email).toLowerCase(),p=String(q.body.password||"");let a=Buffer.from(p),b=Buffer.from(adminPassword);if(e!==adminEmail||a.length!==b.length||!crypto.timingSafeEqual(a,b))return r.status(401).json({error:"Email ose fjalëkalim i pasaktë."});r.setHeader("Set-Cookie",`dada_admin=${encodeURIComponent(token())}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800${process.env.NODE_ENV==="production"?"; Secure":""}`);r.json({ok:true})});
app.post("/api/admin/logout",isAdmin,(_,r)=>{r.setHeader("Set-Cookie","dada_admin=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");r.json({ok:true})});
app.get("/api/admin/me",isAdmin,(_,r)=>r.json({email:adminEmail}));
app.get("/api/admin/data",isAdmin,(_,r)=>r.json(db));
app.get("/api/admin/stats",isAdmin,(_,r)=>{const now=new Date(),today=new Date(now);today.setHours(0,0,0,0);const week=new Date(today);week.setDate(week.getDate()-6);const month=new Date(now.getFullYear(),now.getMonth(),1);const inRange=(value,start)=>{const d=new Date(value);return !Number.isNaN(d.getTime())&&d>=start&&d<=now};const visitorFirst=new Map();for(const v of db.visits){const first=v.firstSeen||v.day;const old=visitorFirst.get(v.visitor);if(!old||first<old)visitorFirst.set(v.visitor,first)}const visitors=(start)=>new Set(db.visits.filter(v=>inRange(v.day,start)).map(v=>v.visitor)).size;const newVisitors=(start)=>[...visitorFirst.values()].filter(d=>inRange(d,start)).length;const orders=(start)=>db.orders.filter(o=>inRange(o.createdAt,start)).length;r.json({artworks:db.artworks.length,products:db.products.length,exhibitions:db.exhibitions.length,messages:db.messages.filter(x=>!x.read).length,visitors:new Set(db.visits.map(x=>x.visitor)).size,visitorsToday:visitors(today),visitorsWeek:visitors(week),visitorsMonth:visitors(month),newVisitorsToday:newVisitors(today),newVisitorsWeek:newVisitors(week),newVisitorsMonth:newVisitors(month),orders:db.orders.length,ordersToday:orders(today),ordersWeek:orders(week),ordersMonth:orders(month),newOrders:db.orders.filter(x=>x.status==="E re").length,processingOrders:db.orders.filter(x=>x.status==="Në proces").length,completedOrders:db.orders.filter(x=>x.status==="E përfunduar").length,cancelledOrders:db.orders.filter(x=>x.status==="Anuluar").length})});
const collections=["artworks","categories","exhibitions","products","banners"];
for(const key of collections){
 app.post("/api/admin/"+key,isAdmin,upload.fields([{name:"image",maxCount:1},{name:"video",maxCount:1}]),(q,r)=>{let b=q.body||{},x={...b,id:id(),createdAt:new Date().toISOString(),visible:b.visible!=="false"};if(q.files?.image?.[0])x.image="/uploads/"+q.files.image[0].filename;if(q.files?.video?.[0])x.video="/uploads/"+q.files.video[0].filename;
 if(key==="artworks"&&!x.title)return r.status(400).json({error:"Titulli është i detyrueshëm."});
 if(key==="categories"&&!x.name)return r.status(400).json({error:"Emri është i detyrueshëm."});
 if(key==="categories"&&!x.slug)x.slug=x.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
 db[key].unshift(x);save();r.status(201).json(x)});
 app.patch("/api/admin/"+key+"/:id",isAdmin,upload.fields([{name:"image",maxCount:1},{name:"video",maxCount:1}]),(q,r)=>{let x=db[key].find(y=>y.id===q.params.id);if(!x)return r.status(404).json({error:"Elementi nuk u gjet."});for(let [k,v] of Object.entries(q.body||{}))if(k!=="id")x[k]=k==="visible"?v!=="false":safe(v);if(q.files?.image?.[0])x.image="/uploads/"+q.files.image[0].filename;if(q.files?.video?.[0])x.video="/uploads/"+q.files.video[0].filename;save();r.json(x)});
 app.delete("/api/admin/"+key+"/:id",isAdmin,(q,r)=>{let x=db[key].find(y=>y.id===q.params.id);if(x)for(let k of ["image","video"])if(x[k]?.startsWith("/uploads/")){let p=path.join(UPLOAD_DIR,path.basename(x[k]));if(fs.existsSync(p))fs.unlinkSync(p)}db[key]=db[key].filter(y=>y.id!==q.params.id);save();r.json({ok:true})});
}
app.patch("/api/admin/settings",isAdmin,upload.fields([{name:"heroImage",maxCount:1},{name:"logoImage",maxCount:1},{name:"roomImage",maxCount:1},{name:"ownerImage",maxCount:1}]),(q,r)=>{db.settings={...db.settings,...q.body};if(q.files?.heroImage?.[0])db.settings.heroImage="/uploads/"+q.files.heroImage[0].filename;if(q.files?.logoImage?.[0])db.settings.logoImage="/uploads/"+q.files.logoImage[0].filename;if(q.files?.roomImage?.[0])db.settings.roomImage="/uploads/"+q.files.roomImage[0].filename;if(q.files?.ownerImage?.[0])db.settings.ownerImage="/uploads/"+q.files.ownerImage[0].filename;save();r.json(db.settings)});
app.patch("/api/admin/orders/:id",isAdmin,(q,r)=>{let x=db.orders.find(y=>y.id===q.params.id);if(!x)return r.status(404).json({error:"Porosia nuk u gjet."});if(["E re","Në proces","E përfunduar","Anuluar"].includes(q.body.status))x.status=q.body.status;save();r.json(x)});
app.delete("/api/admin/orders/:id",isAdmin,(q,r)=>{
  const before=db.orders.length;
  db.orders=db.orders.filter(x=>x.id!==q.params.id);
  if(db.orders.length===before)return r.status(404).json({error:"Porosia nuk u gjet."});
  save();r.json({ok:true});
});
app.delete("/api/admin/messages/:id",isAdmin,(q,r)=>{
  const before=db.messages.length;
  db.messages=db.messages.filter(x=>x.id!==q.params.id);
  if(db.messages.length===before)return r.status(404).json({error:"Mesazhi nuk u gjet."});
  save();r.json({ok:true});
});
app.patch("/api/admin/messages/:id",isAdmin,(q,r)=>{let x=db.messages.find(y=>y.id===q.params.id);if(!x)return r.status(404).json({error:"Mesazhi nuk u gjet."});x.read=true;save();r.json(x)});
app.get("/admin",(_,r)=>{r.setHeader("Cache-Control","no-store, no-cache, must-revalidate, private");r.setHeader("Set-Cookie","dada_admin=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");r.sendFile(path.join(ROOT,"public","admin.html"))});
app.get("/about",(_,r)=>r.sendFile(path.join(ROOT,"public","about.html")));
app.get(["/exhibitions","/products"],(q,r)=>r.sendFile(path.join(ROOT,"public","section.html")));
app.get("*",(q,r)=>q.path.startsWith("/api/")?r.status(404).json({error:"Endpoint nuk u gjet."}):r.sendFile(path.join(ROOT,"public","index.html")));
app.listen(PORT,()=>console.log(`DADA Art Gallery running on http://localhost:${PORT}`));
