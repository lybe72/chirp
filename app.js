const DB = {
  posts: "chirp_posts_v2",
  me: "chirp_me_v2",
  users: "chirp_users_v2",
  friends: "chirp_friends_v2"
};

let posts = JSON.parse(localStorage.getItem(DB.posts) || "[]");
let me = JSON.parse(localStorage.getItem(DB.me) || "null");
let users = JSON.parse(localStorage.getItem(DB.users) || "[]");
let friends = JSON.parse(localStorage.getItem(DB.friends) || "[]");

const SEED_USERS = [
  { id:"u2", name:"Лео Леоненко", initials:"ЛЛ", bio:"фотограф", from:"Львів" },
  { id:"u3", name:"Марія Вербицька", initials:"МВ", bio:"малюю котів", from:"Київ" },
  { id:"u4", name:"Олег Дев", initials:"ОД", bio:"фронтендер", from:"Харків" },
  { id:"u5", name:"Зірка Пасічна", initials:"ЗП", bio:"музика · вініл", from:"Одеса" },
  { id:"u6", name:"Тарас Гірник", initials:"ТГ", bio:"бігуни unite", from:"Дніпро" }
];

const SEED_POSTS = [
  { id:1, userId:"u3", text:"Намалювала кота, який виглядає ніби платить податки 😹 #арт", img:"", ts:Date.now()-3600e3, likes:["u2","u4"], comments:[{userId:"u2", text:"топ!"}] },
  { id:2, userId:"u2", text:"Світанок над містом. Без фільтрів 🌅 #фото", img:"", ts:Date.now()-7200e3, likes:["u3"], comments:[] },
  { id:3, userId:"u4", text:"Хто ще юзає var у 2026? 🙋 #js", img:"", ts:Date.now()-10800e3, likes:[], comments:[{userId:"u5", text:"я… не питай 😅"}] }
];

if (!users.length) { users = SEED_USERS; localStorage.setItem(DB.users, JSON.stringify(users)); }
if (!posts.length) { posts = SEED_POSTS; localStorage.setItem(DB.posts, JSON.stringify(posts)); }
if (!me) {
  me = { id:"me", name:"Ти", initials:"Я", bio:"", from:"" };
  localStorage.setItem(DB.me, JSON.stringify(me));
}

function save() {
  localStorage.setItem(DB.posts, JSON.stringify(posts));
  localStorage.setItem(DB.users, JSON.stringify(users));
  localStorage.setItem(DB.friends, JSON.stringify(friends));
  localStorage.setItem(DB.me, JSON.stringify(me));
}

const userById = id => id==="me" ? me : users.find(u=>u.id===id) || {name:"?", initials:"?", id:"?"};
const timeAgo = ts => { const s=(Date.now()-ts)/1e3;
  return s<60?"щойно":s<3600?~~(s/60)+" хв":s<86400?~~(s/3600)+" год":~~(s/86400)+" д"; };
const esc = s => { const d=document.createElement("div"); d.textContent=s; return d.innerHTML; };

let page = "feed";

function render() {
  const app = document.getElementById("app");
  app.innerHTML = "";

  if (page === "feed") renderFeed(app);
  if (page === "friends") renderFriends(app);
  if (page === "profile") renderProfile(app);
}

/* ===== СТРІЧКА ===== */
function renderFeed(app) {
  const c = document.createElement("div");
  c.className = "card composer";
  c.innerHTML = `
    <div class="composer-head">
      <div class="avatar">${me.initials}</div>
      <textarea id="ta" placeholder="Що у тебе нового, ${esc(me.name)}?"></textarea>
    </div>
    <div class="composer-tools">
      <button class="tool" id="add-photo">🖼 Фото</button>
      <button class="tool" id="send-post" style="background:var(--blue);color:#fff;font-weight:700">Опублікувати</button>
    </div>`;
  app.appendChild(c);

  let pendingImg = null;
  c.querySelector("#add-photo").onclick = () => {
    const i = document.createElement("input");
    i.type = "file"; i.accept = "image/*";
    i.onchange = () => {
      const f = i.files[0]; if (!f) return;
      if (f.size > 1.5e6) { alert("Фото до 1.5 МБ, будь ласка"); return; }
      const r = new FileReader();
      r.onload = () => { pendingImg = r.result; alert("Фото додане до поста ✔"); };
      r.readAsDataURL(f);
    };
    i.click();
  };

  c.querySelector("#send-post").onclick = () => {
    const ta = c.querySelector("#ta");
    const txt = ta.value.trim();
    if (!txt && !pendingImg) return;
    posts.unshift({ id:Date.now(), userId:"me", text:txt, img:pendingImg, ts:Date.now(), likes:[], comments:[] });
    save(); render();
  };

  posts.forEach(p => app.appendChild(postCard(p)));
}

