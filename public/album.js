let database;
function photoDatabase(){
  if(!database){
    database=new Promise((resolve,reject)=>{
      const request=indexedDB.open('maruay-birthday-photos',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('pictures',{autoIncrement:true});
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    }).catch(error=>{database=null;throw error});
  }
  return database;
}
async function refreshAlbum(){
  const list=document.getElementById('albumList'),status=document.getElementById('albumStatus');
  try{
    const db=await photoDatabase();
    const photos=await new Promise((resolve,reject)=>{
      const request=db.transaction('pictures').objectStore('pictures').getAll();
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
    });
    document.getElementById('album').hidden=!photos.length;
    list.replaceChildren();
    for(const photo of photos.reverse()){
      const button=document.createElement('button');
      button.textContent=tr(photo.title)+' · '+new Date(photo.created).toLocaleString(maruayLanguage.locale());
      button.onclick=()=>displayPhoto(photo).catch(()=>{showLabel(status,'This picture could not be opened.')});
      list.append(button);
    }
    showLabel(status,photos.length?'Save any earlier pictures you want to keep before clearing these copies.':'New game photos appear here after capture.');
  }catch{showLabel(status,'This browser could not open the photo gallery.')}
}
document.getElementById('album').ontoggle=()=>{if(document.getElementById('album').open)refreshAlbum()};

document.getElementById('clearAlbum').onclick=async()=>{
  if(!confirm(tr('Clear all earlier browser copies? Save the photos you want to keep first.')))return;
  try{
    const db=await photoDatabase();
    const tx=db.transaction('pictures','readwrite');
    tx.oncomplete=()=>refreshAlbum();
    tx.onabort=()=>showLabel(document.getElementById('albumStatus'),'Could not clear earlier photos.');
    tx.objectStore('pictures').clear();
  }catch{showLabel(document.getElementById('albumStatus'),'Could not clear earlier photos.')}
};
refreshAlbum();

window.addEventListener('maruaylanguage',()=>{if(!document.getElementById('album').hidden)refreshAlbum()});
