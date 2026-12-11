const $ = (id) => document.getElementById(id);
const symbolSelect = $('symbolSelect');
const timeframeSelect = $('timeframeSelect');

function updateChart() {
  const symbol = symbolSelect.value;
  const interval = timeframeSelect.value;
  const url = new URL('https://www.tradingview.com/widgetembed/');
  url.searchParams.set('frameElementId', 'tradingview_chart');
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('interval', interval);
  url.searchParams.set('hidesidetoolbar', '0');
  url.searchParams.set('symboledit', '1');
  url.searchParams.set('saveimage', '1');
  url.searchParams.set('toolbarbg', '#0d1422');
  url.searchParams.set('theme', 'dark');
  url.searchParams.set('style', '1');
  url.searchParams.set('timezone', 'Etc/UTC');
  url.searchParams.set('withdateranges', '1');
  url.searchParams.set('hideideas', '1');
  url.searchParams.set('locale', 'en');
  $('tvChart').src = url.toString();
  const pair = symbol.replace('OANDA:', '');
  const names = {EURUSD:'EUR/USD',GBPUSD:'GBP/USD',USDJPY:'USD/JPY',XAUUSD:'XAU/USD',AUDUSD:'AUD/USD',USDCAD:'USD/CAD',USDCHF:'USD/CHF',NZDUSD:'NZD/USD'};
  $('pairDisplay').textContent = names[pair] || pair;
  $('tfDisplay').textContent = ({'5':'5 minutes','15':'15 minutes','60':'1 hour','240':'4 hours','D':'1 day','W':'1 week'})[interval];
  $('journalPair').value = names[pair] || pair;
}
symbolSelect.addEventListener('change', updateChart);
timeframeSelect.addEventListener('change', updateChart);
$('refreshBtn').addEventListener('click', updateChart);
$('todayLabel').textContent = new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).format(new Date()).toUpperCase();

function fmt(n) {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(n < 10 ? 5 : 3);
}
function calculateSignal() {
  const price = Number($('priceInput').value);
  const e20 = Number($('ema20Input').value);
  const e50 = Number($('ema50Input').value);
  const rsi = Number($('rsiInput').value);
  const atr = Number($('atrInput').value);
  const mult = Number($('atrMultInput').value);
  const valid = [$('priceInput'),$('ema20Input'),$('ema50Input'),$('rsiInput'),$('atrInput'),$('atrMultInput')].every(x => x.value.trim() !== '');
  if (!valid || ![price,e20,e50,rsi,atr,mult].every(Number.isFinite) || price<=0 || atr<=0 || mult<=0 || rsi<0 || rsi>100) {
    alert('Enter valid current price, EMA 20, EMA 50, RSI (0–100), ATR and ATR multiplier.');
    return;
  }
  let side = 'WAIT';
  let reason = 'Conditions are mixed. Wait for confirmation.';
  if (e20 > e50 && rsi >= 50 && rsi <= 70 && price > e20) { side='BUY'; reason='Bullish EMA alignment with RSI confirmation.'; }
  else if (e20 < e50 && rsi >= 30 && rsi <= 50 && price < e20) { side='SELL'; reason='Bearish EMA alignment with RSI confirmation.'; }
  const orb = $('signalOrb');
  orb.className = 'signal-orb ' + side.toLowerCase();
  $('orbArrow').textContent = side === 'BUY' ? '↗' : side === 'SELL' ? '↘' : '↔';
  $('orbText').textContent = side;
  $('confidence').textContent = reason;
  $('signalStatus').textContent = side;
  $('signalStatus').className = side === 'BUY' ? '' : side === 'SELL' ? '' : 'wait-text';
  $('signalHint').textContent = side === 'WAIT' ? 'No setup under current rules' : 'Rule-based setup detected';
  $('entryOut').textContent = fmt(price);
  if (side === 'WAIT') {
    ['slOut','tp1Out','tp2Out','tp3Out'].forEach(id => $(id).textContent = '—');
  } else {
    const distance = atr * mult;
    const sign = side === 'BUY' ? 1 : -1;
    $('slOut').textContent = fmt(price - sign*distance);
    $('tp1Out').textContent = fmt(price + sign*distance);
    $('tp2Out').textContent = fmt(price + sign*distance*2);
    $('tp3Out').textContent = fmt(price + sign*distance*3);
  }
  $('signalOrb').scrollIntoView({behavior:'smooth',block:'nearest'});
}
$('calculateBtn').addEventListener('click', calculateSignal);
$('clearBtn').addEventListener('click', () => {
  ['priceInput','ema20Input','ema50Input','rsiInput','atrInput'].forEach(id => $(id).value='');
  $('signalOrb').className='signal-orb wait'; $('orbArrow').textContent='↔'; $('orbText').textContent='WAIT';
  $('confidence').textContent='No calculation yet'; $('signalStatus').textContent='WAIT';
  $('signalHint').textContent='Enter indicator values to calculate';
  ['entryOut','slOut','tp1Out','tp2Out','tp3Out'].forEach(id => $(id).textContent='—');
});

