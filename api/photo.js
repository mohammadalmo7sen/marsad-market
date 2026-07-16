export default async function handler(req,res){
const apiKey=process.env.GOOGLE_MAPS_API_KEY,name=req.query.name;if(!apiKey||!name)return res.status(400).send("Missing");
try{const r=await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=900&key=${apiKey}&skipHttpRedirect=true`);const d=await r.json();if(!r.ok||!d.photoUri)return res.status(404).send("Not found");return res.redirect(302,d.photoUri)}catch{return res.status(500).send("Photo error")}}
