export default async function handler(req,res){
if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
const apiKey=process.env.GOOGLE_MAPS_API_KEY;if(!apiKey)return res.status(500).json({error:"لم يتم إعداد مفتاح Google داخل الموقع."});
const {mapsUrl}=req.body||{};if(!mapsUrl)return res.status(400).json({error:"ألصق رابط Google Maps."});
try{
const finalUrl=await resolveUrl(mapsUrl);const info=extractInfo(finalUrl);if(!info.name)throw new Error("تعذر قراءة اسم النشاط من الرابط.");
const body={textQuery:info.name,languageCode:"ar",regionCode:"SA",maxResultCount:1};
if(info.lat!==null&&info.lng!==null)body.locationBias={circle:{center:{latitude:info.lat,longitude:info.lng},radius:1000}};
const s=await fetch("https://places.googleapis.com/v1/places:searchText",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":apiKey,"X-Goog-FieldMask":"places.id"},body:JSON.stringify(body)});
const sd=await s.json();if(!s.ok)throw new Error(sd?.error?.message||"فشل البحث");const id=sd?.places?.[0]?.id;if(!id)throw new Error("لم يتم العثور على النشاط.");
const fields=["displayName","formattedAddress","rating","userRatingCount","nationalPhoneNumber","websiteUri","googleMapsUri","regularOpeningHours","currentOpeningHours","photos","primaryTypeDisplayName"].join(",");
const dres=await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=ar&regionCode=SA`,{headers:{"X-Goog-Api-Key":apiKey,"X-Goog-FieldMask":fields}});
const d=await dres.json();if(!dres.ok)throw new Error(d?.error?.message||"تعذر جلب التفاصيل");
return res.status(200).json({name:d.displayName?.text||"",rating:d.rating||null,reviews:d.userRatingCount||0,address:d.formattedAddress||"",phone:d.nationalPhoneNumber||"",website:d.websiteUri||"",mapsUrl:d.googleMapsUri||finalUrl,category:d.primaryTypeDisplayName?.text||"",openNow:d.currentOpeningHours?.openNow??null,hours:d.regularOpeningHours?.weekdayDescriptions||[],photos:(d.photos||[]).slice(0,5).map(p=>`/api/photo?name=${encodeURIComponent(p.name)}`)});
}catch(e){return res.status(500).json({error:e.message||"حدث خطأ"});}}
async function resolveUrl(url){try{const r=await fetch(url,{redirect:"follow"});return r.url||url}catch{return url}}
function extractInfo(url){const d=decodeURIComponent(url);let name="",lat=null,lng=null;const p=d.match(/\/place\/([^/]+)/);if(p)name=p[1].replace(/\+/g," ");const c=d.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);if(c){lat=Number(c[1]);lng=Number(c[2])}if(!name){const q=d.match(/[?&]q=([^&]+)/);if(q)name=q[1].replace(/\+/g," ")}return{name,lat,lng}}
