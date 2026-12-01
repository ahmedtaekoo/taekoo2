function r(n,o){const c=t=>{let e=t==null?"":String(t);return typeof t!="number"&&/^[\s\uFEFF]*[=+\-@]/u.test(e)&&(e="'"+e),'"'+e.replaceAll('"','""')+'"'};return"\uFEFF"+[n,...o].map(t=>t.map(c).join(",")).join(`\r
`)+`\r
`}function l(n,o,c){const t=URL.createObjectURL(new Blob([r(o,c)],{type:"text/csv;charset=utf-8"})),e=document.createElement("a");e.href=t,e.download=n+".csv",document.body.append(e),e.click(),e.remove(),setTimeout(()=>URL.revokeObjectURL(t),6e4)}export{l as downloadTable,r as makeCsv};