function updateRisk() {
  const balance=Number($('balanceInput').value), pct=Number($('riskInput').value);
  const pips=Number($('stopPipsInput').value), pip=Number($('pipValueInput').value);
  if (![balance,pct,pips,pip].every(Number.isFinite) || balance<=0 || pct<=0 || pips<=0 || pip<=0) {
    $('lotOut').textContent='—'; $('riskMoneyOut').textContent='Enter valid positive values'; return;
  }
  const risk=balance*pct/100, lots=risk/(pips*pip);
  $('lotOut').textContent=lots.toFixed(2)+' lots';
  $('riskMoneyOut').textContent='$'+risk.toFixed(2)+' planned risk';
}
['balanceInput','riskInput','stopPipsInput','pipValueInput'].forEach(id => $(id).addEventListener('input',updateRisk));

const STORAGE_KEY='forexAIJournalV1';
function loadTrades(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []}}
function saveTrades(items){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
function renderTrades(){
  const trades=loadTrades(), body=$('journalRows');
  body.innerHTML='';
  if(!trades.length){body.innerHTML='<tr><td colspan="5" class="empty-row">No trades yet. Add your first trade above.</td></tr>'}
  trades.forEach((t,i)=>{
    const tr=document.createElement('tr');
    [t.date,t.pair,t.direction,(t.result<0?'−':'')+'$'+Math.abs(t.result).toFixed(2)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td)});
    const td=document.createElement('td'),btn=document.createElement('button');btn.className='delete-btn';btn.textContent='Delete';btn.addEventListener('click',()=>{const arr=loadTrades();arr.splice(i,1);saveTrades(arr);renderTrades()});td.appendChild(btn);tr.appendChild(td);body.appendChild(tr);
  });
  const pnl=trades.reduce((s,t)=>s+t.result,0);
  $('tradeCount').textContent=trades.length+' trade'+(trades.length===1?'':'s');
  $('journalPnl').textContent=(pnl<0?'−':'')+'$'+Math.abs(pnl).toFixed(2);
  $('journalPnl').style.color=pnl<0?'var(--red)':'var(--green)';
}
$('addTradeBtn').addEventListener('click',()=>{
  const pair=$('journalPair').value.trim(), direction=$('journalDirection').value, result=Number($('journalResult').value);
  if(!pair || $('journalResult').value.trim()==='' || !Number.isFinite(result)){alert('Enter a pair and a valid trade result.');return}
  const trades=loadTrades();trades.unshift({date:new Date().toLocaleDateString('en-IN'),pair,direction,result});
  saveTrades(trades);$('journalResult').value='';renderTrades();
});
$('menuBtn').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>$('sidebar').classList.remove('open')));
updateChart(); updateRisk(); renderTrades();
