const toastContainer=document.getElementById('toast-container');
function animateToastShifts(previousPositions){
  toastContainer.querySelectorAll('.toast.is-visible').forEach(item=>{
    const previousTop=previousPositions.get(item);
    if(previousTop===undefined)return;
    const delta=previousTop-item.getBoundingClientRect().top;
    if(Math.abs(delta)<1)return;
    item.animate(
      [{transform:'translateX(0) translateY('+delta+'px)'},{transform:'translateX(0) translateY(0)'}],
      {duration:340,easing:'cubic-bezier(.16,1,.3,1)'}
    );
  });
}
function showToast(message,duration=2200){
  const previousPositions=new Map([...toastContainer.querySelectorAll('.toast.is-visible')].map(item=>[item,item.getBoundingClientRect().top]));
  const item=document.createElement('div');
  item.className='toast';
  item.setAttribute('role','status');
  item.textContent=message;
  toastContainer.prepend(item);
  animateToastShifts(previousPositions);
  requestAnimationFrame(()=>requestAnimationFrame(()=>item.classList.add('is-visible')));
  const timer=setTimeout(()=>dismissToast(item),duration);
  item.dataset.timer=String(timer);
}
function dismissToast(item){
  if(!item.isConnected||item.classList.contains('is-leaving'))return;
  clearTimeout(Number(item.dataset.timer));
  item.classList.remove('is-visible');
  item.classList.add('is-leaving');
  const finish=()=>{
    if(!item.isConnected)return;
    const previousPositions=new Map([...toastContainer.querySelectorAll('.toast.is-visible')].map(node=>[node,node.getBoundingClientRect().top]));
    item.remove();
    animateToastShifts(previousPositions);
  };
  item.addEventListener('transitionend',event=>{
    if(event.propertyName==='transform')finish();
  },{once:true});
  setTimeout(finish,380);
}
document.getElementById('toast-button').addEventListener('click',()=>showToast('操作已完成'));
const select=document.getElementById('sample-select');
const selectTrigger=select.querySelector('.modero-select-trigger');
const selectValue=select.querySelector('.modero-select-value');
const selectOptions=[...select.querySelectorAll('.modero-select-option')];
const selectMenu=select.querySelector('.modero-select-menu');
function setSelectOpen(open,focusOption=false){
  select.classList.toggle('open',open);
  selectTrigger.setAttribute('aria-expanded',String(open));
  if(open&&focusOption){
    const selected=selectOptions.findIndex(option=>option.getAttribute('aria-selected')==='true');
    selectOptions[Math.max(0,selected)].focus();
  }
}
function chooseSelectOption(option){
  selectOptions.forEach(item=>item.setAttribute('aria-selected',String(item===option)));
  selectValue.textContent=option.dataset.value;
  document.getElementById('select-value').textContent='当前选择：'+option.dataset.value;
  setSelectOpen(false);
  selectTrigger.focus();
}
selectTrigger.addEventListener('click',()=>setSelectOpen(!select.classList.contains('open'),true));
selectOptions.forEach((option,index)=>{
  option.addEventListener('click',()=>chooseSelectOption(option));
  option.addEventListener('keydown',event=>{
    let next=index;
    if(event.key==='ArrowDown')next=(index+1)%selectOptions.length;
    else if(event.key==='ArrowUp')next=(index-1+selectOptions.length)%selectOptions.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=selectOptions.length-1;
    else if(event.key==='Escape'){event.preventDefault();setSelectOpen(false);selectTrigger.focus();return}
    else if(event.key==='Tab'){setSelectOpen(false);return}
    else return;
    event.preventDefault();selectOptions[next].focus();
  });
});
selectTrigger.addEventListener('keydown',event=>{
  if(['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){event.preventDefault();setSelectOpen(true,true)}
});
document.addEventListener('pointerdown',event=>{if(!select.contains(event.target))setSelectOpen(false)});
const searchInput=document.getElementById('search-input');document.getElementById('clear-search').addEventListener('click',()=>{searchInput.value='';searchInput.focus()});
const messageInput=document.getElementById('message-input');const messageCount=document.getElementById('message-count');messageInput.addEventListener('input',()=>messageCount.textContent=messageInput.value.length+' / 120');
document.querySelectorAll('input[name="theme"]').forEach(radio=>radio.addEventListener('change',()=>{const names={light:'浅色主题',dark:'深色主题',system:'跟随系统'};document.getElementById('radio-value').textContent='当前选择：'+names[radio.value]}));
const liveSwitch=document.getElementById('live-switch');liveSwitch.addEventListener('change',()=>document.getElementById('switch-value').textContent='动态磁贴当前处于'+(liveSwitch.checked?'开启':'关闭')+'状态。');
const volume=document.getElementById('volume');const volumeValue=document.getElementById('volume-value');function updateRange(){const min=Number(volume.min)||0,max=Number(volume.max)||100,value=Number(volume.value);volume.style.setProperty('--range-fill',((value-min)/(max-min)*100)+'%');volumeValue.textContent=value;}volume.addEventListener('input',updateRange);updateRange();
const backdrop=document.getElementById('dialog-backdrop');const openDialog=()=>{backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');document.getElementById('dialog-cancel').focus()};const closeDialog=()=>{backdrop.classList.remove('open');backdrop.setAttribute('aria-hidden','true')};
document.getElementById('dialog-open').addEventListener('click',openDialog);document.getElementById('dialog-open-secondary').addEventListener('click',openDialog);document.getElementById('dialog-cancel').addEventListener('click',closeDialog);document.getElementById('dialog-confirm').addEventListener('click',()=>{closeDialog();showToast('你选择了继续')});backdrop.addEventListener('click',event=>{if(event.target===backdrop)closeDialog()});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&backdrop.classList.contains('open'))closeDialog()});
const navLinks=[...document.querySelectorAll('.indexbar a')];const sections=navLinks.map(link=>document.querySelector(link.getAttribute('href')));const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id))}),{rootMargin:'-20% 0px -65% 0px'});sections.forEach(section=>observer.observe(section));

const gallerySearch=document.getElementById('gallery-search');
gallerySearch.addEventListener('input',()=>{
  const query=gallerySearch.value.trim().toLocaleLowerCase();
  document.querySelectorAll('.sidebar .indexbar a[href^="#"]').forEach(link=>{
    const target=document.querySelector(link.getAttribute('href'));
    link.hidden=!!query&&!((link.textContent+' '+(target?.textContent||'')).toLocaleLowerCase().includes(query));
  });
});
document.querySelectorAll('.sidebar .indexbar a[href^="#"]').forEach(link=>{
  link.addEventListener('click',()=>{
    document.querySelectorAll('.sidebar .indexbar a').forEach(item=>item.classList.remove('active'));
    link.classList.add('active');
    const label=document.getElementById('current-category');
    if(label)label.textContent=link.textContent.trim();
  });
});
