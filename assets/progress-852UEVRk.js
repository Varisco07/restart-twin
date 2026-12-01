function a(t,r,s){try{const e=localStorage.getItem(t);return e===null?r:s(JSON.parse(e))}catch{return r}}function o(t,r){try{localStorage.setItem(t,JSON.stringify(r))}catch{}}export{a as r,o as s};
