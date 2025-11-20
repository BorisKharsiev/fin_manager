(function(){
const STORAGE_KEY='fm_records_v1';
const SETTINGS_KEY='fm_settings_v1';

function readRecords(){
return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
}
function writeRecords(a){
localStorage.setItem(STORAGE_KEY,JSON.stringify(a));
}
function readSettings(){
return JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}');
}
function writeSettings(s){
localStorage.setItem(SETTINGS_KEY,JSON.stringify(s));
}

function formatMoney(a){
const s=Number(a).toFixed(2);
const settings=readSettings();
const cur=settings.currency||'₽';
if(s.endsWith('.00'))return parseInt(s)+' '+cur;
return s+' '+cur;
}

function updateDashboard(){
const arr=readRecords();
let inc=0,exp=0;
arr.forEach(r=>{
const a=parseFloat(r.amount)||0;
if(r.type==='income')inc+=a;
else exp+=a;
});
const bal=inc-exp;
const settings=readSettings();
const cur=settings.currency||'₽';
const b=document.getElementById('balanceAmount');
if(b)b.textContent=bal.toFixed(2).replace('.00','')+' '+cur;
const i=document.getElementById('totalIncome');
if(i)i.textContent='+'+inc.toFixed(2).replace('.00','')+' '+cur;
const e=document.getElementById('totalExpense');
if(e)e.textContent='-'+exp.toFixed(2).replace('.00','')+' '+cur;
}

function setupAddPage(){
const amount=document.getElementById('amount');
const cat=document.getElementById('category');
const comment=document.getElementById('comment');
const save=document.getElementById('saveBtn');
const tInc=document.getElementById('typeIncome');
const tExp=document.getElementById('typeExpense');
if(!save)return;
function getType(){
return tExp.classList.contains('active')?'expense':'income';
}
tInc.onclick=()=>{tInc.classList.add('active');tExp.classList.remove('active');};
tExp.onclick=()=>{tExp.classList.add('active');tInc.classList.remove('active');};
save.onclick=()=>{
const val=amount.value.trim();
if(!val||isNaN(Number(val))||Number(val)===0){
alert('Введите корректную сумму!');
return;
}
const r={
amount:Number(val).toFixed(2),
category:cat.value||'Прочее',
comment:comment.value||'',
type:getType(),
date:new Date().toLocaleString()
};
const arr=readRecords();
arr.unshift(r);
writeRecords(arr);
updateDashboard();
alert('Запись сохранена!');
amount.value='';
comment.value='';
cat.selectedIndex=0;
};
}

function setupStatsPage(){
const list=document.getElementById('lastRecords');
const chart=document.getElementById('chartArea');
if(!list)return;
const arr=readRecords();
if(!arr.length){
if(chart)chart.innerHTML='<p class="small">Нет данных для отображения графика<br>Добавьте записи о расходах, чтобы увидеть статистику</p>';
list.innerHTML='<p class="small">Записей пока нет<br>Добавьте первую запись, чтобы начать отслеживать финансы</p>';
return;
}
list.innerHTML=arr.slice(0,10).map(r=>`
<div class="record">
<div><b>${r.date}</b></div>
<div>${r.type==='income'?'Доход':'Расход'}: ${formatMoney(r.amount)}</div>
<div>Категория: ${r.category}</div>
<div class="small">Комментарий: ${r.comment||'-'}</div>
</div>
`).join('');
if(chart)chart.innerHTML='<p class="small">График доступен при наличии данных</p>';
}

function setupSettingsPage(){
const cur=document.getElementById('currencySelect');
const clear=document.getElementById('clearBtn');
if(!cur)return;
const s=readSettings();
if(s.currency)cur.value=s.currency;
cur.onchange=()=>{
const st=readSettings();
st.currency=cur.value;
writeSettings(st);
updateDashboard();
alert('Валюта сохранена');
};
clear.onclick=()=>{
if(!confirm('Вы уверены?'))return;
localStorage.removeItem(STORAGE_KEY);
updateDashboard();
alert('Все записи удалены');
};
}

document.addEventListener('DOMContentLoaded',()=>{
updateDashboard();
setupAddPage();
setupStatsPage();
setupSettingsPage();
});
})();
