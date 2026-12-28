window.addEventListener("DOMContentLoaded",()=>{const t=document.createElement("script");t.src="https://www.googletagmanager.com/gtag/js?id=G-W5GKHM0893",t.async=!0,document.head.appendChild(t);const n=document.createElement("script");n.textContent="window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-W5GKHM0893');",document.body.appendChild(n)});// very important, if you don't know what it is, don't touch it
// 非常重要，不懂代码不要动，这里可以解决80%的问题，也可以生产1000+的bug
const hookClick = (e) => {
    const origin = e.target.closest('a')
    const isBaseTargetBlank = document.querySelector(
        'head base[target="_blank"]'
    )
    console.log('origin', origin, isBaseTargetBlank)
    if (
        (origin && origin.href && origin.target === '_blank') ||
        (origin && origin.href && isBaseTargetBlank)
    ) {
        e.preventDefault()
        console.log('handle origin', origin)
        location.href = origin.href
    } else {
        console.log('not handle origin', origin)
    }
}
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>TOTO 桌面小组件</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:"Microsoft Yahei",sans-serif}
body{background:transparent;overflow:hidden}
.wrap{
  position:fixed;
  right:10px;top:100px;
  width:320px;
  background:rgba(255,255,255,0.85);
  backdrop-filter:blur(10px);
  border-radius:16px;
  box-shadow:0 4px 20px rgba(0,0,0,0.15);
  transition: transform 0.3s ease, width 0.3s ease;
  z-index:999;
}
/* 停靠收缩状态 */
.wrap.dock-hide{
  transform: translateX(calc(100% - 42px));
}
.dock-trigger{
  position:absolute;
  left:0;top:0;
  width:42px;height:100%;
  cursor:pointer;
  display:flex;align-items:center;justify-content:center;
  font-weight:bold;color:#333;
}
.header{
  padding:12px 14px;
  display:flex;justify-content:space-between;align-items:center;
  border-bottom:1px solid #eee;
}
.title{font-weight:bold;font-size:16px}
.btn-group button{
  border:none;background:#eee;padding:4px 8px;border-radius:6px;
  cursor:pointer;font-size:12px;margin-left:4px;
}
.content{padding:14px;max-height:520px;overflow-y:auto}
.section{margin-bottom:14px}
.section h4{margin-bottom:8px;color:#444;font-size:14px}
/* 喝水模块 */
.water-info{margin-bottom:8px;font-size:13px;color:#555}
.water-progress{
  width:100%;height:12px;background:#e8e8e8;border-radius:9px;overflow:hidden;margin:8px 0;
}
.water-bar{height:100%;background:#42a5f5;width:0%}
.water-btn{
  width:100%;padding:8px;border:none;background:#42a5f5;color:#fff;border-radius:8px;
  cursor:pointer;margin-top:6px;
}
.countdown{
  padding:10px;background:#f0f7ff;border-radius:10px;text-align:center;margin:10px 0;
  font-size:15px;font-weight:500;
}
/* 待办 */
.todo-tabs{display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap}
.todo-tab{
  padding:4px 8px;border-radius:6px;background:#eee;font-size:12px;cursor:pointer;
}
.todo-tab.active{background:#42a5f5;color:white}
.todo-input{
  width:100%;padding:7px;border:1px solid #ddd;border-radius:8px;margin-bottom:8px;
}
.todo-item{
  display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f3f3f3;
  font-size:13px;
}
.todo-item del{color:#999}
</style>
</head>
<body>
<div class="wrap" id="wrap">
  <div class="dock-trigger">TOTO</div>
  <div class="main-panel">
    <div class="header">
      <div class="title">TOTO 桌面小组件</div>
      <div class="btn-group">
        <button id="btnTop">置顶</button>
        <button id="btnReset">重置喝水</button>
      </div>
    </div>
    <div class="content">
      <div class="section">
        <div class="countdown" id="countdown"></div>
      </div>
      <div class="section">
        <h4>💧 喝水记录（单次 +150ml｜目标 2000ml）</h4>
        <div class="water-info">已喝：<span id="drank">0</span> ml｜剩余：<span id="remain">2000</span> ml</div>
        <div class="water-progress"><div class="water-bar" id="waterBar"></div></div>
        <button class="water-btn" id="drinkBtn">✅ 我喝完一杯（150ml）</button>
        <div id="waterTip" style="margin-top:8px;font-size:12px;color:#666"></div>
      </div>
      <div class="section">
        <h4>📋 待办事项</h4>
        <div class="todo-tabs">
          <span class="todo-tab active" data-type="day">本日</span>
          <span class="todo-tab" data-type="week">本周</span>
          <span class="todo-tab" data-type="month">本月</span>
          <span class="todo-tab" data-type="year">本年</span>
        </div>
        <input class="todo-input" id="todoInput" placeholder="输入待办，回车添加">
        <div id="todoList"></div>
      </div>
    </div>
  </div>
</div>

<script>
// ========== 配置 ==========
const config = {
  workStart: "08:30",
  lunchStart: "11:30",
  workAfternoon: "13:30",
  offWork: "17:00",
  targetWater: 2000,
  perDrink: 150,
  // 喝水提醒时间点
  remindTimeList: ["09:00","09:40","10:20","11:00","13:50","14:30","15:10","15:50","16:30"]
};

// 状态
let state = JSON.parse(localStorage.getItem("totoState")) || {
  drank:0,
  todo:{day:[],week:[],month:[],year:[]},
  topFixed:false,
  dockHidden:false
};
let currentTodoType = "day";
let notifiedList = [];

const wrap = document.getElementById("wrap");
const drankEl = document.getElementById("drank");
const remainEl = document.getElementById("remain");
const waterBar = document.getElementById("waterBar");
const drinkBtn = document.getElementById("drinkBtn");
const waterTip = document.getElementById("waterTip");
const countdownEl = document.getElementById("countdown");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const btnTop = document.getElementById("btnTop");
const btnReset = document.getElementById("btnReset");

// 保存本地
function save(){
  localStorage.setItem("totoState",JSON.stringify(state));
}

// 喝水渲染
function renderWater(){
  const r = config.targetWater - state.drank;
  drankEl.textContent = state.drank;
  remainEl.textContent = r > 0 ? r : 0;
  const pct = Math.min(100, state.drank / config.targetWater * 100);
  waterBar.style.width = pct + "%";
}
drinkBtn.onclick = ()=>{
  state.drank += config.perDrink;
  save(); renderWater();
};
btnReset.onclick = ()=>{
  state.drank = 0; save(); renderWater();
};

// 下班倒计时
function parseTime(str){
  const [h,m] = str.split(":").map(Number);
  const now = new Date();
  const t = new Date(now);
  t.setHours(h,m,0,0);
  return t;
}
function updateCountdown(){
  const now = new Date();
  const off = parseTime(config.offWork);
  if(now > off){
    countdownEl.innerText = "✅ 已经下班啦";
    return;
  }
  const diff = off - now;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000)/60000);
  const s = Math.floor((diff % 60000)/1000);
  countdownEl.innerText = `⏰ 距离下班：${h}时${m}分${s}秒`;
}

// 浏览器通知
function requestNotify(){
  if(Notification.permission !== "granted") Notification.requestPermission();
}
function showNotify(title,body){
  if(Notification.permission === "granted") new Notification(title,{body});
}
// 喝水定时提醒
function checkWaterRemind(){
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}`;
  if(config.remindTimeList.includes(timeStr) && !notifiedList.includes(timeStr)){
    showNotify("TOTO 喝水提醒","到时间喝水啦，一次 150 ml");
    waterTip.innerText = "🔔 喝水提醒！";
    notifiedList.push(timeStr);
  }
}

// 待办渲染
function renderTodo(){
  todoList.innerHTML = "";
  const list = state.todo[currentTodoType];
  list.forEach((item,idx)=>{
    const div = document.createElement("div");
    div.className = "todo-item";
    div.innerHTML = `
      <span ${item.done ? "style='text-decoration:line-through;color:#999'" : ""}>${item.text}</span>
      <span>
        <button style="border:none;background:#ddd;padding:2px 4px;border-radius:4px;font-size:11px" data-idx="${idx}" class="todo-done">✓</button>
        <button style="border:none;background:#ddd;padding:2px 4px;border-radius:4px;font-size:11px" data-idx="${idx}" class="todo-del">×</button>
      </span>`;
    todoList.appendChild(div);
  })
}
todoInput.onkeydown = (e)=>{
  if(e.key === "Enter" && todoInput.value.trim()){
    state.todo[currentTodoType].push({text:todoInput.value.trim(),done:false});
    todoInput.value = ""; save(); renderTodo();
  }
}
document.querySelectorAll(".todo-tab").forEach(tab=>{
  tab.onclick = ()=>{
    document.querySelectorAll(".todo-tab").forEach(t=>t.classList.remove("active"));
    tab.classList.add("active");
    currentTodoType = tab.dataset.type;
    renderTodo();
  }
})
todoList.onclick = (e)=>{
  const idx = Number(e.target.dataset.idx);
  if(e.target.classList.contains("todo-done")){
    state.todo[currentTodoType][idx].done = !state.todo[currentTodoType][idx].done;
  }else if(e.target.classList.contains("todo-del")){
    state.todo[currentTodoType].splice(idx,1);
  }
  save(); renderTodo();
}

// 右侧停靠自动隐藏
wrap.onmouseleave = ()=>{
  const rect = wrap.getBoundingClientRect();
  // 判断贴到屏幕最右侧
  if(rect.right >= window.innerWidth - 10){
    state.dockHidden = true;
    wrap.classList.add("dock-hide");
  }
}
wrap.onmouseenter = ()=>{
  wrap.classList.remove("dock-hide");
  state.dockHidden = false;
}

// 置顶按钮（打包后生效，网页仅标记）
btnTop.onclick = ()=>{
  state.topFixed = !state.topFixed;
  btnTop.innerText = state.topFixed ? "✅已置顶" : "置顶";
  save();
  // 如果是 Tauri 环境，这里可以调用 api 置顶，网页版无效
  showNotify("提示","网页版无法置顶；打包 EXE 后置顶生效");
}

// 初始化
requestNotify();
renderWater();
renderTodo();
updateCountdown();
setInterval(updateCountdown, 1000);
setInterval(checkWaterRemind, 30000);
</script>
</body>
</html>

window.open = function (url, target, features) {
    console.log('open', url, target, features)
    location.href = url
}

document.addEventListener('click', hookClick, { capture: true })
