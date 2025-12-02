console.log('script.js loaded');
function readDB(){return JSON.parse(localStorage.getItem('tbUsersDB')||'{}')}
function writeDB(db){localStorage.setItem('tbUsersDB',JSON.stringify(db))}
function getSession(){return JSON.parse(localStorage.getItem('tbUser')||'null')}
function setSession(u){localStorage.setItem('tbUser',JSON.stringify({username:u}))}
function clearSession(){localStorage.removeItem('tbUser')}
async function loginUser(u,p){
  const db=readDB();
  if(db[u]&&db[u].password===p){setSession(u);return true}
  return false
}
async function registerUser(u,p){
  const db=readDB();
  if(db[u])return false;
  db[u]={username:u,password:p,prefs:[],favs:[],booksQueue:[],bookIndex:0};
  writeDB(db);
  setSession(u);
  return true
}
function logoutUser(){clearSession()}
function deleteUser(u){
  const db=readDB();
  delete db[u];
  writeDB(db)
}
function getCurrentUserData(){
  const s=getSession();
  if(!s)return null;
  return readDB()[s.username]||null
}
function updateCurrentUserData(changes){
  const s=getSession();
  if(!s)return;
  const db=readDB();
  db[s.username]={...db[s.username],...changes};
  writeDB(db)
}
async function fetchBooksByGenres(genres){
  const q=encodeURIComponent(genres.join('|')),
        url=`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=40`;
  try{const r=await fetch(url),d=await r.json();return d.items||[]}catch{return[]}
}
function renderGrid(id,items,template){
  const c=document.getElementById(id);
  c.innerHTML='';
  items.forEach(i=>{
    const w=document.createElement('div');
    w.innerHTML=template(i);
    c.appendChild(w.firstElementChild)
  })
}
let userGenres=[],booksQueue=[],currentIndex=0;
document.addEventListener('DOMContentLoaded',()=>{
  console.log('DOMContentLoaded');
  document.getElementById('start-btn').addEventListener('click',()=>{console.log('Começar clicado');showSection('section-login')});
  document.getElementById('btn-login').addEventListener('click',handleLogin);
  document.getElementById('btn-register').addEventListener('click',handleRegister);
  document.getElementById('btn-save-questionario').addEventListener('click',handleSaveQuestionario);
  document.getElementById('offcanvasPreferences').addEventListener('show.bs.offcanvas',populateOffcanvas);
  document.getElementById('btn-save-prefs-offcanvas').addEventListener('click',handleSaveOffcanvas);
  document.getElementById('btn-logout').addEventListener('click',()=>{logoutUser();initApp()});
  document.getElementById('btn-delete-account').addEventListener('click',handleDeleteAccount);
  document.getElementById('btn-pass').addEventListener('click',loadNextBook);
  document.getElementById('btn-like').addEventListener('click',handleLike);
  document.getElementById('btn-favorites').addEventListener('click',()=>{handleShowFavorites();showSection('section-favoritos')});
  document.getElementById('btn-matches').addEventListener('click',()=>{handleShowMatches();showSection('section-matches')});
  document.getElementById('btn-back-fav').addEventListener('click',()=>showSection('section-app'));
  document.getElementById('btn-back-match').addEventListener('click',()=>showSection('section-app'));
  initApp()
});
function initApp(){
  const sess=getSession(),me=getCurrentUserData();
  if(sess&&me){
    document.getElementById('global-navbar').classList.remove('hidden');
    userGenres=me.prefs;booksQueue=me.booksQueue;currentIndex=me.bookIndex;
    if(userGenres.length){showSection('section-app');loadNextBook()}else showSection('section-questionario')
  }else{document.getElementById('global-navbar').classList.add('hidden');showSection('section-apresentacao')}
}
function showSection(id){
  document.querySelectorAll('main section').forEach(s=>s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden')
}
async function handleLogin(){
  console.log('handleLogin');
  const u=document.getElementById('login-user').value.trim(),
        p=document.getElementById('login-pass').value.trim(),
        msg=document.getElementById('login-msg');
  msg.textContent='';
  if(!u||!p){msg.textContent='Campos obrigatórios';return}
  const ok=await loginUser(u,p);
  console.log('loginUser',ok);
  if(!ok){msg.textContent='Credenciais inválidas';return}
  initApp()
}
async function handleRegister(){
  console.log('handleRegister');
  const u=document.getElementById('recover-user').value.trim(),
        p=document.getElementById('recover-pass').value.trim(),
        msg=document.getElementById('register-msg');
  msg.textContent='';
  if(!u||!p){msg.textContent='Campos obrigatórios';return}
  const ok=await registerUser(u,p);
  console.log('registerUser',ok);
  if(!ok){msg.textContent='Utilizador já existe';return}
  bootstrap.Modal.getOrCreateInstance(document.getElementById('recuperarModal')).hide();
  initApp()
}
function handleDeleteAccount(){
  console.log('handleDeleteAccount');
  const s=getSession();
  if(!s)return;
  deleteUser(s.username);
  logoutUser();
  initApp()
}
async function handleSaveQuestionario(){
  console.log('handleSaveQuestionario');
  const checked=document.querySelectorAll('#section-questionario input[name="genero"]:checked'),
        genres=Array.from(checked).map(cb=>cb.value);
  if(!genres.length){alert('Seleciona pelo menos um género');return}
  const queue=await fetchBooksByGenres(genres),me=getCurrentUserData();
  me.prefs=genres;me.booksQueue=queue;me.bookIndex=0;updateCurrentUserData(me);
  showSection('section-app');
  loadNextBook()
}
function populateOffcanvas(){
  console.log('populateOffcanvas');
  const me=getCurrentUserData();
  if(!me)return;
  document.querySelectorAll('#genero-boxes-offcanvas .btn-check').forEach(cb=>cb.checked=me.prefs.includes(cb.value))
}
async function handleSaveOffcanvas(){
  console.log('handleSaveOffcanvas');
  const checked=document.querySelectorAll('#genero-boxes-offcanvas .btn-check:checked'),
        genres=Array.from(checked).map(cb=>cb.value);
  if(!genres.length){alert('Seleciona pelo menos um género');return}
  const queue=await fetchBooksByGenres(genres),me=getCurrentUserData();
  me.prefs=genres;me.booksQueue=queue;me.bookIndex=0;updateCurrentUserData(me);
  bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('offcanvasPreferences')).hide();
  loadNextBook()
}
async function loadNextBook(){
  console.log('loadNextBook');
  const me=getCurrentUserData();
  if(me.bookIndex>=me.booksQueue.length){
    const q=await fetchBooksByGenres(me.prefs);
    me.booksQueue=q;me.bookIndex=0;updateCurrentUserData(me)
  }
  const item=me.booksQueue[me.bookIndex++];
  updateCurrentUserData(me);
  if(!item){alert('Nenhum livro encontrado');return}
  const info=item.volumeInfo;
  document.getElementById('book-img').src=info.imageLinks?.thumbnail||'';
  document.getElementById('book-title').textContent=info.title||'Sem título';
  document.getElementById('book-desc').textContent=info.description||'Sem sinopse disponível';
  document.getElementById('sinopse-container').classList.add('hidden');
  const btn=document.getElementById('book-link');
  btn.dataset.bookLink=info.infoLink||info.previewLink||'';
  btn.onclick=e=>{e.preventDefault();document.getElementById('sinopse-container').classList.toggle('hidden')}
}
async function handleLike(){
  console.log('handleLike');
  const me=getCurrentUserData();
  const link=document.getElementById('book-link').dataset.bookLink;
  const title=document.getElementById('book-title').textContent;
  const img=document.getElementById('book-img').src;
  const desc=document.getElementById('book-desc').textContent;
  const fav={title,img,desc,link};
  me.favs=me.favs||[];
  if(!me.favs.some(f=>f.link===link)){
    me.favs.push(fav);updateCurrentUserData(me);
    const db=readDB();
    const matches=Object.entries(db).filter(([u,v])=>u!==me.username&&v.favs?.some(x=>x.link===link)).map(([u])=>u);
    if(matches.length){
      const msg=matches.length===1?`Match com ${matches[0]} em "${fav.title}"!`:`Match com ${matches.join(', ')} em "${fav.title}"!`;
      document.getElementById('match-toast-body').textContent=msg;
      bootstrap.Toast.getOrCreateInstance(document.getElementById('match-toast')).show()
    }
  }
  loadNextBook()
}
function handleShowFavorites(){
  console.log('handleShowFavorites');
  const me=getCurrentUserData();
  renderGrid('favoritos-grid',me.favs||[],f=>`
    <a href="${f.link}" target="_blank" class="favorito-item">
      <img src="${f.img}" alt="${f.title}">
      <div class="favorito-content"><h5>${f.title}</h5></div>
    </a>
  `)
}
function handleShowMatches(){
  console.log('handleShowMatches');
  const me=getCurrentUserData(),db=readDB();
  const matches=Object.entries(db).filter(([u,v])=>u!==me.username&&v.favs?.some(f=>me.favs.some(m=>m.link===f.link))).map(([u,v])=>({user:u,common:v.favs.filter(f=>me.favs.some(m=>m.link===f.link)).length}));
  renderGrid('matches-container',matches,m=>`
    <div class="favorito-item"><h5>${m.user}</h5><p>${m.common} livro(s) em comum</p></div>
  `)
}
