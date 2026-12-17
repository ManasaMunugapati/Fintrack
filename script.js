const initialTransactions = [
 {id:1,description:"Monthly salary",category:"Salary",date:"2026-12-01",type:"income",amount:52000},
 {id:2,description:"Grocery shopping",category:"Food",date:"2026-12-03",type:"expense",amount:2450},
 {id:3,description:"Freelance design",category:"Freelance",date:"2026-12-05",type:"income",amount:8500},
 {id:4,description:"Electricity bill",category:"Housing",date:"2026-12-07",type:"expense",amount:1800},
 {id:5,description:"New kurta",category:"Shopping",date:"2026-12-09",type:"expense",amount:1299},
 {id:6,description:"Cab rides",category:"Transport",date:"2026-12-11",type:"expense",amount:650},
 {id:7,description:"Project payment",category:"Freelance",date:"2026-12-13",type:"income",amount:4000}
];
let transactions=JSON.parse(localStorage.getItem("fintrack-transactions")||"null")||initialTransactions;
let budgets=JSON.parse(localStorage.getItem("fintrack-budgets")||"null")||{Food:7000,Shopping:5000,Transport:3000,Housing:10000};
const money=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const icons={Food:"🥑",Shopping:"🛍️",Transport:"🚕",Housing:"🏠",Salary:"💼",Freelance:"✦",Health:"♡",Other:"◈"};
const monthKey=d=>d.slice(0,7);
const now=new Date();
document.getElementById("todayLabel").textContent=now.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
function save(){localStorage.setItem("fintrack-transactions",JSON.stringify(transactions));localStorage.setItem("fintrack-budgets",JSON.stringify(budgets));}
function totals(){
 const income=transactions.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
 const expense=transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
 document.getElementById("totalIncome").textContent=money(income);
 document.getElementById("totalExpense").textContent=money(expense);
 document.getElementById("totalBalance").textContent=money(income-expense);
}
function renderTransactions(){
 const filter=document.getElementById("typeFilter").value;
 const list=[...transactions].filter(t=>filter==="all"||t.type===filter).sort((a,b)=>b.date.localeCompare(a.date));
 document.getElementById("transactionRows").innerHTML=list.length?list.map(t=>`<tr><td>${escapeHtml(t.description)}</td><td><span class="category-cell"><span class="category-icon">${icons[t.category]||icons.Other}</span>${t.category}</span></td><td>${new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</td><td><span class="type-pill ${t.type}">${t.type==="income"?"Income":"Expense"}</span></td><td class="align-right amount ${t.type}">${t.type==="income"?"+":"−"}${money(t.amount)}</td></tr>`).join(""):`<tr><td colspan="5" class="empty-row">No transactions found.</td></tr>`;
}
function escapeHtml(str){return str.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderBudgets(){
 const current=monthKey(now.toISOString().slice(0,10));
 const expenses=transactions.filter(t=>t.type==="expense"&&monthKey(t.date)===current);
 document.getElementById("budgetList").innerHTML=Object.entries(budgets).map(([cat,limit])=>{
  const spent=expenses.filter(t=>t.category===cat).reduce((s,t)=>s+t.amount,0),pct=Math.min(100,limit?spent/limit*100:0);
  return `<div class="budget-row"><div class="budget-label"><strong>${icons[cat]||"◈"} &nbsp;${cat}</strong><span>${money(spent)} / ${money(limit)}</span></div><div class="progress"><span class="${pct>85?"warn":""}" style="width:${pct}%"></span></div></div>`;
 }).join("");
}
const monthlyData=[{m:"Jul",income:47000,expense:28000},{m:"Aug",income:49000,expense:31000},{m:"Sep",income:46000,expense:26000},{m:"Oct",income:51000,expense:33000},{m:"Nov",income:54000,expense:35000},{m:"Dec",income:64500,expense:6200}];
function renderChart(){
 const count=+document.getElementById("chartPeriod").value,data=monthlyData.slice(-count),max=Math.max(...data.map(d=>Math.max(d.income,d.expense)));
 document.getElementById("cashFlowChart").innerHTML=data.map(d=>`<div class="chart-month"><div class="bar-pair"><div class="bar" title="Income ${money(d.income)}" style="height:${d.income/max*100}%"></div><div class="bar expense" title="Expenses ${money(d.expense)}" style="height:${d.expense/max*100}%"></div></div><small>${d.m}</small></div>`).join("");
}
const backdrop=document.getElementById("modalBackdrop"),form=document.getElementById("transactionForm");
function openModal(){form.reset();form.elements.date.value=new Date().toISOString().slice(0,10);backdrop.classList.add("show");}
function closeModal(){backdrop.classList.remove("show");}
document.getElementById("addTransaction").onclick=openModal;document.getElementById("addTransactionTop").onclick=openModal;document.getElementById("closeModal").onclick=closeModal;
backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModal();});
form.addEventListener("submit",e=>{
 e.preventDefault();const data=new FormData(form);
 transactions.push({id:Date.now(),description:data.get("description").trim(),amount:+data.get("amount"),type:data.get("type"),category:data.get("category"),date:data.get("date")});
 save();renderAll();closeModal();toast("Transaction added successfully");
});
document.getElementById("typeFilter").addEventListener("change",renderTransactions);
document.getElementById("chartPeriod").addEventListener("change",renderChart);
document.getElementById("editBudget").onclick=()=>{
 const next=prompt("Enter monthly Food budget (₹):",budgets.Food);
 if(next===null)return;if(!Number.isFinite(+next)||+next<=0){toast("Please enter a valid budget");return;}
 budgets.Food=+next;save();renderBudgets();toast("Food budget updated");
};
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function renderAll(){totals();renderTransactions();renderBudgets();renderChart();}
renderAll();
