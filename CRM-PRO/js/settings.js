import {getDB,updateSettings} from "./storage.js";
import {t,language,setLanguage} from "./i18n.js";

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MAX_IMAGE_BYTES=5*1024*1024;
let activeTab="general";
let pendingAvatar; // undefined = unchanged, "" = removed, string = new data URL

export function setSettingsTab(tab){activeTab=tab;pendingAvatar=undefined}

/* ---------- Profile helpers ---------- */
export function getProfile(){
  const s=getDB().settings,p=s.profile||{};
  return {name:p.name||"",role:p.role||"",email:p.email||"",phone:p.phone||"",bio:p.bio||"",avatar:p.avatar||""};
}
function initials(name){
  return String(name).trim().split(/\s+/).filter(Boolean).map(w=>Array.from(w)[0]).slice(0,2).join("").toUpperCase()||"?";
}
// Updates sidebar + topbar user blocks (name, role, avatar)
export function applyProfile(){
  const p=getProfile(),name=p.name||t("adminName"),role=p.role||t("adminRole");
  document.querySelectorAll("[data-profile-name]").forEach(el=>el.textContent=name);
  document.querySelectorAll("[data-profile-role]").forEach(el=>el.textContent=role);
  document.querySelectorAll(".user-avatar").forEach(el=>{
    if(p.avatar){el.textContent="";el.style.backgroundImage=`url("${p.avatar}")`;el.style.backgroundSize="cover";el.style.backgroundPosition="center"}
    else{el.textContent=initials(name);el.style.backgroundImage=""}
  });
}

/* ---------- Tab content ---------- */
function generalHTML(s){
  return `<h3>${t("general")}</h3>
  <div class="field"><label>${t("systemLanguage")}</label><select id="languageSelect"><option value="fa" ${language()==="fa"?"selected":""}>فارسی</option><option value="en" ${language()==="en"?"selected":""}>English</option><option value="ar" ${language()==="ar"?"selected":""}>العربية</option></select></div>
  <div class="field"><label>${t("themeMode")}</label><select id="themeSelect"><option value="light" ${s.theme==="light"?"selected":""}>${t("light")}</option><option value="dark" ${s.theme==="dark"?"selected":""}>${t("dark")}</option></select></div>
  <button class="btn btn-primary" data-action="save-general">${t("saveSettings")}</button>`;
}
function profileHTML(){
  const p=getProfile(),avatar=pendingAvatar!==undefined?pendingAvatar:p.avatar,name=p.name||t("adminName");
  return `<h3>${t("profileSettings")}</h3>
  <p style="color:var(--muted);font-size:11px;margin:0 0 18px">${t("profileSub")}</p>
  <form id="profileForm" novalidate>
    <div class="profile-photo">
      <div class="profile-avatar" id="profileAvatarPreview" ${avatar?`style="background-image:url('${avatar}')"`:""}>${avatar?"":esc(initials(p.name||name))}</div>
      <div><strong style="font-size:12px">${t("profilePhoto")}</strong>
        <p style="color:var(--muted);font-size:10px;margin:5px 0 10px">${t("photoHint")}</p>
        <div class="heading-actions">
          <label class="btn btn-sm" for="avatarFile"><i class="fa-solid fa-camera"></i>${t("uploadPhoto")}</label>
          <input id="avatarFile" type="file" accept="image/png,image/jpeg,image/webp" hidden>
          <button type="button" class="btn btn-sm btn-danger" id="removeAvatar" ${avatar?"":"disabled"}><i class="fa-regular fa-trash-can"></i>${t("removePhoto")}</button>
        </div>
      </div>
    </div>
    <div class="field-grid">
      <div class="field"><label>${t("profileName")}</label><input name="name" value="${esc(p.name)}" placeholder="${esc(t("adminName"))}" maxlength="60" required></div>
      <div class="field"><label>${t("jobTitle")}</label><input name="role" value="${esc(p.role)}" placeholder="${esc(t("adminRole"))}" maxlength="60"></div>
      <div class="field"><label>${t("email")}</label><input name="email" type="email" dir="ltr" value="${esc(p.email)}" maxlength="120"></div>
      <div class="field"><label>${t("phone")}</label><input name="phone" type="tel" dir="ltr" value="${esc(p.phone)}" maxlength="30"></div>
    </div>
    <div class="field"><label>${t("bio")}</label><textarea name="bio" maxlength="300">${esc(p.bio)}</textarea></div>
    <div class="heading-actions"><button class="btn btn-primary" type="submit">${t("saveSettings")}</button><button class="btn" type="button" id="resetProfile">${t("resetProfile")}</button></div>
  </form>`;
}
function dataHTML(){
  return `<h3>${t("dataManagement")}</h3><p style="color:var(--muted);font-size:11px;line-height:1.8">${t("backup")} · JSON</p>
  <div class="heading-actions"><button class="btn" data-action="export-backup"><i class="fa-solid fa-download"></i>${t("downloadBackup")}</button><label class="btn" for="restoreFile"><i class="fa-solid fa-upload"></i>${t("restoreBackup")}</label><input id="restoreFile" type="file" accept="application/json,.json" hidden><button class="btn btn-primary" data-action="restore-backup">${t("import")}</button></div>`;
}
function tabBody(){
  const s=getDB().settings;
  return activeTab==="profile"?profileHTML():activeTab==="data"?dataHTML():generalHTML(s);
}

