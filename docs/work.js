const stages=[...document.querySelectorAll('.switch button')];
stages.forEach((stage,i)=>stage.onclick=()=>{
  const [name,base,tuned,change,count]=i?['Direct launch',12.36,8.21,33.6,38]:['AKO4X baseline',25.02,15.99,36.1,48];
  stages.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  select('.bar span').textContent=name;
  select('.bar b').textContent=base+' μs';
  select('.optimized b').textContent=tuned+' μs';
  select('.optimized').style.setProperty('--rate',100*tuned/base+'%');
  select('.benchmarks p').textContent=count+' workloads · Latency reduced by '+change+'%.';
});
