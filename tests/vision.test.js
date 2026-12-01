'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {validPhoto,parseResponse,normalizeVision,analyzePhoto}=require('../app/vision');
const {appFactory}=require('../server');
const img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAwMCAJ+XhJ4AAAAASUVORK5CYII=';
const findings={imageQuality:'clara',observations:['Se aprecia una cubierta exterior suelta.'],suggestedSymptomIds:[3,999,3],riskFlags:[],followUpQuestion:'¿Apareció después de un golpe?',limitation:'No se puede inspeccionar el interior.'};

test('Formato y seguridad de fotografías',()=>{
 assert.ok(validPhoto(img));
 assert.equal(validPhoto('data:image/png;base64,'+Buffer.from('imagen falsa').toString('base64')),null);
 assert.equal(validPhoto('data:image/svg+xml;base64,AAAA'),null);
 assert.equal(validPhoto('https://dominio.invalido/photo.png'),null);
 assert.equal(validPhoto('data:image/png;base64,'+'A'.repeat(3000000)),null);
});
test('Normaliza una respuesta visual y evita identificadores no reconocidos',()=>{
 const r=normalizeVision(findings,[1,3,5]);
 assert.deepEqual(r.suggestedSymptomIds,[3]);assert.deepEqual(r.riskFlags,[]);
 assert.equal(r.source,'openai-vision');
 assert.throws(()=>normalizeVision({},[3]),/inválida/);
 assert.deepEqual(parseResponse({output:[{content:[{type:'output_text',text:JSON.stringify(findings)}]}]}),findings);
});
test('La solicitud de visión se limita a observaciones y no persiste la imagen',async()=>{
 let sent, destination;
 const result=await analyzePhoto({image:img,device:{name:'Robot de logística',type:'robot'},symptoms:[{id:3,label:'No enciende'}],apiKey:'clave-prueba-no-real',fetchImpl:async(url,opts)=>{
   destination=url;sent=JSON.parse(opts.body);assert.match(opts.headers.Authorization,/Bearer/);return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:JSON.stringify(findings)}]}]})};
 }});
 assert.equal(destination,'https://api.openai.com/v1/responses');
 assert.equal(sent.store,false);assert.equal(sent.input[0].content[1].type,'input_image');
 assert.equal(sent.text.format.strict,true);assert.equal(result.suggestedSymptomIds[0],3);
});
test('No finge un resultado sin servicio de visión',async()=>{
 await assert.rejects(analyzePhoto({image:img,device:{name:'Dron',type:'drone'},symptoms:[],apiKey:''}),e=>e.status===503);
});
test('API informa su disponibilidad, valida dispositivo y admite integración simulada',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'omx-photo-'));
 const app=appFactory({dataDir:dir,demoMode:false,visionFn:async()=>({source:'openai-vision',...normalizeVision(findings,[3])})});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${app.server.address().port}`;
 try{
  let res=await fetch(base+'/api/vision/status');let data=await res.json();assert.equal(data.enabled,true);
  res=await fetch(base+'/api/vision/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId:1,image:img})});data=await res.json();assert.equal(res.status,200);assert.equal(data.analysis.observations.length,1);
  res=await fetch(base+'/api/vision/analyze',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId:999,image:img})});assert.equal(res.status,400);
 }finally{await app.close();fs.rmSync(dir,{recursive:true,force:true});}
});
test('Interfaz contiene carga de fotografías, consentimiento, guías navegables',()=>{
 const js=fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8');
 for(const needle of ['diagnosisPhoto','visionConsent','analyzePhoto','applyVisionSymptoms','guidePrev','guideNext','OPENAI_API_KEY'])assert.ok(js.includes(needle));
});
