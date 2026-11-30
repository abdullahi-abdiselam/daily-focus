(function(){
  var KEY='daily-focus-v1';
  var state={tasks:[],sessions:0,day:new Date().toDateString(),theme:null};
  try{var raw=localStorage.getItem(KEY);if(raw){var s=JSON.parse(raw);if(s&&Array.isArray(s.tasks))state=Object.assign(state,s);}}catch(e){}
  if(state.day!==new Date().toDateString()){state.day=new Date().toDateString();state.sessions=0;}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
  var $=function(id){return document.getElementById(id)};

  /* theme */
  function applyTheme(){if(state.theme)document.documentElement.setAttribute('data-theme',state.theme);}
  applyTheme();
  $('theme').onclick=function(){
    var dark=state.theme?state.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    state.theme=dark?'light':'dark';applyTheme();save();
  };

  /* tasks */
  function render(){
    var list=$('list');list.innerHTML='';
    if(!state.tasks.length){
      var d=document.createElement('div');d.className='empty';d.textContent='No tasks yet. Add your first one above.';
      list.parentNode.insertBefore(d,list);d.id='emptyMsg';
    }
    var old=$('emptyMsg');if(old&&state.tasks.length)old.remove();
    state.tasks.forEach(function(t){
      var li=document.createElement('li');li.className=t.prio+(t.done?' done':'');
      var cb=document.createElement('input');cb.type='checkbox';cb.checked=t.done;cb.setAttribute('aria-label','Mark done: '+t.text);
      cb.onchange=function(){t.done=cb.checked;save();render();};
      var sp=document.createElement('span');sp.textContent=t.text;
      var del=document.createElement('button');del.type='button';del.textContent='Remove';
      del.onclick=function(){state.tasks=state.tasks.filter(function(x){return x!==t});save();render();};
      li.append(cb,sp,del);list.appendChild(li);
    });
    var done=state.tasks.filter(function(t){return t.done}).length,n=state.tasks.length;
    $('count').textContent=n?done+' of '+n+' finished':'';
    $('pbar').style.width=(n?done/n*100:0)+'%';
    $('sessions').textContent='Sessions finished today: '+state.sessions;
  }
  $('form').onsubmit=function(e){
    e.preventDefault();
    var v=$('task').value.trim();if(!v)return;
    var order={high:0,medium:1,low:2};
    state.tasks.push({text:v,prio:$('prio').value,done:false});
    state.tasks.sort(function(a,b){return order[a.prio]-order[b.prio]});
    $('task').value='';save();render();$('task').focus();
  };
  $('clear').onclick=function(){state.tasks=state.tasks.filter(function(t){return !t.done});save();render();};

  /* timer */
  var C=326.7,minutes=25,total=minutes*60,left=total,tick=null,endAt=0;
  function draw(){
    var m=Math.floor(left/60),s=left%60;
    $('clock').textContent=(m<10?'0':'')+m+':'+(s<10?'0':'')+s;
    $('bar').style.strokeDashoffset=String(C*(1-left/total));
    document.title=tick?$('clock').textContent+' · Daily Focus':'Daily Focus';
  }
  function stop(label){clearInterval(tick);tick=null;$('ring').classList.remove('running');$('state').textContent=label;$('start').textContent=label==='Paused'?'Resume':'Start session';draw();}
  function run(){
    endAt=Date.now()+left*1000;
    $('ring').classList.add('running');$('state').textContent='Focusing';$('start').textContent='Pause';
    tick=setInterval(function(){
      left=Math.max(0,Math.round((endAt-Date.now())/1000));draw();
      if(left===0){state.sessions++;save();render();stop('Session complete');left=total;}
    },250);
  }
  $('start').onclick=function(){if(tick)stop('Paused');else run();};
  $('reset').onclick=function(){left=total;stop('Ready');};
  document.querySelectorAll('.lens button').forEach(function(b){
    b.onclick=function(){
      document.querySelectorAll('.lens button').forEach(function(x){x.setAttribute('aria-pressed','false')});
      b.setAttribute('aria-pressed','true');
      minutes=+b.dataset.min;total=minutes*60;left=total;stop('Ready');
    };
  });
  draw();render();
})();
