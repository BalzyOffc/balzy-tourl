async function upload() {
    const files = document.getElementById('files').files;
    const previews = document.getElementById('previews');
    const progressBarsDiv = document.getElementById('progressBars');
    const tableBody = document.querySelector('#resultsTable tbody');
    previews.innerHTML=''; progressBarsDiv.innerHTML=''; tableBody.innerHTML='';
    if(!files.length) return alert('Pilih file terlebih dahulu!');
    Array.from(files).forEach(f=>{const img=document.createElement('img');img.src=URL.createObjectURL(f);previews.appendChild(img);
    const container=document.createElement('div');container.className='progress-container';container.textContent=f.name;
    ['Catbox','Yupra','CloudGood','Uguu','Qu.ax','Zen','Top4Top'].forEach(server=>{const bar=document.createElement('div');bar.className='progress-bar';bar.id=`${f.name}-${server}`;bar.textContent=`${server}: 0%`;container.appendChild(bar);});
    progressBarsDiv.appendChild(container);});
    const formData=new FormData();for(let f of files) formData.append('files', f);
    const res = await fetch('/upload',{ method:'POST', body: formData });
    const data = await res.json();
    data.forEach(d=>{const tr=document.createElement('tr');const tdName=document.createElement('td');tdName.textContent=d.name;tr.appendChild(tdName);
    ['catbox','yupra','cloudGood','uguu','quax','zen','top4top'].forEach(server=>{const td=document.createElement('td');const bar=document.getElementById(`${d.name}-${server.charAt(0).toUpperCase()+server.slice(1)}`);
    if(d[server] && d[server]!=='❌ Gagal'){let percent=0;const interval=setInterval(()=>{percent+=10;if(percent>100) percent=100;if(bar){ bar.style.width = percent+'%'; bar.textContent = `${server}: ${percent}%`; }if(percent>=100) clearInterval(interval);},100);
    const btn=document.createElement('button');btn.textContent='Copy';btn.className='copyBtn';btn.onclick=()=>{navigator.clipboard.writeText(d[server]); alert(`${server.toUpperCase()} URL copied!`);};
    td.appendChild(btn);const div=document.createElement('div');div.textContent=d[server];td.appendChild(div);} else {if(bar){bar.style.width='100%';bar.style.background='#f00';bar.textContent=`${server}: Gagal`; } td.textContent='❌ Gagal';}
    tr.appendChild(td);});
    tableBody.appendChild(tr);});}