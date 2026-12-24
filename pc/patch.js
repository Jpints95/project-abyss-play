// Game updates in the phone app: ask once at the title, download only what changed, then restart into it
self.PATCH=(()=>{const A=window.AbyssApp,X={info:null,state:''},$=i=>document.getElementById(i);if(!A||!A.check)return X;let box=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),mb=n=>n>99999?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const shut=()=>{if(box){box.remove();box=null}},draw=h=>{if(!box){box=document.createElement('div');box.id='patch';box.setAttribute('role','dialog');$('root').append(box)}box.innerHTML='<div>'+h+'</div>'};
X.show=()=>{const i=X.info;if(!i)return;draw(`<h2>Update ${esc(i.version)} is ready</h2><ul>${(i.notes||[]).slice(0,8).map(n=>`<li>${esc(n)}</li>`).join('')}</ul><p class="note">${i.shell?'This one needs a new app file. The download opens in your browser.':`Download: ${mb(i.size)}. Your hero stays.`}</p><div class="pb"><button id="py">Update</button><button id="pn">Later</button></div>`);$('pn').onclick=shut;$('py').onclick=()=>{try{if(typeof G!='undefined'&&G.P)G.save()}catch(e){}if(!i.shell)draw(`<h2>Updating to ${esc(i.version)}</h2><div class="pbar"><i id="pp"></i></div><p class="note" id="pt">Starting the download.</p>`);else shut();A.update()}};
X.ready=()=>{A.ready();A.check()};X.check=()=>{X.state='ask';A.check()};
window.abyssUpdate=i=>{const asked=X.state=='ask';X.state='';X.info=i;if(!i){if(asked)UI.toast('You have the newest version.');return}if(asked||!$('title').hidden&&$('title').style.display!='none')X.show();else UI.toast('An update is ready. Open Settings to get it.')};
window.abyssOffline=()=>{if(X.state=='ask'){X.state='';UI.toast('Could not check for updates. Are you online?')}};
window.abyssProgress=p=>{if($('pp')){$('pp').style.width=p+'%';$('pt').textContent=p<100?p+'%':'Restarting the game.'}};
window.abyssFail=m=>{draw(`<h2>The update did not finish</h2><p>${esc(m)}</p><p class="note">Nothing was changed. You can keep playing.</p><div class="pb"><button id="py">Try again</button><button id="pn">Close</button></div>`);$('pn').onclick=shut;$('py').onclick=X.show};
return X})();
