import{c as m}from"./createLucideIcon-B11iy5H2.js";import{r}from"./app-BZCoYnCm.js";/**
 * @license lucide-react v0.408.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=m("Camera",[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]]);function v(t){const e=r.useRef(null),[u,s]=r.useState(t?`/storage/${t}`:null),[o,c]=r.useState(null);return{fileInputRef:e,previewImage:u,file:o,handleImageChange:l=>{var n;const a=(n=l.target.files)==null?void 0:n[0];if(a){if(a.size>2*1024*1024){alert("Image size must be less than 2MB"),e.current&&(e.current.value="");return}c(a),s(URL.createObjectURL(a))}},removeImage:()=>{c(null),s(t?`/storage/${t}`:null),e.current&&(e.current.value="")}}}export{p as C,v as u};
