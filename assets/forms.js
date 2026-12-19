const $=s=>document.querySelector(s), money=v=>new Intl.NumberFormat('ko-KR').format(v)+'원';
const spaceNames={home:'주거 공간',restaurant:'식당 · 카페 · 매장',facility:'의료 · 학교 · 공공시설',haccp:'HACCP업체',other:'기타 공간'};
function collect(form){const d=new FormData(form);return {space:d.get('space'),area:Number(d.get('area')),scope:d.get('scope')||'unknown',frequency:d.get('frequency')||'monthly',severity:d.get('severity')||'unknown',units:Number(d.get('units')||0),fragranceUnits:Number(d.get('fragranceUnits')||0),services:d.getAll('services'),pests:d.getAll('pests'),signs:d.getAll('signs')}}
function displayEstimate(el,e){
 el.replaceChildren();const range=(low,high)=>low===high?money(low):money(low)+' ~ '+money(high);
 const add=(tag,text,cls)=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;el.append(x);return x};
 if(!e.lines.length)add('div','현장 상담 후 안내','estimate-price');
 else if(e.onceMin){add('div',range(e.onceMin,e.onceMax),'estimate-price');add('p','1회 방제 예상 작업비');if(e.monthlyMin){add('div',range(e.monthlyMin,e.monthlyMax),'estimate-price');add('p','별도 월 렌탈료 · 1회 작업비에 합산하지 않습니다.');}}
 else {add('div',range(e.monthlyMin,e.monthlyMax),'estimate-price');add('p','월 예상 금액 · '+(e.manual.length?'계산 가능한 항목만 합산':'선택 항목 합산'));}
 for(const line of e.lines)add('p',line.label+' · '+range(line.min,line.max)+(line.period==='once'?' / 1회':' / 월'),'estimate-line');
 if(e.comparison){const c=e.comparison;add('h3','같은 조건의 관리 방식 비교');const table=document.createElement('table');table.className='quote-comparison';for(const [label,text] of [['정기 관리 (12개월 계약)',range(c.monthlyMin,c.monthlyMax)+' / 월'],['1회 방제',range(c.onceMin,c.onceMax)+' / 1회']]){const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');th.scope='row';th.textContent=label;td.textContent=text;tr.append(th,td);table.append(tr)}el.append(table);add('p','해충 방제만 비교한 금액입니다. 렌탈료는 별도이며, 발생 정도를 모르면 기본 상태로 계산합니다.','estimate-detail');}
 for(const text of e.manual)add('p',text,'manual-line');
 if(e.maintenance)add('p',e.maintenance,'rental-maintenance');add('p',e.contract+' '+e.tax+' '+e.note,'estimate-detail');
}
const quote=$('#quoteForm');if(quote){const status=$('#quoteStatus'),button=quote.querySelector('button[type=submit]');quote.addEventListener('submit',async ev=>{ev.preventDefault();button.disabled=true;status.textContent='예상 견적을 계산하고 있습니다.';try{const requested=collect(quote),signature=JSON.stringify(requested);const r={checklist:requested,estimate:estimate(requested)};if(signature!==JSON.stringify(collect(quote))){status.textContent='입력 내용이 변경되었습니다. 다시 계산해 주세요.';return;}displayEstimate($('#estimateResult'),r.estimate);sessionStorage.setItem('mujinnex-checklist',JSON.stringify(r.checklist));status.textContent='선택하신 상담 내용을 확인해 주세요.';}catch(e){status.textContent=e.message}finally{button.disabled=false}});quote.addEventListener('change',()=>{status.textContent='변경한 내용을 반영하려면 예상 견적을 다시 확인해 주세요.';$('#estimateResult').replaceChildren(document.createTextNode('입력 내용이 변경되었습니다. 예상 견적 확인하기를 눌러주세요.'));sessionStorage.removeItem('mujinnex-checklist')})}

function syncServiceFields(form){
 const values=[...form.querySelectorAll('[name="services"]:checked')].map(x=>x.value),needsWork=values.some(x=>['pest','rodent','legal','sand'].includes(x)),pest=values.includes('pest');
 const area=form.elements.area,scope=form.elements.scope,frequency=form.elements.frequency;
 for(const input of [area,scope]){input.disabled=!needsWork;input.closest('label').hidden=!needsWork;}area.required=needsWork;
 frequency.disabled=!pest;frequency.closest('label').hidden=!pest;
 const fieldset=form.querySelectorAll('fieldset')[2];fieldset.hidden=!pest;fieldset.disabled=!pest;
}
for(const form of [quote].filter(Boolean)){syncServiceFields(form);form.addEventListener('change',()=>syncServiceFields(form));}


function estimate(data){if(!data.services.length)throw Error('필요한 서비스를 하나 이상 선택해 주세요.');const names={pest:'해충 방제',legal:'법정 소독',sand:'모래소독',hygiene:'위생용품 렌탈'};return {lines:[],monthlyMin:0,monthlyMax:0,manual:[data.services.map(s=>names[s]||s).join(' · ')+' 비용은 대상과 작업 내용, 필요한 품목을 확인한 후 개별 안내합니다.'],contract:'계약 조건은 상담 시 확인합니다.',tax:'부가세 포함 여부는 상담 시 확인해 주세요.',note:'최종 견적은 상담 후 확정됩니다.',maintenance:data.services.includes('hygiene')?'위생용품 렌탈 품목과 수량, 점검·교체 주기는 상담 시 안내합니다.':''};}