function postCard(p) {
  const u = userById(p.userId);
  const el = document.createElement("div");
  el.className = "card post";
  el.innerHTML = `
    <div class="post-head">
      <div class="avatar small">${u.initials}</div>
      <div class="meta"><b>${esc(u.name)}</b><div class="t">${timeAgo(p.ts)} · 🌍</div></div>
    </div>
    ${p.text ? `<div class="ptext">${esc(p.text)}</div>` : ""}
    ${p.img ? `<img class="pimg" src="${p.img}" alt="">` : ""}
    <div class="pstats"><span>👍 ${p.likes.length}</span><span>💬 ${p.comments.length}</span></div>
    <div class="pactions">
      <button class="pa ${p.likes.includes('me')?'on':''}" data-a="like">👍 Подобається</button>
      <button class="pa" data-a="comment">💬 Коментувати</button>
    </div>
    <div class="comments hidden">
      ${p.comments.map(cm => {
        const cu = userById(cm.userId);
        return `<div class="comment"><div class="avatar small">${cu.initials}</div><div class="bubble"><b>${esc(cu.name)}</b> ${esc(cm.text)}</div></div>`;
      }).join("")}
      <div class="comment">
        <div class="avatar small">${me.initials}</div>
        <input class="cinput" placeholder="Напиши коментар…" />
      </div>
    </div>`;

  el.querySelector('[data-a="like"]').onclick = function () {
    const i = p.likes.indexOf("me");
    if (i >= 0) p.likes.splice(i, 1); else p.likes.push("me");
    save(); render();
  };
  el.querySelector('[data-a="comment"]').onclick = () =>
    el.querySelector(".comments").classList.toggle("hidden");
  const ci = el.querySelector(".cinput");
  ci.addEventListener("keydown", e => {
    if (e.key === "Enter" && ci.value.trim()) {
      p.comments.push({ userId:"me", text:ci.value.trim() });
      save(); render();
    }
  });
  return el;
}

/* ===== ДРУЗІ ===== */
function renderFriends(app) {
  const h = document.createElement("div");
  h.className = "card profile-head";
  h.innerHTML = `<h2>Кого додати в друзі</h2>`;
  app.appendChild(h);

  const grid = document.createElement("div");
  grid.className = "friends-grid";
  users.forEach(u => {
    const isFriend = friends.includes(u.id);
    const card = document.createElement("div");
    card.className = "friend-card";
    card.innerHTML = `
      <div class="avatar big">${u.initials}</div>
      <b>${esc(u.name)}</b>
      <p style="font-size:13px;color:var(--dim);margin:4px 0 10px">${esc(u.bio||"")} · ${esc(u.from||"")}</p>
      <button class="${isFriend?'ok':''}">${isFriend ? "Друзі ✓" : "➕ Додати"}</button>`;
    card.querySelector("button").onclick = function () {
      if (friends.includes(u.id)) friends = friends.filter(x=>x!==u.id);
      else friends.push(u.id);
      save(); render();
    };
    grid.appendChild(card);
  });
  app.appendChild(grid);
}

/* ===== ПРОФІЛЬ ===== */
function renderProfile(app) {
  const mine = posts.filter(p=>p.userId==="me");
  const head = document.createElement("div");
  head.className = "card profile-head";
  head.innerHTML = `
    <div class="avatar big">${me.initials}</div>
    <h2 style="margin-top:10px">${esc(me.name)}</h2>
    <p style="color:var(--dim);font-size:14px">${esc(me.bio)||"Додай опис у «Редагувати»"}</p>
    <p style="margin-top:8px;font-size:14px"><b>${mine.length}</b> постів · <b>${friends.length}</b> друзів</p>
    <button id="edit-me" style="margin-top:12px;border:none;background:#e7f3ff;color:var(--blue);font-weight:700;padding:9px 20px;border-radius:8px">Редагувати профіль</button>`;
  app.appendChild(head);

  head.querySelector("#edit-me").onclick = () => {
    const name = prompt("Ім'я:", me.name); if (name===null) return;
    const bio = prompt("Опис:", me.bio||""); if (bio===null) return;
    const ini = prompt("Ініціали (2 літери):", me.initials); if (ini===null) return;
    me.name = name.trim()||me.name;
    me.bio = bio.trim();
    me.initials = (ini.trim()||"Я").slice(0,2).toUpperCase();
    save(); render();
  };

  mine.forEach(p => app.appendChild(postCard(p)));
}

/* ===== НАВІГАЦІЯ ===== */
document.querySelectorAll(".nav-b").forEach(b => b.onclick = () => {
  page = b.dataset.p;
  document.querySelectorAll(".nav-b").forEach(x=>x.classList.toggle("active", x===b));
  render();
});

/* ПОШУК */
document.getElementById("search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase().trim();
  if (!q) { render(); return; }
  const app = document.getElementById("app");
  app.innerHTML = "";
  users.filter(u=>(u.name+u.bio).toLowerCase().includes(q)).forEach(u => {
    app.insertAdjacentHTML("beforeend",
      `<div class="card" style="display:flex;gap:10px;align-items:center">
        <div class="avatar small">${u.initials}</div><b>${esc(u.name)}</b>
        <span style="color:var(--dim);font-size:13px">${esc(u.bio||"")}</span></div>`);
  });
  posts.filter(p=>p.text.toLowerCase().includes(q)).forEach(p=>app.appendChild(postCard(p)));
});

render();
