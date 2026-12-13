import{i as e}from"./rolldown-runtime-COiEfhsA.js";import{r as t}from"./useRouter-BcJI4I5w.js";import{t as n}from"./jsx-runtime-DePvh3-m.js";import{i as r,r as i}from"./loader-circle-D-DFU4j4.js";var a=e(t(),1),o=n(),s=a.createContext(void 0),c=e=>{let t=a.useContext(s);if(e)return e;if(!t)throw Error(`No QueryClient set, use QueryClientProvider to set one`);return t},l=({client:e,children:t})=>(a.useEffect(()=>(e.mount(),()=>{e.unmount()}),[e]),(0,o.jsx)(s.Provider,{value:e,children:t})),u={setTimeout:(e,t)=>setTimeout(e,t),clearTimeout:e=>clearTimeout(e),setInterval:(e,t)=>setInterval(e,t),clearInterval:e=>clearInterval(e)},d=new class{#e=u;setTimeoutProvider(e){this.#e=e}setTimeout(e,t){return this.#e.setTimeout(e,t)}clearTimeout(e){this.#e.clearTimeout(e)}setInterval(e,t){return this.#e.setInterval(e,t)}clearInterval(e){this.#e.clearInterval(e)}};function f(e){setTimeout(e,0)}var p=typeof window>`u`||`Deno`in globalThis;function m(){}function h(e,t){return typeof e==`function`?e(t):e}function g(e){return typeof e==`number`&&e>=0&&e!==1/0}function _(e,t){return Math.max(e+(t||0)-Date.now(),0)}function v(e,t){return typeof e==`function`?e(t):e}function ee(e,t){let{type:n=`all`,exact:r,fetchStatus:i,predicate:a,queryKey:o,stale:s}=e;if(o){if(r){if(t.queryHash!==y(o,t.options))return!1}else if(!x(t.queryKey,o))return!1}if(n!==`all`){let e=t.isActive();if(n===`active`&&!e||n===`inactive`&&e)return!1}return!(typeof s==`boolean`&&t.isStale()!==s||i&&i!==t.state.fetchStatus||a&&!a(t))}function te(e,t){let{exact:n,status:r,predicate:i,mutationKey:a}=e;if(a){if(!t.options.mutationKey)return!1;if(n){if(b(t.options.mutationKey)!==b(a))return!1}else if(!x(t.options.mutationKey,a))return!1}return!(r&&t.state.status!==r||i&&!i(t))}function y(e,t){return(t?.queryKeyHashFn||b)(e)}function b(e){return JSON.stringify(e,(e,t)=>E(t)?Object.keys(t).sort().reduce((e,n)=>(e[n]=t[n],e),{}):t)}function x(e,t){if(e===t)return!0;if(typeof e!=typeof t)return!1;if(e&&t&&typeof e==`object`&&typeof t==`object`){if(Array.isArray(e)&&Array.isArray(t)){if(t.length>e.length)return!1;for(let n=0;n<t.length;n++)if(!x(e[n],t[n]))return!1;return!0}let n=Object.keys(t);for(let r of n)if(!x(e[r],t[r]))return!1;return!0}return!1}var S=Object.prototype.hasOwnProperty;function C(e,t,n=0){if(e===t)return e;if(n>500)return t;let r=T(e)&&T(t);if(!r&&!(E(e)&&E(t)))return t;let i=(r?e:Object.keys(e)).length,a=r?t:Object.keys(t),o=a.length,s=r?Array(o):{},c=0;for(let l=0;l<o;l++){let o=r?l:a[l],u=e[o],d=t[o];if(u===d){s[o]=u,(r?l<i:S.call(e,o))&&c++;continue}if(u===null||d===null||typeof u!=`object`||typeof d!=`object`){s[o]=d;continue}let f=C(u,d,n+1);s[o]=f,f===u&&c++}return i===o&&c===i?e:s}function w(e,t){if(!t||Object.keys(e).length!==Object.keys(t).length)return!1;for(let n of Object.keys(e))if(!S.call(t,n)||e[n]!==t[n])return!1;return!0}function T(e){return Array.isArray(e)&&e.length===Object.keys(e).length}function E(e){if(!D(e))return!1;let t=Object.getPrototypeOf(e),n=t?.constructor;if(n===void 0)return!0;if(typeof n!=`function`)return!1;let r=n.prototype;return!(!D(r)||!r.hasOwnProperty(`isPrototypeOf`)||t!==Object.prototype)}function D(e){return Object.prototype.toString.call(e)===`[object Object]`}function O(e){return new Promise(t=>{d.setTimeout(t,e)})}function ne(e,t,n){return typeof n.structuralSharing==`function`?n.structuralSharing(e,t):n.structuralSharing===!1?t:C(e,t)}function re(e,t,n=0){let r=[...e,t];return n&&r.length>n?r.slice(-n):r}function ie(e,t,n=0){let r=[t,...e];return n&&r.length>n?r.slice(0,n):r}var k=Symbol();function ae(e,t){return!e.queryFn&&t?.initialPromise?()=>t.initialPromise:!e.queryFn||e.queryFn===k?()=>Promise.reject(Error(`Missing queryFn: '${e.queryHash}'`)):e.queryFn}function A(e,t){return typeof e==`function`?e(...t):!!e}var j=Symbol();function oe(e,t,n,r){let i=!1,a;return Object.defineProperties(e,{[j]:{value:r},signal:{enumerable:!0,get:()=>(a??=t(),i||(i=!0,a.aborted?n():a.addEventListener(`abort`,n,{once:!0})),a)}}),e}var M=()=>p,N=()=>M(),P=class{constructor(){this.listeners=new Set,this.subscribe=this.subscribe.bind(this)}subscribe(e){return this.listeners.add(e),this.onSubscribe(),()=>{this.listeners.delete(e),this.onUnsubscribe()}}hasListeners(){return this.listeners.size>0}onSubscribe(){}onUnsubscribe(){}},F=new class extends P{#e;#t;#n;constructor(){super(),this.#n=e=>{if(typeof window<`u`&&window.addEventListener){let t=()=>e();return window.addEventListener(`visibilitychange`,t,!1),()=>{window.removeEventListener(`visibilitychange`,t)}}}}onSubscribe(){this.#t||this.setEventListener(this.#n)}onUnsubscribe(){this.hasListeners()||(this.#t?.(),this.#t=void 0)}setEventListener(e){this.#n=e,this.#t?.(),this.#t=e(e=>{typeof e==`boolean`?this.setFocused(e):this.onFocus()})}setFocused(e){this.#e!==e&&(this.#e=e,this.onFocus())}onFocus(){let e=this.isFocused();this.listeners.forEach(t=>{t(e)})}isFocused(){return typeof this.#e==`boolean`?this.#e:globalThis.document?.visibilityState!==`hidden`}},se=f;function ce(){let e=[],t=0,n=e=>{e()},r=e=>{e()},i=se,a=r=>{t?e.push(r):i(()=>{n(r)})},o=()=>{let t=e;e=[],t.length&&i(()=>{r(()=>{t.forEach(e=>{n(e)})})})};return{batch:e=>{let n;t++;try{n=e()}finally{t--,t||o()}return n},batchCalls:e=>(...t)=>{a(()=>{e(...t)})},schedule:a,setNotifyFunction:e=>{n=e},setBatchNotifyFunction:e=>{r=e},setScheduler:e=>{i=e}}}var I=ce(),L=new class extends P{#e=!0;#t;#n;constructor(){super(),this.#n=e=>{if(typeof window<`u`&&window.addEventListener){let t=()=>e(!0),n=()=>e(!1);return window.addEventListener(`online`,t,!1),window.addEventListener(`offline`,n,!1),()=>{window.removeEventListener(`online`,t),window.removeEventListener(`offline`,n)}}}}onSubscribe(){this.#t||this.setEventListener(this.#n)}onUnsubscribe(){this.hasListeners()||(this.#t?.(),this.#t=void 0)}setEventListener(e){this.#n=e,this.#t?.(),this.#t=e(this.setOnline.bind(this))}setOnline(e){this.#e!==e&&(this.#e=e,this.listeners.forEach(t=>{t(e)}))}isOnline(){return this.#e}};function le(e){return Math.min(1e3*2**e,3e4)}function R(e){return(e??`online`)!==`online`||L.isOnline()}var z=class extends Error{constructor(e){super(`CancelledError`),this.revert=e?.revert,this.silent=e?.silent}};function B(e){let t=!1,n=0,r,i=`pending`,a,o,s=new Promise((e,t)=>{a=e,o=t});s.catch(m);let c=()=>i!==`pending`,l=t=>{if(!c()){let n=new z(t);g(n),e.onCancel?.(n)}},u=()=>{t=!0},d=()=>{t=!1},f=()=>F.isFocused()&&(e.networkMode===`always`||L.isOnline())&&e.canRun(),p=()=>R(e.networkMode)&&e.canRun(),h=e=>{c()||(r?.(),i=`resolved`,a(e))},g=e=>{c()||(r?.(),i=`rejected`,o(e))},_=t=>new Promise(n=>{r=e=>{(c()||t())&&n(e)},e.onPause?.()}).then(()=>{r=void 0,c()||e.onContinue?.()}),v=()=>{if(c())return;let r,i=n===0?e.initialPromise:void 0;try{r=i??e.fn()}catch(e){r=Promise.reject(e)}Promise.resolve(r).then(h).catch(r=>{if(c())return;let i=e.retry??(N()?0:3),a=e.retryDelay??le,o=typeof a==`function`?a(n,r):a,s=i===!0||typeof i==`number`&&n<i||typeof i==`function`&&i(n,r);t||!s?g(r):(n++,e.onFail?.(n,r),O(o).then(()=>c()||f()?void 0:_(f)).then(()=>{t?g(r):v()}))})};return{promise:s,status:()=>i,cancel:l,continue:()=>(r?.(),s),cancelRetry:u,continueRetry:d,canStart:p,start:()=>(p()?v():_(p).then(v),s)}}var V=class{#e;destroy(){this.clearGcTimeout()}scheduleGc(){this.clearGcTimeout(),g(this.gcTime)&&(this.#e=d.setTimeout(()=>{this.optionalRemove()},this.gcTime))}updateGcTime(e){this.gcTime=Math.max(this.gcTime||0,e??(N()?1/0:3e5))}clearGcTimeout(){this.#e!==void 0&&(d.clearTimeout(this.#e),this.#e=void 0)}},H=class extends V{#e;#t;#n;#r;constructor(e){super(),this.#e=e.client,this.mutationId=e.mutationId,this.#n=e.mutationCache,this.#t=[],this.state=e.state||U(),this.setOptions(e.options),this.scheduleGc()}setOptions(e){this.options=e,this.updateGcTime(this.options.gcTime)}get meta(){return this.options.meta}addObserver(e){this.#t.includes(e)||(this.#t.push(e),this.clearGcTimeout(),this.#n.notify({type:`observerAdded`,mutation:this,observer:e}))}removeObserver(e){this.#t=this.#t.filter(t=>t!==e),this.scheduleGc(),this.#n.notify({type:`observerRemoved`,mutation:this,observer:e})}optionalRemove(){this.#t.length||(this.state.status===`pending`?this.scheduleGc():this.#n.remove(this))}continue(){return this.#r?.continue()??(this.state.status===`pending`?this.execute(this.state.variables):Promise.resolve())}async execute(e){let t=()=>{this.#i({type:`continue`})},n={client:this.#e,meta:this.options.meta,mutationKey:this.options.mutationKey},r=this.#r=B({fn:()=>this.options.mutationFn?this.options.mutationFn(e,n):Promise.reject(Error(`No mutationFn found`)),onFail:(e,t)=>{this.#i({type:`failed`,failureCount:e,error:t})},onPause:()=>{this.#i({type:`pause`})},onContinue:t,retry:this.options.retry??0,retryDelay:this.options.retryDelay,networkMode:this.options.networkMode,canRun:()=>this.#n.canRun(this)}),i=this.state.status===`pending`,a=!r.canStart();try{if(i)t();else{this.#i({type:`pending`,variables:e,isPaused:a}),this.#n.config.onMutate&&await this.#n.config.onMutate(e,this,n);let t=await this.options.onMutate?.(e,n);t!==this.state.context&&this.#i({type:`pending`,context:t,variables:e,isPaused:a})}this.state.isPaused&&r.canStart()&&t();let o=await r.start();return await this.#n.config.onSuccess?.(o,e,this.state.context,this,n),await this.options.onSuccess?.(o,e,this.state.context,n),await this.#n.config.onSettled?.(o,null,this.state.variables,this.state.context,this,n),await this.options.onSettled?.(o,null,e,this.state.context,n),this.#i({type:`success`,data:o}),o}catch(t){try{await this.#n.config.onError?.(t,e,this.state.context,this,n)}catch(e){Promise.reject(e)}try{await this.options.onError?.(t,e,this.state.context,n)}catch(e){Promise.reject(e)}try{await this.#n.config.onSettled?.(void 0,t,this.state.variables,this.state.context,this,n)}catch(e){Promise.reject(e)}try{await this.options.onSettled?.(void 0,t,e,this.state.context,n)}catch(e){Promise.reject(e)}throw this.#i({type:`error`,error:t}),t}finally{this.#r===r&&(this.#r=void 0),this.#n.runNext(this)}}#i(e){let t=t=>{switch(e.type){case`failed`:return{...t,failureCount:e.failureCount,failureReason:e.error};case`pause`:return{...t,isPaused:!0};case`continue`:return{...t,isPaused:!1};case`pending`:return{...t,context:e.context,data:void 0,failureCount:0,failureReason:null,error:null,isPaused:e.isPaused,status:`pending`,variables:e.variables,submittedAt:Date.now()};case`success`:return{...t,data:e.data,failureCount:0,failureReason:null,error:null,status:`success`,isPaused:!1};case`error`:return{...t,data:void 0,error:e.error,failureCount:t.failureCount+1,failureReason:e.error,isPaused:!1,status:`error`}}};this.state=t(this.state),I.batch(()=>{this.#t.forEach(t=>{t.onMutationUpdate(e)}),this.#n.notify({mutation:this,type:`updated`,action:e})})}};function U(){return{context:void 0,data:void 0,error:null,failureCount:0,failureReason:null,isPaused:!1,status:`idle`,variables:void 0,submittedAt:0}}var ue=class extends P{#e;#t=void 0;#n;#r;constructor(e,t){super(),this.#e=e,this.setOptions(t),this.bindMethods(),this.#i()}bindMethods(){this.mutate=this.mutate.bind(this),this.reset=this.reset.bind(this)}setOptions(e){let t=this.options;this.options=this.#e.defaultMutationOptions(e),w(this.options,t)||this.#e.getMutationCache().notify({type:`observerOptionsUpdated`,mutation:this.#n,observer:this}),t?.mutationKey&&this.options.mutationKey&&b(t.mutationKey)!==b(this.options.mutationKey)?this.reset():this.#n?.state.status===`pending`&&this.#n.setOptions(this.options)}onSubscribe(){this.listeners.size===1&&this.#n&&(this.#n.addObserver(this),this.#i())}onUnsubscribe(){this.hasListeners()||this.#n?.removeObserver(this)}onMutationUpdate(e){this.#i(),this.#a(e)}getCurrentResult(){return this.#t}reset(){this.#n?.removeObserver(this),this.#n=void 0,this.#i(),this.#a()}mutate(e,t){return this.#r=t,this.#n?.removeObserver(this),this.#n=this.#e.getMutationCache().build(this.#e,this.options),this.#n.addObserver(this),this.#n.execute(e)}#i(){let e=this.#n?.state??U();this.#t={...e,isPending:e.status===`pending`,isSuccess:e.status===`success`,isError:e.status===`error`,isIdle:e.status===`idle`,mutate:this.mutate,reset:this.reset}}#a(e){I.batch(()=>{let t=this.#r;if(t&&this.hasListeners()){let n=this.#t.variables,r=this.#t.context,i={client:this.#e,meta:this.options.meta,mutationKey:this.options.mutationKey};if(e?.type===`success`){try{t.onSuccess?.(e.data,n,r,i)}catch(e){Promise.reject(e)}try{t.onSettled?.(e.data,null,n,r,i)}catch(e){Promise.reject(e)}}else if(e?.type===`error`){try{t.onError?.(e.error,n,r,i)}catch(e){Promise.reject(e)}try{t.onSettled?.(void 0,e.error,n,r,i)}catch(e){Promise.reject(e)}}}this.listeners.forEach(e=>{e(this.#t)})})}};function de(e,t){let n=c(t),[r]=a.useState(()=>new ue(n,e));a.useEffect(()=>{r.setOptions(e)},[r,e]);let i=a.useSyncExternalStore(a.useCallback(e=>r.subscribe(I.batchCalls(e)),[r]),()=>r.getCurrentResult(),()=>r.getCurrentResult()),o=a.useCallback((...e)=>{r.mutate(e[0],e[1]).catch(m)},[r]);if(i.error&&A(r.options.throwOnError,[i.error]))throw i.error;return{...i,mutate:o,mutateAsync:i.mutate}}var W=null,G=!1,K=!1,q=new Set;function J(){for(let e of q)try{e()}catch{}}function Y(){typeof window<`u`&&(window.__deferredPWAInstallPrompt&&(W=window.__deferredPWAInstallPrompt),window.__pwaInstalled&&(G=!0,W=null))}function X(){if(typeof window<`u`&&(Y(),!K)){K=!0,window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault();let t=e;window.__deferredPWAInstallPrompt=t,W=t,J()}),window.addEventListener(`appinstalled`,()=>{window.__pwaInstalled=!0,window.__deferredPWAInstallPrompt=null,G=!0,W=null,J()}),window.addEventListener(`myaipro:pwa-ready`,()=>{Y(),J()});try{let e=window.matchMedia(`(display-mode: standalone)`);e&&typeof e.addEventListener==`function`&&e.addEventListener(`change`,J)}catch{}}}typeof window<`u`&&X();function fe(){if(typeof window>`u`)return!1;let e=window.matchMedia?.(`(display-mode: standalone)`).matches,t=window.navigator.standalone===!0;return!!(e||t||G)}function Z(){if(typeof window>`u`)return!1;let e=window.navigator.userAgent.toLowerCase(),t=/iphone|ipad|ipod/.test(e),n=window.navigator.platform===`MacIntel`&&window.navigator.maxTouchPoints>1;return t||n}function pe(){if(typeof window>`u`)return!1;try{return window.self!==window.top}catch{return!0}}function Q(){return typeof window>`u`?``:window.location.origin}function me(){if(typeof window>`u`)return``;try{let e=new URL(window.location.href);return e.hostname.startsWith(`ais-dev-`)&&(e.hostname=e.hostname.replace(/^ais-dev-/,`ais-pre-`)),e.origin}catch{return window.location.origin}}function he(e){if(typeof window>`u`)return r(e||`/chat/default`);let t=Q(),n=i(window.location.pathname||`/`),a=e||(n&&n!==`/`?`${n}${window.location.search||``}`:`/chat/default`);return`${t}${r(a)}`}async function ge(e){let t=r(`/logo.png`);try{let n=await fetch(t);if(!n.ok)return`${e}${t}`;let r=await n.blob();return await new Promise(n=>{let i=new FileReader;i.onloadend=()=>{typeof i.result==`string`&&i.result.startsWith(`data:`)?n(i.result):n(`${e}${t}`)},i.onerror=()=>n(`${e}${t}`),i.readAsDataURL(r)})}catch{return`${e}${t}`}}async function $(){if(typeof window>`u`||typeof document>`u`)return!1;let e=Q(),t=me(),n=r(`/chat/default`),i=`${e}${n}`,a=`${t}${n}`,o=!!(t&&t!==e),s=await ge(e||window.location.origin),c=`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#070e20" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="My AI Pro" />
  <title>My AI Pro — Portable App</title>
  <link rel="icon" type="image/png" href="${s}" />
  <link rel="apple-touch-icon" href="${s}" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      min-height: 100%;
      background: #070e20;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .page {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      max-width: 860px;
      margin: 0 auto;
      padding: 20px 16px 32px;
      gap: 16px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 18px;
      background: #0b1833;
      border: 1px solid rgba(59, 130, 246, 0.25);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .logo {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      box-shadow: 0 8px 20px rgba(37, 99, 235, 0.35);
    }
    h1 { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
    .sub { font-size: 12px; color: #94a3b8; margin-top: 2px; }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 14px;
      border-radius: 11px;
      background: #2563eb;
      color: #ffffff;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      border: none;
      cursor: pointer;
    }
    .btn:hover { background: #1d4ed8; }
    .btn-secondary {
      background: #0f2147;
      border: 1px solid rgba(59, 130, 246, 0.35);
      color: #cbd5e1;
    }
    .btn-secondary:hover { background: #162e63; color: #ffffff; }
    .card {
      background: #0b1833;
      border: 1px solid rgba(59, 130, 246, 0.22);
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .card-title { font-size: 14px; font-weight: 600; color: #ffffff; }
    .hint { font-size: 12px; color: #94a3b8; line-height: 1.5; }
    .workspace {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      flex: 1;
    }
    .notes-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 240px;
      overflow-y: auto;
    }
    .note-item {
      padding: 10px 12px;
      border-radius: 12px;
      background: #070e20;
      border: 1px solid rgba(59, 130, 246, 0.2);
      font-size: 13px;
      line-height: 1.45;
      white-space: pre-wrap;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }
    .del {
      background: transparent;
      border: none;
      color: #f87171;
      font-size: 11px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .composer {
      display: flex;
      gap: 8px;
      align-items: flex-end;
    }
    textarea {
      flex: 1;
      min-height: 52px;
      max-height: 140px;
      resize: vertical;
      border-radius: 12px;
      border: 1px solid rgba(59, 130, 246, 0.3);
      background: #070e20;
      color: #ffffff;
      padding: 10px 12px;
      font-size: 13px;
      outline: none;
      font-family: inherit;
    }
    textarea:focus { border-color: #3b82f6; }
    .url-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
    }
    input[type="url"] {
      flex: 1;
      min-width: 220px;
      border-radius: 10px;
      border: 1px solid rgba(59, 130, 246, 0.3);
      background: #070e20;
      color: #e2e8f0;
      padding: 8px 10px;
      font-size: 12px;
      outline: none;
    }
  </style>
</head>
<body>
  <main class="page">
    <header class="header">
      <div class="brand">
        <img class="logo" src="${s}" alt="My AI Pro Logo" />
        <div>
          <h1>My AI Pro</h1>
          <p class="sub">Portable App &amp; Local Workspace</p>
        </div>
      </div>
      <div class="actions">
        <a class="btn" id="open-primary" href="${i}" target="_blank" rel="noopener noreferrer">Open Online App</a>
        ${o?`<a class="btn btn-secondary" href="${a}" target="_blank" rel="noopener noreferrer">Open Shared URL</a>`:``}
      </div>
    </header>

    <section class="card">
      <div class="card-title">Cloud Workspace Launcher</div>
      <p class="hint">
        Click <strong>Open Online App</strong> to launch your live My AI Pro session in the browser.
        If opening on another device shows a Google 403 permission screen, open your project in Google AI Studio and click <strong>Share &rarr; Anyone with the link</strong> (or deploy it) and paste your public URL below.
      </p>
      <div class="url-row">
        <input id="custom-url" type="url" value="${i}" aria-label="Workspace URL" />
        <button class="btn btn-secondary" type="button" id="launch-custom">Launch URL</button>
      </div>
    </section>

    <section class="card workspace">
      <div class="card-title">Local Offline Workspace (Saved on Device)</div>
      <p class="hint">
        Capture prompts, code snippets, and project notes directly on your device even when offline.
      </p>
      <div class="notes-list" id="notes-list"></div>
      <div class="composer">
        <textarea id="note-input" placeholder="Write a prompt, note, or code snippet to save locally..."></textarea>
        <button class="btn" type="button" id="save-note">Save</button>
      </div>
    </section>
  </main>

  <script>
    (function () {
      var STORAGE_KEY = "myaipro_portable_notes_v1";
      var URL_KEY = "myaipro_portable_url_v1";
      var urlInput = document.getElementById("custom-url");
      var primaryBtn = document.getElementById("open-primary");
      var launchCustomBtn = document.getElementById("launch-custom");
      var listEl = document.getElementById("notes-list");
      var inputEl = document.getElementById("note-input");
      var saveBtn = document.getElementById("save-note");

      try {
        var savedUrl = localStorage.getItem(URL_KEY);
        if (savedUrl && urlInput) {
          urlInput.value = savedUrl;
          if (primaryBtn) primaryBtn.href = savedUrl;
        }
      } catch (e) {}

      if (launchCustomBtn && urlInput) {
        launchCustomBtn.addEventListener("click", function () {
          var target = (urlInput.value || "").trim();
          if (!target) return;
          try { localStorage.setItem(URL_KEY, target); } catch (e) {}
          if (primaryBtn) primaryBtn.href = target;
          var link = document.createElement("a");
          link.href = target;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        });
      }

      function loadNotes() {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        } catch (e) {
          return [];
        }
      }

      function saveNotes(items) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) {}
      }

      function renderNotes() {
        var items = loadNotes();
        listEl.innerHTML = "";
        if (!items.length) {
          var empty = document.createElement("div");
          empty.className = "hint";
          empty.textContent = "No saved local notes yet.";
          listEl.appendChild(empty);
          return;
        }
        items.forEach(function (item, index) {
          var row = document.createElement("div");
          row.className = "note-item";
          var text = document.createElement("div");
          text.textContent = item;
          var del = document.createElement("button");
          del.className = "del";
          del.textContent = "Delete";
          del.addEventListener("click", function () {
            var next = loadNotes();
            next.splice(index, 1);
            saveNotes(next);
            renderNotes();
          });
          row.appendChild(text);
          row.appendChild(del);
          listEl.appendChild(row);
        });
      }

      saveBtn.addEventListener("click", function () {
        var val = (inputEl.value || "").trim();
        if (!val) return;
        var next = loadNotes();
        next.unshift(val);
        saveNotes(next);
        inputEl.value = "";
        renderNotes();
      });

      renderNotes();
    })();
  <\/script>
</body>
</html>`,l=new Blob([c],{type:`text/html;charset=utf-8`}),u=URL.createObjectURL(l),d=document.createElement(`a`);return d.href=u,d.download=`My-AI-Pro.html`,d.style.display=`none`,document.body.appendChild(d),d.click(),document.body.removeChild(d),setTimeout(()=>URL.revokeObjectURL(u),5e3),!0}function _e(){let[e,t]=(0,a.useState)(W),[n,r]=(0,a.useState)(!1),[i,o]=(0,a.useState)(!1),[s,c]=(0,a.useState)(!1);(0,a.useEffect)(()=>{X();let e=()=>{t(W),r(fe()),o(Z()),c(pe())};e(),q.add(e);let n=navigator;return typeof n.getInstalledRelatedApps==`function`&&n.getInstalledRelatedApps().then(e=>{Array.isArray(e)&&e.length>0&&(G=!0,r(!0))}).catch(()=>{}),()=>{q.delete(e)}},[]);let l=(0,a.useCallback)(async()=>{Y();let n=W||e;if(n)try{await n.prompt();let{outcome:e}=await n.userChoice;return e===`accepted`?(G=!0,W=null,typeof window<`u`&&(window.__pwaInstalled=!0,window.__deferredPWAInstallPrompt=null),t(null),r(!0),J(),`installed`):`dismissed`}catch{}return Z()?`ios-instructions`:`unavailable`},[e]),u=(0,a.useCallback)(async()=>$(),[]),d=(0,a.useCallback)(async()=>{let e=await l();return e===`installed`?`installed`:e===`dismissed`?`dismissed`:(await $(),`downloaded`)},[l]);return{isInstallable:!!e,isInstalled:n,isIOS:i,isInIframe:s,promptNativeInstall:l,downloadApp:u,install:d}}export{v as A,y as C,m as D,ee as E,d as F,l as I,c as L,A as M,k as N,x as O,_ as P,b as S,te as T,re as _,de as a,j as b,z as c,L as d,I as f,oe as g,N as h,_e as i,w as j,ne as k,R as l,P as m,he as n,H as o,F as p,X as r,V as s,Q as t,B as u,ie as v,g as w,h as x,ae as y};