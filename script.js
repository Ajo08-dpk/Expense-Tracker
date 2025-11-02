// One Piece Expense Tracker - final v2 (Rupiah formatting, two Lottie players)
function $id(id){return document.getElementById(id);}
function showToast(msg, timeout=2200){
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  $id('toast').appendChild(t);
  setTimeout(()=>{ t.style.opacity=0; setTimeout(()=>t.remove(),400); }, timeout);
}

let expenses = [];
const STORAGE_KEY = 'onePieceExpenses_v2';

// Rupiah formatter
function formatRupiah(value){
  const n = Number(value) || 0;
  return 'Rp' + n.toLocaleString('id-ID');
}

function loadExpenses(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw){ try{ expenses = JSON.parse(raw); }catch(e){ expenses=[]; } }
  renderTable();
  updateStats();
  updateChart();
}
function saveExpenses(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }

// Form handling
const form = $id('expense-form');
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const date = $id('date').value;
  const category = $id('category').value;
  const description = $id('description').value.trim();
  const amount = parseInt($id('amount').value, 10);
  const type = document.querySelector('input[name="type"]:checked').value;
  if(!date || !category || !description || !amount || amount<=0){ showToast('Please complete form with valid values'); return; }
  const expense = { id: Date.now(), date, category, description, amount, type };
  expenses.push(expense);
  saveExpenses();
  renderTable();
  updateStats();
  updateChart();
  showToast('⚓ Expense added!');
  triggerChar();
  form.reset();
  $id('date').value = new Date().toISOString().split('T')[0];
});

function renderTable(){
  const tbody = document.querySelector('#expense-table tbody');
  tbody.innerHTML='';
  expenses.forEach((exp, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="p-2">${idx+1}</td>
      <td class="p-2">${exp.date}</td>
      <td class="p-2">${exp.category}</td>
      <td class="p-2">${exp.description}</td>
      <td class="p-2">${formatRupiah(exp.amount)}</td>
      <td class="p-2">${exp.type}</td>
      <td class="p-2"><button data-id="${exp.id}" class="del-btn px-2 py-1 bg-red-100 rounded">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  document.querySelectorAll('.del-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id = Number(btn.getAttribute('data-id'));
      expenses = expenses.filter(e=>e.id!==id);
      saveExpenses();
      renderTable();
      updateStats();
      updateChart();
      showToast('🗑️ Expense removed');
      triggerChar();
    });
  });
}

function calculateTotals(){
  const totals = { daily:0, weekly:0, monthly:0, total:0 };
  expenses.forEach(e=>{
    const a = Number(e.amount)||0;
    if(e.type==='Daily') totals.daily+=a;
    if(e.type==='Weekly') totals.weekly+=a;
    if(e.type==='Monthly') totals.monthly+=a;
    totals.total+=a;
  });
  return totals;
}

function updateStats(){
  const t = calculateTotals();
  $id('total-daily').textContent = formatRupiah(t.daily);
  $id('total-weekly').textContent = formatRupiah(t.weekly);
  $id('total-monthly').textContent = formatRupiah(t.monthly);
  $id('grand-total').textContent = formatRupiah(t.total);
}

let pieChart=null;
function getCategoryData(){
  const categories = { Food:0, Transport:0, Entertainment:0, Others:0 };
  expenses.forEach(e=>{ categories[e.category] = (categories[e.category]||0) + Number(e.amount||0); });
  return categories;
}

function updateChart(){
  const data = getCategoryData();
  const ctx = document.getElementById('pieChart').getContext('2d');
  const chartData = { labels: Object.keys(data), datasets:[{ data: Object.values(data) }] };
  if(pieChart){
    pieChart.data = chartData;
    pieChart.update();
    return;
  }
  pieChart = new Chart(ctx, {
    type:'pie',
    data: chartData,
    options:{
      responsive:true,
      plugins:{
        legend:{position:'bottom'},
        tooltip:{
          callbacks:{
            label: function(context){
              let label = context.label || '';
              if(label) label += ': ';
              if(context.parsed !== null) label += formatRupiah(context.parsed);
              return label;
            }
          }
        }
      }
    }
  });
}

// PDF generation (jsPDF + autotable)
$id('download-pdf').addEventListener('click', ()=>{
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('🏴‍☠️ One Piece Expense Report', 14, 20);
  doc.setFontSize(10);
  doc.text('Report Generated: ' + new Date().toLocaleString(), 14, 28);
  const totals = calculateTotals();
  doc.text(`Total Daily: ${formatRupiah(totals.daily)}`, 14, 36);
  doc.text(`Total Weekly: ${formatRupiah(totals.weekly)}`, 14, 42);
  doc.text(`Total Monthly: ${formatRupiah(totals.monthly)}`, 14, 48);
  const tableData = expenses.map((e, idx)=>[idx+1, e.date, e.category, e.description, formatRupiah(e.amount), e.type]);
  doc.autoTable({ head:[['#','Date','Category','Description','Amount','Type']], body:tableData, startY:60, theme:'striped', headStyles:{fillColor:[6,102,204]} });
  doc.save(`expense-report-${new Date().toISOString().split('T')[0]}.pdf`);
  showToast('📄 PDF downloaded');
  triggerChar();
});

// Reset all data
$id('reset-all').addEventListener('click', ()=>{
  if(confirm('Clear all data?')){
    expenses=[];
    saveExpenses();
    renderTable();
    updateStats();
    updateChart();
    showToast('All data cleared');
    triggerChar();
  }
});

// Lottie sources (public LottieFiles - sample)
const LUFFY_SRC = 'https://assets4.lottiefiles.com/private_files/lf30_t4oyqmvb.json';
const CHOPPER_SRC = 'https://assets5.lottiefiles.com/packages/lf20_yvkok161.json';

const luffyPlayer = $id('luffyPlayer');
const chopperPlayer = $id('chopperPlayer');

function setLottieSources(){
  try{
    luffyPlayer.setAttribute('src', LUFFY_SRC);
    chopperPlayer.setAttribute('src', CHOPPER_SRC);
    luffyPlayer.style.display='block';
    chopperPlayer.style.display='block';
  }catch(e){
    luffyPlayer.style.display='none';
    chopperPlayer.style.display='none';
  }
}
setLottieSources();

function triggerChar(){
  const wrapper = $id('floating-char');
  wrapper.classList.add('bounce');
  setTimeout(()=>wrapper.classList.remove('bounce'),700);
  try{ luffyPlayer.play(); chopperPlayer.play(); }catch(e){}
}

document.addEventListener('DOMContentLoaded', ()=>{
  $id('date').value = new Date().toISOString().split('T')[0];
  loadExpenses();
  // parallax scroll
  window.addEventListener('scroll', ()=>{
    const s = window.scrollY;
    document.getElementById('parallax').style.transform = `translateY(${s*0.18}px)`;
  });
});
