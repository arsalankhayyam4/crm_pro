import {getDB,updateSettings} from "./storage.js";
let dictionaries={};let current="fa";
export async function initI18n(){for(const lang of ["fa","en","ar"]){const res=await fetch(`locales/${lang}.json`);dictionaries[lang]=await res.json()}current=getDB().settings.language||"fa";applyLanguage(current)}
export function t(key){return dictionaries[current]?.[key]??dictionaries.en?.[key]??key}
export function language(){return current}
export function setLanguage(lang){if(!dictionaries[lang])return;current=lang;updateSettings({language:lang});applyLanguage(lang)}
function applyLanguage(lang){const rtl=lang!=="en";document.documentElement.lang=lang;document.documentElement.dir=rtl?"rtl":"ltr";document.body.classList.toggle("ltr",!rtl);document.body.style.fontFamily=lang==="fa"?"Vazirmatn, sans-serif":lang==="ar"?"Cairo, sans-serif":"Inter, sans-serif";document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t(key))el.textContent=t(key)});document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder))}
export function refreshStaticTranslations(){applyLanguage(current)}