export function settingsHTML(){
  const tab=(id,icon,label)=>`<button class="${activeTab===id?"active":""}" data-settings-tab="${id}"><i class="${icon}"></i> ${label}</button>`;
  return `<div class="page-heading"><div><h1>${t("settingsTitle")}</h1><p>${t("settingsSub")}</p></div></div>
  <div class="settings-layout"><section class="panel settings-nav">${tab("general","fa-solid fa-sliders",t("general"))}${tab("profile","fa-regular fa-user",t("profileSettings"))}${tab("data","fa-solid fa-database",t("dataManagement"))}</section>
  <section class="panel settings-form" id="settingsPanel">${tabBody()}</section></div>`;
}

/* ---------- Image handling ---------- */
function resizeImage(file,size=256){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{
      const side=Math.min(img.width,img.height),c=document.createElement("canvas");
      c.width=c.height=size;
      c.getContext("2d").drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,size,size);
      URL.revokeObjectURL(url);resolve(c.toDataURL("image/jpeg",0.85));
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("bad image"))};
    img.src=url;
  });
}

/* ---------- Event binding ---------- */
function bindPanel(ctx){
  document.getElementById("languageSelect")?.addEventListener("change",e=>{setLanguage(e.target.value);document.dispatchEvent(new Event("crm:rerender"))});
  document.getElementById("themeSelect")?.addEventListener("change",e=>{updateSettings({theme:e.target.value});document.documentElement.dataset.theme=e.target.value});

  const form=document.getElementById("profileForm");
  if(!form)return;
  const refreshPhoto=()=>{
    const p=getProfile(),avatar=pendingAvatar!==undefined?pendingAvatar:p.avatar,box=document.getElementById("profileAvatarPreview");
    const name=form.elements.name.value||t("adminName");
    box.style.backgroundImage=avatar?`url("${avatar}")`:"";box.textContent=avatar?"":initials(name);
    document.getElementById("removeAvatar").disabled=!avatar;
  };
  document.getElementById("avatarFile").addEventListener("change",async e=>{
    const file=e.target.files?.[0];e.target.value="";if(!file)return;
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)){ctx.toast(t("invalidImage"),true);return}
    if(file.size>MAX_IMAGE_BYTES){ctx.toast(t("imageTooLarge"),true);return}
    try{pendingAvatar=await resizeImage(file);refreshPhoto()}catch{ctx.toast(t("invalidImage"),true)}
  });
  document.getElementById("removeAvatar").addEventListener("click",()=>{pendingAvatar="";refreshPhoto()});
  form.elements.name.addEventListener("input",refreshPhoto);
  document.getElementById("resetProfile").addEventListener("click",()=>{pendingAvatar=undefined;document.getElementById("settingsPanel").innerHTML=profileHTML();bindPanel(ctx)});
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const f=form.elements,name=f.name.value.trim(),email=f.email.value.trim();
    if(!name){ctx.toast(t("nameRequired"),true);f.name.focus();return}
    if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ctx.toast(t("invalidEmail"),true);f.email.focus();return}
    const old=getProfile();
    updateSettings({profile:{name,role:f.role.value.trim(),email,phone:f.phone.value.trim(),bio:f.bio.value.trim(),avatar:pendingAvatar!==undefined?pendingAvatar:old.avatar}});
    pendingAvatar=undefined;applyProfile();ctx.toast(t("profileSaved"));
  });
}

export function initSettings(ctx={toast(){}}){
  document.querySelectorAll("[data-settings-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    activeTab=btn.dataset.settingsTab;pendingAvatar=undefined;
    document.querySelectorAll("[data-settings-tab]").forEach(b=>b.classList.toggle("active",b===btn));
    document.getElementById("settingsPanel").innerHTML=tabBody();bindPanel(ctx);
  }));
  bindPanel(ctx);
}
