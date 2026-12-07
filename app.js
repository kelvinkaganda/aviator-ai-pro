const $ = id => document.getElementById(id);
let selectedFile = null, chart = null, lastValues = [];

function parseValues(text) {
  return text.split(/[\s,;|]+/).map(s => Number(s.toLowerCase().replace(/x$/,'').replace(/[×x]/g,'')))
    .filter(n => Number.isFinite(n) && n >= 1 && n <= 100000);
}
function syncCount(){ $('countLabel').textContent = `${parseValues($('valuesInput').value).length} values entered`; }
$('valuesInput').addEventListener('input', syncCount);
$('imageInput').addEventListener('change', e => {
  const file=e.target.files?.[0]; if(!file) return;
  if(!file.type.startsWith('image/')) return;
  selectedFile=file; $('preview').src=URL.createObjectURL(file); $('fileName').textContent=file.name;
  $('previewWrap').classList.remove('hidden'); $('scanBtn').disabled=false; $('scanStatus').textContent='Image ready to scan.';
});
$('removeImage').onclick=()=>{selectedFile=null;$('imageInput').value='';$('previewWrap').classList.add('hidden');$('scanBtn').disabled=true;$('scanStatus').textContent='Select an image to begin.';};
$('scanBtn').onclick=async()=>{
  if(!selectedFile)return;
  if(!window.Tesseract){$('scanStatus').textContent='OCR library did not load. Check your internet connection.';return;}
  $('scanBtn').disabled=true;$('progress').classList.remove('hidden');$('scanStatus').textContent='Reading screenshot…';
  try{
    const result=await Tesseract.recognize(selectedFile,'eng',{logger:m=>{
      if(m.status==='recognizing text'){$('progressBar').style.width=`${Math.round((m.progress||0)*100)}%`;}
    }});
    const raw=result.data.text;
    // OCR is only a first pass. Restrict values to plausible multiplier-shaped tokens.
    const matches=[...raw.matchAll(/(?:^|[\s,])(\d{1,5}[.,]\d{1,3})\s*x?/gmi)].map(m=>m[1].replace(',','.'));
    const values=matches.map(Number).filter(n=>n>=1&&n<=100000);
    $('valuesInput').value=values.map(v=>v.toFixed(2)).join(', ');
    syncCount();
    $('scanStatus').textContent=values.length?`Found ${values.length} possible values. Verify them below.`:'No clear multipliers found. Enter values manually.';
  }catch(err){$('scanStatus').textContent='Could not read this image. Try a clearer screenshot or enter values manually.';}
  $('scanBtn').disabled=false;
};
$('addValueBtn').onclick=()=>{
  const n=Number($('singleValue').value);if(!Number.isFinite(n)||n<1)return;
  const current=$('valuesInput').value.trim();$('valuesInput').value=current?`${current}, ${n.toFixed(2)}`:n.toFixed(2);
  $('singleValue').value='';syncCount();
};
$('singleValue').addEventListener('keydown',e=>{if(e.key==='Enter')$('addValueBtn').click();});
$('clearBtn').onclick=()=>{$('valuesInput').value='';syncCount();$('results').classList.add('hidden');};
function median(a){const s=[...a].sort((x,y)=>x-y),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;}
function pct(n,total){return total?100*n/total:0;}
$('analyzeBtn').onclick=()=>{
  const v=parseValues($('valuesInput').value);
  if(v.length<2){alert('Enter at least two valid multipliers (1.00x or higher).');return;}
  lastValues=v;
  const sorted=[...v].sort((a,b)=>a-b),avg=v.reduce((a,b)=>a+b,0)/v.length,med=median(v);
  $('rounds').textContent=v.length;$('average').textContent=avg.toFixed(2)+'x';$('median').textContent=med.toFixed(2)+'x';$('highest').textContent=Math.max(...v).toFixed(2)+'x';
  const bins=[{label:'1.00–1.49x',lo:1,hi:1.5},{label:'1.50–1.99x',lo:1.5,hi:2},{label:'2.00–4.99x',lo:2,hi:5},{label:'5.00–9.99x',lo:5,hi:10},{label:'10.00x+',lo:10,hi:Infinity}];
  const counts=bins.map(b=>v.filter(x=>x>=b.lo&&x<b.hi).length);
  if(chart)chart.destroy();
  chart=new Chart($('distributionChart'),{type:'bar',data:{labels:bins.map(b=>b.label),datasets:[{data:counts,backgroundColor:['#ff5962','#f07a62','#d4a35b','#8b7bd5','#57b8b1'],borderRadius:7,borderSkipped:false}]},options:{plugins:{legend:{display:false}},scales:{x:{ticks:{color:'#aab4c2'},grid:{display:false}},y:{beginAtZero:true,ticks:{precision:0,color:'#8490a1'},grid:{color:'#252d39'}}}}});
  const thresholds=[1.5,2,3,5,10];
  $('thresholdRows').innerHTML=thresholds.map(t=>{const c=v.filter(x=>x>=t).length,p=pct(c,v.length);return `<div class="threshold-row"><span>≥ ${t.toFixed(2)}x</span><div class="bar"><i style="width:${p}%"></i></div><b>${p.toFixed(1)}%</b></div>`;}).join('');
  const low=v.filter(x=>x<2).length,high=v.filter(x=>x>=10).length;
  const notes=[
    `The sample contains ${v.length} values, ranging from ${Math.min(...v).toFixed(2)}x to ${Math.max(...v).toFixed(2)}x.`,
    `${pct(low,v.length).toFixed(1)}% of the recorded values were below 2.00x; this describes only the uploaded sample.`,
    `${pct(high,v.length).toFixed(1)}% of the recorded values were 10.00x or higher in this sample.`,
    `Mean (${avg.toFixed(2)}x) can be pulled upward by rare large values; median (${med.toFixed(2)}x) is the middle observation.`,
    `A streak or recent sequence does not establish that the next round is more likely to be high or low.`
  ];
  $('insights').innerHTML=notes.map(x=>`<li>${x}</li>`).join('');
  $('valuesList').innerHTML=v.map((x,i)=>`<span class="value-chip">${i+1}. ${x.toFixed(2)}x</span>`).join('');
  $('results').classList.remove('hidden');$('results').scrollIntoView({behavior:'smooth'});
};
$('exportBtn').onclick=()=>{
  if(!lastValues.length)return;
  const csv='round,multiplier\\n'+lastValues.map((v,i)=>`${i+1},${v}`).join('\\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='aviator-history-analysis.csv';a.click();URL.revokeObjectURL(a.href);
};
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
