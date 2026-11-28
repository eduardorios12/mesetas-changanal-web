document.querySelectorAll('.slider').forEach(s=>{const im=[...s.querySelectorAll('img')],d=[...s.querySelectorAll('.dots i')];if(im.length<2)return;let i=0,t;
const go=n=>{im[i].classList.remove('on');d[i]&&d[i].classList.remove('on');i=(n+im.length)%im.length;im[i].classList.add('on');d[i]&&d[i].classList.add('on')};
const auto=()=>{clearInterval(t);t=setInterval(()=>go(i+1),5000)};
s.querySelector('.prev').onclick=()=>{go(i-1);auto()};s.querySelector('.next').onclick=()=>{go(i+1);auto()};
d.forEach((x,k)=>x.onclick=()=>{go(k);auto()});auto()});
const lb=document.getElementById('lb'),lbi=lb.querySelector('img');
document.addEventListener('click',e=>{const im=e.target.closest('.slider img');const a=e.target.closest('.ngal a');
if(im){lbi.src=im.src;lb.classList.add('on')}if(a){e.preventDefault();lbi.src=a.href;lb.classList.add('on')}});
lb.onclick=e=>{if(e.target!==lbi)lb.classList.remove('on')};
document.querySelectorAll('.maptabs button').forEach(b=>b.onclick=()=>{const f=b.closest('.mapframe');f.classList.toggle('sat',b.dataset.v==='sat');f.querySelectorAll('.maptabs button').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelectorAll('.top nav a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu')));
function sendWA(f){const t=`Hola, soy ${f.n.value}. ${f.m.value} (Cel: ${f.c.value} / Email: ${f.e.value})`;window.open('https://wa.me/56923768485?text='+encodeURIComponent(t),'_blank');return false}
