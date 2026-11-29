var C$=()=>{let e=Promise.resolve();return t=>{let n=e.then(t);return e=n.then(()=>{},()=>{}),n}};var ol="KRMC",rl="KRGC";var hE=[268435456,536870912,805306368,1073741824],mE=hE[0],fi=1024*1048576,Bf=1024,ls=65536,Cf=64,dr=32*1048576,Lf=64,jf=2145386496,Gf=/^[A-Za-z0-9._-]{1,64}$/,Df=/^[A-Za-z0-9._:-]{1,64}$/,L$=/^[0-9a-f]{64}$/;var V=class extends Error{constructor(t){super(t),this.name="ContainerFormatError"}},zf=(e,t)=>{if(!Number.isSafeInteger(e)||e<0)throw new V(`Value to align is not a non-negative safe integer: ${e}`);return Math.ceil(e/t)*t},D$=e=>new TextEncoder().encode(e),j$=(e,t)=>D$(t).every((n,o)=>e[o]===n),G$=(e,t,n)=>{let o=e.getBigUint64(t,!0);if(o>BigInt(Number.MAX_SAFE_INTEGER))throw new V(`${n} exceeds the safe integer range: ${o}`);return Number(o)},wE=e=>{if(e.kind==="graph"&&e.modelDescriptorLength!==0)throw new V("krg cannot have a model descriptor (length 0 MUST)");if(e.kind==="model"&&e.modelDescriptorLength===0)throw new V("krm always has a model descriptor (length 0 is the krg form)");if(e.graphDescriptorLength===0)throw new V("Graph descriptor length is 0");let t=new Uint8Array(new ArrayBuffer(24));t.set(D$(e.kind==="model"?ol:rl),0);let n=new DataView(t.buffer);return n.setUint32(4,e.version,!0),n.setBigUint64(8,BigInt(e.graphDescriptorLength),!0),n.setBigUint64(16,BigInt(e.modelDescriptorLength),!0),t},W$=e=>{if(e.byteLength<24)throw new V(`Header needs ${24} bytes but only ${e.byteLength} bytes are present`);let t=j$(e,ol)?"model":j$(e,rl)?"graph":void 0;if(t===void 0){let a=Array.from(e.subarray(0,4),i=>i.toString(16).padStart(2,"0")).join(" ");throw new V(`Unknown magic: ${a} (Karume containers are '${ol}' / '${rl}')`)}let n=new DataView(e.buffer,e.byteOffset,e.byteLength),o=n.getUint32(4,!0);if(o!==1)throw new V(`Unsupported container version ${o} (supported: ${1})`);let r=G$(n,8,"graph descriptor length"),s=G$(n,16,"model descriptor length");if(r===0)throw new V("Graph descriptor length is 0");for(let[a,i]of[["graph descriptor",r],["model descriptor",s]])if(i>dr)throw new V(`${a} length ${i} exceeds the limit ${dr}`);if(t==="graph"&&s!==0)throw new V(`krg but the model descriptor length is ${s}`);if(t==="model"&&s===0)throw new V("krm but the model descriptor length is 0");return{kind:t,version:o,graphDescriptorLength:r,modelDescriptorLength:s}},z$=e=>24+e.graphDescriptorLength+e.modelDescriptorLength,qf=(e,t)=>{let n=[0],o=e;for(let r of t){let s=r===0?o:zf(o,64);n.push(s),o=s+r}return{offsets:n,totalLength:o}},q$=(e,t)=>{let n=wE({kind:"graph",version:1,graphDescriptorLength:e.byteLength,modelDescriptorLength:0}),o=qf(24+e.byteLength,[t.byteLength]),r=new Uint8Array(new ArrayBuffer(o.totalLength));return r.fill(0),r.set(n,0),r.set(e,24),r.set(t,o.offsets[1]),r};var il=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),Uf=(e,t,n,o)=>{if(n>Lf&&o(`${t}: nesting exceeded the depth limit ${Lf}`),typeof e=="number"){Number.isFinite(e)||o(`${t}: non-finite number (including overflows such as 1e999)`);return}if(!(e===null||typeof e=="string"||typeof e=="boolean")){if(Array.isArray(e)){e.forEach((r,s)=>Uf(r,`${t}[${s}]`,n+1,o));return}if(il(e)){for(let r of Object.keys(e))r==="__proto__"&&o(`${t}: key '__proto__' is not accepted`),Uf(e[r],`${t}.${r}`,n+1,o);return}o(`${t}: value not representable as JSON`)}},Ff=(e,t,n,o)=>{e.byteLength>n&&o(`${t} exceeds the limit of ${n} bytes: ${e.byteLength}`);let r;try{r=new TextDecoder("utf-8",{fatal:!0}).decode(e)}catch(a){o(`${t} is invalid UTF-8: ${String(a)}`)}let s;try{s=JSON.parse(r)}catch(a){o(`${t} is invalid JSON: ${String(a)}`)}return Uf(s,t,0,o),s},cl=(e,t)=>{let n=e[Symbol.iterator](),o=t[Symbol.iterator]();for(;;){let r=n.next(),s=o.next();if(r.done&&s.done)return 0;if(r.done)return-1;if(s.done)return 1;let a=r.value.codePointAt(0),i=s.value.codePointAt(0);if(a!==i)return a<i?-1:1}},Yn=e=>[...e].sort(cl),al=class{entries;constructor(t){this.entries=t}toJSON(){throw new V("SortedEntries cannot be serialized with JSON.stringify (use canonicalJsonText)")}},hi=(e,t=n=>n)=>new al(Yn(Object.keys(e)).map(n=>{if(n==="__proto__")throw new V("Key '__proto__' cannot be written");return[n,t(e[n],n)]}));var U$=([e,t])=>`${JSON.stringify(e)}:${ul(t)}`,ul=e=>{if(e instanceof al)return`{${e.entries.map(U$).join(",")}}`;if(Array.isArray(e))return`[${Array.from(e,ul).join(",")}]`;if(il(e))return`{${Object.entries(e).filter(([,n])=>n!==void 0).map(U$).join(",")}}`;if(typeof e=="number"){if(!Number.isFinite(e))throw new V(`Non-finite number ${e} cannot be written`);return JSON.stringify(e)}if(e===null||typeof e=="string"||typeof e=="boolean")return JSON.stringify(e);throw new V(`Value not representable as JSON: ${typeof e}`)},F$=e=>new TextEncoder().encode(ul(e));var Kf=["f32","f16"],Vf=16,ll=(e,t)=>({layout:e,packing:{blockElements:1,blockBytes:t,alignBytes:4},scale:"forbidden",grouping:void 0,zeroPoint:"forbidden",rowAxes:[],scaleDtype:void 0}),Hf=new Map([["f32",ll("f32",4)],["f16",ll("f16",2)],["bf16",ll("bf16",2)],["i32",ll("i32",4)],["int8-sym",{layout:"i8",packing:{blockElements:1,blockBytes:1,alignBytes:4},scale:"required",grouping:"channel",zeroPoint:"forbidden",rowAxes:[0,1],scaleDtype:"f32"}],["int4-sym-g",{layout:"i4",packing:{blockElements:8,blockBytes:4,alignBytes:4},scale:"required",grouping:"group",zeroPoint:"forbidden",rowAxes:[0],scaleDtype:"f32"}],["int4-sym-g-f16",{layout:"i4f16",packing:{blockElements:8,blockBytes:4,alignBytes:4},scale:"required",grouping:"group",zeroPoint:"forbidden",rowAxes:[0],scaleDtype:"f16"}],["int2-off",{layout:"i2",packing:{blockElements:16,blockBytes:4,alignBytes:4},scale:"required",grouping:"channel",zeroPoint:"forbidden",rowAxes:[0],scaleDtype:"f32"}],["ternary",{layout:"i2",packing:{blockElements:16,blockBytes:4,alignBytes:4},scale:"required",grouping:"channel",zeroPoint:"forbidden",rowAxes:[0],scaleDtype:"f32"}]]),Xf=e=>typeof e=="string"&&Hf.has(e),en=e=>pr(e).layout,pr=e=>{let t=Hf.get(e);if(t===void 0)throw new Error(`codec '${e}' is not in the codec ledger`);return t},Yf=[...Hf.keys()].sort(cl),Qf=e=>Math.max(e,1),$E=(e,t)=>e===0?1:e/t,Zf=(e,t)=>{let n=e[t];return n===0?0:e.reduce((o,r)=>o*r,1)/n},fr=(e,t,n)=>[e[t],$E(Zf(e,t),n)],dl=(e,t,n)=>{let{blockElements:o,blockBytes:r}=pr(e).packing;if(t%o!==0)throw new Error(`${n}: element count ${t} is not divisible by the packing of codec '${e}' (${o} elements / block)`);return t/o*r},mi=e=>{let t=pr(e).scaleDtype;if(t===void 0)throw new Error(`codec '${e}' is not quantized, so it has no scale`);return t==="f16"?2:4},gi=(e,t,n)=>{if(!Number.isSafeInteger(t)||t<0)throw new Error(`${n}: scale element count ${t} is not a non-negative safe integer`);let o=Math.ceil(t*mi(e)/4)*4;if(!Number.isSafeInteger(o))throw new Error(`${n}: scale byte count ${o} is outside the safe integer range`);return o};var wi=class extends Error{name="I2Error"},Jf=e=>e.length===2&&e.every(t=>typeof t=="number"&&Number.isSafeInteger(t)&&t>0)&&Number(e[1])%16===0,K$=(e,t,n,o)=>{if(!Jf(t))throw new wi(`i2 shape [${t.join(",")}] must be positive rank 2 with a row length that is a multiple of 16`);let[r,s]=t,a=r*s;if(e.byteLength!==a/4)throw new wi(`i2 payload of ${e.byteLength} bytes does not match shape [${t.join(",")}]`);if(o.length!==2||o[0]!==r||o[1]!==1||n.length!==r)throw new wi(`i2 scale [${o.join(",")}] must be [${r},1]`);let i=new Float32Array(a);for(let c=0;c<r;c++){let u=n[c];for(let l=0;l<s;l++){let d=c*s+l,p=(e[d>>2]>>(d&3)*2&3)-2;i[d]=Math.fround(p*u)}}return i};var bE=e=>e.join("+"),eh=(e,t,n,o)=>{(!Number.isSafeInteger(n)||!Number.isSafeInteger(o)||n<0||o<0||n+o>t)&&ye(`block '${e}': range (offset ${n}, length ${o}) is not inside its ${t} bytes`)};function ye(e){throw new V(e)}var kE=e=>e==="f32"?["f32","f16","bf16","i8","i4","i4f16","i2"]:e==="i32"?["i32"]:[],vE=e=>2**Math.round(Math.log2(e))===e,V$=e=>e.reduce((t,n)=>t*n,1),pl=(e,t,n)=>{(e.length<t||e.length-t>=4)&&ye(`${n}: block '${e.id}' length ${e.length} is not payload ${t} bytes + padding (less than ${4})`)},_E=(e,t,n)=>{try{return dl(e,t,n)}catch(o){return ye(o instanceof Error?o.message:String(o))}},yE=(e,t,n)=>{try{return gi(e,t,n)}catch(o){return ye(o instanceof Error?o.message:String(o))}};var xE=(e,t,n)=>{let o=t.length===0?1:t[0];return(t.length===0||e%o!==0)&&ye(`${n}: payload ${e} bytes is not divisible by the leading dimension of ${o} rows, so it cannot be split into pieces`),e/o},SE=(e,t,n,o,r)=>{let s=`${e} scale`;t||ye(`${s}: a split scale needs a piece list (the scale is split on the data's pieces)`),o.length!==n.length&&ye(`${s}: ${o.length} scale pieces for ${n.length} data pieces (one scale piece per data piece \u2014 rule \u2462)`);let a=r.rowBytes,i=o.map((c,u)=>{let l=`${s} piece[${u}]`,d=n[u].rows;(c.rows[0]!==d[0]||c.rows[1]!==d[1])&&ye(`${l}: rows [${c.rows[0]}, ${c.rows[1]}) differ from the rows [${d[0]}, ${d[1]}) of data piece ${u} (rule \u2462)`);let p=r.locate(c.block,l),f=(d[1]-d[0])*a;return u<o.length-1?p.record.length!==f&&ye(`${l}: block '${p.record.id}' length ${p.record.length} differs from the ${f} bytes of its rows (a middle piece has no padding)`):pl(p.record,f,l),{id:p.record.id,part:p.part,offset:p.record.offset,length:p.record.length,rows:[d[0],d[1]],payloadBytes:f}});return{id:bE(i.map(c=>c.id)),part:i[0].part,offset:i[0].offset,length:i.reduce((c,u)=>c+u.length,0),rows:[0,r.rowCount],payloadBytes:r.payload,pieces:i}},H$=(e,t,n,o,r,s)=>{let{encoding:a}=o,i=pr(a.codec);kE(t).includes(i.layout)||ye(`${e}: semantic dtype '${t}' cannot be paired with codec '${a.codec}'`);let c=V$(n);i.layout==="i2"&&!Jf(n)&&ye(`${e}: codec '${a.codec}' needs a positive rank-2 declared shape with a row length that is a multiple of 16 ([${n.join(",")}])`);let u=_E(a.codec,c,e),l=n.length===0?1:n[0],d=[];if(o.pieces===void 0){let x=r(o.block,e);pl(x.record,u,e),d.push({id:x.record.id,part:x.part,offset:x.record.offset,length:x.record.length,rows:[0,l],payloadBytes:u})}else{a.rowAxis!==void 0&&a.rowAxis!==0&&ye(`${e}: an initializer with rowAxis ${a.rowAxis} cannot be split into pieces (rule \u2463)`);let x=xE(u,n,e),A=o.pieces[o.pieces.length-1];A.rows[1]!==l&&ye(`${e}: the piece list ends at row ${A.rows[1]}, which falls short of / exceeds the leading dimension of the declared shape, ${l} rows (rule \u2463)`);let S=0;for(let[T,N]of o.pieces.entries()){let L=`${e} piece[${T}]`;for(let[q,Y]of N.rows.entries())(!Number.isSafeInteger(Y)||Y<0)&&ye(`${L}: row range ${q===0?"start":"end"} ${Y} is not a non-negative safe integer (rule \u2463)`);N.rows[1]<=N.rows[0]&&ye(`${L}: row range [${N.rows[0]}, ${N.rows[1]}) is an empty range (rule \u2463)`),N.rows[0]!==S&&ye(`${L}: row range [${N.rows[0]}, ${N.rows[1]}) does not continue from row ${S} (rule \u2463)`),S=N.rows[1];let M=r(N.block,L),P=d.at(-1);P!==void 0&&M.part<P.part&&ye(`${L}: part ${M.part} comes before part ${P.part} of the previous piece (the parts of pieces are non-decreasing in index order MUST \u2014 rule \u2463)`);let I=(N.rows[1]-N.rows[0])*x;T<o.pieces.length-1?(I%4!==0&&ye(`${L}: byte count ${I} of a middle piece's row range is not a multiple of ${4} (no padding allowed \u2014 rule \u2463)`),M.record.length!==I&&ye(`${L}: block length ${M.record.length} of a middle piece differs from the byte count ${I} of its row range (no padding allowed)`)):pl(M.record,I,L),d.push({id:M.record.id,part:M.part,offset:M.record.offset,length:M.record.length,rows:[N.rows[0],N.rows[1]],payloadBytes:I})}}if(i.scale==="forbidden")return{encoding:a,blocks:d,origin:s};let p=a.rowAxis??0,f=a.groupSize??0;i.rowAxes.some(x=>x===p)||ye(`${e}: rowAxis of codec '${a.codec}' must be ${i.rowAxes.join(" / ")} only (declared ${p} \u2014 container-v1 \xA76.3)`),(n.length===0||p===1&&n.length<2)&&ye(`${e}: rowAxis ${p} needs a higher rank than the declared shape [${n.join(",")}]`);let h=n[p];h===0&&ye(`${e}: quantized weights with 0 rows (shape[${p}] = 0) are not accepted (declared shape [${n.join(",")}] \u2014 there is not a single quantized row)`);let m=Zf(n,p);i.grouping==="channel"&&f!==Qf(m)&&ye(`${e}: codec '${a.codec}' is per-channel, so groupSize MUST equal the row length ${Qf(m)} (declared ${f})`),i.grouping==="group"&&((!vE(f)||f<Vf)&&ye(`${e}: groupSize ${f} is not a power of two that is at least ${Vf}`),m%f!==0&&ye(`${e}: row length ${m} (= numel / shape[${p}]) is not divisible by groupSize ${f}`));let w=a.scale;w===void 0&&ye(`${e}: codec '${a.codec}' requires a scale`);let g=fr(n,p,f),$=yE(a.codec,V$(g),`${e} scale`),v;if(w.pieces===void 0){let x=r(w.block,`${e} scale`);pl(x.record,$,`${e} scale`),v={id:x.record.id,part:x.part,offset:x.record.offset,length:x.record.length,rows:[0,h],payloadBytes:$}}else v=SE(e,o.pieces!==void 0,d,w.pieces,{rowCount:h,rowBytes:g[1]*mi(a.codec),payload:$,locate:r});if(a.zeroPoint===void 0)return{encoding:a,blocks:d,scale:v,origin:s};let k=r(a.zeroPoint.block,`${e} zeroPoint`),_={id:k.record.id,part:k.part,offset:k.record.offset,length:k.record.length,rows:[0,h],payloadBytes:k.record.length};return{encoding:a,blocks:d,scale:v,zeroPoint:_,origin:s}},X$=(e,t)=>{let n=Object.create(null);for(let[o,r]of Object.entries(e.declaration.initializers)){if(r.shared){n[o]={shared:!0};continue}let s=e.supplies.get(o);s===void 0&&ye(`graph '${t}' initializer '${o}': no weight supply (a krg alone cannot build a Session)`);let{codec:a,groupSize:i,rowAxis:c}=s.encoding;n[o]={storage:{codec:a,...i===void 0?{}:{groupSize:i},...c===void 0?{}:{rowAxis:c}}}}return{...e.declaration,initializers:n}},Y$=(e,t)=>{for(let n=0;n<e.byteLength;n+=1){let o=e[n];((o&3)===0||(o&12)===0||(o&48)===0||(o&192)===0)&&ye(`${t}: ternary payload has code 0 (outside the ternary range) (byte ${n})`)}},Q$=e=>{let{graphs:t,constants:n,binding:o,locate:r}=e,s=new Map;for(let i of n)s.set(`${i.graph}/${i.initializer}`,i);let a=Object.create(null);for(let[i,c]of Object.entries(t)){let u=new Map;for(let[l,d]of Object.entries(c.initializers)){if(d.shared)continue;let p=`graph '${i}' initializer '${l}'`,f=c.values[l],h=f.shape.map(Number),m=s.get(`${i}/${l}`);if(m!==void 0){u.set(l,H$(p,f.dtype,h,{block:m.block,encoding:m.encoding},r,"const"));continue}let w=o!==void 0&&Object.hasOwn(o,i)?o[i]:void 0,g=w!==void 0&&Object.hasOwn(w,l)?w[l]:void 0;if(g===void 0){if(o===void 0)continue;return ye(`${p}: no supply in the binding table`)}u.set(l,H$(p,f.dtype,h,g,r,"model"))}a[i]={declaration:c,supplies:u}}return a},Z$=(e,t)=>{let n=new Map(e.const.blocks.map(s=>[s.id,s])),o=new Map((t?.blocks??[]).map(s=>[s.id,s])),r=(s,a)=>{let i=n.get(s);if(i!==void 0)return{part:1,record:i};let c=o.get(s);return c!==void 0?{part:c.part,record:c}:ye(`${a}: undeclared block '${s}'`)};return Q$({graphs:e.graphs,constants:e.const.constants,binding:t?.binding,locate:r})};var Qn=class extends Error{constructor(t){super(t),this.name="DimError"}},e2="[A-Za-z_][A-Za-z0-9_]*",AE=new RegExp(`^${e2}$`),EE=new RegExp(`^(\\d+)?(${e2})(?:\\+(\\d+))?$`),$i=e=>AE.test(e),J$=(e,t,n)=>{if(e===void 0)return n;if(e.startsWith("0"))return;let o=Number(e);if(!(!Number.isSafeInteger(o)||o<t))return o},th=e=>{let t=EE.exec(e);if(t===null)return;let n=t[2];if(n===void 0)return;let o=J$(t[1],2,1),r=J$(t[3],1,0);if(!(o===void 0||r===void 0))return{coeff:o,sym:n,offset:r}},bn=e=>{let t=th(e);if(t===void 0)throw new Qn(`Dimension expression '${e}' does not match the canonical grammar coeff\xB7sym+offset`);return t},TE=e=>{let{coeff:t,sym:n,offset:o}=e;if(!$i(n))throw new Qn(`Invalid symbol name '${n}'`);if(!Number.isSafeInteger(t)||t<1)throw new Qn(`Invalid coefficient ${t}`);if(!Number.isSafeInteger(o)||o<0)throw new Qn(`Invalid offset ${o}`);return`${t===1?"":t}${n}${o===0?"":`+${o}`}`},fl=(e,t)=>{if(!Object.hasOwn(t,e.sym))throw new Qn(`Symbol '${e.sym}' is not bound`);let n=t[e.sym];if(typeof n!="number"||!Number.isSafeInteger(n)||n<0)throw new Qn(`Symbol '${e.sym}' is bound to ${String(n)}, which is not a non-negative integer`);let o=e.coeff*n+e.offset;if(!Number.isSafeInteger(o))throw new Qn(`Value of dimension ${TE(e)} exceeds the safe integer range`);return o},hl=(e,t)=>{if(!Number.isSafeInteger(t)||t<0)return;let n=t-e.offset;if(!(n<0||n%e.coeff!==0))return n/e.coeff};var ae=class extends Error{constructor(t){super(t),this.name="IrError"}},nh="karume-ir",RE=2,OE=["format","version","requires","symbols","inputs","outputs","initializers","values","nodes"],PE=["states"],Cn=["f32","i32","bool"],o2=["f32"],NE=["f16"],t2=4,IE=new Set(["f32","i32"]),ah=e=>Cn.some(t=>t===e),ME=e=>o2.some(t=>t===e),BE=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),kn=(e,t)=>{if(!BE(e))throw new ae(`${t}: is not an object`);return e},sa=(e,t)=>{if(!Array.isArray(e))throw new ae(`${t}: is not an array`);let n=e;for(let o=0;o<n.length;o+=1)if(!Object.hasOwn(n,o))throw new ae(`${t}[${o}] is missing (a hole in a sparse array)`);return n},vn=(e,t)=>{if(typeof e!="string"||e.length===0)throw new ae(`${t}: is not a non-empty string`);return e},oh=(e,t)=>{let n=sa(e,t).map((r,s)=>vn(r,`${t}[${s}]`)),o=new Set;for(let r of n){if(o.has(r))throw new ae(`${t}: '${r}' is duplicated`);o.add(r)}return n},ds=(e,t,n,o)=>{for(let r of t)if(!Object.hasOwn(e,r))throw new ae(`${o}: required key '${r}' is missing`);for(let r of Object.keys(e))if(!t.includes(r)&&!n.includes(r))throw new ae(`${o}: unknown key '${r}'`)},n2=(e,t)=>{let n=vn(e,t);if(!ah(n))throw new ae(`${t}: semantic dtype '${n}' is outside the vocabulary (${Cn.join(" / ")})`);return n},sh=(e,t,n)=>sa(e,n).map((o,r)=>{let s=`${n}[${r}]`;if(typeof o=="number"){if(!Number.isSafeInteger(o)||o<0)throw new ae(`${s}: dimension ${o} is not a non-negative integer`);return o}if(typeof o!="string")throw new ae(`${s}: dimension is neither a number nor a string`);let a=th(o);if(a===void 0)throw new ae(`${s}: dimension expression '${o}' does not match the canonical grammar coeff\xB7sym+offset`);if(!t.has(a.sym))throw new ae(`${s}: symbol '${a.sym}' is not declared in graph.symbols`);return o}),CE=(e,t)=>{let n=vn(e,t);if(NE.some(o=>o===n))throw new ae(`${t}: state slot dtype '${n}' is not supported (a reserved dtype \u2014 declare the slot f32; the f16 storage of a full slot is the Session option fullStateStorage)`);if(!ME(n))throw new ae(`${t}: state slot dtype '${n}' is outside the vocabulary (${o2.join(" / ")})`);return n},LE=(e,t,n)=>{let o=kn(e,n);ds(o,["dtype","shape"],["external"],n);let r=CE(o.dtype,`${n}.dtype`),s=sh(o.shape,t,`${n}.shape`);if(Object.hasOwn(o,"external")&&o.external!==!0)throw new ae(`${n}.external: ${JSON.stringify(o.external)} cannot be written (the absence of the field means 'allocate it yourself' \u2014 write true only when it is borrowed)`);let a=Object.hasOwn(o,"external");if(s.length<1||s.length>t2)throw new ae(`${n}.shape: rank ${s.length} is outside 1..${t2} (a concrete fixed-rank shape including capacity MUST)`);return s.forEach((i,c)=>{if(typeof i=="number"&&i<1)throw new ae(`${n}.shape[${c}]: dimension ${i} is not a positive integer (no capacity can be allocated)`)}),{dtype:r,shape:s,external:a}},jE=(e,t,n)=>{let o=Object.create(null);if(!Object.hasOwn(e,"states"))return o;for(let[r,s]of Object.entries(kn(e.states,`${n}.states`))){vn(r,`${n}.states key`);let a=vn(s,`${n}.states['${r}']`);if(!Object.hasOwn(t,a))throw new ae(`${n}.states['${r}']: state slot '${a}' is not declared in graph.states`);o[r]=a}return o};var GE=(e,t,n)=>{let o=kn(e,"graph");ds(o,OE,PE,"graph");let r=o.format;if(r!==nh)throw new ae(`graph.format is not '${nh}': ${JSON.stringify(r)}`);let s=o.version;if(s!==t)throw new ae(`graph.version is not ${t}: ${JSON.stringify(s)}`);let a=kn(o.requires,"graph.requires");ds(a,["ops"],[],"graph.requires");let i=oh(a.ops,"graph.requires.ops"),c=oh(o.symbols,"graph.symbols");for(let g of c)if(!$i(g))throw new ae(`graph.symbols: invalid symbol name '${g}'`);let u=new Set(c),l=sa(o.inputs,"graph.inputs").map((g,$)=>{let v=`graph.inputs[${$}]`,k=kn(g,v);return ds(k,["name","dtype","shape"],[],v),{name:vn(k.name,`${v}.name`),dtype:n2(k.dtype,`${v}.dtype`),shape:sh(k.shape,u,`${v}.shape`)}}),d=oh(o.outputs,"graph.outputs"),p=Object.create(null);for(let[g,$]of Object.entries(kn(o.values,"graph.values"))){vn(g,"value name in graph.values");let v=`graph.values['${g}']`,k=kn($,v);ds(k,["dtype","shape"],[],v),p[g]={dtype:n2(k.dtype,`${v}.dtype`),shape:sh(k.shape,u,`${v}.shape`)}}let f=Object.create(null);for(let[g,$]of Object.entries(kn(o.initializers,"graph.initializers"))){vn(g,"initializer name in graph.initializers");let v=`graph.initializers['${g}']`;f[g]=n(kn($,v),v)}let h=Object.create(null);if(Object.hasOwn(o,"states"))for(let[g,$]of Object.entries(kn(o.states,"graph.states")))vn(g,"slot name in graph.states"),h[g]=LE($,u,`graph.states['${g}']`);let m=sa(o.nodes,"graph.nodes").map((g,$)=>{let v=`graph.nodes[${$}]`,k=kn(g,v);return ds(k,["op","ins","outs","attrs"],["states"],v),{op:vn(k.op,`${v}.op`),ins:sa(k.ins,`${v}.ins`).map((_,x)=>vn(_,`${v}.ins[${x}]`)),outs:sa(k.outs,`${v}.outs`).map((_,x)=>vn(_,`${v}.outs[${x}]`)),attrs:kn(k.attrs,`${v}.attrs`),states:jE(k,h,v)}});DE(c,l,h,p);let w=WE(l,Object.keys(f),m,d);return zE(l,Object.keys(f),p,m,w),qE(h,p,w,m),UE(i,m),{format:nh,version:t,requires:{ops:i},symbols:c,inputs:l,outputs:d,initializers:f,values:p,states:h,nodes:m}};var ih=e=>GE(e,RE,(t,n)=>{if(ds(t,[],["shared"],n),!Object.hasOwn(t,"shared"))return{shared:!1};if(t.shared!==!0)throw new ae(`${n}.shared: ${JSON.stringify(t.shared)} cannot be written (write true only when it is borrowed)`);return{shared:!0}});var rh=(e,t)=>{for(let n of e)typeof n=="string"&&t.add(bn(n).sym)},DE=(e,t,n,o)=>{let r=new Set;for(let a of t)rh(a.shape,r);let s=new Set;for(let a of Object.values(n))rh(a.shape,s);for(let a of e)if(!r.has(a)&&!s.has(a))throw new ae(`graph.symbols: '${a}' does not appear at a dimension position of an input shape / states shape \u2014 it cannot be bound`);for(let[a,i]of Object.entries(o)){let c=new Set;rh(i.shape,c);for(let u of c)if(!(!s.has(u)||r.has(u)))throw new ae(`graph.values['${a}']: states-only symbol '${u}' appears in a value shape (only bindings from inputs resolve value shapes)`)}},WE=(e,t,n,o)=>{let r=new Set,s=(a,i)=>{if(r.has(a))throw new ae(`${i}: value '${a}' is defined twice (violates SSA single assignment)`);r.add(a)};for(let a of e)s(a.name,"graph.inputs");for(let a of t)s(a,"graph.initializers");n.forEach((a,i)=>{let c=`graph.nodes[${i}] (${a.op})`;for(let u of a.ins)if(!r.has(u))throw new ae(`${c}: input '${u}' is undefined (forward reference or undeclared)`);for(let u of a.outs)s(u,c)});for(let a of o)if(!r.has(a))throw new ae(`graph.outputs: '${a}' is undefined`);return r},zE=(e,t,n,o,r)=>{let s=new Set(e.map(a=>a.name));for(let a of Object.keys(n)){if(s.has(a))throw new ae(`graph.values['${a}']: inputs are declared in inputs[] (double declaration)`);if(!r.has(a))throw new ae(`graph.values['${a}']: declaration not defined by any node`)}for(let a of t){if(!Object.hasOwn(n,a))throw new ae(`graph.initializers['${a}']: no dtype/shape declaration in values`);if(!IE.has(n[a].dtype))throw new ae(`graph.values['${a}']: initializer semantic dtype '${n[a].dtype}' is outside the vocabulary (f32 / i32 only)`);if(n[a].shape.some(i=>typeof i!="number"))throw new ae(`graph.values['${a}']: symbolic dimensions cannot be used in an initializer shape`)}for(let a of o)for(let i of a.outs)if(!Object.hasOwn(n,i))throw new ae(`graph.values: no dtype/shape declaration for node output '${i}'`)},qE=(e,t,n,o)=>{for(let s of Object.keys(e))if(n.has(s)||Object.hasOwn(t,s))throw new ae(`graph.states['${s}']: same name as a value (state slots are a separate namespace from values \u2014 the mix-up is rejected)`);let r=new Set;for(let s of o)for(let a of Object.values(s.states))r.add(a);for(let s of Object.keys(e))if(!r.has(s))throw new ae(`graph.states['${s}']: declaration not referenced by any node`)},UE=(e,t)=>{let n=new Set(t.map(a=>a.op)),o=new Set(e),r=[...n].filter(a=>!o.has(a)).sort(),s=[...o].filter(a=>!n.has(a)).sort();if(r.length>0||s.length>0)throw new ae(`graph.requires.ops does not match the set of ops used: undeclared [${r.join(", ")}] / surplus [${s.join(", ")}]`)};var s2=["weight","scale","zero-point","asset"];function D(e){throw new V(e)}var qe=(e,t)=>(il(e)||D(`${t} is not an object`),e),ps=(e,t)=>(Array.isArray(e)||D(`${t} is not an array`),e),tn=(e,t)=>((typeof e!="string"||e.length===0)&&D(`${t} is not a non-empty string`),e),nn=(e,t)=>((typeof e!="number"||!Number.isSafeInteger(e)||e<0)&&D(`${t} is not a non-negative safe integer: ${String(e)}`),e),ml=(e,t)=>{let n=nn(e,t);return n===0&&D(`${t} is 0`),n},kt=(e,t,n,o)=>{for(let r of t)Object.hasOwn(e,r)||D(`${o}.${r} is missing`);for(let r of Object.keys(e))!t.includes(r)&&!n.includes(r)&&D(`${o}: unknown key '${r}'`)},FE=(e,t)=>ps(e,t).map((n,o)=>tn(n,`${t}[${o}]`)),ch=(e,t)=>{let n=FE(e,t),o=new Set;for(let r of n)o.has(r)&&D(`${t}: '${r}' is duplicated`),o.add(r);return n},mr=(e,t)=>((typeof e!="string"||!L$.test(e))&&D(`${t} is not a sha256 (64 lowercase hex characters): ${String(e)}`),e),gr=async e=>{let t=await crypto.subtle.digest("SHA-256",e);return Array.from(new Uint8Array(t),n=>n.toString(16).padStart(2,"0")).join("")},hr=(e,t)=>{let n=tn(e,t);return Df.test(n)||D(`${t}: block id '${n}' is outside the vocabulary (${Df})`),n},i2=(e,t)=>e.length===t.length&&e.every((n,o)=>n===t[o]),c2=(e,t)=>{let n=ps(e,t).map((r,s)=>{let a=`${t}[${s}]`,i=qe(r,a);kt(i,["block","rows"],[],a);let c=ps(i.rows,`${a}.rows`);c.length!==2&&D(`${a}.rows length is not 2`);let u=nn(c[0],`${a}.rows[0]`),l=nn(c[1],`${a}.rows[1]`);return l<=u&&D(`${a}.rows [${u}, ${l}) is an empty range`),{block:hr(i.block,`${a}.block`),rows:[u,l]}});n.length<2&&D(`${t} must have 2 or more entries (write 'block' for one)`);let o=0;for(let[r,s]of n.entries())s.rows[0]!==o&&D(`${t}[${r}]: does not continue from row ${o} (declared ${s.rows[0]})`),o=s.rows[1];return n},u2=e=>e.map(t=>({block:t.block,rows:[t.rows[0],t.rows[1]]})),a2=["blockElements","blockBytes","alignBytes"],l2=(e,t)=>{let n=qe(e,t);kt(n,["codec","packing"],["rowAxis","groupSize","scale","zeroPoint"],t);let o=tn(n.codec,`${t}.codec`);Xf(o)||D(`${t}.codec: codec '${o}' is not in the ledger (ledger: ${Yf.join(" / ")})`);let r=pr(o),s=qe(n.packing,`${t}.packing`);kt(s,a2,[],`${t}.packing`);let a={blockElements:ml(s.blockElements,`${t}.packing.blockElements`),blockBytes:ml(s.blockBytes,`${t}.packing.blockBytes`),alignBytes:ml(s.alignBytes,`${t}.packing.alignBytes`)};for(let m of a2)a[m]!==r.packing[m]&&D(`${t}.packing.${m}: the ledger of codec '${o}' has ${r.packing[m]} but the declaration has ${a[m]} (an asset written with a different version of the ledger)`);let i=r.scale==="required";for(let m of["rowAxis","groupSize","scale"])i&&!Object.hasOwn(n,m)&&D(`${t}.${m}: codec '${o}' is quantized, so it is required`),!i&&Object.hasOwn(n,m)&&D(`${t}.${m}: codec '${o}' is not quantized, so it cannot be written`);if(r.zeroPoint==="forbidden"&&Object.hasOwn(n,"zeroPoint")&&D(`${t}.zeroPoint: codec '${o}' cannot have a zeroPoint`),!i)return{codec:o,packing:a};let c=nn(n.rowAxis,`${t}.rowAxis`);c!==0&&c!==1&&D(`${t}.rowAxis must be 0 or 1 (declared ${c})`);let u=ml(n.groupSize,`${t}.groupSize`),l=qe(n.scale,`${t}.scale`);kt(l,["dtype"],["block","pieces"],`${t}.scale`);let d=tn(l.dtype,`${t}.scale.dtype`);Kf.some(m=>m===d)||D(`${t}.scale.dtype is not in the accepted set (${Kf.join(" / ")}): ${d}`),d!==r.scaleDtype&&D(`${t}.scale.dtype is not in the accepted set of codec '${o}' (${String(r.scaleDtype)} steps): ${d}`);let p=Object.hasOwn(l,"block");p===Object.hasOwn(l,"pieces")&&D(`${t}.scale: write exactly one of 'block' (one block) and 'pieces' (split scale)`);let f={codec:o,packing:a,rowAxis:c,groupSize:u,scale:p?{block:hr(l.block,`${t}.scale.block`),dtype:d}:{pieces:c2(l.pieces,`${t}.scale.pieces`),dtype:d}};if(!Object.hasOwn(n,"zeroPoint"))return f;let h=qe(n.zeroPoint,`${t}.zeroPoint`);return kt(h,["block"],[],`${t}.zeroPoint`),{...f,zeroPoint:{block:hr(h.block,`${t}.zeroPoint.block`)}}},KE=e=>({codec:e.codec,packing:{blockElements:e.packing.blockElements,blockBytes:e.packing.blockBytes,alignBytes:e.packing.alignBytes},...e.rowAxis===void 0?{}:{rowAxis:e.rowAxis},...e.groupSize===void 0?{}:{groupSize:e.groupSize},...e.scale===void 0?{}:{scale:e.scale.pieces===void 0?{block:e.scale.block,dtype:e.scale.dtype}:{pieces:u2(e.scale.pieces),dtype:e.scale.dtype}},...e.zeroPoint===void 0?{}:{zeroPoint:{block:e.zeroPoint.block}}}),d2=(e,t)=>{e.offset%64!==0&&D(`${t}: offset ${e.offset} is not a multiple of ${64}`),e.length===0&&D(`${t}: length is 0`),e.length%4!==0&&D(`${t}: length ${e.length} is not a multiple of ${4}`),e.length>33554432&&D(`${t}: length ${e.length} exceeds the block limit ${33554432}`)},p2=(e,t,n)=>{let o=[...e].sort((s,a)=>s.offset-a.offset),r=0;for(let s of o)s.offset<r&&D(`${n}: block '${s.id}' overlaps the previous block`),r=s.offset+s.length,r>t&&D(`${n}: block '${s.id}' runs past the region length ${t} (end ${r})`)},VE=(e,t)=>{let n=qe(e,t);return kt(n,["id","offset","length","sha256"],[],t),{id:hr(n.id,`${t}.id`),offset:nn(n.offset,`${t}.offset`),length:nn(n.length,`${t}.length`),sha256:mr(n.sha256,`${t}.sha256`)}},HE=(e,t)=>{let n=qe(e,t);kt(n,["id","part","offset","length","sha256","role"],[],t);let o=tn(n.role,`${t}.role`);return s2.some(r=>r===o)||D(`${t}.role is none of ${s2.join(" / ")}: ${o}`),{id:hr(n.id,`${t}.id`),part:nn(n.part,`${t}.part`),offset:nn(n.offset,`${t}.offset`),length:nn(n.length,`${t}.length`),sha256:mr(n.sha256,`${t}.sha256`),role:o}},XE=["format","version","capabilities","graphs","const"],f2=(e,t,n)=>{let o=tn(e.format,`${n}.format`);o!==t&&D(`${n}.format is not '${t}': ${o}`),e.version!==1&&D(`${n}.version is not 1: ${String(e.version)}`)},h2=e=>{let t="graphDescriptor",n=qe(Ff(e,t,dr,D),t);kt(n,XE,[],t),f2(n,"karume-container",t);let o=qe(n.capabilities,`${t}.capabilities`);kt(o,["ops","features"],[],`${t}.capabilities`);let r=ch(o.ops,`${t}.capabilities.ops`),s=ch(o.features,`${t}.capabilities.features`);s.length>0&&D(`${t}.capabilities.features: unknown features [${s.join(", ")}] (the first edition allows only an empty array)`);let a=qe(n.graphs,`${t}.graphs`),i=Object.keys(a);i.length===0&&D(`${t}.graphs is empty`),i.length>Cf&&D(`${t}.graphs count ${i.length} exceeds the limit ${Cf}`);let c=Object.create(null);for(let m of i){Gf.test(m)||D(`${t}.graphs: graph name '${m}' is outside the vocabulary (${Gf})`);try{c[m]=ih(a[m])}catch(w){throw w instanceof ae&&D(`${t}.graphs['${m}']: ${w.message}`),w}}let u=Yn(new Set(i.flatMap(m=>c[m].requires.ops)));i2(Yn(r),u)||D(`${t}.capabilities.ops [${r.join(", ")}] does not match the union of requires.ops over graphs [${u.join(", ")}]`);let l=qe(n.const,`${t}.const`);kt(l,["length","blocks","constants"],[],`${t}.const`);let d=nn(l.length,`${t}.const.length`),p=ps(l.blocks,`${t}.const.blocks`).map((m,w)=>VE(m,`${t}.const.blocks[${w}]`)),f=ps(l.constants,`${t}.const.constants`).map((m,w)=>{let g=`${t}.const.constants[${w}]`,$=qe(m,g);return kt($,["graph","initializer","block","encoding"],[],g),{graph:tn($.graph,`${g}.graph`),initializer:tn($.initializer,`${g}.initializer`),block:hr($.block,`${g}.block`),encoding:l2($.encoding,`${g}.encoding`)}}),h={format:"karume-container",version:1,capabilities:{ops:r,features:s},graphs:c,const:{length:d,blocks:p,constants:f}};return YE(h),h},YE=e=>{let t="graphDescriptor.const",n=e.const;n.length>fi&&D(`${t}.length ${n.length} exceeds the part length ceiling ${fi}`),n.blocks.length>ls&&D(`${t}.blocks count exceeds the limit ${ls}`);let o=new Set,r=-1;for(let[c,u]of n.blocks.entries()){let l=`${t}.blocks[${c}]`;o.has(u.id)&&D(`${l}: block id '${u.id}' is duplicated`),o.add(u.id),d2(u,l),u.offset<=r&&D(`${l}: offset ${u.offset} is not in ascending order`),r=u.offset}p2(n.blocks,n.length,t);let s=new Set,a=(c,u)=>{o.has(c)||D(`${u}: block '${c}' is not in the const index`),s.has(c)&&D(`${u}: block '${c}' is bound twice (1 block \u2264 1 binding)`),s.add(c)},i=new Set;for(let[c,u]of n.constants.entries()){let l=`${t}.constants[${c}]`,d=Object.hasOwn(e.graphs,u.graph)?e.graphs[u.graph]:void 0;d===void 0&&D(`${l}.graph: undeclared graph '${u.graph}'`);let p=d.initializers[u.initializer];p===void 0&&D(`${l}.initializer: graph '${u.graph}' has no initializer '${u.initializer}'`),p.shared&&D(`${l}: '${u.initializer}' is a shared declaration (it borrows the lender's weights), so it cannot be supplied as a const`);let f=`${u.graph}/${u.initializer}`;i.has(f)&&D(`${l}: (graph, initializer) = ('${u.graph}', '${u.initializer}') is duplicated`),i.add(f),a(u.block,l),u.encoding.scale!==void 0&&(u.encoding.scale.pieces!==void 0&&D(`${l}.encoding.scale: a const cannot have a split scale (a const has no pieces \u2014 rule \u2462)`),a(u.encoding.scale.block,`${l}.encoding.scale`)),u.encoding.zeroPoint!==void 0&&a(u.encoding.zeroPoint.block,`${l}.encoding.zeroPoint`)}for(let c of o)s.has(c)||D(`${t}: block '${c}' is not referenced from anywhere (surplus)`)};var QE=["format","version","codecs","parts","blocks","binding","assets","provenance"],uh=["notice","upstreamRevision","writer"],ZE=(e,t)=>{let n=qe(e,t);kt(n,["encoding"],["block","pieces"],t);let o=l2(n.encoding,`${t}.encoding`),r=Object.hasOwn(n,"block"),s=Object.hasOwn(n,"pieces");return r===s&&D(`${t}: write exactly one of 'block' (one whole block) and 'pieces' (row split)`),r?{block:hr(n.block,`${t}.block`),encoding:o}:{pieces:c2(n.pieces,`${t}.pieces`),encoding:o}},m2=e=>{let t="modelDescriptor",n=qe(Ff(e,t,dr,D),t);kt(n,QE,[],t),f2(n,"karume-model",t);let o=ch(n.codecs,`${t}.codecs`).map(f=>(Xf(f)||D(`${t}.codecs: codec '${f}' is not in the ledger (ledger: ${Yf.join(" / ")})`),f)),r=ps(n.parts,`${t}.parts`).map((f,h)=>{let m=`${t}.parts[${h}]`,w=qe(f,m);return kt(w,["index","length","sha256"],[],m),{index:nn(w.index,`${m}.index`),length:nn(w.length,`${m}.length`),sha256:mr(w.sha256,`${m}.sha256`)}}),s=ps(n.blocks,`${t}.blocks`).map((f,h)=>HE(f,`${t}.blocks[${h}]`)),a=qe(n.binding,`${t}.binding`),i=Object.create(null);for(let f of Object.keys(a)){let h=`${t}.binding['${f}']`,m=Object.create(null);for(let[w,g]of Object.entries(qe(a[f],h)))m[tn(w,`${h} key`)]=ZE(g,`${h}['${w}']`);i[f]=m}let c=qe(n.assets,`${t}.assets`),u=Object.create(null);for(let[f,h]of Object.entries(c)){let m=`${t}.assets['${f}']`;tn(f,`${t}.assets key`);let w=qe(h,m);kt(w,["block","role","length"],[],m),u[f]={block:hr(w.block,`${m}.block`),role:tn(w.role,`${m}.role`),length:nn(w.length,`${m}.length`)}}let l=qe(n.provenance,`${t}.provenance`);kt(l,["license"],uh,`${t}.provenance`);let d={license:tn(l.license,`${t}.provenance.license`),...Object.fromEntries(uh.filter(f=>Object.hasOwn(l,f)).map(f=>[f,tn(l[f],`${t}.provenance.${f}`)]))},p={format:"karume-model",version:1,codecs:o,parts:r,blocks:s,binding:i,assets:u,provenance:d};return g2(p),p},JE=e=>{let t=e.encoding.scale;return{weights:e.block!==void 0?[e.block]:e.pieces.map(n=>n.block),scales:t===void 0?[]:t.pieces===void 0?[t.block]:t.pieces.map(n=>n.block),zeroPoint:e.encoding.zeroPoint?.block}},g2=e=>{let t="modelDescriptor";e.parts.length===0&&D(`${t}.parts is empty (part 1 = the const region is always declared, even with length 0)`),e.parts.length>Bf&&D(`${t}.parts count exceeds the limit ${Bf}`),e.blocks.length>ls&&D(`${t}.blocks count exceeds the limit ${ls}`);let n=new Map;for(let[l,d]of e.parts.entries()){let p=`${t}.parts[${l}]`;d.index!==l+1&&D(`${p}.index is not ${l+1}: ${d.index}`),d.length>fi&&D(`${p}.length ${d.length} exceeds the part length ceiling ${fi}`),n.set(d.index,d.length)}let o=new Map,r=new Map;for(let[l,d]of e.blocks.entries()){let p=`${t}.blocks[${l}]`;o.has(d.id)&&D(`${p}: block id '${d.id}' is duplicated`),o.set(d.id,d),d.part<2&&D(`${p}.part is less than 2 (part 0 is reserved for the descriptors, part 1 for the const region)`),n.has(d.part)||D(`${p}.part: undeclared part ${d.part}`),d2(d,p);let f=r.get(d.part);f===void 0?r.set(d.part,[d]):f.push(d)}for(let[l,d]of r)p2(d,n.get(l)??0,`${t} part ${l}`);let s=new Set,a=(l,d,p)=>{let f=o.get(l);return f===void 0&&D(`${p}: block '${l}' is not in the index`),f.role!==d&&D(`${p}: block '${l}' has role '${f.role}' ('${d}' is required)`),s.has(l)&&D(`${p}: block '${l}' is bound twice (1 block \u2264 1 binding)`),s.add(l),f},i=new Set;for(let[l,d]of Object.entries(e.binding))for(let[p,f]of Object.entries(d)){let h=`${t}.binding['${l}']['${p}']`;i.add(f.encoding.codec);let m=JE(f),g=m.weights.map(($,v)=>a($,"weight",`${h}${f.pieces===void 0?"":`.pieces[${v}]`}`).part)[0];for(let[$,v]of m.scales.entries()){let k=`${h}.encoding.scale${f.encoding.scale?.pieces===void 0?"":`.pieces[${$}]`}`,_=a(v,"scale",k).part;_!==g&&D(`${k}: scale is in part ${_}, the first data block in part ${g} (same part MUST)`)}if(m.zeroPoint!==void 0){let $=a(m.zeroPoint,"zero-point",`${h}.encoding.zeroPoint`).part;$!==g&&D(`${h}.encoding.zeroPoint: zeroPoint is in part ${$}, the first data block in part ${g} (same part MUST)`)}}for(let[l,d]of Object.entries(e.assets)){let p=`${t}.assets['${l}']`,f=a(d.block,"asset",p);zf(d.length,4)!==f.length&&D(`${p}.length: logical length ${d.length} rounded up to a multiple of ${4} differs from block '${d.block}' length ${f.length}`)}for(let l of o.keys())s.has(l)||D(`${t}: block '${l}' is not referenced from anywhere (surplus)`);let c=Yn(e.codecs),u=Yn(i);i2(c,u)||D(`${t}.codecs [${c.join(", ")}] does not match the codec set of the binding table [${u.join(", ")}]`)},w2=(e,t)=>{let n=e.parts[0];n.length!==t.const.length&&D(`part 1 length ${n.length} differs from the graph descriptor const.length ${t.const.length}`),t.const.blocks.length+e.blocks.length>ls&&D(`block count (const ${t.const.blocks.length} + weights ${e.blocks.length}) exceeds the limit ${ls}`);let o=new Set(t.const.blocks.map(s=>s.id));for(let s of e.blocks)o.has(s.id)&&D(`block id '${s.id}' collides between the const index and the model index (disjoint sets MUST)`);let r=new Set(t.const.constants.map(s=>`${s.graph}/${s.initializer}`));for(let s of Object.keys(e.binding))Object.hasOwn(t.graphs,s)||D(`modelDescriptor.binding: undeclared graph '${s}'`);for(let[s,a]of Object.entries(t.graphs)){let i=Object.hasOwn(e.binding,s)?e.binding[s]:{},c=Yn(Object.entries(a.initializers).filter(([p,f])=>!f.shared&&!r.has(`${s}/${p}`)).map(([p])=>p)),u=Yn(Object.keys(i)),l=c.filter(p=>!Object.hasOwn(i,p)),d=u.filter(p=>!c.includes(p));(l.length>0||d.length>0)&&D(`Binding table of graph '${s}' does not match the initializer declarations: missing [${l.join(", ")}] / surplus [${d.join(", ")}] (shared declarations and const supplies are not listed in the binding table)`)}},fs=e=>{g2(e);let t=F$({format:"karume-model",version:1,codecs:Yn(e.codecs),parts:[...e.parts].sort((n,o)=>n.index-o.index).map(n=>({index:n.index,length:n.length,sha256:n.sha256})),blocks:[...e.blocks].sort((n,o)=>n.part-o.part||n.offset-o.offset).map(n=>({id:n.id,part:n.part,offset:n.offset,length:n.length,sha256:n.sha256,role:n.role})),binding:hi(e.binding,n=>hi(n,o=>({...o.block===void 0?{pieces:u2(o.pieces)}:{block:o.block},encoding:KE(o.encoding)}))),assets:hi(e.assets,n=>({block:n.block,role:n.role,length:n.length})),provenance:{license:e.provenance.license,...Object.fromEntries(uh.filter(n=>e.provenance[n]!==void 0).map(n=>[n,e.provenance[n]]))}});return t.byteLength>dr&&D(`Model descriptor exceeds the limit of ${dr} bytes: ${t.byteLength}`),t};var lh=(e,t,n,o)=>{if(t+n>e.byteLength)throw new V(`${o}: ${t}..${t+n} runs past the length ${e.byteLength}`);return e.subarray(t,t+n)},e5=(e,t,n)=>{let o=qf(t,n);if(e.byteLength!==o.totalLength)throw new V(`Single-form length ${e.byteLength} differs from ${o.totalLength} derived from the declarations`);let r=[t,...n],s=a=>{let i=r[a];if(i===void 0)throw new V(`part ${a} does not exist`);return i};return{partCount:r.length,verified:!1,partLength:s,read:(a,i,c)=>{if(i+c>s(a))throw new V(`part ${a}: ${i}..${i+c} runs past the part length`);return Promise.resolve(lh(e,o.offsets[a]+i,c,`part ${a}`))}}},t5=e=>{let t=n=>{let o=e[n];if(o===void 0)throw new V(`part ${n} does not exist`);return o};return{partCount:e.length,verified:!1,partLength:n=>t(n).byteLength,read:(n,o,r)=>Promise.resolve(lh(t(n),o,r,`part ${n}`))}},$2=async(e,t,n)=>{let o=mr(t.sha256,`${n} expected sha256`);if(e.byteLength!==t.length)throw new V(`${n} length ${e.byteLength} differs from the expected ${t.length}`);let r=await gr(e);if(r!==o)throw new V(`${n} sha256 differs from the expected value (expected ${t.sha256} / actual ${r})`)},n5=e=>{if(e.kind==="source")return e.source;if(e.kind==="parts")return t5(e.parts);if(e.bytes.byteLength>jf)throw new V(`Single-form total of ${e.bytes.byteLength} bytes exceeds the limit ${jf} (read it in split form)`);return{partCount:1,verified:!1,partLength:()=>e.bytes.byteLength,read:(t,n,o)=>Promise.resolve(lh(e.bytes,n,o,"part 0"))}},wr=async(e,t)=>{let n=n5(e);if(n.partLength(0)<24)throw new V(`part 0 is shorter than ${24} bytes: ${n.partLength(0)}`);let o=W$(await n.read(0,0,24)),r=z$(o);if(n.partLength(0)<r)throw new V(`part 0 is shorter than ${r} bytes: ${n.partLength(0)}`);let s=await n.read(0,24,o.graphDescriptorLength);t!==void 0&&await $2(s,t.graph,"graph descriptor");let a=h2(s),i;if(o.kind==="model"){if(t!==void 0&&t.model===void 0)throw new V("krm but no expected values for the model descriptor were passed");let k=await n.read(0,24+o.graphDescriptorLength,o.modelDescriptorLength);t?.model!==void 0&&await $2(k,t.model,"model descriptor"),i=m2(k),w2(i,a)}else if(t?.model!==void 0)throw new V("krg but expected values for the model descriptor were passed");let c=Z$(a,i),u=i===void 0?[a.const.length]:i.parts.map(k=>k.length),l=e.kind==="bytes"?e5(e.bytes,r,u):n;if(l.partCount!==u.length+1)throw new V(`part count is ${l.partCount} but ${u.length+1} are declared`);if(e.kind!=="bytes"){if(l.partLength(0)!==r)throw new V(`part 0 length ${l.partLength(0)} differs from the declared ${r}`);for(let[k,_]of u.entries())if(l.partLength(k+1)!==_)throw new V(`part ${k+1} length ${l.partLength(k+1)} differs from the declared ${_}`)}let d=new Map;for(let k of a.const.blocks)d.set(k.id,{part:1,record:k});for(let k of i?.blocks??[])d.set(k.id,{part:k.part,record:k});let p=k=>{let _=d.get(k);if(_===void 0)throw new V(`Undeclared block '${k}'`);return _},f=async k=>{let _=p(k),x=await l.read(_.part,_.record.offset,_.record.length);if(x.byteLength!==_.record.length)throw new V(`block '${k}': fetched length ${x.byteLength} differs from the declared ${_.record.length}`);if(l.verified)return x;let A=await gr(x);if(A!==_.record.sha256)throw new V(`block '${k}' sha256 differs from the declared value (declared ${_.record.sha256} / actual ${A})`);return x},h=new Map;for(let k of Object.values(c))for(let _ of k.supplies.values())_.scale?.pieces!==void 0&&h.set(_.scale.id,_.scale.pieces);let m=async k=>{let _=h.get(k);if(_===void 0)return f(k);let x=new Uint8Array(new ArrayBuffer(_.reduce((S,T)=>S+T.length,0))),A=0;for(let S of _){let T=await f(S.id);x.set(T,A),A+=T.byteLength}return x},w=e.kind==="source"?void 0:"seek",g={verified:l.verified,cost:()=>w,read:async(k,_,x)=>{let A=p(k);eh(k,A.record.length,_,x);let S=await l.read(A.part,A.record.offset+_,x);if(S.byteLength!==x)throw new V(`block '${k}': fetched range length ${S.byteLength} differs from the requested ${x}`);return S}};return{header:o,graph:a,model:i,graphs:c,source:l,locate:p,readBlock:m,ranges:g,asset:k=>{let _=i!==void 0&&Object.hasOwn(i.assets,k)?i.assets[k]:void 0;if(_===void 0)throw new V(`Undeclared asset '${k}'`);let x=p(_.block),A;return{role:_.role,length:_.length,read:async(S,T)=>{if(!Number.isSafeInteger(S)||!Number.isSafeInteger(T))throw new V(`asset '${k}': range (offset ${S}, length ${T}) is not a safe integer`);if(S<0||T<0||S+T>_.length)throw new V(`asset '${k}': ${S}..${S+T} runs past the logical length ${_.length}`);if(l.verified){let N=await l.read(x.part,x.record.offset+S,T);if(N.byteLength!==T)throw new V(`asset '${k}': fetched length ${N.byteLength} differs from the requested ${T}`);return N}return A??=f(_.block),(await A).subarray(S,S+T)}}},extractGraph:async()=>{if(i===void 0)throw new V("krg extraction works only from a krm (a krg input cannot be an extraction source \u2014 \xA79)");let k=a.const.length,_=k===0?new Uint8Array(new ArrayBuffer(0)):await l.read(1,0,k);if(_.byteLength!==k)throw new V(`const region: fetched length ${_.byteLength} differs from the declared ${k}`);let x=await gr(_);if(x!==i.parts[0].sha256)throw new V(`const region sha256 differs from the declared value (declared ${i.parts[0].sha256} / actual ${x})`);return q$(s.slice(),_.slice())}}};var ph={F32:4,F16:2,BF16:2,I8:1,U8:1,I32:4,U32:4,I64:8,BOOL:1},Se=class extends Error{constructor(t){super(t),this.name="SafetensorsError"}},aa=8,fh=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),o5=e=>Object.hasOwn(ph,e),dh=(e,t,n)=>{if(typeof e!="number"||!Number.isSafeInteger(e)||e<0)throw new Se(`${t}: ${n} ${String(e)} is not a non-negative integer`);return e},r5=(e,t)=>{let n=1;for(let o of e)if(n*=o,!Number.isSafeInteger(n))throw new Se(`${t}: element count exceeds the safe integer range`);return n},s5=(e,t)=>t*ph[e],a5=(e,t)=>{let n=`tensor '${e}'`;if(!fh(t))throw new Se(`${n}: header entry is not an object`);let o=t.dtype;if(typeof o!="string"||!o5(o))throw new Se(`${n}: unsupported dtype ${JSON.stringify(o)}`);if(!Array.isArray(t.shape))throw new Se(`${n}: shape is not an array`);let s=t.shape.map(d=>dh(d,n,"shape element"));if(!Array.isArray(t.data_offsets))throw new Se(`${n}: data_offsets is not an array`);let a=t.data_offsets;if(a.length!==2)throw new Se(`${n}: data_offsets has ${a.length} elements (2 required)`);let i=dh(a[0],n,"data_offsets"),c=dh(a[1],n,"data_offsets");if(c<i)throw new Se(`${n}: data_offsets are reversed [${i}, ${c})`);let u=r5(s,n),l=s5(o,u);if(c-i!==l)throw new Se(`${n}: size mismatch offsets=${c-i} expected=${l} (${o} [${s.join(",")}])`);return{name:e,dtype:o,shape:s,begin:i,end:c}},i5=(e,t)=>{let n=e.subarray(aa,aa+t),o;try{o=new TextDecoder("utf-8",{fatal:!0}).decode(n)}catch{throw new Se("Header is invalid UTF-8")}let r;try{r=JSON.parse(o)}catch(s){throw new Se(`Cannot parse the header JSON: ${String(s)}`)}if(!fh(r))throw new Se("Header JSON is not an object");return r},b2=e=>ArrayBuffer.isView(e)?e:new Uint8Array(e),c5=e=>{let t=b2(e);if(t.byteLength<aa)throw new Se(`Reading the header length needs the first ${aa} bytes (prefix is ${t.byteLength} bytes)`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength).getBigUint64(0,!0);if(n>BigInt(Number.MAX_SAFE_INTEGER))throw new Se(`Header length ${n} exceeds the safe integer range`);return Number(n)},u5=(e,t)=>{if(!Number.isInteger(t)||t<0)throw new Se(`File length ${t} is not a non-negative integer`);if(t<aa)throw new Se(`File is too short: ${t} bytes (not even a header length)`);let n=b2(e),o=c5(n),r=aa+o;if(r>t)throw new Se(`Header length ${o} exceeds the file length ${t}`);if(n.byteLength<r)throw new Se(`Decoding the header needs the first ${r} bytes (prefix is ${n.byteLength} bytes)`);let s=i5(n,o),a=new Map,i=[];for(let[p,f]of Object.entries(s)){if(p==="__metadata__"){if(!fh(f))throw new Se("__metadata__ is not an object");for(let[h,m]of Object.entries(f)){if(typeof m!="string")throw new Se(`__metadata__.${h} is not a string`);a.set(h,m)}continue}i.push(a5(p,f))}let c=t-r,u=[...i].sort((p,f)=>p.begin-f.begin||p.end-f.end),l=new Map,d=0;for(let p of u){let f=`tensor '${p.name}'`;if(p.begin<d)throw new Se(`${f}: range overlaps a preceding tensor [${p.begin}, ${p.end}) used end=${d}`);if(p.begin>d)throw new Se(`${f}: unused range [${d}, ${p.begin}) in the data section`);if(p.end>c)throw new Se(`${f}: outside the data section [${p.begin}, ${p.end}) data section length=${c}`);let h=ph[p.dtype];if((r+p.begin)%h!==0)throw new Se(`${f}: absolute offset ${r+p.begin} is not aligned to the alignment unit of ${p.dtype}, ${h} bytes`);d=p.end,l.set(p.name,{name:p.name,dtype:p.dtype,shape:p.shape,byteOffset:r+p.begin,byteLength:p.end-p.begin})}if(d!==c)throw new Se(`Unused range of ${c-d} bytes at the end of the data section`);return{dataStart:r,metadata:a,tensors:l}},bi=e=>{let{metadata:t,tensors:n}=u5(e,e.byteLength);return{buffer:e,metadata:t,tensors:n}};var H={MAP_READ:1,MAP_WRITE:2,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128,INDIRECT:256,QUERY_RESOLVE:512},Rt={READ:1,WRITE:2};var ki=class extends Error{name="ArenaError"},$r=H.STORAGE|H.COPY_DST|H.COPY_SRC,on=e=>{if(!Number.isSafeInteger(e)||e<0)throw new ki(`Allocation size must be a safe integer >= 0: ${e}`);return Math.max(4,Math.ceil(e/4)*4)},ia=class{#e;#t;#n=[];#o=0;#s=0;#i={reuseCount:0,transientBytes:0,peakTransientBytes:0};#c;constructor(t,n){this.#e=t,this.#t=n}allocRegion(t){this.#a();let n=this.#e.createBuffer({size:on(t),usage:$r});return this.#n.push(n),this.#o+=1,this.#s+=n.size,n}allocHostWritten(t,n){if(this.#a(),(n&H.COPY_DST)===0)throw new ki("A buffer written with writeBuffer requires COPY_DST");let o=this.#e.createBuffer({size:on(t),usage:n});return this.#n.push(o),this.#o+=1,this.#s+=o.size,o}allocHostRead(t){this.#a();let n=this.#e.createBuffer({size:on(t),usage:H.COPY_DST|H.MAP_READ});return this.#n.push(n),this.#o+=1,this.#s+=n.size,n}allocHostUpload(t){this.#a();let n=this.#e.createBuffer({size:on(t),usage:H.MAP_WRITE|H.COPY_SRC,mappedAtCreation:!0});return this.#n.push(n),this.#o+=1,this.#s+=n.size,n}recordTransients(t){this.#i=t}get stats(){return{allocCount:this.#o,allocatedBytes:this.#s,...this.#i}}destroy(){return this.#c??=this.#r(),this.#c}async#r(){try{await this.#t()}finally{for(let t of this.#n)t.destroy();this.#n.length=0}}#a(){if(this.#c!==void 0)throw new ki("A destroyed RunArena cannot be used (create a new one for each run)")}};var Ro=class extends Error{name="GpuValidationError"},Oo=class extends Error{name="GpuOutOfMemoryError"},br=class extends Error{name="GpuInternalError"},Po=async(e,t,n)=>{e.pushErrorScope("internal"),e.pushErrorScope("validation");let o;try{o=n()}catch(c){let u=e.popErrorScope().catch(()=>null),l=e.popErrorScope().catch(()=>null);throw await Promise.all([u,l]),c}let r=e.popErrorScope(),s=e.popErrorScope(),[a,i]=await Promise.all([r,s]);if(i!==null)throw new br(`${t}: ${i.message}`);if(a!==null)throw new Ro(`${t}: ${a.message}`);return o},Ze=e=>{e.pushErrorScope("out-of-memory"),e.pushErrorScope("validation")},Je=async(e,t)=>{let n=e.popErrorScope(),o=e.popErrorScope(),[r,s]=await Promise.all([n,o]);if(s!==null)return new Oo(`${t}: ${s.message}`);if(r!==null)return new Ro(`${t}: ${r.message}`)},et=async e=>{let t=a=>a.then(i=>i!==null,()=>!0),n=t(e.popErrorScope()),o=t(e.popErrorScope()),[r,s]=await Promise.all([n,o]);return r||s};var hh=class extends Error{name="PipelineKeyConflictError"},gh=e=>new hh(`Pipeline key "${e}" was given a different WGSL (codegen determinism is broken)`),mh=class extends Error{name="StorageRoleError"},l5=/@group\(0\)\s*@binding\((\d+)\)\s*var<storage\s*,\s*(read|read_write)\s*>/g,$l=e=>{let t=new Set,n=new Set;for(let o of e.matchAll(l5)){let r=Number(o[1]),s=o[2]==="read_write"?n:t;if((o[2]==="read_write"?t:n).has(r))throw new mh(`WGSL binding ${r} is declared as both read and read_write`);s.add(r)}return{reads:t,writes:n}},gl=class{#e;#t=new Map;constructor(t){this.#e=t}get size(){return this.#t.size}async get(t,n){let o=this.#t.get(t);if(o!==void 0){if(o.wgsl!==n)throw gh(t);return await o.resolved}let r=$l(n),s=(async()=>{let a,i=await Po(this.#e,`createShaderModule(${t})`,()=>{let u=this.#e.createShaderModule({label:t,code:n}),l=this.#e.createComputePipelineAsync({label:t,layout:"auto",compute:{module:u}}).then(d=>({ok:!0,pipeline:d}),d=>({ok:!1,cause:d}));return a=l,{module:u,pending:l}}).catch(async u=>{throw await a,u}),c=await i.pending;if(!c.ok){let u=c.cause;if(u instanceof Error&&"reason"in u&&(u.reason==="internal"||u.reason==="validation")){let l=await i.module.getCompilationInfo().then(p=>p.messages.map(f=>`${f.lineNum}:${f.linePos} ${f.message}`).join("; "),p=>`getCompilationInfo failed: ${String(p)}`),d=`createComputePipelineAsync(${t}): ${String(u)} ${l}`;throw u.reason==="internal"?new br(d,{cause:u}):new Ro(d,{cause:u})}throw u}return await Po(this.#e,`getBindGroupLayout(${t})`,()=>({pipeline:c.pipeline,layout:c.pipeline.getBindGroupLayout(0),roles:r}))})().catch(a=>{throw this.#t.delete(t),a});return this.#t.set(t,{wgsl:n,resolved:s}),await s}},wl=class{#e;#t=new Set;constructor(t){this.#e=t}get usedCount(){return this.#t.size}get deviceCount(){return this.#e.size}async get(t,n){let o=await this.#e.get(t,n);return this.#t.add(t),o}};var k2,v2,Zn=class extends Error{name="GpuDeviceLostError"},vi=e=>{if(e===void 0)return"";let t=e.message.trim();return` \u2014 reason: ${e.reason}${t===""?"":` / ${t}`}`},vt=class extends Error{name="ResidentTensorError"},Be=class extends Error{name="BatchScopeError"},_i="timestamp-query",hs="shader-f16",B=Symbol("karume.runtimeInternal"),Ce=(e,t)=>{if(e.destroyRequested||e.lost!==void 0)throw new Zn(`${t}: device was lost (re-acquire the device and rebuild)`+vi(e.lost))},ca=class{[B];device;adapterInfo;features;wgslLanguageFeatures;subgroupLanesLinear;limits;#e;#t=!1;#n=!1;#o=new Set;#s=Promise.resolve();#i;#c=0;#r;#a=new Set;constructor(t,n,o,r,s,a,i=!1){this.device=t,this.subgroupLanesLinear=i,this.adapterInfo=n,this.limits=o,this.features=new Set(t.features),this.wgslLanguageFeatures=r,this[B]={raceDeviceLost:(c,u)=>this.#d(c,u),withScopeLock:c=>this.#u(c),attentionI8a8Dot:c=>{if(this.#i!==void 0)return this.#i;let u=c();return this.#i=u,u.catch(l=>{l instanceof Oo&&this.#i===u&&(this.#i=void 0)}),u},pipelines:()=>(this.#r??=new gl(this.device),this.#r),warnOnce:(c,u)=>{this.#a.has(c)||(this.#a.add(c),console.warn(u))},geometryProfile:a,timingSuspended:()=>this.#t,openBatchSection:()=>{if(this.#t)throw new Error("A batch section is already open on this device (broken scope-lock discipline)");return this.#t=!0,()=>{this.#t=!1}}},s!==void 0&&this.onLost(c=>{this.#n||s(c)}),t.lost.then(c=>{this.#e=c;let u=[...this.#o];this.#o.clear();for(let l of u)try{l(c)}catch(d){queueMicrotask(()=>{throw d})}})}get lost(){return this.#e}get destroyRequested(){return this.#n}get gpuTimingEnabled(){return this.features.has(_i)}get shaderF16Enabled(){return this.features.has(hs)}get pendingLostListeners(){return this.#o.size}onLost(t){let n=this.#e;return n!==void 0?(t(n),()=>{}):(this.#o.add(t),()=>{this.#o.delete(t)})}async#d(t,n){let o=()=>{},r=new Promise((s,a)=>{o=this.onLost(i=>{a(new Zn(`The device was lost during ${n} (rebuild required)${vi(i)}`))})});try{return await Promise.race([t,r])}finally{o()}}#u(t){let n=this.#s.then(t);return this.#s=n.then(()=>{},()=>{}),n}async createResident(t,n="resident"){if(Ce(this,`resident '${n}' allocation`),!Number.isInteger(t)||t<=0||t%4!==0)throw new vt(`resident '${n}': byteLength must be a positive integer multiple of 4: ${t}`);Ze(this.device);let o;try{o=this.device.createBuffer({label:n,size:t,usage:$r})}catch(s){throw await et(this.device),s}let r=await Je(this.device,`resident '${n}' allocation`);if(r!==void 0)throw o.destroy(),r;try{Ce(this,`resident '${n}' allocation`)}catch(s){throw o.destroy(),s}return this.#c+=1,new No(this,this.#c,o,t,n)}async beginBatch(){Ce(this,"batch start");let t=new bl(this);return await t[B].entered,t}destroy(){this.#n=!0,this.device.destroy()}};k2=Symbol.dispose;var No=class{byteLength;label;[B];#e;#t;#n=!1;#o=0;#s=0;#i=0;constructor(t,n,o,r,s){this.#e=t,this.#t=o,this.byteLength=r,this.label=s,this[B]={buffer:o,id:n,owner:t,retainBaked:()=>{this.#c("baking"),this.#o+=1},releaseBaked:()=>{if(this.#o===0)throw new vt(`resident '${this.label}': too many releases of baked references (the runtime's internal bookkeeping is broken)`);this.#o-=1},retainBound:()=>{this.#c("binding"),this.#s+=1},releaseBound:()=>{if(this.#s===0)throw new vt(`resident '${this.label}': too many releases of binding reservations (the runtime's internal bookkeeping is broken)`);this.#s-=1},retainUse:()=>{this.#c("use"),this.#i+=1},releaseUse:()=>{if(this.#i===0)throw new vt(`resident '${this.label}': too many releases of use reservations (the runtime's internal bookkeeping is broken)`);this.#i-=1}}}get disposed(){return this.#n}get bakedReferences(){return this.#o}get boundReferences(){return this.#s}get useReferences(){return this.#i}write(t){if(this.#c("write"),Ce(this.#e,`resident '${this.label}' write`),t.byteLength!==this.byteLength)throw new vt(`resident '${this.label}': write byte count ${t.byteLength} does not match the allocation ${this.byteLength}`);this.#e.device.queue.writeBuffer(this.#t,0,t)}clear(){if(this.#c("clear"),Ce(this.#e,`resident '${this.label}' clear`),this.#i>0)throw new vt(`resident '${this.label}': in use by an issued run / enqueue (an input or a copy destination) or a pending finishAndRead (${this.#i} uses), so it cannot be cleared. Await the settlement of that run / enqueue / batch before clearing it`);let t=this.#e.device,n=t.createCommandEncoder();n.clearBuffer(this.#t,0,this.byteLength),t.queue.submit([n.finish()])}async read(){this.#c("read");let t=this.#e.device,n=`resident '${this.label}' readback`;Ce(this.#e,n),Ze(t);let o=!1,r;try{r=t.createBuffer({size:this.byteLength,usage:H.COPY_DST|H.MAP_READ});let s=t.createCommandEncoder();s.copyBufferToBuffer(this.#t,0,r,0,this.byteLength),t.queue.submit([s.finish()]);let a=Je(t,n);o=!0;let i=await a;if(i!==void 0)throw i;await this.#e[B].raceDeviceLost(r.mapAsync(Rt.READ),n);let c=r.getMappedRange().slice(0);return r.unmap(),c}finally{o||await et(t),r?.destroy()}}dispose(){if(!this.#n){if(this.#o>0)throw new vt(`resident '${this.label}': referenced by baked bind groups (${this.#o} references), so it cannot be disposed. Dispose the Session that references it, or switch the backing with a run / enqueue of another signature`);if(this.#s>0)throw new vt(`resident '${this.label}': bound as an input by an in-progress run (${this.#s} bindings), so it cannot be disposed. Await the completion of that run before disposing it`);if(this.#i>0)throw new vt(`resident '${this.label}': in use as an input or a copy destination by an issued run / enqueue (${this.#i} uses), so it cannot be disposed. Await the settlement of that run / enqueue before disposing it`);this.#n=!0,this.#t.destroy()}}[k2](){this.dispose()}#c(t){if(this.#n)throw new vt(`resident '${this.label}': a disposed resident tensor cannot be used (${t})`)}};v2=Symbol.asyncDispose;var bl=class{[B];#e;#t=new Set;#n=[];#o;#s;#i=Promise.withResolvers();#c=0;#r;#a=[];#d=!1;#u=!1;#p=!1;#l;#f;constructor(t){this.#e=t;let n=Promise.withResolvers(),o=Promise.withResolvers();this.#s=n.resolve,this.#o=t[B].withScopeLock(async()=>{let r=t[B].openBatchSection();try{try{Ce(t,"batch start"),Ze(t.device)}catch(l){throw o.reject(l),l}o.resolve(),await n.promise,await this.#i.promise;let s=t.device,a,i=!1,c=!1,u=async()=>{let l=Je(s,this.#w()===0?"batch encoding":"batch encoding and readback");i=!0;let d=await l;if(d!==void 0)throw d};try{for(let l of this.#t)l.submitPending();if(this.#d=!0,this.#w()>0)a=await this.#b(this.#r??[],this.#a,u,()=>{c=!0});else{for(let l of this.#a)l.result=[];await t[B].raceDeviceLost(s.queue.onSubmittedWorkDone(),"batch completion"),c=!0}}catch(l){throw i||await et(s),l}finally{for(let l of this.#t)c?l.closeMeasurementWindowAfterFence():l.discardMeasurementWindow()}return i||(await u(),Ce(t,"batch completion")),a}finally{r()}}),this.#o.catch(()=>{}),this[B]={entered:o.promise,join:r=>{this.#t.add(r)},onSettled:r=>{if(this.#u)throw new Be("batch finalizer must be registered at admission");this.#n.push(r)},readAtFinish:r=>{this.#g(r);let{promise:s,resolve:a,reject:i}=Promise.withResolvers();return s.catch(()=>{}),this.#a.push({sources:r,resolve:a,reject:i}),s},assertReadAtFinish:r=>this.#g(r),enter:r=>{if(r!==this.#e)throw new Be("Cannot enqueue into a batch opened on another GpuContext");if(this.#u)throw new Be("Cannot enqueue into a batch after finish()");if(this.#p)throw new Be("Cannot enqueue into a batch in the middle of settle() (a submit mixed in before the window closes puts dispatches the fence did not wait for into the observed time, and the estimate comes out too small = the chunks swell into the TDR range)");this.#c+=1},leave:r=>{if(this.#c===0)throw new Be("Too many returns of batch in-flight leases (internal bookkeeping is broken)");this.#l??=r,this.#c-=1,this.#c===0&&this.#u&&this.#i.resolve()}}}get finished(){return this.#u}async settle(){if(this.#u)throw new Be("Cannot settle() a batch after finish()");if(this.#p)throw new Be("settle() calls cannot overlap");if(this.#c>0)throw new Be(`Cannot settle() a batch with ${this.#c} in-flight enqueues (await the enqueues before calling it)`);this.#p=!0;try{for(let t of this.#t)t.submitPending();await this.#e[B].raceDeviceLost(this.#e.device.queue.onSubmittedWorkDone(),"batch intermediate settlement");for(let t of this.#t)t.closeMeasurementWindowAfterFence()}finally{this.#p=!1}}finish(){return this.#p?Promise.reject(new Be("Cannot finish() a batch in the middle of settle() (await settle() before closing it)")):(this.#f===void 0&&(this.#u=!0,this.#c===0&&this.#i.resolve(),this.#s(),this.#f=this.#v(),this.#f.catch(()=>{})),this.#f)}finishAndRead(t){let n=[];try{this.#h(),Ce(this.#e,"batch readback");let o=Object.entries(t);this.#h();let r=0;for(let[s,a]of o){if(!(a instanceof No)||a[B].owner!==this.#e)throw new Be(`finishAndRead '${s}': requires a ResidentTensor of the same GpuContext`);a[B].retainUse(),n.push(a),r+=a.byteLength}this.#$(r+this.#w(),"finishAndRead"),this.#r=o}catch(o){for(let r of n)r[B].releaseUse();return Promise.reject(o)}return this.finish().then(async()=>await this.#o??{})}#h(){if(this.#u||this.#p)throw new Be("finishAndRead can be specified only once, on a batch that is neither finished nor settling")}#g(t){if(this.#d)throw new Be("Cannot register graph outputs on a batch whose settlement readback has started");let n=t.reduce((o,r)=>o+r.size,0);this.#$(this.#w()+n,"graph output readback")}#w(){let t=(this.#r??[]).reduce((n,[,o])=>n+o.byteLength,0);return this.#a.reduce((n,o)=>o.sources.reduce((r,s)=>r+s.size,n),t)}#$(t,n){if(!Number.isSafeInteger(t)||t>this.#e.limits.maxBufferSize)throw new Be(`${n}: total ${t} bytes exceeds maxBufferSize ${this.#e.limits.maxBufferSize}`)}async#b(t,n,o,r){let s=this.#e.device,a=[...t.map(([,c])=>({buffer:c[B].buffer,offset:0,size:c.byteLength})),...n.flatMap(c=>c.sources)],i=s.createBuffer({label:"batch-readback",size:a.reduce((c,u)=>c+u.size,0),usage:H.COPY_DST|H.MAP_READ});try{let c=s.createCommandEncoder(),u=0;for(let f of a)c.copyBufferToBuffer(f.buffer,f.offset,i,u,f.size),u+=f.size;s.queue.submit([c.finish()]),await o(),await this.#e[B].raceDeviceLost(i.mapAsync(Rt.READ),"batch readback"),r();let l=i.getMappedRange();u=0;let d=f=>{let h=l.slice(u,u+f);return u+=f,h},p=Object.fromEntries(t.map(([f,h])=>[f,d(h.byteLength)]));for(let f of n)f.result=f.sources.map(h=>d(h.size));return p}finally{i.destroy()}}[v2](){return this.finish()}async#v(){let t,n="host";try{try{await this.#o}catch(s){this.#l!==void 0&&s instanceof Error&&s.cause===void 0&&(s.cause=this.#l.cause),t={cause:s},n="gpu"}if(t??=this.#l,t===void 0)try{for(let s of this.#n)s.complete()}catch(s){t={cause:s}}let o=()=>{if(t!==void 0)for(let s of this.#n)try{s.fail(t.cause,n)}catch{}};t!==void 0&&o();let r=t!==void 0;for(let s of this.#n)try{s.release()}catch(a){t??={cause:a}}if(!r&&t!==void 0&&o(),t!==void 0)throw t.cause}finally{this.#n.length=0;for(let[,o]of this.#r??[])o[B].releaseUse();this.#r=void 0;for(let o of this.#a)t===void 0&&o.result!==void 0?o.resolve(o.result):o.reject(t?.cause??new Be("The batch settled without reading back the graph outputs"));this.#a.length=0}}};var y=class extends Error{name="CodegenError"},ua=class extends Error{name="DispatchLimitError"};var R=(e,t)=>{for(let[n,o]of Object.entries(t))if(!Number.isInteger(o)||o<0||o>4294967295)throw new y(`${e}: ${n} must be a non-negative u32 integer (${o})`)},Ee=(e,t,n)=>{R(e,t);for(let[o,r]of Object.entries(t))if(r+n>2**32)throw new y(`${e}: ${o} ${r} + in-row step ${n} exceeds 2^32 (the u32 loop index wraps around on the final addition and the loop never ends)`)};var Ot=64,pe=16,F=4,tt=pe/F,J=e=>e.regM*e.wgY,re=e=>e.regN*e.wgX,rn=e=>e.wgX*e.wgY,kr=e=>e.regN/F,Ue=e=>re(e)/F,Io=e=>rn(e)/tt,vr=e=>J(e)/Io(e),Ln=e=>re(e)/Io(e),ms=e=>rn(e)/Ue(e),Pt=e=>pe/ms(e),xi=(e,t)=>{let{regM:n,regN:o,wgX:r,wgY:s}=e;for(let[f,h]of[["regM",n],["regN",o],["wgX",r],["wgY",s]])if(!Number.isSafeInteger(h)||h<1)throw new y(`${t}: geometry ${f} must be a positive integer (${h})`);if(o%F!==0)throw new y(`${t}: regN must be a multiple of ${F} (acc is bundled as vec4, ${o})`);let a=rn(e);for(let[f,h]of[["K quad",tt],["column quad",Ue(e)]])if(a%h!==0)throw new y(`${t}: thread count ${a} is not divisible by the ${f} count ${h} (the fill assignment cannot be built)`);let i=J(e),c=re(e),u=Io(e);if(i%u!==0||c%u!==0)throw new y(`${t}: tile edges ${i}x${c} are not divisible by the row fill stride ${u}`);let l=ms(e);if(pe%l!==0)throw new y(`${t}: K tile ${pe} is not divisible by the quad fill stride ${l}`);let d=e.form;if(d!==void 0&&d!=="tb-un"&&d!=="tas-tb-un")throw new y(`${t}: geometry form must be "tb-un", "tas-tb-un" or absent (${JSON.stringify(d)})`);let p=e.decode;if(p!==void 0&&p!=="counter")throw new y(`${t}: geometry decode must be "counter" or absent (${JSON.stringify(p)})`)},d5=e=>`r${e.regM}x${e.regN}w${e.wgX}`,Si=e=>`reg${J(e)}x${re(e)}${d5(e)}`,Jn=e=>`register tile ${J(e)}x${re(e)} / ${e.regM}x${e.regN} per thread / wg ${e.wgX}x${e.wgY}`,_r=()=>({regM:8,regN:8,wgX:16,wgY:16}),p5={regM:1,regN:4,wgX:4,wgY:16},f5={regM:4,regN:4,wgX:8,wgY:16},yi=[{maxRows:64,geometry:p5},{maxRows:512,geometry:f5},{maxRows:Number.POSITIVE_INFINITY,geometry:_r()}],jn=e=>(R("Geometry selection",{"row count M":e}),(yi.find(n=>e<=n.maxRows)??yi[yi.length-1]).geometry),yr=(e,t=()=>"vec4<f32>(0.0)")=>Array.from({length:e.regM},(n,o)=>Array.from({length:kr(e)},(r,s)=>`  var acc${o}_${s} = ${t(o)};`).join(`
`)).join(`
`);var dt=e=>Math.ceil(e/16)*16;var xr=e=>{if(!Number.isFinite(e))throw new y(`f32Literal: a non-finite value cannot be a WGSL literal (${e})`);let t=String(e);return/[.eE]/.test(t)?t:`${t}.0`},gs=`fn sigmoid_stable(x: f32) -> f32 {
  let t = exp(-abs(x));
  return select(1.0 / (1.0 + t), t / (1.0 + t), x < 0.0);
}`,Oe=`fn is_nan_bits(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7fffffffu) > 0x7f800000u;
}`,Nt=`fn nan_max(a: f32, b: f32) -> f32 {
  return select(select(max(a, b), b, is_nan_bits(b)), a, is_nan_bits(a));
}`,_2=`fn nan_min(a: f32, b: f32) -> f32 {
  return select(select(min(a, b), b, is_nan_bits(b)), a, is_nan_bits(a));
}`,Ai=(e,t)=>`select(${t}, ${e}, is_nan_bits(${e}))`,kl=9.5,Ei=`fn tanh_stable(x: f32) -> f32 {
  let lo = select(x, ${xr(-kl)}, x < ${xr(-kl)});
  let t = select(lo, ${xr(kl)}, x > ${xr(kl)});
  return ${Ai("x","tanh(t)")};
}`,y2=`fn exp_accurate(x: f32) -> f32 {
  if (x < -87.0) { return 0.0; }
  let n = round(x * 1.4426950408889634);
  let r = (x - n * 0.693145751953125) - n * 1.428606820309417e-6;
  let p = 1.0 + r * (1.0 + r * (0.5 + r * (0.16666667 + r * (0.041666668 + r * (0.008333334 + r * (0.0013888889 + r * 0.0001984127))))));
  return ldexp(p, i32(n));
}`,la=`fn f32_rank_key(bits: u32) -> u32 {
  let magnitude = bits & 0x7fffffffu;
  let zeroed = select(bits, 0u, magnitude == 0u);
  let ordered = select(zeroed ^ 0x80000000u, ~zeroed, (zeroed & 0x80000000u) != 0u);
  return select(ordered, 0xffffffffu, magnitude > 0x7f800000u);
}

fn rank_key_beats(kb: u32, ib: u32, ka: u32, ia: u32) -> bool {
  return kb > ka || (kb == ka && ib < ia);
}`;var Q=(e,t,n)=>{let o=Math.min(n,Math.ceil(e/t)),r=o*t;if(e+r>2**32)throw new ua(`grid-stride: element count ${e} + stride ${r} exceeds 2^32 (the u32 loop index wraps around on the final addition and the loop never ends)`);return o},G=(e,t,n,o)=>{let r=Math.ceil(e/t);if(r>n)throw new ua(`${o}: required workgroup count ${r} exceeds the device limit ${n} (${e} / tile ${t})`);return r};var eo=(e,t)=>e==="f16"&&!t?"f16":"f32",x2=e=>e==="f16"?2:4,_n=e=>e==="f16"?":kv16":"",Sr=e=>e==="f16"?", KV in f16 storage (unpack2x16float)":"",Ft=e=>e==="f16"?"u32":"f32",Gn=(e,t)=>t==="f16"?`

// Decode of f16 storage: element i = unpack2x16float(${e}[i / 2])[i % 2] (unpack is exact)
fn ${e}_at(i: u32) -> f32 {
  let pair = unpack2x16float(${e}[i >> 1u]);
  return select(pair.x, pair.y, (i & 1u) == 1u);
}`:"",S2=()=>`// x >> shift, to nearest with ties to even (shift >= 1)
fn round_shift(x: u32, shift: u32) -> u32 {
  let kept = x >> shift;
  let rest = x & ((1u << shift) - 1u);
  let half = 1u << (shift - 1u);
  return kept + u32(rest > half || (rest == half && (kept & 1u) == 1u));
}

// **The only rounding point** of the slot: f32 bits to f16 bits
fn f16_bits(f: u32) -> u32 {
  let sign = (f >> 16u) & 0x8000u;
  let magnitude = f & 0x7fffffffu;
  if (magnitude > 0x7f800000u) {
    return sign | 0x7e00u; // NaN stays a quiet NaN
  }
  if (magnitude >= 0x47800000u) {
    return sign | 0x7c00u; // from 2^16 up, infinity
  }
  if (magnitude >= 0x38800000u) {
    return sign | round_shift(magnitude - 0x38000000u, 13u); // normal: the exponent rebased from 127 to 15
  }
  if (magnitude < 0x33000000u) {
    return sign; // below 2^-25 (f32 subnormals included) rounds to zero
  }
  // Subnormal in f16: the f32 significand in units of 2^-24
  return sign | round_shift((magnitude & 0x7fffffu) | 0x800000u, 126u - (magnitude >> 23u));
}`,Ar=(e,t,n)=>n==="f16"?`${e}_at(${t})`:`${e}[${t}]`,yn=(e,t,n)=>{if(n==="f16"&&t)throw new y(`${e}: f16 KV storage is for full slots only (this slot is sliding)`)},vl=(e,t,n)=>{if(n==="f16"&&t%2!==0)throw new y(`${e}: f16 KV storage needs an even depth (D = ${t})`)};var ne=16,da=4,Mo=256,to=2,wh=4286578688,Bt=(e,t)=>`${e?":sliding":""}${t?":gqa":""}`,xn=e=>e>0,A2=(e,t,n="f32")=>`attention_state_qk:v1:f32:wg${ne}x${da}${Bt(e,t)}${_n(n)}`,It=16,E2=(e,t,n="f32")=>`attention_state_qk:v1:f32:wg${ne}x${It}:par${Bt(e,t)}${_n(n)}`,T2=e=>e<=8,$h=8,h5=[{kvRepeat:8,depth:512,chunkRows:1},{kvRepeat:8,depth:512,chunkRows:4},{kvRepeat:8,depth:512,chunkRows:8},{kvRepeat:8,depth:128,chunkRows:1}],R2=(e,t,n,o)=>!e&&h5.some(r=>r.kvRepeat===t&&r.depth===n&&r.chunkRows===o)?t:1,bh=(e,t)=>{if(!Number.isInteger(e)||e<2||e>It)throw new y(`${t}: the folded \u2460' needs 2 to ${It} heads per workgroup (${e})`)},O2=(e,t,n)=>{if(bh(e,n),!Number.isInteger(t)||t%e!==0)throw new y(`${n}: the folded \u2460' needs F to divide kv_repeat (F = ${e}, kv_repeat = ${t})`)},P2=(e,t="f32")=>`attention_state_qk:v1:f32:wg${$h}x${It}:par:fold${e}${Bt(!1,!0)}${_n(t)}`,N2=(e,t,n,o="f32",r=!1)=>`attention_state_qk:v1:f32:${Si(jn(n))}${Bt(e,t)}${_n(o)}${r?":bidir":""}`,I2=e=>e>=16,M2=e=>`attention_state_stats:v2:f32:wg${Mo}${Bt(e,!1)}`,B2=(e,t,n="f32")=>`attention_state_pv:v1:f32:wg${ne}x${da}${Bt(e,t)}${_n(n)}`,Mt=16,C2=(e,t,n="f32")=>`attention_state_pv:v2:f32:wg${ne}x${Mt}:par${Bt(e,t)}${_n(n)}`,L2=(e,t,n,o="f32")=>`attention_state_pv:v1:f32:${Si(jn(n))}${Bt(e,t)}${_n(o)}`,j2=e=>e>=16,Co=`struct Params {
  rows_block: u32,
  row_offset: u32,
  chunk_rows: u32,
  depth: u32,
  kv_repeat: u32,
  window: u32,
  capacity: u32,
  col_cap: u32,
  neg_inf: u32,
  scale: f32,
}`,Ct=`struct Lengths {
  past: u32,
  query: u32,
}`,G2=`struct Lengths {
  past: u32,
  query: u32,
  block_lo: u32,
  block_hi: u32,
}`,ws="params",sn=(e,t=ws)=>`fn slot_row(col: u32) -> u32 {
  return ${e?`col % ${t}.capacity`:"col"};
}`,no=(e,t=ws)=>`fn column_base(past: u32) -> u32 {
  return ${e?`past - min(past, ${t}.window - 1u)`:"0u"};
}

fn live_columns(past: u32, query: u32) -> u32 {
  return ${e?`min(past, ${t}.window - 1u)`:"past"} + query;
}`,_l=(e,t=ws)=>`fn in_window(col: u32, limit: u32) -> bool {
  return col <= limit${e?` && (limit - col) < ${t}.window`:""};
}`,m5=e=>`fn in_window(col: u32, limit: u32) -> bool {
  return (col <= limit && (limit - col) < ${e}.window) ||
    (limit >= lengths.block_lo && limit < lengths.block_hi &&
     col >= lengths.block_lo && col < lengths.block_hi);
}`,Sn=(e=ws,t="rows_block")=>`fn effective_rows(query: u32) -> u32 {
  if (query <= ${e}.row_offset) {
    return 0u;
  }
  return min(${e}.${t}, query - ${e}.row_offset);
}`,D2=(e,t="f32")=>`${Ar(e,"k_base + d",t)} * params.scale`,W2=(e,t,n)=>`${e} = ${e} + (q[${t} + d] * params.scale) * ${n};`,Ti=(e,t,n,o="f32")=>`fn ${e}(q_base: u32, k_base: u32${n===void 0?"":", lane: u32"}) -> f32 {
  var acc = 0.0;
  for (var d = ${n===void 0?"0u":"lane"}; d < params.depth; d = d + ${n===void 0?"1u":`${n}u`}) {
    ${W2("acc","q_base",`(${D2(t,o)})`)}
  }
  return acc;
}`,oo=(e,t=ws)=>e?`z / ${t}.kv_repeat`:"z",Bo="dims",z2=(e,t=!1)=>`${sn(e,Bo)}

${no(e,Bo)}

${t?m5(Bo):_l(e,Bo)}

${Sn(Bo,"m")}`,q2=e=>`${sn(e,Bo)}

${no(e,Bo)}

${Sn(Bo,"m")}`,kh=e=>oo(e,Bo),U2=`  row_offset: u32,
  chunk_rows: u32,
  kv_repeat: u32,
  window: u32,
  capacity: u32,
  neg_inf: u32,
  scale: f32,
`,F2=`  row_offset: u32,
  chunk_rows: u32,
  kv_repeat: u32,
  window: u32,
  capacity: u32,
`,K2=(e,t,n="f32")=>(yn("attention_state_qk",e,n),`// karume attention_state_qk (states-form S materialisation, f32${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> q: array<f32>;
@group(0) @binding(2) var<storage, read> ins_k: array<f32>;
@group(0) @binding(3) var<storage, read> slot_k: array<${Ft(n)}>;
@group(0) @binding(4) var<storage, read_write> s: array<f32>;
@group(0) @binding(5) var<uniform> lengths: Lengths;

${sn(e)}

${no(e)}

${_l(e)}

${Sn()}${Gn("slot_k",n)}

${Ti("score_slot","slot_k",void 0,n)}

${Ti("score_ins","ins_k")}

@compute @workgroup_size(${ne}, ${da})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let local_row = gid.y;
  let cl = gid.x;
  // Empty run of the edge tile. Leaving the leftovers right of live ([live, col_cap)) in place is
  // correct and pairs with the readers (\u2461\u2462) cutting at live. Rows go **up to the valid rows** (no
  // one reads the S of pad rows \u2014 \u2462 writes 0 and returns), so the work is proportional to Q
  if (local_row >= effective_rows(lengths.query) || cl >= live) {
    return;
  }
  let z = gid.z;
  let col = column_base(past) + cl;
  let row = params.row_offset + local_row;
  let q_base = (z * params.chunk_rows + row) * params.depth;
  let kv_plane = ${oo(t)};
  // -inf outside the predicate. The live range is **always written, even outside the predicate**
  // (otherwise \u2461 consumes the previous leftovers)
  var value = bitcast<f32>(params.neg_inf);
  if (in_window(col, past + row)) {
    if (col < past) {
      // past (col < P) comes from the slot. The physical row is slot_row (same formula for reads
      // and writes)
      value = score_slot(q_base, (kv_plane * params.capacity + slot_row(col)) * params.depth);
    } else {
      // current (col \u2265 P) comes from row col \u2212 P of this step's ins
      value = score_ins(q_base, (kv_plane * params.chunk_rows + (col - past)) * params.depth);
    }
  }
  s[(z * params.rows_block + local_row) * params.col_cap + cl] = value;
}
`),V2=(e,t,n="f32")=>(yn("attention_state_qk (parallel)",e,n),`// karume attention_state_qk (states-form S materialisation, f32, D-parallel reduction${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> q: array<f32>;
@group(0) @binding(2) var<storage, read> ins_k: array<f32>;
@group(0) @binding(3) var<storage, read> slot_k: array<${Ft(n)}>;
@group(0) @binding(4) var<storage, read_write> s: array<f32>;
@group(0) @binding(5) var<uniform> lengths: Lengths;

${sn(e)}

${no(e)}

${_l(e)}

${Sn()}${Gn("slot_k",n)}

${Ti("score_slot","slot_k",It,n)}

${Ti("score_ins","ins_k",It)}

var<workgroup> scratch: array<f32, ${ne*It}>;

@compute @workgroup_size(${ne}, ${It})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let local_row = wid.y;
  // No one reads the S of pad rows (\u2462 writes 0 and returns), so return without writing a word. The
  // local row is workgroup-uniform, so returning before the barrier is allowed
  if (local_row >= effective_rows(lengths.query)) {
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let cl = wid.x * ${ne}u + lid.x;
  let lane = lid.y;
  let z = wid.z;
  let col = column_base(past) + cl;
  let row = params.row_offset + local_row;
  let q_base = (z * params.chunk_rows + row) * params.depth;
  let kv_plane = ${oo(t)};
  // Edge-tile columns (cl \u2265 live) and columns outside the predicate do not run the dot product.
  // **No return** \u2014 this branch is not workgroup-uniform, and the barrier below can sit only inside
  // uniform control flow (contributes 0.0)
  let inside = cl < live && in_window(col, past + row);
  var acc = 0.0;
  if (inside) {
    if (col < past) {
      // past (col < P) comes from the slot. The physical row is slot_row (same formula for reads
      // and writes)
      acc = score_slot(q_base, (kv_plane * params.capacity + slot_row(col)) * params.depth, lane);
    } else {
      // current (col \u2265 P) comes from row col \u2212 P of this step's ins
      acc = score_ins(q_base, (kv_plane * params.chunk_rows + (col - past)) * params.depth, lane);
    }
  }
  scratch[lane * ${ne}u + lid.x] = acc;
  workgroupBarrier();
  // Fixed-order tree reduction (stride 8 \u2192 4 \u2192 2 \u2192 1) \u2014 the basis of determinism
  var stride = ${It/2}u;
  while (stride > 0u) {
    if (lane < stride) {
      let mine = lane * ${ne}u + lid.x;
      scratch[mine] = scratch[mine] + scratch[(lane + stride) * ${ne}u + lid.x];
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  // -inf outside the predicate. The live range is **always written, even outside the predicate**
  // (otherwise \u2461 consumes the previous leftovers)
  if (lane == 0u && cl < live) {
    var value = bitcast<f32>(params.neg_inf);
    if (inside) {
      value = scratch[lid.x];
    }
    s[(z * params.rows_block + local_row) * params.col_cap + cl] = value;
  }
}
`),H2=(e,t="f32")=>{bh(e,"attention_state_qk (folded)");let n=$h,o=It,r=a=>Array.from({length:e},(i,c)=>a(c)).join(`
`),s=(a,i)=>`      for (var d = lane; d < params.depth; d = d + ${o}u) {
        let kd = ${D2(a,i)};
${r(c=>`        ${W2(`acc${c}`,`q_base${c}`,"kd")}`)}
      }`;return`// karume attention_state_qk (states-form S materialisation, f32, D-parallel reduction, ${e} query heads per workgroup, GQA${Sr(t)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> q: array<f32>;
@group(0) @binding(2) var<storage, read> ins_k: array<f32>;
@group(0) @binding(3) var<storage, read> slot_k: array<${Ft(t)}>;
@group(0) @binding(4) var<storage, read_write> s: array<f32>;
@group(0) @binding(5) var<uniform> lengths: Lengths;

${sn(!1)}

${no(!1)}

${_l(!1)}

${Sn()}${Gn("slot_k",t)}

// The partial sum of head f, lane l, column x lives at (f * D_LANES + l) * FOLD_TILE_X + x
var<workgroup> scratch: array<f32, ${e*o*n}>;

@compute @workgroup_size(${n}, ${o})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let local_row = wid.y;
  // No one reads the S of pad rows (\u2462 writes 0 and returns), so return without writing a word. The
  // local row is workgroup-uniform, so returning before the barrier is allowed
  if (local_row >= effective_rows(lengths.query)) {
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let cl = wid.x * ${n}u + lid.x;
  let lane = lid.y;
  // The heads z .. z + ${e-1} of this workgroup (z = the group's first head). ${e} divides
  // kv_repeat (checked by the host), so the kv plane of z is the kv plane of every one of them
  let z = wid.z * ${e}u;
  let col = column_base(past) + cl;
  let row = params.row_offset + local_row;
${r(a=>`  let q_base${a} = ((z + ${a}u) * params.chunk_rows + row) * params.depth;`)}
  let kv_plane = ${oo(!0)};
  // Edge-tile columns (cl \u2265 live) and columns outside the predicate do not run the dot product.
  // **No return** \u2014 this branch is not workgroup-uniform, and the barrier below can sit only inside
  // uniform control flow (contributes 0.0)
  let inside = cl < live && in_window(col, past + row);
${r(a=>`  var acc${a} = 0.0;`)}
  if (inside) {
    // Each K element is loaded once and multiplied into the ${e} heads. Per head the terms and
    // their order are \u2460''s (d ascending from lane, step D_LANES \u2014 the same one-term expression)
    if (col < past) {
      // past (col < P) comes from the slot. The physical row is slot_row (same formula for reads
      // and writes)
      let k_base = (kv_plane * params.capacity + slot_row(col)) * params.depth;
${s("slot_k",t)}
    } else {
      // current (col \u2265 P) comes from row col \u2212 P of this step's ins
      let k_base = (kv_plane * params.chunk_rows + (col - past)) * params.depth;
${s("ins_k","f32")}
    }
  }
${r(a=>`  scratch[(${a*o}u + lane) * ${n}u + lid.x] = acc${a};`)}
  workgroupBarrier();
  // Fixed-order tree reduction per head (stride 8 \u2192 4 \u2192 2 \u2192 1) \u2014 the same tree as \u2460'
  var stride = ${o/2}u;
  while (stride > 0u) {
    if (lane < stride) {
${r(a=>`      let mine${a} = (${a*o}u + lane) * ${n}u + lid.x;
      scratch[mine${a}] = scratch[mine${a}] + scratch[mine${a} + stride * ${n}u];`)}
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  // -inf outside the predicate. The live range is **always written, even outside the predicate**
  // (otherwise \u2461 consumes the previous leftovers). Lane f writes head f's word, the root of head f's
  // tree (its lane-0 slot)
  if (lane < ${e}u && cl < live) {
    var value = bitcast<f32>(params.neg_inf);
    if (inside) {
      value = scratch[lane * ${o*n}u + lid.x];
    }
    s[((z + lane) * params.rows_block + local_row) * params.col_cap + cl] = value;
  }
}
`},X2=(e,t)=>`// karume attention_state_stats (states-form row statistics m = amax(S) and inv = 1/\u03A3exp(S - m), f32${t.headerNote}${e?", sliding window":""})
struct Params {
  batch_heads: u32,
  rows_block: u32,
  row_offset: u32,
  col_cap: u32,
  window: u32,
  neg_inf: u32,
}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(2) var<storage, read_write> stats: array<f32>;
@group(0) @binding(3) var<uniform> lengths: Lengths;

${t.live}

${Sn()}

${Oe}

${Nt}

var<workgroup> scratch: array<f32, ${Mo}>;

@compute @workgroup_size(${Mo})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let neg_inf = bitcast<f32>(params.neg_inf);
  let live = live_columns(lengths.past, lengths.query);
${t.rowsNote}  let rows = effective_rows(lengths.query);
  let total = params.batch_heads * rows;
  var index = wid.x;
  while (index < total) {
    let row = (index / rows) * params.rows_block + index % rows;
    let base = row * params.col_cap;

    // \u2460 Row maximum. The identity is **-inf** (a finite sentinel is MUST NOT \u2014 ADR 0067 decision 6)
    var hi = neg_inf;
    var i = lid;
    while (i < live) {
      hi = nan_max(hi, s[base + i]);
      i = i + ${Mo}u;
    }
    scratch[lid] = hi;
    workgroupBarrier();
    var stride = ${Mo/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let amax = scratch[0u];
${t.amaxBarrierNote}    workgroupBarrier();

${t.sumNote}    let empty = amax == neg_inf;
    var acc = 0.0;
    if (!empty) {
      var j = lid;
      while (j < live) {
        acc = acc + exp(s[base + j] - amax);
        j = j + ${Mo}u;
      }
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride2 = ${Mo/2}u;
    while (stride2 > 0u) {
      if (lid < stride2) {
        scratch[lid] = scratch[lid] + scratch[lid + stride2];
      }
      workgroupBarrier();
      stride2 = stride2 / 2u;
    }
    if (lid == 0u) {
${t.emptyStatsNote}      var m = 0.0;
      var inv = 0.0;
      if (!empty) {
        m = amax;
        inv = 1.0 / scratch[0u];
      }
      stats[row * ${to}u] = m;
      stats[row * ${to}u + 1u] = inv;
    }
${t.tailBarrierNote}    workgroupBarrier();
    index = index + nwg.x;
  }
}
`,Y2=e=>X2(e,{headerNote:"",live:no(e),rowsNote:`  // The valid rows are the first rows of each z plane (**packed at the front**). With
  // total = 0 the loop is not entered, so dividing by rows or taking the remainder never divides
  // by 0 (the host records no dispatch for 0 either)
`,amaxBarrierNote:`    // Make sure scratch has been read before \u2461 overwrites it
`,sumNote:`    // \u2461 \u03A3 exp(S - amax). **An empty row (amax == -inf) never runs it** \u2014
    // exp(-inf - (-inf)) = exp(NaN) = NaN would enter the denominator
`,emptyStatsNote:`      // An empty row is (0.0, 0.0). \u2462's exp(-inf - 0) * 0 = 0 makes the output
      // **exactly 0**
`,tailBarrierNote:`    // Make sure scratch[0] has been read before the next row overwrites scratch[lid]
`}),Q2=(e,t,n="f32")=>(yn("attention_state_pv",e,n),`// karume attention_state_pv (states-form O = P @ V, f32${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read> ins_v: array<f32>;
@group(0) @binding(4) var<storage, read> slot_v: array<${Ft(n)}>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;
@group(0) @binding(6) var<uniform> lengths: Lengths;

${sn(e)}

${no(e)}

${Sn()}${Gn("slot_v",n)}

@compute @workgroup_size(${ne}, ${da})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let d = gid.x;
  let local_row = gid.y;
  if (d >= params.depth || local_row >= params.rows_block) {
    return;
  }
  let z = gid.z;
  let at = (z * params.chunk_rows + params.row_offset + local_row) * params.depth + d;
  // Pad rows (row \u2265 Q): write **an exact 0** without scanning live and return (full-write holds =
  // ADR 0066 addendum 6's "the value is meaningless by contract" is pinned to 0). Empty rows \u2282 pad
  // rows, so this branch contains ADR 0067 decision 6's "empty row \u2192 exact 0" by construction and
  // also closes the 0\xB7NaN hole of a non-finite V
  if (local_row >= effective_rows(lengths.query)) {
    out[at] = 0.0;
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let kv_plane = ${oo(t)};
  let s_row = z * params.rows_block + local_row;
  let s_base = s_row * params.col_cap;
  let amax = stats[s_row * ${to}u];
  let inv = stats[s_row * ${to}u + 1u];
  // The reduction is a sequential pass in ascending col (determinism). Outside the predicate S is
  // -inf, so p = 0 comes out **exactly**
  var acc = 0.0;
  for (var cl = 0u; cl < live; cl = cl + 1u) {
    let col = base_col + cl;
    let p = exp(s[s_base + cl] - amax) * inv;
    var value = 0.0;
    if (col < past) {
      value = ${Ar("slot_v","(kv_plane * params.capacity + slot_row(col)) * params.depth + d",n)};
    } else {
      value = ins_v[(kv_plane * params.chunk_rows + (col - past)) * params.depth + d];
    }
    acc = acc + p * value;
  }
  out[at] = acc;
}
`),Z2=8,vh=(e="f32")=>{let t=Mt,n=Z2,o=i=>i===0?"":` + ${i*t}u`,r=i=>`      let col${i} = base_col + cl${o(i)};
      var v${i} = 0.0;
      if (col${i} < past) {
        v${i} = ${Ar("slot_v",`(kv_plane * params.capacity + slot_row(col${i})) * params.depth + d`,e)};
      } else {
        v${i} = ins_v[(kv_plane * params.chunk_rows + (col${i} - past)) * params.depth + d];
      }`,s=i=>`      acc = acc + (exp(s[s_base + cl${o(i)}] - amax) * inv) * v${i};`,a=Array.from({length:n},(i,c)=>c);return`    // Batches of ${n} columns of this lane: the V loads of a batch are issued before its
    // multiply-adds (the single-column loop waited on one V load per dependent step). The additions
    // stay one per column in ascending col, so the sum is the one the single-column loop builds
    var cl = lane;
    while (cl + ${(n-1)*t}u < live) {
${a.map(r).join(`
`)}
${a.map(s).join(`
`)}
      cl = cl + ${n*t}u;
    }
    // The last columns of this lane (fewer than ${n}), one at a time
    while (cl < live) {
${r(0)}
${s(0)}
      cl = cl + ${t}u;
    }`},J2=(e,t,n="f32")=>(yn("attention_state_pv (parallel)",e,n),`// karume attention_state_pv (states-form O = P @ V, f32, KV-parallel reduction${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read> ins_v: array<f32>;
@group(0) @binding(4) var<storage, read> slot_v: array<${Ft(n)}>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;
@group(0) @binding(6) var<uniform> lengths: Lengths;

${sn(e)}

${no(e)}

${Sn()}${Gn("slot_v",n)}

var<workgroup> scratch: array<f32, ${ne*Mt}>;

@compute @workgroup_size(${ne}, ${Mt})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let d = wid.x * ${ne}u + lid.x;
  let local_row = wid.y;
  let lane = lid.y;
  let z = wid.z;
  let in_depth = d < params.depth;
  let at = (z * params.chunk_rows + params.row_offset + local_row) * params.depth + d;
  // Pad rows (row \u2265 Q) do not scan live and are exactly 0 (the same contract as \u2462). The local row is
  // workgroup-uniform, so returning before the barrier is allowed. KV_LANES lanes point at the same
  // out[at], so as on ordinary rows only lane 0 writes (unsynchronised writes to the same element are
  // a WGSL data race even with equal values)
  if (local_row >= effective_rows(lengths.query)) {
    if (lane == 0u && in_depth) {
      out[at] = 0.0;
    }
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let kv_plane = ${oo(t)};
  let s_row = z * params.rows_block + local_row;
  let s_base = s_row * params.col_cap;
  let amax = stats[s_row * ${to}u];
  let inv = stats[s_row * ${to}u + 1u];
  // Per-lane partial sum (ascending col, stride KV_LANES). A lane whose d is out of range does not
  // scan and contributes 0 (it does not return, so that it takes part in the barrier)
  var acc = 0.0;
  if (in_depth) {
${vh(n)}
  }
  scratch[lane * ${ne}u + lid.x] = acc;
  workgroupBarrier();
  // Fixed-order tree reduction (stride 8 \u2192 4 \u2192 2 \u2192 1) \u2014 the basis of determinism
  var stride = ${Mt/2}u;
  while (stride > 0u) {
    if (lane < stride) {
      let mine = lane * ${ne}u + lid.x;
      scratch[mine] = scratch[mine] + scratch[(lane + stride) * ${ne}u + lid.x];
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  if (lane == 0u && in_depth) {
    out[at] = scratch[lid.x];
  }
}
`),_h=(e,t)=>{let{rowsBlock:n,rowOffset:o,chunkRows:r,depth:s,kvRepeat:a,window:i,capacity:c,colCap:u}=t;if(R(e,{rows_block:n,row_offset:o,chunk_rows:r,depth:s,kv_repeat:a,window:i,capacity:c,col_cap:u}),n<1||r<1||s<1||c<1||u<1)throw new y(`${e}: rows_block / chunk_rows / depth / capacity / col_cap must be positive integers (${n} / ${r} / ${s} / ${c} / ${u})`);if(Ee(e,{col_cap:u},Z2*Mt),a<1)throw new y(`${e}: kv_repeat must be a positive integer (${a})`);if(o+n>r)throw new y(`${e}: row block [${o}, ${o+n}) exceeds the chunk row count ${r}`);if(xn(i)){if(i>c)throw new y(`${e}: window ${i} exceeds capacity ${c}`);let l=i-1+r;if(u<l)throw new y(`${e}: col_cap ${u} is below the sliding live limit ${l} (= W\u22121 + M)`)}else if(u<c)throw new y(`${e}: col_cap ${u} is below the full live limit ${c} (= C)`);if(!Number.isFinite(Math.fround(t.scale)))throw new y(`${e}: scale must be a finite number as f32 (${t.scale})`)},yh=e=>{_h("attention_state params",e);let t=new Uint32Array(12);return t[0]=e.rowsBlock,t[1]=e.rowOffset,t[2]=e.chunkRows,t[3]=e.depth,t[4]=e.kvRepeat,t[5]=e.window,t[6]=e.capacity,t[7]=e.colCap,t[8]=wh,new Float32Array(t.buffer)[9]=e.scale,t},eb=e=>{_h("attention_state_qk (tiled) params",e);let t=new Uint32Array(12);return t[0]=e.rowsBlock,t[1]=e.colCap,t[2]=e.depth,t[3]=e.rowOffset,t[4]=e.chunkRows,t[5]=e.kvRepeat,t[6]=e.window,t[7]=e.capacity,t[8]=wh,new Float32Array(t.buffer)[9]=e.scale,t},tb=e=>{_h("attention_state_pv (tiled) params",e);let t=new Uint32Array(8);return t[0]=e.rowsBlock,t[1]=e.depth,t[2]=e.colCap,t[3]=e.rowOffset,t[4]=e.chunkRows,t[5]=e.kvRepeat,t[6]=e.window,t[7]=e.capacity,t},xh=(e,t,n,o,r)=>{if(R("attention_state_stats params",{batch_heads:e,rows_block:t,row_offset:n,col_cap:o,window:r}),e<1||t<1||o<1)throw new y(`attention_state_stats params: batch_heads / rows_block / col_cap must be positive integers (${e} / ${t} / ${o})`);if(Ee("attention_state_stats params",{col_cap:o},Mo),xn(r)&&o<r)throw new y(`attention_state_stats params: col_cap ${o} is below the sliding live limit ${r} (= W\u22121 + M with the minimum M = 1)`);let s=new Uint32Array(8);return s[0]=e,s[1]=t,s[2]=n,s[3]=o,s[4]=r,s[5]=wh,s},g5=(e,t)=>xn(e)?t-Math.min(t,e-1):0,yl=(e,t,n)=>t-g5(e,t)+n,$s=(e,t,n)=>Math.min(e,Math.max(0,n-t)),nb=(e,t)=>{if(R(e,{query:t}),t<1)throw new y(`${e}: queryLength must be at least 1 (${t})`)},xl=(e,t,n)=>{R(e,{past:t}),nb(e,n)},ro=(e,t)=>{let{batchHeads:n,rowsBlock:o,rowOffset:r,depth:s,window:a}=t;if(R(e,{batch_heads:n,rows_block:o,row_offset:r,depth:s,window:a}),n<1||o<1||s<1)throw new y(`${e}: batchHeads / rowsBlock / depth must be positive integers (${n} / ${o} / ${s})`)},ob=(e,t,n,o,r)=>{ro(`${r} \u2460QK`,e),xl(`${r} \u2460QK`,t,n);let s=yl(e.window,t,n),a=$s(e.rowsBlock,e.rowOffset,n);return[G(s,ne,o,`${r} \u2460QK`),G(a,da,o,`${r} \u2460QK`),G(e.batchHeads,1,o,`${r} \u2460QK`)]},rb=(e,t,n,o,r)=>{ro(`${r} \u2460'QK`,e),xl(`${r} \u2460'QK`,t,n);let s=yl(e.window,t,n),a=$s(e.rowsBlock,e.rowOffset,n);return[G(s,ne,o,`${r} \u2460'QK`),G(a,1,o,`${r} \u2460'QK`),G(e.batchHeads,1,o,`${r} \u2460'QK`)]},sb=(e,t,n,o,r,s)=>{let a=`${s} \u2460'QK(fold)`;if(ro(a,e),xl(a,n,o),bh(t,a),e.batchHeads%t!==0)throw new y(`${a}: B\xB7H ${e.batchHeads} is not a multiple of F = ${t}`);let i=yl(e.window,n,o),c=$s(e.rowsBlock,e.rowOffset,o);return[G(i,$h,r,a),G(c,1,r,a),G(e.batchHeads/t,1,r,a)]},ab=(e,t,n,o,r,s)=>{ro(`${s} \u2460\u209CQK`,e),xl(`${s} \u2460\u209CQK`,n,o);let a=jn(t),i=yl(e.window,n,o),c=$s(e.rowsBlock,e.rowOffset,o);return[G(i,re(a),r,`${s} \u2460\u209CQK`),G(c,J(a),r,`${s} \u2460\u209CQK`),G(e.batchHeads,1,r,`${s} \u2460\u209CQK`)]},ib=(e,t,n,o)=>{ro(`${o} \u2461stats`,e),nb(`${o} \u2461stats`,t);let r=$s(e.rowsBlock,e.rowOffset,t);return[Q(e.batchHeads*r,1,n),1,1]},cb=(e,t,n)=>(ro(`${n} \u2462PV`,e),[G(e.depth,ne,t,`${n} \u2462PV`),G(e.rowsBlock,da,t,`${n} \u2462PV`),G(e.batchHeads,1,t,`${n} \u2462PV`)]),Sh=(e,t,n)=>(ro(`${n} \u2462'PV`,e),[G(e.depth,ne,t,`${n} \u2462'PV`),G(e.rowsBlock,1,t,`${n} \u2462'PV`),G(e.batchHeads,1,t,`${n} \u2462'PV`)]),ub=(e,t,n,o)=>{ro(`${o} \u2462\u209CPV`,e);let r=jn(t);return[G(e.depth,re(r),n,`${o} \u2462\u209CPV`),G(e.rowsBlock,J(r),n,`${o} \u2462\u209CPV`),G(e.batchHeads,1,n,`${o} \u2462\u209CPV`)]},Ah=(e,t=ws)=>`fn column_base(past: u32) -> u32 {
  return ${e?`past - min(past, ${t}.window)`:"0u"};
}

fn live_columns(past: u32, query: u32) -> u32 {
  return ${e?`min(past, ${t}.window)`:"past"};
}`,w5=(e,t=ws)=>`fn in_window(col: u32, past: u32) -> bool {
  return col < past${e?` && (past - 1u - col) < ${t}.window`:""};
}`,lb=(e,t,n="f32")=>`attention_state_qk:v1:f32:wg${ne}x${It}:par:ro${Bt(e,t)}${_n(n)}`,db=e=>`attention_state_stats:v2:f32:wg${Mo}:ro${Bt(e,!1)}`,pb=(e,t,n="f32")=>`attention_state_pv:v1:f32:wg${ne}x${Mt}:par:ro${Bt(e,t)}${_n(n)}`,fb=(e,t,n="f32")=>(yn("attention_state_qk (readonly)",e,n),`// karume attention_state_qk (states-form S materialisation, f32, D-parallel reduction, readonly = past only${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> q: array<f32>;
@group(0) @binding(2) var<storage, read> slot_k: array<${Ft(n)}>;
@group(0) @binding(3) var<storage, read_write> s: array<f32>;
@group(0) @binding(4) var<uniform> lengths: Lengths;

${sn(e)}

${Ah(e)}

${w5(e)}

${Sn()}${Gn("slot_k",n)}

${Ti("score_slot","slot_k",It,n)}

var<workgroup> scratch: array<f32, ${ne*It}>;

@compute @workgroup_size(${ne}, ${It})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let local_row = wid.y;
  if (local_row >= effective_rows(lengths.query)) {
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let cl = wid.x * ${ne}u + lid.x;
  let lane = lid.y;
  let z = wid.z;
  let col = column_base(past) + cl;
  let row = params.row_offset + local_row;
  let q_base = (z * params.chunk_rows + row) * params.depth;
  let kv_plane = ${oo(t)};
  // Only the slot (past) is read. The edge tile (cl \u2265 live) does not run the dot product and **does
  // not return either** (the barrier below sits only inside uniform control flow)
  let inside = cl < live && in_window(col, past);
  var acc = 0.0;
  if (inside) {
    acc = score_slot(q_base, (kv_plane * params.capacity + slot_row(col)) * params.depth, lane);
  }
  scratch[lane * ${ne}u + lid.x] = acc;
  workgroupBarrier();
  // Fixed-order tree reduction (stride 8 \u2192 4 \u2192 2 \u2192 1) \u2014 the basis of determinism
  var stride = ${It/2}u;
  while (stride > 0u) {
    if (lane < stride) {
      let mine = lane * ${ne}u + lid.x;
      scratch[mine] = scratch[mine] + scratch[(lane + stride) * ${ne}u + lid.x];
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  // -inf outside the predicate. The live range is **always written, even outside the predicate**
  // (otherwise \u2461 consumes the previous leftovers)
  if (lane == 0u && cl < live) {
    var value = bitcast<f32>(params.neg_inf);
    if (inside) {
      value = scratch[lid.x];
    }
    s[(z * params.rows_block + local_row) * params.col_cap + cl] = value;
  }
}
`),hb=e=>X2(e,{headerNote:", readonly = past only",live:Ah(e),rowsNote:"",amaxBarrierNote:"",sumNote:`    // \u2461 \u03A3 exp(S - amax). **An empty row (amax == -inf, including P = 0 with 0 columns)
    // never runs it**
`,emptyStatsNote:"",tailBarrierNote:""}),mb=(e,t,n="f32")=>(yn("attention_state_pv (readonly)",e,n),`// karume attention_state_pv (states-form O = P @ V, f32, KV-parallel reduction, readonly = past only${e?", sliding window":""}${t?", GQA":""}${Sr(n)})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read> slot_v: array<${Ft(n)}>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;
@group(0) @binding(5) var<uniform> lengths: Lengths;

${sn(e)}

${Ah(e)}

${Sn()}${Gn("slot_v",n)}

var<workgroup> scratch: array<f32, ${ne*Mt}>;

@compute @workgroup_size(${ne}, ${Mt})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let d = wid.x * ${ne}u + lid.x;
  let local_row = wid.y;
  let lane = lid.y;
  let z = wid.z;
  let in_depth = d < params.depth;
  let at = (z * params.chunk_rows + params.row_offset + local_row) * params.depth + d;
  if (local_row >= effective_rows(lengths.query)) {
    if (lane == 0u && in_depth) {
      out[at] = 0.0;
    }
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let kv_plane = ${oo(t)};
  let s_row = z * params.rows_block + local_row;
  let s_base = s_row * params.col_cap;
  let amax = stats[s_row * ${to}u];
  let inv = stats[s_row * ${to}u + 1u];
  // Per-lane partial sum (ascending col, stride KV_LANES). Only the slot (past) is read
  var acc = 0.0;
  if (in_depth) {
    for (var cl = lane; cl < live; cl = cl + ${Mt}u) {
      let col = base_col + cl;
      let p = exp(s[s_base + cl] - amax) * inv;
      acc = acc + p * ${Ar("slot_v","(kv_plane * params.capacity + slot_row(col)) * params.depth + d",n)};
    }
  }
  scratch[lane * ${ne}u + lid.x] = acc;
  workgroupBarrier();
  var stride = ${Mt/2}u;
  while (stride > 0u) {
    if (lane < stride) {
      let mine = lane * ${ne}u + lid.x;
      scratch[mine] = scratch[mine] + scratch[(lane + stride) * ${ne}u + lid.x];
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  if (lane == 0u && in_depth) {
    out[at] = scratch[lid.x];
  }
}
`);var $5=(e,t)=>xn(e)?Math.min(t,e):t,gb=(e,t,n,o)=>{ro(`${o} \u2460'QK(ro)`,e),R(`${o} \u2460'QK(ro)`,{past:t});let r=$5(e.window,t),s=$s(e.rowsBlock,e.rowOffset,1);return[G(r,ne,n,`${o} \u2460'QK(ro)`),G(s,1,n,`${o} \u2460'QK(ro)`),G(e.batchHeads,1,n,`${o} \u2460'QK(ro)`)]},wb=(e,t,n)=>{ro(`${n} \u2461stats(ro)`,e);let o=$s(e.rowsBlock,e.rowOffset,1);return[Q(e.batchHeads*o,1,t),1,1]},$b=(e,t,n)=>Sh(e,t,`${n}(ro)`);var bb=e=>e==="f16"?2:4,kb=(e,t)=>e%4===0&&t%4===0,bs=e=>e==="f16"?":s16":"",Er=e=>e==="f16"?", S in f16 storage (pack2x16float)":"",Tr=(e,t)=>e==="f16"?"u32":t,Sl=(e,t)=>t==="f16"?`
// Quad read of f16 storage: quad q = the 2 words ${e}[2q] and ${e}[2q + 1] (unpack is exact)
fn score_quad(q: u32) -> vec4<f32> {
  let w = q * 2u;
  let lo = unpack2x16float(${e}[w]);
  let hi = unpack2x16float(${e}[w + 1u]);
  return vec4<f32>(lo.x, lo.y, hi.x, hi.y);
}
`:"",vb=(e,t)=>t==="f16"?`
// Decode of f16 storage: element i = unpack2x16float(${e}[i / 2])[i % 2]
// (the parity of the flat index picks the half of the pair)
fn score_at(i: u32) -> f32 {
  let pair = unpack2x16float(${e}[i >> 1u]);
  return select(pair.x, pair.y, (i & 1u) == 1u);
}
`:"",Al=(e,t)=>t==="f16"?`
// Quad write of f16 storage: **this pack2x16float is the only rounding point** (the v4 path owns
// the 2 words exclusively)
fn score_store(q: u32, value: vec4<f32>) {
  let w = q * 2u;
  ${e}[w] = pack2x16float(value.xy);
  ${e}[w + 1u] = pack2x16float(value.zw);
}
`:"",El=(e,t,n)=>t==="f16"?`score_quad(${n})`:`${e}[${n}]`,_b=(e,t,n)=>t==="f16"?`score_at(${n})`:`${e}[${n}]`,Tl=(e,t,n,o)=>t==="f16"?`score_store(${n}, ${o});`:`${e}[${n}] = ${o};`,ks=(e,t,n,o=!1)=>{if(t==="f16"){if(o)throw new y(`${e}: f16 storage of S (s16) and f16 tile compute (c16) cannot be given together (c16 is a different form that holds S as array<f16> \u2014 give only one of attentionScoreStorage and attentionCompute)`);if(!n)throw new y(`${e}: f16 storage of S (s16) is for the v4 path only (a partial write on the scalar path becomes a read-modify-write of the same u32 word)`)}};var _t=(e,t,n)=>{if(t==="i4"!=(n!==void 0))throw new y(`${e}: groupSize must be passed together with i4 weight storage (weight=${t})`);if(n===void 0)return;let o=Math.log2(n);if(!Number.isInteger(o)||n<16)throw new y(`${e}: i4 group_size ${n} is not a power of two that is at least 16`);return o},Kt=e=>e===void 0?"":`g${e}`,Fe=e=>e==="f32"?"":e==="f16"?":wf16":e==="bf16"?":wbf16":e==="i8"?":wi8":e==="i2"?":wi2":":wi4",an=(e,t=!1)=>e==="f32"?t?"vec4<f32>":"f32":"u32",yt=e=>e==="f32"?"":e==="f16"?", f16 weight storage":e==="bf16"?", bf16 weight storage":e==="i8"?", i8 weight storage":e==="i2"?", i2 weight storage":", i4 weight storage",it="wscale_v",cn=(e,t,n,o=!1)=>t==="f32"?"":t==="f16"?o?`
// quad decode of f16 storage: elements i..i+3 = the two words ${e}[i / 2] and ${e}[i / 2 + 1]
fn dequant4(i: u32) -> vec4<f32> {
  let lo = unpack2x16float(${e}[i >> 1u]);
  let hi = unpack2x16float(${e}[(i >> 1u) + 1u]);
  return vec4<f32>(lo.x, lo.y, hi.x, hi.y);
}
`:`
// decode of f16 storage: element i = unpack2x16float(${e}[i / 2])[i % 2]
// (the parity of the flat index picks the half)
fn dequant(i: u32) -> f32 {
  let pair = unpack2x16float(${e}[i >> 1u]);
  return select(pair.x, pair.y, (i & 1u) == 1u);
}
`:t==="bf16"?o?`
// quad decode of bf16 storage: elements i..i+3 = the two words ${e}[i / 2] and ${e}[i / 2 + 1]
// (bf16 is the upper 16 bits of an f32)
fn dequant4(i: u32) -> vec4<f32> {
  let lo = ${e}[i >> 1u];
  let hi = ${e}[(i >> 1u) + 1u];
  return bitcast<vec4<f32>>(vec4<u32>(lo << 16u, lo & 0xFFFF0000u, hi << 16u, hi & 0xFFFF0000u));
}
`:`
// decode of bf16 storage: element i = the lower / upper 16 bits of ${e}[i / 2] moved to the top
// of an f32 (the parity of the flat index picks)
fn dequant(i: u32) -> f32 {
  let word = ${e}[i >> 1u];
  return bitcast<f32>(select(word << 16u, word & 0xFFFF0000u, (i & 1u) == 1u));
}
`:t==="i2"?o?`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// INT2: u = q + 2 from the low 2 bits upward. The dequantization multiply is per element.
fn dequant4(i: u32, scale: f32) -> vec4<f32> {
  let byte = (${e}[i >> 4u] >> ((i & 15u) * 2u)) & 255u;
  let q = vec4<i32>(vec4<u32>(byte, byte >> 2u, byte >> 4u, byte >> 6u) & vec4<u32>(3u)) - vec4<i32>(2);
  return vec4<f32>(q) * scale;
}
`:`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// INT2: 16 elements per word. The word and the position in it come from the flat index.
fn dequant(i: u32, scale: f32) -> f32 {
  let u = (${e}[i >> 4u] >> ((i & 15u) * 2u)) & 3u;
  return f32(i32(u) - 2) * scale;
}
`:t==="i4"?o?`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// quad decode of i4 storage: elements i..i+3 = two bytes of the same word (i is a multiple of 4 \u2014
// crosses neither a word nor a group); restored as f32(i32(u) \u2212 8) \xB7 scale with a per-component f32
// multiply (the same rounding as the CPU decode in format/i4.ts)
fn dequant4(i: u32, scale: f32) -> vec4<f32> {
  let bytes = unpack4xU8(${e}[i >> 3u]);
  let b0 = bytes[(i >> 1u) & 3u];
  let b1 = bytes[((i >> 1u) & 3u) + 1u];
  return vec4<f32>(
    f32(i32(b0 & 0xFu) - 8),
    f32(i32(b0 >> 4u) - 8),
    f32(i32(b1 & 0xFu) - 8),
    f32(i32(b1 >> 4u) - 8),
  ) * scale;
}
`:`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// decode of i4 storage: element i = f32(i32(nibble) \u2212 8) \xB7 scale
// (1 word = 8 elements. The flat index gives word i/8, byte (i/2)%4, nibble i%2 \u2014 ADR 0069)
fn dequant(i: u32, scale: f32) -> f32 {
  let byte = unpack4xU8(${e}[i >> 3u])[(i >> 1u) & 3u];
  let nibble = select(byte & 0xFu, byte >> 4u, (i & 1u) == 1u);
  return f32(i32(nibble) - 8) * scale;
}
`:o?`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// quad decode of i8 storage: elements i..i+3 = f32(unpack4xI8(${e}[i / 4])) \xB7 scale
// (4 elements in one word)
// MUST: i is a multiple of 4 (called only from the v4 path) \u2014 crossing a word scatters the 4
// elements over different rows
fn dequant4(i: u32, scale: f32) -> vec4<f32> {
  return vec4<f32>(unpack4xI8(${e}[i >> 2u])) * scale;
}
`:`
@group(0) @binding(${n}) var<storage, read> wscale: array<f32>;

// decode of i8 storage: element i = f32(unpack4xI8(${e}[i / 4])[i % 4]) \xB7 scale
// (the flat index gives the word and the position. The scale is per output channel \u2014 ADR 0019)
fn dequant(i: u32, scale: f32) -> f32 {
  return f32(unpack4xI8(${e}[i >> 2u])[i & 3u]) * scale;
}
`,yb=e=>`
// integer-lane decode of i4 storage: flat elements i..i+3 (i a multiple of 4) \u2192 a u32 of four i8
// lanes. 1 word = 8 elements, so the 4 elements are the upper or lower 16 bits of the word
// ((i >> 2) & 1 picks). Restored as q = u \u2212 8 **as an integer** (the scale is applied by the f32
// flush at the group boundary \u2014 ADR 0069 decision 4)
fn i4lanes(i: u32) -> u32 {
  let half = (${e}[i >> 3u] >> (((i >> 2u) & 1u) * 16u)) & 0xFFFFu;
  let u = vec4<u32>(half, half >> 4u, half >> 8u, half >> 12u) & vec4<u32>(0xFu);
  return pack4xI8(vec4<i32>(u) - vec4<i32>(8));
}
`,Lt=(e,t,n,o=it)=>e==="i8"||e==="i2"?`
${n}// the output channel's scale is loop-invariant \u2014 not re-read per weight element (ADR 0019)
${n}let ${o} = wscale[${t}];`:"",pt=(e,t,n,o)=>t==="f32"?`${e}[${n}]`:t==="f16"||t==="bf16"?`dequant(${n})`:`dequant(${n}, ${o})`,Eh=(e,t,n,o)=>t==="f32"?`${e}[(${n}) >> 2u]`:t==="f16"||t==="bf16"?`dequant4(${n})`:`dequant4(${n}, ${o})`;var vs=32,xt=5,Rh=4,Vt=e=>{let t=_r();return{...t,wgY:e/t.regM}},un=(e,t)=>e%4===0&&t%4===0,Tb=e=>e===void 0?_r():jn(e),Lo=(e,t,n,o)=>{let r=n??Tb(t);return`${Si(r)}${e?"v4":""}${o&&r.form!==void 0?`:${r.form}`:""}`},ga=e=>e==="f16"?":c16":"",Pe=(e,t,n,o)=>{R(`${e} params`,{m:t,n,k:o});let r=new Uint32Array(4);return r[0]=t,r[1]=n,r[2]=o,r},Rr=(e,t,n)=>{if(R(e,{row_offset:n.offset,rows_full:n.rowsFull}),n.offset+t>n.rowsFull)throw new y(`${e}: rows [${n.offset}, ${n.offset+t}) exceed the full M ${n.rowsFull}`)},b5=new Set(["bmm","attention_qk","attention_state_qk","attention_pv","attention_state_pv","conv1d","conv2d"]),Rl=(e,t)=>b5.has(e)?`${t} + `:"",Ri=(e,t)=>e==="f16"?`f16(${t})`:t,k5=(e,t)=>e==="f16"?`vec4<f16>(${t})`:t,Oh=e=>e==="f16"?"f16":"f32",Ph=e=>e==="f16"?"vec4<f16>":"vec4<f32>",Ol=(e,t)=>{let n=t==="f16"?2:4;return dt(J(e)*pe*n)+dt(pe*Ue(e)*F*n)},Nl=e=>e?`  let k4 = dims.k / ${F}u;
  let n4 = dims.n / ${F}u;
`:"",ue=e=>Array.from({length:e},(t,n)=>n),jt=e=>e===0?"":` + ${e}u`,ha=e=>e===0?it:`${it}${e}`,Nh=(e,t,n,o=!1)=>{let r=t?"k4":"dims.k",s=t?"n4":"dims.n",a=n==="a"?"dims.rows_full":"dims.m",i=n==="a"?` + dims.row_offset * ${r}`:"",c=n==="c"?"dims.rows_full":"dims.m",u=n==="c"?` + dims.row_offset * ${s}`:"",l=o?"(wid.z / dims.kv_repeat)":"wid.z";return`  // The batch is uniform per workgroup (one z index = the tiles of one batch) \u2014 the premise for the
  // inner workgroupBarrier to meet WGSL's uniformity requirement${t?". MUST: base is in quad units (building it in element units reads the next batch)":""}${n===void 0?"":`
  // Row window (${n==="a"?"A = read q starting at row row_offset of the full M":"C = write the output starting at row row_offset of the full M"}).
  // The other side is counted from 0 as a block of m rows`}${o?`
  // GQA (ADR 0067 decision 2): only K / V map to the kv-head (wid.z / r = b\xB7Hkv + h/r).
  // q / S / O / row statistics stay on the q-head`:""}
  let abase = wid.z * ${a} * ${r}${i};
${e==="attention_qk"?`  let bbase = ${l} * dims.n * dims.k;
`:`  let bbase = ${l} * dims.k * ${s};
`}  let cbase = wid.z * ${c} * ${s}${u};
${e==="attention_pv"?`  let rbase = wid.z * dims.m;
`:""}`},Il=e=>e.form==="tas-tb-un",Pl=e=>e.form!==void 0,Rb=e=>Il(e)?`aq * ${F*J(e)}u + ar`:`ar * ${pe}u + aq * ${F}u`,Ob=(e,t)=>Il(e)?t:t*pe,pa=(e,t)=>Il(e)?t*J(e):t,wa=(e,t,n)=>{let o=Io(e),r=n?"k4":"dims.k",s=ue(vr(e)).map(a=>a===0?`  let arow0 = wid.y * ${J(e)}u + ar;
  let arow_base0 = ${Rl(t,"abase")}arow0 * ${r};
  let sa_base0 = ${Rb(e)};`:`  let arow${a} = arow0 + ${a*o}u;
  let arow_base${a} = arow_base0 + ${a*o}u * ${r};
  let sa_base${a} = sa_base0 + ${Ob(e,a*o)}u;`).join(`
`);return`  // A tile assignment (${J(e)} rows \xD7 ${tt} quads over ${rn(e)} threads in ${vr(e)} rounds)
  let ar = tid / ${tt}u;
  let aq = tid % ${tt}u;
${s}`},v5={rows:"dims.m",k:"dims.k"},$a=(e,t,n,o,r="f32",s="f32",a=v5)=>{let i=ue(vr(e)).map(c=>{let u=p=>o===void 0?p:o(p,c),l=El(t,s,`arow_base${c} + t * ${tt}u + aq`),d=n?o===void 0?`    if (arow${c} < ${a.rows} && ak0 < ${a.k}) {
      av${c} = ${l};
    }`:`    if (arow${c} < ${a.rows} && ak0 < ${a.k}) {
      let raw${c} = ${l};
      av${c} = vec4<f32>(
        ${["x","y","z","w"].map(p=>u(`raw${c}.${p}`)).join(`,
        `)},
      );
    }`:`    if (arow${c} < ${a.rows}) {
      if (ak0 < ${a.k}) {
        av${c}.x = ${u(`${t}[arow_base${c} + ak0]`)};
      }
      if (ak0 + 1u < ${a.k}) {
        av${c}.y = ${u(`${t}[arow_base${c} + ak0 + 1u]`)};
      }
      if (ak0 + 2u < ${a.k}) {
        av${c}.z = ${u(`${t}[arow_base${c} + ak0 + 2u]`)};
      }
      if (ak0 + 3u < ${a.k}) {
        av${c}.w = ${u(`${t}[arow_base${c} + ak0 + 3u]`)};
      }
    }`;return`    var av${c} = vec4<f32>(0.0);
${d}
    sa[sa_base${c}] = ${Ri(r,`av${c}.x`)};
    sa[sa_base${c} + ${pa(e,1)}u] = ${Ri(r,`av${c}.y`)};
    sa[sa_base${c} + ${pa(e,2)}u] = ${Ri(r,`av${c}.z`)};
    sa[sa_base${c} + ${pa(e,3)}u] = ${Ri(r,`av${c}.w`)};`}).join(`
`);return`    // Fill out-of-range entries with 0. They do not contribute to the inner product, so
    // remainder shapes give the same result
    let ak0 = t * ${pe}u + aq * ${F}u;
${i}`},Ih=(e,t)=>{let n=ms(e),o=Ue(e),r=ue(Pt(e)).slice(1).map(s=>`
  let bk${s} = bk0 + ${s*n}u;`).join("");return`  // B tile assignment (K ${pe} rows \xD7 ${o} column quads over ${rn(e)} threads in ${Pt(e)} rounds)
  let bk0 = tid / ${o}u;
  let bcq = tid % ${o}u;
  ${t?`let bc4 = wid.x * ${o}u + bcq;`:`let bcol = wid.x * ${re(e)}u + bcq * ${F}u;`}${r}`},Pb=(e,t,n,o,r="f32")=>ue(Pt(e)).map(s=>`    let brow${s} = t * ${pe}u + bk${s};
    var bv4_${s} = vec4<f32>(0.0);
${o?`    if (brow${s} < dims.k && bc4 < n4) {
      bv4_${s} = ${t}[${Rl(n,"bbase")}brow${s} * n4 + bc4];
    }`:`    if (brow${s} < dims.k) {
      let brow_base = ${Rl(n,"bbase")}brow${s} * dims.n;
      if (bcol < dims.n) {
        bv4_${s}.x = ${t}[brow_base + bcol];
      }
      if (bcol + 1u < dims.n) {
        bv4_${s}.y = ${t}[brow_base + bcol + 1u];
      }
      if (bcol + 2u < dims.n) {
        bv4_${s}.z = ${t}[brow_base + bcol + 2u];
      }
      if (bcol + 3u < dims.n) {
        bv4_${s}.w = ${t}[brow_base + bcol + 3u];
      }
    }`}
    sb[bk${s} * ${Ue(e)}u + bcq] = ${k5(r,`bv4_${s}`)};`).join(`
`),fa=["x","y","z","w"],Mh=(e,t,n)=>{let o=s=>fa.map((a,i)=>`        sb[sb_base${n}${jt(i*Ue(e))}].${s} = ${Ri(t,`wv${n}.${a}`)};`).join(`
`),r=fa.map((s,a)=>`      ${a===fa.length-1?"default":`case ${a}u`}: {
${o(s)}
      }`).join(`
`);return`    switch wsl${n} {
${r}
    }`},_5=(e,t)=>{let n=Io(e),o=Ue(e),r=ue(Ln(e)).map(s=>s===0?`  let wc0 = tid / ${tt}u;
  let wq = tid % ${tt}u;
  let wcol0 = wid.x * ${re(e)}u + wc0;${Lt(t,"min(wcol0, dims.n - 1u)","  ",ha(0))}
  let wrow_base0 = wcol0 * dims.k;
  // Placed transposed on the shared-memory side
  // (column quad = wc / ${F}, component = wc % ${F})
  let wsq0 = wc0 / ${F}u;
  let wsl0 = wc0 % ${F}u;
  let sb_base0 = (wq * ${F}u) * ${o}u + wsq0;`:`  let wc${s} = wc0 + ${s*n}u;
  let wcol${s} = wcol0 + ${s*n}u;${Lt(t,`min(wcol${s}, dims.n - 1u)`,"  ",ha(s))}
  let wrow_base${s} = wcol${s} * dims.k;
  let wsq${s} = wc${s} / ${F}u;
  let wsl${s} = wc${s} % ${F}u;
  let sb_base${s} = (wq * ${F}u) * ${o}u + wsq${s};`).join(`
`);return`  // W tile assignment (${re(e)} output channels \xD7 ${tt} quads over ${rn(e)} threads in ${Ln(e)} rounds)
${r}`},y5=(e,t,n,o,r="f32",s)=>{let a=u=>n==="i4"?`
      let wgs${u} = wscale[wcol${u} * (dims.k >> ${s}u) + (wk0 >> ${s}u)];`:"",i=u=>n==="i4"?`wgs${u}`:ha(u),c=ue(Ln(e)).map(u=>`    var wv${u} = vec4<f32>(0.0);
${o?`    if (wcol${u} < dims.n && wk0 < dims.k) {${a(u)}
      wv${u} = ${Eh(t,n,`wrow_base${u} + wk0`,i(u))};
    }`:`    if (wcol${u} < dims.n) {
      let wbase = wrow_base${u} + wk0;${a(u)}
      if (wk0 < dims.k) {
        wv${u}.x = ${pt(t,n,"wbase",i(u))};
      }
      if (wk0 + 1u < dims.k) {
        wv${u}.y = ${pt(t,n,"wbase + 1u",i(u))};
      }
      if (wk0 + 2u < dims.k) {
        wv${u}.z = ${pt(t,n,"wbase + 2u",i(u))};
      }
      if (wk0 + 3u < dims.k) {
        wv${u}.w = ${pt(t,n,"wbase + 3u",i(u))};
      }
    }`}
${Mh(e,r,u)}`).join(`
`);return`    let wk0 = t * ${pe}u + wq * ${F}u;
${c}`},x5=e=>{let t=Io(e),n=Ue(e),o=ue(Ln(e)).map(r=>r===0?`  let wc0 = tid / ${tt}u;
  let wq = tid % ${tt}u;
  let wcol0 = wid.x * ${re(e)}u + wc0;
  let krow_base0 = bbase + wcol0 * dims.k;
  let wsq0 = wc0 / ${F}u;
  let wsl0 = wc0 % ${F}u;
  let sb_base0 = (wq * ${F}u) * ${n}u + wsq0;`:`  let wc${r} = wc0 + ${r*t}u;
  let wcol${r} = wcol0 + ${r*t}u;
  let krow_base${r} = krow_base0 + ${r*t}u * dims.k;
  let wsq${r} = wc${r} / ${F}u;
  let wsl${r} = wc${r} % ${F}u;
  let sb_base${r} = (wq * ${F}u) * ${n}u + wsq${r};`).join(`
`);return`  // k tile assignment (${re(e)} columns (N) \xD7 ${tt} quads over ${rn(e)} threads in ${Ln(e)} rounds).
  // k is read as [N,D] as is and **placed transposed on the shared-memory side** (the same
  // structure as linear's weight read)
${o}`},S5=(e,t,n="f32")=>{let o=ue(Ln(e)).map(r=>`    var wv${r} = vec4<f32>(0.0);
${t?`    if (wcol${r} < dims.n && wk0 < dims.k) {
      wv${r} = k[(krow_base${r} + wk0) >> 2u];
    }`:`    if (wcol${r} < dims.n) {
      if (wk0 < dims.k) {
        wv${r}.x = k[krow_base${r} + wk0];
      }
      if (wk0 + 1u < dims.k) {
        wv${r}.y = k[krow_base${r} + wk0 + 1u];
      }
      if (wk0 + 2u < dims.k) {
        wv${r}.z = k[krow_base${r} + wk0 + 2u];
      }
      if (wk0 + 3u < dims.k) {
        wv${r}.w = k[krow_base${r} + wk0 + 3u];
      }
    }`}
    // Half-scale contract (ADR 0023): scale is applied to **both** the q side and the k side.
    // Out-of-range entries stay 0 and 0 \xB7 scale = 0, so the outcome of remainder tiles does not
    // change
    wv${r} = wv${r} * dims.scale;
${Mh(e,n,r)}`).join(`
`);return`    let wk0 = t * ${pe}u + wq * ${F}u;
${o}`},Nb=(e,t="dims.m")=>`  // On edge tiles arow >= m can happen, so the index falls back to 0 (the value read is used only in the
  // arow < m branch). Reading stats out of range is itself safe under WGSL's bounded access
${ue(vr(e)).map(o=>`  let stat_at${o} = select(0u, (rbase + arow${o}) * 2u, arow${o} < ${t});
  let row_max${o} = stats[stat_at${o}];
  let row_inv${o} = stats[stat_at${o} + 1u];`).join(`
`)}`,_s=(e,t,n,o,r,s=!1,a="f32",i=!1,c=!1,u=!1)=>{let l=Rl(n,"cbase"),d=g=>c?`(orow${g} + dims.row_offset)`:`orow${g}`,p=u?`  let neg_inf = bitcast<f32>(dims.neg_inf);
`:"",f=kr(e),h=ue(e.regM).map(g=>g===0?`  let orow0 = wid.y * ${J(e)}u + lid.y * ${e.regM}u;`:`  let orow${g} = orow0 + ${g}u;`).join(`
`);if(o){let g=ue(f).map(v=>v===0?`  let ocq0 = wid.x * ${Ue(e)}u + lid.x${f===1||Pl(e)?"":` * ${f}u`};`:`  let ocq${v} = ocq0 + ${Pl(e)?v*e.wgX:v}u;`).join(`
`),$=ue(f).map(v=>{let k=r?`
    // n % ${F} == 0 and ocq${v} < n4, so oc + ${F-1} < n (bias is always f32 \u2014 ADR 0006)
    let oc = ocq${v} * ${F}u;
    let biasv = vec4<f32>(bias[oc], bias[oc + 1u], bias[oc + 2u], bias[oc + 3u]);`:"",_=ue(e.regM).map(x=>{let A=`acc${x}_${v}`,S=i||u?"sv":A,T=r?`${S} + biasv`:s?`vec4<f16>(${S})`:S,N=i?`      let sv = ${A} + mask[${d(x)} * n4 + ocq${v}];
`:"",L=u?`      let sv = select(vec4<f32>(neg_inf), ${A}, in_band4(${d(x)}, ocq${v} * ${F}u));
`:"";return`    if (orow${x} < dims.m) {
${N}${L}      ${Tl(t,a,`${l}orow${x} * n4 + ocq${v}`,T)}
    }`}).join(`
`);return`  if (ocq${v} < n4) {${k}
${_}
  }`}).join(`
`);return`${p}${g}
${h}
${$}`}let m=(g,$)=>{let v=`acc${g}_${Math.floor($/F)}.${fa[$%F]}`,k=i||u?"sv":v,_=i?`      let sv = ${v} + mask[mbase + ocol${jt($)}];
`:"",x=u?`      let sv = select(neg_inf, ${v}, in_band(${d(g)}, ocol${jt($)}));
`:"";return`    if (ocol${jt($)} < dims.n) {
${_}${x}      ${t}[obase + ocol${jt($)}] = ${s?`f16(${k})`:k}${r?` + bias[ocol${jt($)}]`:""};
    }`},w=ue(e.regM).map(g=>`  if (orow${g} < dims.m) {
    let obase = ${l}orow${g} * dims.n;
${i?`    let mbase = ${d(g)} * dims.n;
`:""}${ue(e.regN).map($=>m(g,$)).join(`
`)}
  }`).join(`
`);return`${p}  let ocol = wid.x * ${re(e)}u + lid.x * ${e.regN}u;
${h}
${w}`},xb=(e,t)=>{let{regM:n}=e,o=kr(e),r=c=>`sb[kk * ${Ue(e)}u + lid.x${o===1?"":Pl(e)?jt(c*e.wgX):` * ${o}u${jt(c)}`}]`,s=ue(o).map(c=>`      let bv${c} = ${t==="f16"?`vec4<f32>(${r(c)})`:r(c)};`).join(`
`),a=c=>t==="f16"?`f32(sa[(lid.y * ${n}u + ${c}u) * ${pe}u + kk])`:Il(e)?`sa[kk * ${J(e)}u + lid.y * ${n}u + ${c}u]`:`sa[(lid.y * ${n}u + ${c}u) * ${pe}u + kk]`,i=ue(n).map(c=>ue(o).map(u=>`      acc${c}_${u} = acc${c}_${u} + ${a(c)} * bv${u};`).join(`
`)).join(`
`);return`${s}
${i}`},jo=(e,t,n,o,r,s,a,i="",c=yr(e),u="f32",l="dims.k")=>{let d=J(e),p=Ue(e);return`${t}${u==="f16"?`
enable f16;`:""}
struct Dims {
  m: u32,
  n: u32,
  k: u32,
${i}}
@group(0) @binding(0) var<uniform> dims: Dims;
${n}
${o}
// Shared A tile (${d} rows \xD7 K ${pe}, scalar storage) and
// shared B tile (K ${pe} \xD7 ${p} column quads, column direction grouped into vec4)${u==="f16"?`. The f16 variant halves the shared bytes
// (${Ol(e,"f32")} B \u2192 ${Ol(e,"f16")} B / WG) \u2014 the expected gain rests entirely on this one mechanism`:""}
var<workgroup> sa: array<${Oh(u)}, ${d*pe}>;
var<workgroup> sb: array<${Ph(u)}, ${pe*p}>;

@compute @workgroup_size(${e.wgX}, ${e.wgY})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let tid = lid.y * ${e.wgX}u + lid.x;
${r}
  // The loop condition is uniform (dims is a uniform buffer) \u2014 needed for the inner workgroupBarrier
  // to meet WGSL's uniformity requirement
  let tiles = (${l} + ${pe-1}u) / ${pe}u;
${c}
  for (var t = 0u; t < tiles; t = t + 1u) {
${s}
    workgroupBarrier();
    // ${e.regM+kr(e)} shared loads (${kr(e)} vec4 of B + ${e.regM} scalars of A) give ${e.regM*e.regN} MACs.
    // The reduction is sequential in ascending k, and the addition order per output element matches
    // the 16\xD716 kernel with 1 output per thread exactly.${u==="f16"?`
    // MUST: widening to f32 happens **once at register load** (${e.regM+kr(e)} times / ${e.regM*e.regN} MACs). Writing
    // f32(av * bv) per MAC would raise the conversions to ${e.regM*e.regN} and also drop the product to f16 precision (rounding 2 of the ADR 0028 sequence).
    // Widening f16 \u2192 f32 is exact, so the values do not differ by a single bit from
    // "the f32 variant with inputs rounded to f16".`:""}
${Pl(e)?ue(pe).map(f=>`    {
      let kk = ${f}u;
${xb(e,u)}
    }`).join(`
`):`    for (var kk = 0u; kk < ${pe}u; kk = kk + 1u) {
${xb(e,u)}
    }`}
    workgroupBarrier();
  }
${a}
}
`},ba=`  row_offset: u32,
  rows_full: u32,
`,Ib=`  kv_repeat: u32,
`,A5=`  band: u32,
  neg_inf: u32,
`,E5=e=>e?`
// The band (attrs.band): the four columns col..col+3 of a quad against one query row
fn in_band4(row: u32, col: u32) -> vec4<bool> {
  let cols = vec4<u32>(col) + vec4<u32>(0u, 1u, 2u, 3u);
  let rows = vec4<u32>(row);
  let band = vec4<u32>(dims.band);
  return (rows + band >= cols) & (cols + band >= rows);
}
`:`
// The band (attrs.band): column col is visible to query row row iff |row - col| <= band
fn in_band(row: u32, col: u32) -> bool {
  return row + dims.band >= col && col + dims.band >= row;
}
`,Sb=(e,t,n,o)=>{let r=n?"vec4<f32>":"f32";return jo(e,`// karume ${t} (${t==="bmm"?"a[b,m,k] \xB7 b[b,k,n]":"a[m,k] \xB7 b[k,n]"}, f32${o===void 0?"":`, row window ${o}`}, ${Jn(e)}${n?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> a: array<${r}>;
@group(0) @binding(2) var<storage, read> b: array<${r}>;
@group(0) @binding(3) var<storage, read_write> c: array<${r}>;`,"",`${Nl(n)}${t==="bmm"?Nh(t,n,o):""}${wa(e,t,n)}
${Ih(e,n)}`,`${$a(e,"a",n)}
${Pb(e,"b",t,n)}`,_s(e,"c",t,n,!1),o===void 0?"":ba)},T5=(e,t,n="f32",o="f32",r=!1,s=!1,a=!1,i=!1)=>{let c=n==="f16";if(ks("attention_qk",o,t,c),r&&i)throw new y("attention_qk: the band and the additive mask are never set together (one mechanism per node)");let u=t?"vec4<f32>":"f32";return jo(e,`// karume attention_qk (S[b,m,n] = (q\xB7scale)[b,m,d] \xB7 (k\xB7scale)[b,n,d]\u1D40${r?" + mask[m,n]":""}${i?", \u2212inf where |m \u2212 n| > band":""}, f32${c?", f16 tile compute, S also f16":""}${Er(o)}${s?", GQA (k is mapped to the kv-head by integer division)":""}${a?", row window a":""}, ${Jn(e)}${t?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> q: array<${u}>;
@group(0) @binding(2) var<storage, read> k: array<${u}>;
@group(0) @binding(3) var<storage, read_write> s: array<${Tr(o,t?Ph(n):Oh(n))}>;${r?`
// Additive mask [1,1,M,N] (broadcast to every batch of B\xB7H \u2014 no batch base in the index)
@group(0) @binding(${Rh}) var<storage, read> mask: array<${u}>;`:""}`,`${Al("s",o)}${i?E5(t):""}`,`${Nl(t)}${Nh("attention_qk",t,a?"a":void 0,s)}${wa(e,"attention_qk",t)}
${x5(e)}`,`${$a(e,"q",t,l=>`${l} * dims.scale`,n)}
${S5(e,t,n)}`,_s(e,"s","attention_qk",t,!1,c,o,r,a,i),`  scale: f32,
${s?Ib:""}${a?ba:""}${i?A5:""}`,yr(e),n)},R5=(e,t,n="f32",o="f32",r=!1,s=!1)=>{let a=n==="f16";ks("attention_pv",o,t,a);let i=(c,u)=>`exp(${a?`f32(${c})`:c} - row_max${u}) * row_inv${u}`;return jo(e,`// karume attention_pv (O[b,m,d] = P[b,m,n] \xB7 v[b,n,d], P = exp(S \u2212 m)\xB7inv not materialised, f32${a?", f16 tile compute, S is f16":""}${Er(o)}${r?", GQA (v is mapped to the kv-head by integer division)":""}${s?", row window c":""}, ${Jn(e)}${t?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> s: array<${Tr(o,t?Ph(n):Oh(n))}>;
@group(0) @binding(2) var<storage, read> v: array<${t?"vec4<f32>":"f32"}>;
@group(0) @binding(3) var<storage, read> stats: array<f32>;
@group(0) @binding(4) var<storage, read_write> o: array<${t?"vec4<f32>":"f32"}>;`,Sl("s",o),`${Nl(t)}${Nh("attention_pv",t,s?"c":void 0,r)}${wa(e,"attention_pv",t)}
${Nb(e)}
${Ih(e,t)}`,`${$a(e,"s",t,i,n,o)}
${Pb(e,"v","attention_pv",t,n)}`,_s(e,"o","attention_pv",t,!1),`${r?Ib:""}${s?ba:""}`,yr(e),n)},O5=e=>`
// The 2 sources of K (the same split as score_slot / score_ins of \u2460). Row starts are already folded
// per column, so this is only the choice of binding
fn k_read(from_slot: bool, index: u32) -> f32 {
  if (from_slot) {
    return ${Ar("slot_k","index",e)};
  }
  return ins_k[index];
}
`,P5=e=>{let t=Io(e),n=Ue(e),o=ue(Ln(e)).map(s=>s===0?`  let wc0 = tid / ${tt}u;
  let wq = tid % ${tt}u;
  let wcol0 = wid.x * ${re(e)}u + wc0;
  let wsq0 = wc0 / ${F}u;
  let wsl0 = wc0 % ${F}u;
  let sb_base0 = (wq * ${F}u) * ${n}u + wsq0;`:`  let wc${s} = wc0 + ${s*t}u;
  let wcol${s} = wcol0 + ${s*t}u;
  let wsq${s} = wc${s} / ${F}u;
  let wsl${s} = wc${s} % ${F}u;
  let sb_base${s} = (wq * ${F}u) * ${n}u + wsq${s};`).join(`
`),r=ue(Ln(e)).map(s=>`  let kcol${s} = base_col + wcol${s};
  let kpast${s} = kcol${s} < past;
  var krow_base${s} = 0u;
  if (kpast${s}) {
    krow_base${s} = (kv_plane * dims.capacity + slot_row(kcol${s})) * dims.k;
  } else {
    krow_base${s} = (kv_plane * dims.chunk_rows + (kcol${s} - past)) * dims.k;
  }`).join(`
`);return`  // K tile assignment (${re(e)} columns (logical col) \xD7 ${tt} quads over ${rn(e)} threads in ${Ln(e)} rounds).
  // K is read as [row, D] as is and **placed transposed on the shared-memory side** (the same
  // structure as fused attention's k read)
${o}
  // K row start and source per column (invariant in the K tile loop, so folded once here). Same
  // expression as \u2460 \u2014 col < P from the slot (physical row via slot_row, the same expression for
  // read and write), the rest from ins at col \u2212 P
${r}`},N5=e=>{let t=ue(Ln(e)).map(n=>`    var wv${n} = vec4<f32>(0.0);
    if (wcol${n} < live) {
      if (wk0 < dims.k) {
        wv${n}.x = k_read(kpast${n}, krow_base${n} + wk0);
      }
      if (wk0 + 1u < dims.k) {
        wv${n}.y = k_read(kpast${n}, krow_base${n} + wk0 + 1u);
      }
      if (wk0 + 2u < dims.k) {
        wv${n}.z = k_read(kpast${n}, krow_base${n} + wk0 + 2u);
      }
      if (wk0 + 3u < dims.k) {
        wv${n}.w = k_read(kpast${n}, krow_base${n} + wk0 + 3u);
      }
    }
    // Half-scale contract (same as \u2460): scale is applied to **both** the q side and the k side
    wv${n} = wv${n} * dims.scale;
${Mh(e,"f32",n)}`).join(`
`);return`    let wk0 = t * ${pe}u + wq * ${F}u;
${t}`},I5=e=>{let t=ue(e.regM).map(r=>r===0?`  let orow0 = wid.y * ${J(e)}u + lid.y * ${e.regM}u;`:`  let orow${r} = orow0 + ${r}u;`).join(`
`),n=(r,s)=>{let a=`acc${r}_${Math.floor(s/F)}.${fa[s%F]}`;return`    if (ocol${jt(s)} < live) {
      s[obase + ocol${jt(s)}] = select(neg_inf, ${a}, in_window(base_col + ocol${jt(s)}, limit));
    }`},o=ue(e.regM).map(r=>`  if (orow${r} < rows_live) {
    let obase = cbase + orow${r} * dims.n;
    let limit = past + dims.row_offset + orow${r};
${ue(e.regN).map(s=>n(r,s)).join(`
`)}
  }`).join(`
`);return`  // Rows up to the **valid rows** (nobody reads S of pad rows \u2014 \u2462 writes 0 and returns).
  // Columns up to live (leaving the leftovers in [live, col_cap) untouched is correct, as in \u2460)
  let rows_live = effective_rows(lengths.query);
  let ocol = wid.x * ${re(e)}u + lid.x * ${e.regN}u;
${t}
${o}`},M5=(e,t,n,o,r)=>jo(e,`// karume attention_state_qk (states-shaped S materialisation, f32, shared K row tiles of the GEMM skeleton${t?", sliding window":""}${n?", GQA":""}${r?", bidirectional block":""}, ${Jn(e)})
${r?G2:Ct}`,`@group(0) @binding(1) var<storage, read> q: array<f32>;
@group(0) @binding(2) var<storage, read> ins_k: array<f32>;
@group(0) @binding(3) var<storage, read> slot_k: array<${Ft(o)}>;
@group(0) @binding(4) var<storage, read_write> s: array<f32>;
@group(0) @binding(5) var<uniform> lengths: Lengths;`,`
${z2(t,r)}${Gn("slot_k",o)}
${O5(o)}`,`  // The logical lengths are uniform (owned by the context), so workgroup-uniform \u2014 the premise for the
  // inner workgroupBarrier to meet WGSL's uniformity requirement
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let neg_inf = bitcast<f32>(dims.neg_inf);
  let z = wid.z;
  let kv_plane = ${kh(n)};
  // A (q) is read from row row_offset of the whole chunk [B\xB7H, M, D], and S is written
  // block-relative from row 0 (the same as \u2460's index (z \xB7 rows_block + local row) \xB7 col_cap + cl)
  let abase = (z * dims.chunk_rows + dims.row_offset) * dims.k;
  let cbase = z * dims.m * dims.n;
${wa(e,"attention_state_qk",!1)}
${P5(e)}`,`${$a(e,"q",!1,s=>`${s} * dims.scale`)}
${N5(e)}`,I5(e),U2),B5=e=>`
// The 2 sources of V (the same split as slot_v / ins_v of \u2462). The fill side builds the row start
// per K tile
fn v_read(from_slot: bool, index: u32) -> f32 {
  if (from_slot) {
    return ${Ar("slot_v","index",e)};
  }
  return ins_v[index];
}
`,C5=e=>ue(Pt(e)).map(t=>`    let brow${t} = t * ${pe}u + bk${t};
    var bv4_${t} = vec4<f32>(0.0);
    if (brow${t} < live) {
      // V row start of column col (same expression as \u2462). It changes per K tile, so it cannot be
      // folded into the prologue
      let vcol${t} = base_col + brow${t};
      let vpast${t} = vcol${t} < past;
      var vrow_base${t} = 0u;
      if (vpast${t}) {
        vrow_base${t} = (kv_plane * dims.capacity + slot_row(vcol${t})) * dims.n;
      } else {
        vrow_base${t} = (kv_plane * dims.chunk_rows + (vcol${t} - past)) * dims.n;
      }
      if (bcol < dims.n) {
        bv4_${t}.x = v_read(vpast${t}, vrow_base${t} + bcol);
      }
      if (bcol + 1u < dims.n) {
        bv4_${t}.y = v_read(vpast${t}, vrow_base${t} + bcol + 1u);
      }
      if (bcol + 2u < dims.n) {
        bv4_${t}.z = v_read(vpast${t}, vrow_base${t} + bcol + 2u);
      }
      if (bcol + 3u < dims.n) {
        bv4_${t}.w = v_read(vpast${t}, vrow_base${t} + bcol + 3u);
      }
    }
    sb[bk${t} * ${Ue(e)}u + bcq] = bv4_${t};`).join(`
`),L5=e=>{let t=ue(e.regM).map(r=>r===0?`  let orow0 = wid.y * ${J(e)}u + lid.y * ${e.regM}u;`:`  let orow${r} = orow0 + ${r}u;`).join(`
`),n=(r,s)=>{let a=`acc${r}_${Math.floor(s/F)}.${fa[s%F]}`;return`    if (ocol${jt(s)} < dims.n) {
      out[obase + ocol${jt(s)}] = select(0.0, ${a}, live_row${r});
    }`},o=ue(e.regM).map(r=>`  if (orow${r} < dims.m) {
    let obase = cbase + orow${r} * dims.n;
    let live_row${r} = orow${r} < rows_live;
${ue(e.regN).map(s=>n(r,s)).join(`
`)}
  }`).join(`
`);return`  // All rows of rows_block (full-write, as in \u2462). Pad rows get **exactly 0**, not acc
  let ocol = wid.x * ${re(e)}u + lid.x * ${e.regN}u;
${t}
${o}`},j5=(e,t,n,o)=>jo(e,`// karume attention_state_pv (states-shaped O = P @ V, P = exp(S \u2212 m)\xB7inv not materialised, f32, shared V row tiles of the GEMM skeleton${t?", sliding window":""}${n?", GQA":""}, ${Jn(e)})
${Ct}`,`@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read> ins_v: array<f32>;
@group(0) @binding(4) var<storage, read> slot_v: array<${Ft(o)}>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;
@group(0) @binding(6) var<uniform> lengths: Lengths;`,`
${q2(t)}${Gn("slot_v",o)}
${B5(o)}`,`  // The logical lengths are uniform (owned by the context), so workgroup-uniform \u2014 the premise for the
  // inner workgroupBarrier to meet WGSL's uniformity requirement
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let rows_live = effective_rows(lengths.query);
  let z = wid.z;
  let kv_plane = ${kh(n)};
  // A (S) and the row statistics are block-relative (the same as \u2462's (z \xB7 rows_block + local row) \xB7
  // col_cap), and O is written from row row_offset of the whole chunk [B\xB7H, M, D]
  let abase = z * dims.m * dims.k;
  let cbase = (z * dims.chunk_rows + dims.row_offset) * dims.n;
  let rbase = z * dims.m;
${wa(e,"attention_state_pv",!1)}
${Nb(e,"rows_live")}
${Ih(e,!1)}
  // The K loop goes up to the live columns. **A row tile with not a single valid row does not
  // iterate at all** (the counterpart of \u2462's pad rows not scanning live \u2014 work \u221D Q). It derives
  // from wid.y, so it is workgroup-uniform and does not break the uniformity requirement of the
  // inner workgroupBarrier
  let k_live = select(0u, live, wid.y * ${J(e)}u < rows_live);`,`${$a(e,"s",!1,(r,s)=>`exp(${r} - row_max${s}) * row_inv${s}`,"f32","f32",{rows:"rows_live",k:"live"})}
${C5(e)}`,L5(e),F2,yr(e),"f32","k_live"),G5=(e,t,n,o="f32",r)=>{if(o==="f16"&&t==="i2")throw new y("linear: i2 weight storage \xD7 f16 compute is not supported (i2 runs with f32 compute only)");if(o==="f16"&&t==="i8")throw new y("linear: i8 weight storage \xD7 f16 compute (w8a16) is not implemented \u2014 set linearCompute to 'f32' or 'a8', or keep the weights in f32 / f16 / bf16 storage");if(o==="f16"&&t==="i4")throw new y("linear: i4 weight storage \xD7 f16 compute (w4a16) is not implemented \u2014 set linearCompute to 'f32', or keep the weights in f32 / f16 / bf16 storage");if(t==="i4"!=(r!==void 0))throw new y(`linear: weightGroupShift must be passed together with i4 weight storage (weight=${t} / shift=${r})`);let s=n?"vec4<f32>":"f32";return jo(e,`// karume linear (x[m,k] \xB7 w\u1D40[k,n] + bias[n], f32${yt(t)}${o==="f16"?", f16 tile compute":""}, ${Jn(e)}${n?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> x: array<${s}>;
@group(0) @binding(2) var<storage, read> w: array<${an(t,n)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${s}>;`,cn("w",t,xt,n),`${Nl(n)}${wa(e,"linear",n)}
${_5(e,t)}`,`${$a(e,"x",n,void 0,o)}
${y5(e,"w",t,n,o,r)}`,_s(e,"out","linear",n,!0),"",yr(e),o)},D5=`  channels_in: u32,
  height_in: u32,
  width_in: u32,
  width_out: u32,
  kernel_h: u32,
  kernel_w: u32,
  stride_h: u32,
  stride_w: u32,
  padding_h: u32,
  padding_w: u32,
  dilation_h: u32,
  dilation_w: u32,
`,Bh=(e,t=!1)=>{let n=`  let bias0 = wid.y * ${J(e)}u + lid.y * ${e.regM}u;`,o=(s,a)=>`vec4<f32>(bias[${a?`min(bias0${jt(s)}, dims.m - 1u)`:`bias0${jt(s)}`}])`;if(!t)return`${n}
${yr(e,s=>o(s,!0))}`;let r=s=>Array.from({length:e.regM},(a,i)=>Array.from({length:kr(e)},(c,u)=>`    acc${i}_${u} = ${o(i,s)};`).join(`
`)).join(`
`);return`${n}
${yr(e)}
  if (wid.y < dims.m / ${J(e)}u) {
${r(!1)}
  } else {
${r(!0)}
  }`},W5=`
// Xcol[k][n] = x[b, ic, oy\xB7sh \u2212 ph + kh\xB7dh, ox\xB7sw \u2212 pw + kw\xB7dw] (0 out of range).
// xc = b\xB7Cin + ic (the batch is the dispatch's z axis, so the caller adds it)
fn xcol(xc: u32, ky: i32, kx: i32, n: u32) -> f32 {
  let iy = i32((n / dims.width_out) * dims.stride_h) + ky;
  let ix = i32((n % dims.width_out) * dims.stride_w) + kx;
  if (iy < 0 || u32(iy) >= dims.height_in || ix < 0 || u32(ix) >= dims.width_in) {
    return 0.0;
  }
  return x[(xc * dims.height_in + u32(iy)) * dims.width_in + u32(ix)];
}
`,z5=`
// One element of the input row whose first element is x[rb] (0 out of range)
fn xcol_row(rb: u32, ix: i32) -> f32 {
  if (ix < 0 || u32(ix) >= dims.width_in) {
    return 0.0;
  }
  return x[rb + u32(ix)];
}
// The quad shares the output row (the v4 condition): one row check, then one check per column.
// xc = b\xB7Cin + ic (the batch is the dispatch's z axis, so the caller adds it)
fn xcol4(xc: u32, iy: i32, ix0: i32) -> vec4<f32> {
  if (iy < 0 || u32(iy) >= dims.height_in) {
    return vec4<f32>(0.0);
  }
  let rb = (xc * dims.height_in + u32(iy)) * dims.width_in;
  let e0 = xcol_row(rb, ix0);
  let e1 = xcol_row(rb, ix0 + 1);
  let e2 = xcol_row(rb, ix0 + 2);
  let e3 = xcol_row(rb, ix0 + 3);
  return vec4<f32>(e0, e1, e2, e3);
}
`,Ch=(e,t)=>{let n=Io(e),o=ue(vr(e)).map(r=>r===0?`  let arow0 = wid.y * ${J(e)}u + ar;${Lt(t,"min(arow0, dims.m - 1u)","  ",ha(0))}
  let arow_base0 = arow0 * dims.k;
  let sa_base0 = ${Rb(e)};`:`  let arow${r} = arow0 + ${r*n}u;${Lt(t,`min(arow${r}, dims.m - 1u)`,"  ",ha(r))}
  let arow_base${r} = arow_base0 + ${r*n}u * dims.k;
  let sa_base${r} = sa_base0 + ${Ob(e,r*n)}u;`).join(`
`);return`  // A tile assignment (${J(e)} rows \xD7 ${tt} quads over ${rn(e)} threads in ${vr(e)} rounds)
  let ar = tid / ${tt}u;
  let aq = tid % ${tt}u;
${o}`},Lh=(e,t,n,o,r)=>{let s=c=>n==="i4"?`
      let ags${c} = wscale[arow${c} * (dims.k >> ${r}u) + (ak0 >> ${r}u)];`:"",a=c=>n==="i4"?`ags${c}`:ha(c),i=ue(vr(e)).map(c=>`    var av${c} = vec4<f32>(0.0);
${o?`    if (arow${c} < dims.m && ak0 < dims.k) {${s(c)}
      av${c} = ${Eh(t,n,`arow_base${c} + ak0`,a(c))};
    }`:`    if (arow${c} < dims.m) {
      let abase = arow_base${c} + ak0;${s(c)}
      if (ak0 < dims.k) {
        av${c}.x = ${pt(t,n,"abase",a(c))};
      }
      if (ak0 + 1u < dims.k) {
        av${c}.y = ${pt(t,n,"abase + 1u",a(c))};
      }
      if (ak0 + 2u < dims.k) {
        av${c}.z = ${pt(t,n,"abase + 2u",a(c))};
      }
      if (ak0 + 3u < dims.k) {
        av${c}.w = ${pt(t,n,"abase + 3u",a(c))};
      }
    }`}
    sa[sa_base${c}] = av${c}.x;
    sa[sa_base${c} + ${pa(e,1)}u] = av${c}.y;
    sa[sa_base${c} + ${pa(e,2)}u] = av${c}.z;
    sa[sa_base${c} + ${pa(e,3)}u] = av${c}.w;`).join(`
`);return`    // Fill out-of-range entries with 0. They do not contribute to the inner product, so a K
    // remainder gives the same result
    let ak0 = t * ${pe}u + aq * ${F}u;
${i}`},q5=(e,t)=>{let n=ms(e),o=Ue(e),r=ue(Pt(e)).slice(1).map(s=>`
  let bk${s} = bk0 + ${s*n}u;`).join("");return`  // The batch is uniform per workgroup
  // (one z index = the output plane [Cout, Hout\xB7Wout] of one batch)
  let xbase = wid.z * dims.channels_in;
  let cbase = wid.z * dims.m * ${t?"n4":"dims.n"};
  // B tile assignment (K ${pe} rows \xD7 ${o} column quads over ${rn(e)} threads in ${Pt(e)} rounds)
  let bk0 = tid / ${o}u;
  let bcq = tid % ${o}u;
  ${t?`let bc4 = wid.x * ${o}u + bcq;`:`let bcol = wid.x * ${re(e)}u + bcq * ${F}u;`}${r}
  // Invariant in the K tile loop (the step for splitting flat k into (ic, kh, kw))
  let khw = dims.kernel_h * dims.kernel_w;${ma(e,t)?`
  // The quad's column origin, invariant in the K tile loop
  let n0q = bc4 * ${F}u;
  let oy_q = i32((n0q / dims.width_out) * dims.stride_h);
  let ox_q = i32((n0q % dims.width_out) * dims.stride_w);
  // One K tile advances flat k by ${pe}: the step as mixed-radix digits (ic, kh, kw)
  let step_ic = ${pe}u / khw;
  let step_r = ${pe}u % khw;
  let step_kh = step_r / dims.kernel_w;
  let step_kw = step_r % dims.kernel_w;
  // Each slot's (ic, kh, kw) at K tile 0 \u2014 the divisions the original form does every tile
${ue(Pt(e)).map(s=>`  var c_ic${s} = bk${s} / khw;
  var c_kh${s} = (bk${s} % khw) / dims.kernel_w;
  var c_kw${s} = (bk${s} % khw) % dims.kernel_w;`).join(`
`)}`:""}`},Th=(e,t=!1)=>t?`      let ic = c_ic${e};
      let ky = i32(c_kh${e} * dims.dilation_h) - i32(dims.padding_h);
      let kx = i32(c_kw${e} * dims.dilation_w) - i32(dims.padding_w);`:`      let ic = brow${e} / khw;
      let kr = brow${e} % khw;
      let ky = i32((kr / dims.kernel_w) * dims.dilation_h) - i32(dims.padding_h);
      let kx = i32((kr % dims.kernel_w) * dims.dilation_w) - i32(dims.padding_w);`,U5=e=>`    c_kw${e} = c_kw${e} + step_kw;
    if (c_kw${e} >= dims.kernel_w) { c_kw${e} = c_kw${e} - dims.kernel_w; c_kh${e} = c_kh${e} + 1u; }
    c_kh${e} = c_kh${e} + step_kh;
    if (c_kh${e} >= dims.kernel_h) { c_kh${e} = c_kh${e} - dims.kernel_h; c_ic${e} = c_ic${e} + 1u; }
    c_ic${e} = c_ic${e} + step_ic;`,F5=(e,t)=>ue(Pt(e)).map(n=>`    let brow${n} = t * ${pe}u + bk${n};
    var bv4_${n} = vec4<f32>(0.0);
${ma(e,t)?`    if (brow${n} < dims.k && bc4 < n4) {
${Th(n,!0)}
      let xc = xbase + ic;
      // The 4 columns of the quad are contiguous ox in the same output row (the v4 condition), so x
      // can be read contiguously too
      let iy = oy_q + ky;
      let ix0 = ox_q + kx;
      if (iy >= 0 && u32(iy) < dims.height_in && ix0 >= 0 && u32(ix0) + 3u < dims.width_in) {
        let base = (xc * dims.height_in + u32(iy)) * dims.width_in + u32(ix0);
        bv4_${n} = vec4<f32>(x[base], x[base + 1u], x[base + 2u], x[base + 3u]);
      } else {
        // Only image edges and the padding area come here (0 out of range \u2014 the MUST of xcol)
        bv4_${n} = xcol4(xc, iy, ix0);
      }
    }`:t?`    if (brow${n} < dims.k && bc4 < n4) {
${Th(n)}
      let xc = xbase + ic;
      // The 4 columns of the quad are contiguous ox in the same output row (the v4 condition), so x
      // can be read contiguously too
      let n0 = bc4 * ${F}u;
      let iy = i32((n0 / dims.width_out) * dims.stride_h) + ky;
      let ix0 = i32((n0 % dims.width_out) * dims.stride_w) + kx;
      if (iy >= 0 && u32(iy) < dims.height_in && ix0 >= 0 && u32(ix0) + 3u < dims.width_in) {
        let base = (xc * dims.height_in + u32(iy)) * dims.width_in + u32(ix0);
        bv4_${n} = vec4<f32>(x[base], x[base + 1u], x[base + 2u], x[base + 3u]);
      } else {
        // Only image edges and the padding area come here (0 out of range \u2014 the MUST of xcol)
        bv4_${n} = vec4<f32>(
          xcol(xc, ky, kx, n0),
          xcol(xc, ky, kx, n0 + 1u),
          xcol(xc, ky, kx, n0 + 2u),
          xcol(xc, ky, kx, n0 + 3u),
        );
      }
    }`:`    if (brow${n} < dims.k) {
${Th(n)}
      let xc = xbase + ic;
      if (bcol < dims.n) {
        bv4_${n}.x = xcol(xc, ky, kx, bcol);
      }
      if (bcol + 1u < dims.n) {
        bv4_${n}.y = xcol(xc, ky, kx, bcol + 1u);
      }
      if (bcol + 2u < dims.n) {
        bv4_${n}.z = xcol(xc, ky, kx, bcol + 2u);
      }
      if (bcol + 3u < dims.n) {
        bv4_${n}.w = xcol(xc, ky, kx, bcol + 3u);
      }
    }`}
    sb[bk${n} * ${Ue(e)}u + bcq] = bv4_${n};${ma(e,t)?`
${U5(n)}`:""}`).join(`
`),K5=(e,t,n)=>jo(e,`// karume conv2d (x[B,Cin,H,W] * W[Cout,Cin,Kh,Kw] + b[Cout], f32${yt(t)}, implicit GEMM ${Jn(e)}${n?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(t,n)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${n?"vec4<f32>":"f32"}>;`,`${cn("w",t,xt,n)}${ma(e,n)?z5:W5}`,`${n?`  let n4 = dims.n / ${F}u;
`:""}${Ch(e,t)}
${q5(e,n)}`,`${Lh(e,"w",t,n)}
${F5(e,n)}`,_s(e,"out","conv2d",n,!1),D5,Bh(e)),V5=`  channels_in: u32,
  length_in: u32,
  kernel: u32,
  stride: u32,
  padding: u32,
  dilation: u32,
`,H5=`
// Xcol[k][n] = x[b, ic, n\xB7stride \u2212 padding + k\xB7dilation] (0 out of range).
// kt = k\xB7dilation \u2212 padding is invariant within the K tile, so the caller folds it and passes it in.
// xc = b\xB7Cin + ic (the batch is the dispatch's z axis, so the caller adds it)
fn xcol(xc: u32, kt: i32, n: u32) -> f32 {
  let ix = i32(n * dims.stride) + kt;
  if (ix < 0 || u32(ix) >= dims.length_in) {
    return 0.0;
  }
  return x[xc * dims.length_in + u32(ix)];
}
`,X5=(e,t)=>{let n=ms(e),o=Ue(e),r=ue(Pt(e)).slice(1).map(s=>`
  let bk${s} = bk0 + ${s*n}u;`).join("");return`  // The batch is uniform per workgroup (one z index = the output plane [Cout, Lout] of one batch)
  let xbase = wid.z * dims.channels_in;
  let cbase = wid.z * dims.m * ${t?"n4":"dims.n"};
  // B tile assignment (K ${pe} rows \xD7 ${o} column quads over ${rn(e)} threads in ${Pt(e)} rounds)
  let bk0 = tid / ${o}u;
  let bcq = tid % ${o}u;
  ${t?`let bc4 = wid.x * ${o}u + bcq;`:`let bcol = wid.x * ${re(e)}u + bcq * ${F}u;`}${r}`},Ab=e=>`      let ic = brow${e} / dims.kernel;
      let kt = i32((brow${e} % dims.kernel) * dims.dilation) - i32(dims.padding);`,Y5=(e,t)=>ue(Pt(e)).map(n=>`    let brow${n} = t * ${pe}u + bk${n};
    var bv4_${n} = vec4<f32>(0.0);
${t?`    if (brow${n} < dims.k && bc4 < n4) {
${Ab(n)}
      let xc = xbase + ic;
      // The 4 columns of the quad are contiguous ox (the v4 condition stride == 1), so x can be
      // read contiguously too
      let n0 = bc4 * ${F}u;
      let ix0 = i32(n0 * dims.stride) + kt;
      if (ix0 >= 0 && u32(ix0) + 3u < dims.length_in) {
        let base = xc * dims.length_in + u32(ix0);
        bv4_${n} = vec4<f32>(x[base], x[base + 1u], x[base + 2u], x[base + 3u]);
      } else {
        // Only sequence edges and the padding area come here (0 out of range \u2014 the MUST of xcol)
        bv4_${n} = vec4<f32>(
          xcol(xc, kt, n0),
          xcol(xc, kt, n0 + 1u),
          xcol(xc, kt, n0 + 2u),
          xcol(xc, kt, n0 + 3u),
        );
      }
    }`:`    if (brow${n} < dims.k) {
${Ab(n)}
      let xc = xbase + ic;
      if (bcol < dims.n) {
        bv4_${n}.x = xcol(xc, kt, bcol);
      }
      if (bcol + 1u < dims.n) {
        bv4_${n}.y = xcol(xc, kt, bcol + 1u);
      }
      if (bcol + 2u < dims.n) {
        bv4_${n}.z = xcol(xc, kt, bcol + 2u);
      }
      if (bcol + 3u < dims.n) {
        bv4_${n}.w = xcol(xc, kt, bcol + 3u);
      }
    }`}
    sb[bk${n} * ${Ue(e)}u + bcq] = bv4_${n};`).join(`
`),Q5=(e,t,n,o)=>jo(e,`// karume conv1d (x[B,Cin,L] * W[Cout,Cin,K] + b[Cout], f32${yt(t)}, implicit GEMM ${Jn(e)}${n?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(t,n)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${n?"vec4<f32>":"f32"}>;`,`${cn("w",t,xt,n)}${H5}`,`${n?`  let n4 = dims.n / ${F}u;
`:""}${Ch(e,t)}
${X5(e,n)}`,`${Lh(e,"w",t,n,o)}
${Y5(e,n)}`,_s(e,"out","conv1d",n,!1),V5,Bh(e,t==="f32"&&n&&J(e)===64)),jh=`  channels_in: u32,
  time_in: u32,
  height_in: u32,
  width_in: u32,
  height_out: u32,
  width_out: u32,
  kernel_t: u32,
  kernel_h: u32,
  kernel_w: u32,
  stride_t: u32,
  stride_h: u32,
  stride_w: u32,
  padding_t: u32,
  padding_h: u32,
  padding_w: u32,
  dilation_t: u32,
  dilation_h: u32,
  dilation_w: u32,
`,Z5=`
// Xcol[k][n] = x[ic, ot\xB7st \u2212 pt + kt\xB7dt, oy\xB7sh \u2212 ph + kh\xB7dh, ox\xB7sw \u2212 pw + kw\xB7dw] (0 out of range).
// n = (ot\xB7Hout + oy)\xB7Wout + ox. Unbatched, so there is no batch base
fn xcol(ic: u32, kt: i32, ky: i32, kx: i32, n: u32) -> f32 {
  let plane = dims.height_out * dims.width_out;
  let pixel = n % plane;
  let it = i32((n / plane) * dims.stride_t) + kt;
  let iy = i32((pixel / dims.width_out) * dims.stride_h) + ky;
  let ix = i32((pixel % dims.width_out) * dims.stride_w) + kx;
  if (it < 0 || u32(it) >= dims.time_in || iy < 0 || u32(iy) >= dims.height_in ||
      ix < 0 || u32(ix) >= dims.width_in) {
    return 0.0;
  }
  return x[((ic * dims.time_in + u32(it)) * dims.height_in + u32(iy)) * dims.width_in + u32(ix)];
}
`,J5=(e,t)=>{let n=ms(e),o=Ue(e),r=ue(Pt(e)).slice(1).map(s=>`
  let bk${s} = bk0 + ${s*n}u;`).join("");return`  // B tile assignment (K ${pe} rows \xD7 ${o} column quads over ${rn(e)} threads in ${Pt(e)} rounds)
  let bk0 = tid / ${o}u;
  let bcq = tid % ${o}u;
  ${t?`let bc4 = wid.x * ${o}u + bcq;`:`let bcol = wid.x * ${re(e)}u + bcq * ${F}u;`}${r}
  // Invariant in the K tile loop (the step for splitting flat k into (ic, kt, kh, kw)${t?" and the step for splitting the first n of a quad into (ot, pixel)":""})
  let khw = dims.kernel_h * dims.kernel_w;
  let kthw = dims.kernel_t * khw;${t?`
  let hw_out = dims.height_out * dims.width_out;`:""}`},Eb=e=>`      let ic = brow${e} / kthw;
      let kr = brow${e} % kthw;
      let kt = i32((kr / khw) * dims.dilation_t) - i32(dims.padding_t);
      let ks = kr % khw;
      let ky = i32((ks / dims.kernel_w) * dims.dilation_h) - i32(dims.padding_h);
      let kx = i32((ks % dims.kernel_w) * dims.dilation_w) - i32(dims.padding_w);`,eT=(e,t)=>ue(Pt(e)).map(n=>`    let brow${n} = t * ${pe}u + bk${n};
    var bv4_${n} = vec4<f32>(0.0);
${t?`    if (brow${n} < dims.k && bc4 < n4) {
${Eb(n)}
      // The 4 columns of the quad are contiguous ox in the same frame and output row (the v4
      // condition), so x can be read contiguously too
      let n0 = bc4 * ${F}u;
      let pixel0 = n0 % hw_out;
      let it = i32((n0 / hw_out) * dims.stride_t) + kt;
      let iy = i32((pixel0 / dims.width_out) * dims.stride_h) + ky;
      let ix0 = i32((pixel0 % dims.width_out) * dims.stride_w) + kx;
      if (it >= 0 && u32(it) < dims.time_in && iy >= 0 && u32(iy) < dims.height_in &&
          ix0 >= 0 && u32(ix0) + 3u < dims.width_in) {
        let base = ((ic * dims.time_in + u32(it)) * dims.height_in + u32(iy)) * dims.width_in +
          u32(ix0);
        bv4_${n} = vec4<f32>(x[base], x[base + 1u], x[base + 2u], x[base + 3u]);
      } else {
        // Only time edges, image edges and the padding area come here (0 out of range \u2014 the MUST of
        // xcol)
        bv4_${n} = vec4<f32>(
          xcol(ic, kt, ky, kx, n0),
          xcol(ic, kt, ky, kx, n0 + 1u),
          xcol(ic, kt, ky, kx, n0 + 2u),
          xcol(ic, kt, ky, kx, n0 + 3u),
        );
      }
    }`:`    if (brow${n} < dims.k) {
${Eb(n)}
      if (bcol < dims.n) {
        bv4_${n}.x = xcol(ic, kt, ky, kx, bcol);
      }
      if (bcol + 1u < dims.n) {
        bv4_${n}.y = xcol(ic, kt, ky, kx, bcol + 1u);
      }
      if (bcol + 2u < dims.n) {
        bv4_${n}.z = xcol(ic, kt, ky, kx, bcol + 2u);
      }
      if (bcol + 3u < dims.n) {
        bv4_${n}.w = xcol(ic, kt, ky, kx, bcol + 3u);
      }
    }`}
    sb[bk${n} * ${Ue(e)}u + bcq] = bv4_${n};`).join(`
`),tT=(e,t,n)=>jo(e,`// karume conv3d (x[Cin,T,H,W] * W[Cout,Cin,Kt,Kh,Kw] + b[Cout], f32${yt(t)}, implicit GEMM ${Jn(e)}${n?" + vec4":""})`,`@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(t,n)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${n?"vec4<f32>":"f32"}>;`,`${cn("w",t,xt,n)}${Z5}`,`${n?`  let n4 = dims.n / ${F}u;
`:""}${Ch(e,t)}
${J5(e,n)}`,`${Lh(e,"w",t,n)}
${eT(e,n)}`,_s(e,"out","conv3d",n,!1),jh,Bh(e)),nT=e=>{switch(e.op){case"conv1d":case"conv3d":return Vt(e.mTile);case"conv2d":return e.geometry??Vt(e.mTile);case"attention_qk":case"attention_pv":return e.geometry??_r();case"attention_state_qk":case"attention_state_pv":return jn(e.rows);default:return e.geometry??Tb(e.rows)}},oT=new Set(["linear","matmul","bmm","conv2d"]),An=(e,t,n="f32")=>oT.has(e)&&t&&n==="f32",ma=(e,t)=>t&&e.decode==="counter",rT=(e,t)=>{if(e.form===void 0)return e;let n="v4"in t&&t.v4,o="compute"in t?t.compute:void 0;if(An(t.op,n,o))return e;let{form:r,...s}=e;return s},ft=e=>{let t=nT(e);xi(t,e.op);let n=rT(t,e);if(n.decode!==void 0&&e.op!=="conv2d")throw new y(`${e.op}: the geometry's decode field is conv2d's alone`);switch(e.op){case"linear":return G5(n,e.weight,e.v4,e.compute,e.weightGroupShift);case"conv1d":if(e.weight==="i2")throw new y("conv1d: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e.weight==="i4"!=(e.weightGroupShift!==void 0))throw new y(`conv1d igemm: weightGroupShift must be passed together with i4 weight storage (weight=${e.weight} / shift=${e.weightGroupShift})`);return Q5(n,e.weight,e.v4,e.weightGroupShift);case"conv2d":if(e.weight==="i2")throw new y("conv2d: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e.weight==="i4"||e.weightGroupShift!==void 0)throw new y("conv2d: i4 weight storage is not implemented \u2014 the only i4 execution paths are linear / embedding / conv1d(groups==1)");return K5(n,e.weight,e.v4);case"conv3d":if(e.weight==="i2")throw new y("conv3d: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e.weight==="i4"||e.weightGroupShift!==void 0)throw new y("conv3d: i4 weight storage is not implemented \u2014 the only i4 execution paths are linear / embedding / conv1d(groups==1)");return tT(n,e.weight,e.v4);case"attention_qk":return T5(n,e.v4,e.compute,e.score,e.mask,e.gqa,e.rowWindow,e.band);case"attention_state_qk":return M5(n,e.sliding,e.gqa,e.storage,e.bidirectional===!0);case"attention_state_pv":return j5(n,e.sliding,e.gqa,e.storage);case"attention_pv":return R5(n,e.v4,e.compute,e.score,e.gqa,e.rowWindow);case"bmm":return Sb(n,e.op,e.v4,e.rowWindow);default:return Sb(n,e.op,e.v4)}},Mb=(e,t,n,o="f32",r=!1)=>{if(yn("attention_state_qk (tiled)",e,o),r&&!e)throw new Error("attention_state_qk (tiled): a bidirectional block needs a sliding slot");return ft({op:"attention_state_qk",sliding:e,gqa:t,rows:n,storage:o,bidirectional:r})},Bb=(e,t,n,o="f32")=>(yn("attention_state_pv (tiled)",e,o),ft({op:"attention_state_pv",sliding:e,gqa:t,rows:n,storage:o}));var C=4,me=e=>e.regM*e.wgY,de=e=>e.regN*e.wgX,En=e=>e.wgX*e.wgY,be=e=>e.tileK/C,ct=e=>En(e)/be(e),Ht=e=>me(e)/ct(e),Xt=e=>de(e)/ct(e),Cb=4,Lb=e=>dt(be(e)*me(e)*Cb)+dt(be(e)*de(e)*Cb),so=(e,t)=>{let{regM:n,regN:o,wgX:r,wgY:s,tileK:a}=e;for(let[d,p]of[["regM",n],["regN",o],["wgX",r],["wgY",s],["tileK",a]])if(!Number.isSafeInteger(p)||p<1)throw new y(`${t}: geometry ${d} must be a positive integer (${p})`);if(o%C!==0)throw new y(`${t}: regN must be a multiple of ${C} (acc is bundled as vec4, ${o})`);if(a%C!==0)throw new y(`${t}: tileK must be a multiple of ${C} (four i8 packed per word, ${a})`);let i=En(e),c=be(e);if(i%c!==0)throw new y(`${t}: thread count ${i} is not divisible by the K pack count ${c} (the fill assignment cannot be built)`);let u=ct(e);if(me(e)%u!==0||de(e)%u!==0)throw new y(`${t}: tile edges ${me(e)}x${de(e)} are not divisible by the fill stride ${u}`);let l=e.skeleton;if(l!==void 0){if(l!=="vec4")throw new y(`${t}: geometry skeleton must be "vec4" or absent (${JSON.stringify(l)})`);if(c%C!==0)throw new y(`${t}: the vec4 skeleton needs tileK to be a multiple of ${C*C} (${a})`);if(i%(c/C)!==0)throw new y(`${t}: thread count ${i} is not divisible by the K quad count ${c/C} (the vec4 fill assignment cannot be built)`)}},jb=(e,t,n)=>{if(t%e.tileK!==0)throw new y(`${n}: group_size ${t} is not a multiple of the K tile ${e.tileK} (a K tile that crosses a group boundary mixes scales)`)},ys=(e,t)=>`tile${me(e)}x${de(e)}r${e.regM}x${e.regN}w${e.wgX}x${e.wgY}k${e.tileK}${e.skeleton===void 0?"":"s"}${t?"v4":""}`,sT={regM:8,regN:8,wgX:8,wgY:16,tileK:16},aT={regM:8,regN:8,wgX:16,wgY:8,tileK:16},Gt=e=>e==="attention_pv"?aT:sT,xs=e=>{let t=e.regN/C;return Array.from({length:e.regM},(n,o)=>Array.from({length:t},(r,s)=>`  var acc${o}_${s} = vec4<i32>(0);`).join(`
`)).join(`
`)},Or=e=>{let{regM:t,regN:n}=e,o=n/C,r=be(e),s=c=>c===0?"":` + ${c}u`,a=Array.from({length:n},(c,u)=>`      let b${u} = sb[bcol${s(u)}];`).join(`
`),i=Array.from({length:t},(c,u)=>{let l=Array.from({length:o},(d,p)=>{let f=Array.from({length:C},(h,m)=>`idot(a${u}, b${p*C+m})`).join(", ");return`      acc${u}_${p} = acc${u}_${p} + vec4<i32>(${f});`}).join(`
`);return`      let a${u} = sa[arow_at${s(u)}];
${l}`}).join(`
`);return e.skeleton==="vec4"?Array.from({length:r},(c,u)=>`    {
      let bcol = ${u*de(e)}u + lid.x * ${n}u;
${a}
      let arow_at = ${u*me(e)}u + lid.y * ${t}u;
${i}
    }`).join(`
`):`    // ${n+t} shared loads (${n} words of B + ${t} words of A) give ${t*n} integer inner products = ${t*n*C} MACs.
    // The reduction is exact i32 addition, so it **does not depend on order** (unlike the f32
    // skeleton, the addition order is not part of the numeric contract)
    for (var p = 0u; p < ${r}u; p = p + 1u) {
      let bcol = p * ${de(e)}u + lid.x * ${n}u;
${a}
      let arow_at = p * ${me(e)}u + lid.y * ${t}u;
${i}
    }`},Ss=e=>`tile ${me(e)}x${de(e)} / ${e.regM}x${e.regN} per thread / wg ${e.wgX}x${e.wgY} / K ${e.tileK}${e.skeleton===void 0?"":" / vec4 skeleton"}`,Oi=e=>be(e)/C,Pi=e=>En(e)/Oi(e),Ml=(e,t)=>Math.ceil(t/Pi(e)),Ni=(e,t)=>Array.from({length:Ml(e,t)},(n,o)=>o*Pi(e)),Gb=(e,t,n)=>(n+1)*Pi(e)>t,iT=["x","y","z","w"],Gh=(e,t,n)=>{let o=Oi(e);return`  let ${n.quad} = tid % ${o}u;
  let ${n.row} = tid / ${o}u;
  let ${n.at} = ${n.quad} * ${C*t}u + ${n.row};`},Dh=(e,t,n,o,r)=>{let s=n*Pi(e),a=c=>c===0?"":` + ${c}u`,i=iT.map((c,u)=>`${r}${o.tile}[${o.at}${a(s+u*t)}] = ${o.value}.${c};`).join(`
`);return Gb(e,t,n)?`${r}if (${o.row} + ${s}u < ${t}u) {
${i.replace(/^/gm,"  ")}
${r}}`:i},Wh=(e,t,n,o)=>Gb(e,t,n)?` && ${o} + ${n*Pi(e)}u < ${t}u`:"";var Db={id:"apple-metal-3",match:{vendor:"apple",architecture:"metal-3",description:"Apple M2"},gemmRows:[{maxRows:16,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:32,geometry:{regM:2,regN:4,wgX:8,wgY:16}},{maxRows:64,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:128,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:256,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:512,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:4,wgX:8,wgY:16}}],attention:{qk:{regM:8,regN:4,wgX:8,wgY:16},pv:{regM:4,regN:8,wgX:8,wgY:16}},conv2d:{rows64:{regM:8,regN:4,wgX:16,wgY:16},rows32:{regM:8,regN:4,wgX:16,wgY:16}},i8a8:{linear:[{maxRows:256,geometry:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}},{maxRows:512,geometry:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:4,regN:8,wgX:8,wgY:16,tileK:16}}],attentionQk:{regM:4,regN:8,wgX:8,wgY:8,tileK:16},attentionPv:{regM:4,regN:8,wgX:16,wgY:4,tileK:16},conv3d:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}},linearGemv:{sequential:{variant:{cols:32,unroll:4},shapes:[{storage:"bf16",n:8960,k:1536,variant:{cols:128,unroll:16}},{storage:"bf16",n:2048,k:1536,variant:{cols:256,unroll:8}},{storage:"bf16",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:6144,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:6144,variant:{cols:256,unroll:8}},{storage:"bf16",n:1536,k:256,variant:{cols:64,unroll:2}},{storage:"bf16",n:4096,k:1536,variant:{cols:128,unroll:16}},{storage:"bf16",n:512,k:1536,variant:{cols:128,unroll:8}},{storage:"bf16",n:1536,k:4096,variant:{cols:256,unroll:8}},{storage:"bf16",n:12288,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:12288,variant:{cols:128,unroll:8}},{storage:"bf16",n:10752,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:2560,variant:{cols:128,unroll:8}},{storage:"bf16",n:256,k:2560,variant:{cols:128,unroll:8}},{storage:"bf16",n:2560,k:2048,variant:{cols:128,unroll:8}},{storage:"bf16",n:2560,k:10240,variant:{cols:128,unroll:16}},{storage:"bf16",n:2560,k:256,variant:{cols:32,unroll:2}},{storage:"bf16",n:4096,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:1024,k:2560,variant:{cols:256,unroll:8}},{storage:"bf16",n:2560,k:4096,variant:{cols:128,unroll:16}},{storage:"i4",n:8960,k:1536,variant:{cols:128,unroll:4}},{storage:"i4",n:2048,k:1536,variant:{cols:256,unroll:4}},{storage:"i4",n:256,k:1536,variant:{cols:128,unroll:4}},{storage:"i4",n:1536,k:6144,variant:{cols:128,unroll:4}},{storage:"i4",n:1536,k:256,variant:{cols:256,unroll:4}},{storage:"i4",n:512,k:1536,variant:{cols:128,unroll:4}},{storage:"i4",n:1536,k:4096,variant:{cols:128,unroll:4}},{storage:"i4",n:12288,k:1536,variant:{cols:256,unroll:4}},{storage:"i4",n:1536,k:12288,variant:{cols:128,unroll:4}},{storage:"i4",n:262144,k:1536,variant:{cols:128,unroll:4}},{storage:"i4",n:256,k:3072,variant:{cols:128,unroll:4}},{storage:"i4",n:1024,k:256,variant:{cols:128,unroll:4}},{storage:"i4",n:256,k:1024,variant:{cols:128,unroll:4}},{storage:"i4",n:2048,k:256,variant:{cols:256,unroll:4}},{storage:"i4",n:256,k:2048,variant:{cols:128,unroll:4}},{storage:"i4",n:262144,k:256,variant:{cols:128,unroll:4}},{storage:"i8",n:256,k:3072,variant:{cols:128,unroll:4}},{storage:"i8",n:1024,k:256,variant:{cols:128,unroll:4}},{storage:"i8",n:256,k:1024,variant:{cols:128,unroll:4}},{storage:"i8",n:2048,k:256,variant:{cols:256,unroll:4}},{storage:"i8",n:256,k:2048,variant:{cols:128,unroll:4}},{storage:"i8",n:256,k:1536,variant:{cols:128,unroll:4}},{storage:"i8",n:1536,k:256,variant:{cols:128,unroll:4}},{storage:"i4",n:10752,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:2048,k:2560,variant:{cols:256,unroll:4}},{storage:"i4",n:512,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:256,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:2560,k:2048,variant:{cols:128,unroll:4}},{storage:"i4",n:10240,k:2560,variant:{cols:256,unroll:4}},{storage:"i4",n:2560,k:10240,variant:{cols:128,unroll:4}},{storage:"i4",n:2560,k:256,variant:{cols:128,unroll:4}},{storage:"i4",n:4096,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:1024,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:2560,k:4096,variant:{cols:128,unroll:4}},{storage:"i8",n:262144,k:2560,variant:{cols:128,unroll:4}},{storage:"i4",n:262144,k:2560,variant:{cols:128,unroll:8}},{storage:"i4",n:256,k:5120,variant:{cols:128,unroll:4}},{storage:"i8",n:256,k:2560,variant:{cols:128,unroll:4}},{storage:"i8",n:2560,k:256,variant:{cols:128,unroll:4}},{storage:"i4",n:15360,k:3840,variant:{cols:128,unroll:4}},{storage:"i4",n:8192,k:3840,variant:{cols:128,unroll:4}},{storage:"i4",n:4096,k:3840,variant:{cols:128,unroll:4}},{storage:"i4",n:2048,k:3840,variant:{cols:256,unroll:4}},{storage:"i4",n:512,k:3840,variant:{cols:128,unroll:4}},{storage:"i4",n:3840,k:4096,variant:{cols:256,unroll:4}},{storage:"i4",n:3840,k:8192,variant:{cols:256,unroll:4}},{storage:"i4",n:3840,k:15360,variant:{cols:256,unroll:4}},{storage:"i4",n:262144,k:3840,variant:{cols:128,unroll:8}},{storage:"i4",n:1024,k:7680,variant:{cols:128,unroll:4}},{storage:"i4",n:4096,k:1024,variant:{cols:128,unroll:4}},{storage:"i4",n:1024,k:4096,variant:{cols:128,unroll:4}},{storage:"i4",n:8192,k:1024,variant:{cols:128,unroll:4}},{storage:"i4",n:1024,k:8192,variant:{cols:128,unroll:4}},{storage:"i4",n:3840,k:1024,variant:{cols:128,unroll:4}},{storage:"i4",n:262144,k:1024,variant:{cols:128,unroll:4}},{storage:"i4",n:8192,k:2816,variant:{cols:256,unroll:4}},{storage:"i4",n:4096,k:2816,variant:{cols:128,unroll:4}},{storage:"i4",n:2048,k:2816,variant:{cols:256,unroll:4}},{storage:"i4",n:2112,k:2816,variant:{cols:256,unroll:4}},{storage:"i4",n:1024,k:2816,variant:{cols:128,unroll:4}},{storage:"i4",n:128,k:2816,variant:{cols:128,unroll:4}},{storage:"i4",n:2816,k:4096,variant:{cols:128,unroll:4}},{storage:"i4",n:2816,k:8192,variant:{cols:128,unroll:4}},{storage:"i4",n:2816,k:2112,variant:{cols:128,unroll:4}},{storage:"i4",n:262144,k:2816,variant:{cols:128,unroll:8}}]},rowsThreadTarget:16384,parallelShapes:[{storage:"i4",n:8960,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:1536,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:2048,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:6144,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:4096,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:12288,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:12288,group:32,lanes:16,packedActivations:!1,rowBlock:2},{storage:"i8",n:262144,k:1536,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:1536,group:512,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:6144,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:6144,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:1536,lanes:16,packedActivations:!1,rowBlock:8},{storage:"i8",n:1536,k:256,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:1536,group:512,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i2",n:12288,k:1536,lanes:2,packedActivations:!1,rowBlock:2},{storage:"i2",n:1536,k:12288,lanes:32,packedActivations:!0},{storage:"i4",n:10752,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:2560,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:2560,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:2048,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:10240,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:10240,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:2560,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:4096,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i8",n:262144,k:2560,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:2560,group:512,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:10240,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2560,k:10240,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:2560,lanes:16,packedActivations:!1,rowBlock:8},{storage:"i8",n:2560,k:256,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i4",n:256,k:3072,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:1024,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:15360,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:8192,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:3840,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:3840,k:4096,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:8192,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:15360,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:262144,k:3840,group:32,lanes:16,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:7680,group:32,lanes:16,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:4096,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:8192,group:32,lanes:16,packedActivations:!1,rowBlock:2},{storage:"i4",n:8192,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2112,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:128,k:2816,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:2816,k:4096,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:2816,k:8192,group:32,lanes:8,packedActivations:!1,rowBlock:2},{storage:"i4",n:2816,k:2112,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:262144,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"bf16",n:2048,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:256,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:6144,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:6144,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:256,lanes:4,packedActivations:!1},{storage:"bf16",n:4096,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:512,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:1536,k:12288,lanes:16,packedActivations:!1},{storage:"bf16",n:2048,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:512,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:256,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:2048,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:10240,lanes:16,packedActivations:!1},{storage:"bf16",n:4096,k:2560,lanes:8,packedActivations:!1},{storage:"bf16",n:1024,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:4096,lanes:16,packedActivations:!1},{storage:"i4",n:1024,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:256,group:32,lanes:2,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:2048,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i8",n:256,k:3072,lanes:16,packedActivations:!1,rowBlock:8},{storage:"i8",n:1024,k:256,lanes:4,packedActivations:!1,rowBlock:8},{storage:"i8",n:256,k:1024,lanes:16,packedActivations:!1,rowBlock:8},{storage:"i8",n:2048,k:256,lanes:2,packedActivations:!1,rowBlock:8},{storage:"i8",n:256,k:2048,lanes:16,packedActivations:!1,rowBlock:8},{storage:"i4",n:256,k:5120,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:1024,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:1024,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"bf16",n:8960,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:256,lanes:4,packedActivations:!1}]},provenance:{adapter:{vendor:"apple",architecture:"metal-3",device:"0x0000",description:"Apple M2"},families:{gemm:{sweep:"outputs/bench-browser/geometry-sweep-browser-2026-09-27T16-28-00.787Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-27T18-31-46.471Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T13-08-11.329Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T21-04-14.586Z.json, outputs/bench-browser/geometry-sweep-browser-2026-10-01T12-28-47.052Z.json",sha256:"921e89ba70b34ef68ec21c153c2a2c313c80bbbc98d53da720942c2919ead034, f464ca82eb61f4c8fd60efa06365815eb25cec5e1f8ed905cccd242cadacfc2a, 38d97dac5f04a7e80fb6591ab437da7dd2b3cee66b0d03e40cd1475c0f398550, d9e5e7814370c741562819474f5e0837012d05f233869688d28bb91902ac8621, 11fed6a888c91d5e5217a8cd1205dbd46b5ffa2c639dcf2f2af9d17be962eefd",date:"2026-09-27T16:28:00.787Z, 2026-09-27T18:31:46.471Z, 2026-09-29T13:08:11.329Z, 2026-09-29T21:04:14.586Z, 2026-10-01T12:28:47.052Z",candidateSet:"quick, full, full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36"],kernels:"fbc7d11de06482c4",caseSet:"e6ddd45226ab2155"},attention:{sweep:"outputs/bench-browser/geometry-sweep-browser-2026-09-27T16-28-00.787Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-27T18-31-46.471Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T21-04-14.586Z.json, outputs/bench-browser/geometry-sweep-browser-2026-10-01T12-28-47.052Z.json",sha256:"921e89ba70b34ef68ec21c153c2a2c313c80bbbc98d53da720942c2919ead034, f464ca82eb61f4c8fd60efa06365815eb25cec5e1f8ed905cccd242cadacfc2a, d9e5e7814370c741562819474f5e0837012d05f233869688d28bb91902ac8621, 11fed6a888c91d5e5217a8cd1205dbd46b5ffa2c639dcf2f2af9d17be962eefd",date:"2026-09-27T16:28:00.787Z, 2026-09-27T18:31:46.471Z, 2026-09-29T21:04:14.586Z, 2026-10-01T12:28:47.052Z",candidateSet:"quick, full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36"],kernels:"7c23ff15792d67ec",caseSet:"9ee211cf69674928"},conv2d:{sweep:"outputs/bench-browser/geometry-sweep-browser-2026-09-27T16-28-00.787Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-27T18-31-46.471Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T21-04-14.586Z.json, outputs/bench-browser/geometry-sweep-browser-2026-10-01T12-28-47.052Z.json",sha256:"921e89ba70b34ef68ec21c153c2a2c313c80bbbc98d53da720942c2919ead034, f464ca82eb61f4c8fd60efa06365815eb25cec5e1f8ed905cccd242cadacfc2a, d9e5e7814370c741562819474f5e0837012d05f233869688d28bb91902ac8621, 11fed6a888c91d5e5217a8cd1205dbd46b5ffa2c639dcf2f2af9d17be962eefd",date:"2026-09-27T16:28:00.787Z, 2026-09-27T18:31:46.471Z, 2026-09-29T21:04:14.586Z, 2026-10-01T12:28:47.052Z",candidateSet:"quick, full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36"],kernels:"1e1bddcc0638175e",caseSet:"02186e45558e4151"},"i8a8-linear":{sweep:"outputs/bench-browser/geometry-sweep-browser-2026-09-27T16-28-00.787Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T21-04-14.586Z.json, outputs/bench-browser/geometry-sweep-browser-2026-10-01T12-28-47.052Z.json",sha256:"921e89ba70b34ef68ec21c153c2a2c313c80bbbc98d53da720942c2919ead034, d9e5e7814370c741562819474f5e0837012d05f233869688d28bb91902ac8621, 11fed6a888c91d5e5217a8cd1205dbd46b5ffa2c639dcf2f2af9d17be962eefd",date:"2026-09-27T16:28:00.787Z, 2026-09-29T21:04:14.586Z, 2026-10-01T12:28:47.052Z",candidateSet:"quick, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36"],kernels:"9cc5917c8287af47",caseSet:"3d32dc6f10559af2"},"i8a8-attention":{sweep:"outputs/bench-browser/geometry-sweep-browser-2026-09-27T16-28-00.787Z.json, outputs/bench-browser/geometry-sweep-browser-2026-09-29T21-04-14.586Z.json, outputs/bench-browser/geometry-sweep-browser-2026-10-01T12-28-47.052Z.json",sha256:"921e89ba70b34ef68ec21c153c2a2c313c80bbbc98d53da720942c2919ead034, d9e5e7814370c741562819474f5e0837012d05f233869688d28bb91902ac8621, 11fed6a888c91d5e5217a8cd1205dbd46b5ffa2c639dcf2f2af9d17be962eefd",date:"2026-09-27T16:28:00.787Z, 2026-09-29T21:04:14.586Z, 2026-10-01T12:28:47.052Z",candidateSet:"quick, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36"],kernels:"5544095375968b39",caseSet:"8ab1a86b13087640"}}}};var Wb={id:"nvidia-ampere",match:{vendor:"nvidia",architecture:"ampere"},gemmRows:[{maxRows:16,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:32,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:64,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:128,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:256,geometry:{regM:4,regN:4,wgX:16,wgY:16}},{maxRows:512,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:16,wgY:16}}],attention:{qk:{regM:8,regN:8,wgX:16,wgY:16},pv:{regM:4,regN:4,wgX:16,wgY:16}},conv2d:{rows64:{regM:8,regN:8,wgX:16,wgY:8},rows32:{regM:8,regN:8,wgX:16,wgY:4}},i8a8:{linear:[{maxRows:256,geometry:{regM:8,regN:4,wgX:8,wgY:4,tileK:64,skeleton:"vec4"}},{maxRows:512,geometry:{regM:8,regN:4,wgX:16,wgY:8,tileK:64,skeleton:"vec4"}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:16,regN:4,wgX:16,wgY:8,tileK:64,skeleton:"vec4"}}],attentionQk:{regM:8,regN:4,wgX:16,wgY:8,tileK:16},attentionPv:{regM:8,regN:8,wgX:16,wgY:8,tileK:16},conv3d:{regM:8,regN:4,wgX:16,wgY:8,tileK:16}},linearGemv:{sequential:{variant:{cols:32,unroll:4},shapes:[{storage:"bf16",n:8960,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:6144,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:6144,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:256,variant:{cols:32,unroll:16}},{storage:"bf16",n:4096,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:4096,variant:{cols:16,unroll:16}},{storage:"bf16",n:12288,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:12288,variant:{cols:16,unroll:16}},{storage:"bf16",n:10752,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:10240,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"bf16",n:4096,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:1024,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:256,k:1536,variant:{cols:32,unroll:16}},{storage:"i4",n:1536,k:6144,variant:{cols:16,unroll:16}},{storage:"i4",n:1536,k:4096,variant:{cols:16,unroll:16}},{storage:"i4",n:12288,k:1536,variant:{cols:32,unroll:16}},{storage:"i4",n:1536,k:12288,variant:{cols:32,unroll:16}},{storage:"i8",n:262144,k:1536,variant:{cols:16,unroll:4}},{storage:"i4",n:262144,k:1536,variant:{cols:16,unroll:1}},{storage:"i4",n:256,k:3072,variant:{cols:16,unroll:16}},{storage:"i4",n:256,k:1024,variant:{cols:16,unroll:16}},{storage:"i4",n:256,k:2048,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:3072,variant:{cols:16,unroll:16}},{storage:"i8",n:1024,k:256,variant:{cols:32,unroll:16}},{storage:"i8",n:256,k:1024,variant:{cols:16,unroll:16}},{storage:"i8",n:2048,k:256,variant:{cols:32,unroll:16}},{storage:"i8",n:256,k:2048,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"i8",n:1536,k:256,variant:{cols:32,unroll:16}},{storage:"i4",n:2048,k:2560,variant:{cols:16,unroll:16}},{storage:"i4",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"i4",n:2560,k:2048,variant:{cols:16,unroll:16}},{storage:"i4",n:2560,k:10240,variant:{cols:32,unroll:16}},{storage:"i4",n:1024,k:2560,variant:{cols:16,unroll:16}},{storage:"i8",n:262144,k:2560,variant:{cols:16,unroll:4}},{storage:"i4",n:262144,k:2560,variant:{cols:16,unroll:2}},{storage:"i4",n:256,k:5120,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"i8",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"i4",n:4096,k:3840,variant:{cols:32,unroll:16}},{storage:"i4",n:2048,k:3840,variant:{cols:16,unroll:16}},{storage:"i4",n:512,k:3840,variant:{cols:16,unroll:16}},{storage:"i4",n:3840,k:4096,variant:{cols:32,unroll:16}},{storage:"i4",n:3840,k:8192,variant:{cols:32,unroll:16}},{storage:"i4",n:262144,k:3840,variant:{cols:16,unroll:2}},{storage:"i4",n:1024,k:7680,variant:{cols:16,unroll:16}},{storage:"i4",n:4096,k:1024,variant:{cols:16,unroll:16}},{storage:"i4",n:1024,k:4096,variant:{cols:16,unroll:16}},{storage:"i4",n:8192,k:1024,variant:{cols:32,unroll:16}},{storage:"i4",n:1024,k:8192,variant:{cols:16,unroll:16}},{storage:"i4",n:3840,k:1024,variant:{cols:32,unroll:16}},{storage:"i4",n:262144,k:1024,variant:{cols:16,unroll:8}},{storage:"i4",n:2048,k:2816,variant:{cols:16,unroll:16}},{storage:"i4",n:2112,k:2816,variant:{cols:16,unroll:16}},{storage:"i4",n:1024,k:2816,variant:{cols:16,unroll:16}},{storage:"i4",n:128,k:2816,variant:{cols:16,unroll:16}},{storage:"i4",n:2816,k:4096,variant:{cols:32,unroll:16}},{storage:"i4",n:2816,k:8192,variant:{cols:32,unroll:16}},{storage:"i4",n:2816,k:2112,variant:{cols:16,unroll:16}},{storage:"i4",n:262144,k:2816,variant:{cols:16,unroll:1}},{storage:"bf16",n:262144,k:1536,variant:{cols:16,unroll:4}},{storage:"bf16",n:10240,k:2560,variant:{cols:32,unroll:8}}]},rowsThreadTarget:16384,parallelShapes:[{storage:"i4",n:8960,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:1536,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:6144,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1536,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:12288,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:12288,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:1536,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:256,k:1536,group:512,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:6144,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:1536,k:6144,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"i8",n:1536,k:256,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:512,k:1536,group:512,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i2",n:12288,k:1536,lanes:4,packedActivations:!1,stagedActivations:!0,rowBlock:8},{storage:"i2",n:1536,k:12288,lanes:32,packedActivations:!0},{storage:"i4",n:10752,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:512,k:2560,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:2560,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:2560,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:10240,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:10240,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2560,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:2560,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:512,k:2560,group:512,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:2560,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:10240,k:2560,group:512,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:2560,k:10240,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"i8",n:2560,k:256,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:1024,k:2560,group:512,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i4",n:256,k:3072,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:1024,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:15360,k:3840,group:32,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:8},{storage:"i4",n:8192,k:3840,group:32,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:3840,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:15360,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:262144,k:3840,group:32,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:1024,k:7680,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1024,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1024,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:8192,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2112,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2816,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:128,k:2816,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:2816,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2816,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2816,k:2112,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:262144,k:2816,group:32,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:8},{storage:"bf16",n:2048,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"bf16",n:6144,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:6144,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:256,lanes:8,packedActivations:!1},{storage:"bf16",n:4096,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:512,k:1536,lanes:32,packedActivations:!1},{storage:"bf16",n:1536,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:1536,k:12288,lanes:16,packedActivations:!1},{storage:"bf16",n:2048,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:512,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:2560,k:2048,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:10240,lanes:16,packedActivations:!1},{storage:"bf16",n:4096,k:2560,lanes:8,packedActivations:!1},{storage:"bf16",n:1024,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:4096,lanes:16,packedActivations:!1},{storage:"i4",n:2048,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:2048,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i8",n:256,k:3072,lanes:32,packedActivations:!1},{storage:"i8",n:1024,k:256,lanes:4,packedActivations:!1},{storage:"i8",n:256,k:1024,lanes:32,packedActivations:!1},{storage:"i8",n:2048,k:256,lanes:4,packedActivations:!1},{storage:"i8",n:256,k:2048,lanes:32,packedActivations:!1},{storage:"i4",n:256,k:5120,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:1024,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"bf16",n:1536,k:2048,lanes:32,packedActivations:!1},{storage:"bf16",n:2560,k:256,lanes:8,packedActivations:!1}]},provenance:{adapter:{vendor:"nvidia",architecture:"ampere",device:"nvidia-geforce-rtx-3080-ti",description:"NVIDIA: 615.78.08 615.78.8.0"},families:{gemm:{sweep:"outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run1-2026-10-26T19-31-37.851Z.json, outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run2-2026-10-26T20-20-58.449Z.json",sha256:"aa978a9021e1cc0aea4f123727e36a039cec161bb55d0c715d7e3e80189f763f, d265e379dc2d7ca5c7036a59d8f2d55b9351465937d743a59574a1ad642c65d8",date:"2026-10-26T19:31:37.851Z, 2026-10-26T20:20:58.449Z",candidateSet:"quick+, quick+",userAgent:["Node.js/24"],kernels:"ca7e78e7f763ea6a",caseSet:"e6ddd45226ab2155"},attention:{sweep:"outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run1-2026-10-26T19-31-37.851Z.json, outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run2-2026-10-26T20-20-58.449Z.json",sha256:"aa978a9021e1cc0aea4f123727e36a039cec161bb55d0c715d7e3e80189f763f, d265e379dc2d7ca5c7036a59d8f2d55b9351465937d743a59574a1ad642c65d8",date:"2026-10-26T19:31:37.851Z, 2026-10-26T20:20:58.449Z",candidateSet:"quick+, quick+",userAgent:["Node.js/24"],kernels:"427da13d86d8f3f7",caseSet:"9ee211cf69674928"},conv2d:{sweep:"outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run1-2026-10-26T19-31-37.851Z.json, outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run2-2026-10-26T20-20-58.449Z.json",sha256:"aa978a9021e1cc0aea4f123727e36a039cec161bb55d0c715d7e3e80189f763f, d265e379dc2d7ca5c7036a59d8f2d55b9351465937d743a59574a1ad642c65d8",date:"2026-10-26T19:31:37.851Z, 2026-10-26T20:20:58.449Z",candidateSet:"quick+, quick+",userAgent:["Node.js/24"],kernels:"e6004bc50ba66635",caseSet:"02186e45558e4151"},"i8a8-linear":{sweep:"outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk00.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk01.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk02.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk03.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk04.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk05.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk06.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk07.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk08.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk09.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk10.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk11.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk12.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk13.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk14.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk15.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk16.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk17.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk18.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk19.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk20.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk21.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk22.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk23.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk24.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk25.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk26.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk27.json, outputs/diag/k85-buckets-2026-11-12/merged/rep1-chunk28.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk00.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk01.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk02.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk03.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk04.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk05.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk06.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk07.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk08.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk09.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk10.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk11.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk12.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk13.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk14.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk15.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk16.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk17.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk18.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk19.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk20.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk21.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk22.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk23.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk24.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk25.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk26.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk27.json, outputs/diag/k85-buckets-2026-11-12/merged/rep2-chunk28.json",sha256:"0329bb33aab749a4e0ce4dc31410c43a29e6555f3409c1e140d7fb1fc689ef23, d37547bee2af0de170337a5d3055fefc0c099ee84c61c11ff97b5e8589daf25f, 21c4d32d4c28e24dd6fe793c63502ce65e4ae63399f79a630e46e4ee09161ac9, 3e0f6e03cc01746ca21130630e428122713d3bb1a3210eef1bb3b859dbe672ba, 327dbd0d37467e919df7f9c67f29f084df54ac7896127f02e46d4d2100f90c94, c3dda389f5817bc33981345a2d145fb29d01f63d8430a0d1d2f0675645d7f9b9, bedd36845b17bb55b940af92f71c03e9ef25d58cf216c8fb93cc3215c6238f3e, 0957c9a30f8762878280cfd630375fc249ce1f59ef606db3a409e23b1967376d, d862d190d365fc8fe715350b39c1950c4943cbc37f6cb579c10d84462c3d67df, 4d35dbe7c5f9d520e67031fa388b9399d5b25ab78c5ed09280e75d0cee871f25, c8faa4655b378a019d4494877171b6f19cddea9f94681f3a2087e7ddeb516bb3, e01484781866705a1b9c4684f783d2135f83294a64f7b6c92ef0cd7d4b1e3b19, d7ebacbeaf55d4d71cd0e1d9a43769c313b9064699ead206963b7c8ff59a608f, 78c20112462dc9b88fbeba6e148a3e2a3cd8f483c55006966bc85a6dd3771532, d8427fdbcf5e3a2bfcd531ff5d25b20320b3c42ede1ec88daad2173c8596dc67, 2e4ecae8a55e1688bb65a6c6c8bfd4597d75eaad041b55091b1cd337b2070362, cc33762f678409cff2c49708e40f40886bbaacbd30c88d8c76d0d1abb34cd5ca, 7c53855ea4137ebf0ae8ecff3f8294da595da865719d170ab7ee10adfb5b29d8, 78bfc9ee01790bbb1ceec01e1a08883b28f1607ba4f85fa9685b59cfd6661318, 7cee21018aa72bfdd447d8be2a4484b0cc13da3877cdd8e198ba3ad75d3720d0, bd41470bee17e9b9b1baf318e94efddca2d0986a272c963063d57e8f974b7699, 63f5ad6727c53da5a74a46df8dabb35cba2fb084565e38cb8ef0e270f387b60f, 2187c03e311268ab7b0192206845d17ff8d95937ccd75292ff7318fb74283b2a, 8d6400cbeedd4bc3435c15df892a895cffe88c7a05799aaa1101e69854725b4a, 954f11d3882c0a28c7aa9e3e71c4f687b0f707d92cda050583c72b2fd61cc828, 63baef9fe699384280a4fb8445f66475005965aac5932af6b38e7f9f46784eee, 89ae2d654e4a8626404d587802b7580e27376eb456a56ff9493fbb865057fd10, b3bd81a935800ef67cf0b43a6b4247c6d392e48bf68894a5b5cef9499b21ed51, 7b842f9c18d5e0958a1a430305339c7c2e3fd5775fbac986affd0d051e6577b9, 6f336d35408a8cf96e1826c9eac70d9b9d8ce0a674e083d1ac6f61798c764c39, 152363090860f00f4c1caf3f1e2216f8f0380c5731d26d4824ad12de19343953, 76fd26809b5aaa5481185f95cdfebd087f255e940f6e515986324d6189bcb2a2, 53d4d8aa77864d7dbb7ef74013806a51242d694cdd06a70062fbe82f0e262a2a, 59dc2fcc29408f5b8ced409700ab52eca170b0119426e1f9724b37908b8d44af, 50e40590ec838283e6ff44ef73c124d20fd34340bfd44c12a339a12d0ab749b5, 0f183b2b5e6b34e70e78e3dc4f2d44f19f9fa24f80d9c6718eff17c69d5faa8b, 4a54ea752118e0dfcba6f7e7ff0169466e692b1195e2a6299d0e09ece94a13e7, bc03ce41e9a4fb28eedddcb4ed9991049fcd7e3c9ddb5b9f1cf970d1d5b4ef11, d0a72b63f0e95c6319e7ee43ccf6d0fe43084e770ae08b24195211f5a0852996, 0ffec9fecaca5edb40a4d56739fac289308f4b9dc110c17ecc367dc4cf270ea9, 0cae1e5e2b32b5c1f86d63487312c1e0677d0d78ffccb376fd36f728d8c8e7fc, 7699d6c2172b26354f3ec069dcdc9f07fde49c3b879866b2cf037e6578bfd18a, 2a28702a04faecafb79386307f0f585d3c2c474e6f45bc9bb0c090d044edc5de, ea69d254b5f5aa794cc4ebcac012022e5ee9acb7357dc535286c9d50fb741853, 1f9d6b3708cce7017a20c8faff39e4a31fe30cfa0f5ce9a50bc50e4d3081fc08, 89f24c9980cf4eeacb3a301d3651f99fe6a52d4429931984de1b336bb01f185f, 1a535a4880f5f922fe17e939684da5132febc2964140fad9947559e8366a40a5, 9e758cabb23aa1b809c2791dec4e290a67391a57ccfb5198606767b029fc4370, 51677686cf19906a5e02612c3b7d463554b49cf6b53ad0c58288ef22e65f5772, 74c68e0ce7e84b9d8600ba4add66610e47825b4e7260355c972c9ce9d78c3b9c, 378d29fad7a6e6ad87c7694b5d008f9edfc64a3c5b164c267ead42af08f3360d, 08e93a743c7f28a7962582081a532d1dc65d037a95aee963f469fc0a5acc93e3, b186145fe83b72e39ca5e7043f45239fd39b6195f30d881db7b8cb26ff672c41, fc31d7f840c3ff4cc601e69d60ef3bc855c8d5f4a67254ff6beefc6b7be15797, f0c0d37c7094ddb8c569c7bd4e7d41f0449710c756123cb55e20e926f4337eea, cbec8948b28d7922eaff803dc94c0318be72a52cae57597e2c72395464860df3, 180f4a42f6561d0df0ba63a14548af306160af5066599f13dec067580bd78356, a73c8067767a11233e756b095140099f175d19aa37824d5f9ccf65791a1417b1",date:"2026-11-12T19:07:45.413Z, 2026-11-12T19:20:16.703Z, 2026-11-12T19:35:33.963Z, 2026-11-12T19:48:16.473Z, 2026-11-12T20:00:36.426Z, 2026-11-12T20:12:57.272Z, 2026-11-12T20:27:46.518Z, 2026-11-12T20:40:22.082Z, 2026-11-12T20:51:50.705Z, 2026-11-12T21:04:50.877Z, 2026-11-12T21:18:30.344Z, 2026-11-12T21:29:43.985Z, 2026-11-12T21:41:35.965Z, 2026-11-12T21:54:25.953Z, 2026-11-12T22:06:13.631Z, 2026-11-12T22:17:12.106Z, 2026-11-12T22:28:09.315Z, 2026-11-12T22:41:30.022Z, 2026-11-12T22:53:05.183Z, 2026-11-12T23:05:59.394Z, 2026-11-12T23:21:02.324Z, 2026-11-12T23:32:39.244Z, 2026-11-12T23:45:54.276Z, 2026-11-12T23:57:26.676Z, 2026-11-13T00:09:59.560Z, 2026-11-13T00:22:12.553Z, 2026-11-13T00:35:35.441Z, 2026-11-13T00:49:26.776Z, 2026-11-13T00:59:38.687Z, 2026-11-13T01:10:44.869Z, 2026-11-13T01:23:12.386Z, 2026-11-13T01:36:36.635Z, 2026-11-13T01:47:36.702Z, 2026-11-13T01:59:50.752Z, 2026-11-13T02:11:17.364Z, 2026-11-13T02:21:54.699Z, 2026-11-13T02:32:39.393Z, 2026-11-13T02:43:08.546Z, 2026-11-13T02:54:15.361Z, 2026-11-13T03:05:31.815Z, 2026-11-13T03:17:55.116Z, 2026-11-13T03:30:26.736Z, 2026-11-13T03:43:21.147Z, 2026-11-13T03:56:13.458Z, 2026-11-13T04:09:14.912Z, 2026-11-13T04:21:24.188Z, 2026-11-13T04:33:27.546Z, 2026-11-13T04:46:57.493Z, 2026-11-13T04:58:25.466Z, 2026-11-13T05:11:54.581Z, 2026-11-13T05:25:18.915Z, 2026-11-13T05:38:55.566Z, 2026-11-13T05:51:50.755Z, 2026-11-13T06:03:39.432Z, 2026-11-13T06:15:29.737Z, 2026-11-13T06:27:12.039Z, 2026-11-13T06:39:08.540Z, 2026-11-13T06:48:24.510Z",candidateSet:"full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full, full",userAgent:["Node.js/24"],kernels:"67d915bfeae0cc15",caseSet:"3d32dc6f10559af2"},"i8a8-attention":{sweep:"outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run1-2026-10-26T19-31-37.851Z.json, outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run2-2026-10-26T20-20-58.449Z.json",sha256:"aa978a9021e1cc0aea4f123727e36a039cec161bb55d0c715d7e3e80189f763f, d265e379dc2d7ca5c7036a59d8f2d55b9351465937d743a59574a1ad642c65d8",date:"2026-10-26T19:31:37.851Z, 2026-10-26T20:20:58.449Z",candidateSet:"quick+, quick+",userAgent:["Node.js/24"],kernels:"d5b184a653a1b381",caseSet:"8ab1a86b13087640"},"i8a8-conv3d":{sweep:"outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run1-2026-10-26T19-31-37.851Z.json, outputs/diag/wave-b-2026-10-26/v5/geometry-sweep-node-percase-run2-2026-10-26T20-20-58.449Z.json",sha256:"aa978a9021e1cc0aea4f123727e36a039cec161bb55d0c715d7e3e80189f763f, d265e379dc2d7ca5c7036a59d8f2d55b9351465937d743a59574a1ad642c65d8",date:"2026-10-26T19:31:37.851Z, 2026-10-26T20:20:58.449Z",candidateSet:"quick+, quick+",userAgent:["Node.js/24"],kernels:"c91b3368411e71d9",caseSet:"27ce9da45b359b14"}}}};var zb={id:"nvidia-blackwell",match:{vendor:"nvidia",architecture:"blackwell"},gemmRows:[{maxRows:16,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:32,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:64,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:128,geometry:{regM:4,regN:4,wgX:8,wgY:16,form:"tas-tb-un"}},{maxRows:256,geometry:{regM:4,regN:4,wgX:16,wgY:16,form:"tb-un"}},{maxRows:512,geometry:{regM:4,regN:4,wgX:16,wgY:16,form:"tas-tb-un"}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:16,wgY:16,form:"tb-un"}}],attention:{qk:{regM:8,regN:8,wgX:16,wgY:16},pv:{regM:8,regN:8,wgX:16,wgY:16}},conv2d:{rows64:{regM:8,regN:4,wgX:16,wgY:8,form:"tas-tb-un",decode:"counter"},rows32:{regM:4,regN:4,wgX:16,wgY:8,form:"tas-tb-un",decode:"counter"}},i8a8:{linear:[{maxRows:256,geometry:{regM:4,regN:4,wgX:16,wgY:8,tileK:32}},{maxRows:512,geometry:{regM:16,regN:4,wgX:16,wgY:8,tileK:64,skeleton:"vec4"}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:16,regN:4,wgX:16,wgY:8,tileK:64,skeleton:"vec4"}}],attentionQk:{regM:8,regN:4,wgX:16,wgY:8,tileK:16},attentionPv:{regM:4,regN:8,wgX:16,wgY:16,tileK:32},conv3d:{regM:8,regN:4,wgX:16,wgY:8,tileK:16}},linearGemv:{sequential:{variant:{cols:32,unroll:4},shapes:[{storage:"bf16",n:8960,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:6144,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:6144,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:256,variant:{cols:16,unroll:8}},{storage:"bf16",n:4096,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:4096,variant:{cols:16,unroll:16}},{storage:"bf16",n:12288,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:12288,variant:{cols:16,unroll:16}},{storage:"bf16",n:10752,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:10240,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"bf16",n:4096,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:1024,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"i4",n:4096,k:1536,variant:{cols:32,unroll:8}},{storage:"i4",n:512,k:1536,variant:{cols:16,unroll:8}},{storage:"i4",n:1536,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:1536,k:12288,variant:{cols:32,unroll:8}},{storage:"i4",n:256,k:3072,variant:{cols:32,unroll:8}},{storage:"i4",n:256,k:2048,variant:{cols:32,unroll:8}},{storage:"i8",n:256,k:3072,variant:{cols:16,unroll:16}},{storage:"i8",n:1024,k:256,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:1024,variant:{cols:16,unroll:16}},{storage:"i8",n:2048,k:256,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:2048,variant:{cols:16,unroll:16}},{storage:"i8",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"i8",n:1536,k:256,variant:{cols:16,unroll:16}},{storage:"i4",n:512,k:2560,variant:{cols:16,unroll:8}},{storage:"i4",n:256,k:2560,variant:{cols:16,unroll:8}},{storage:"i4",n:2560,k:10240,variant:{cols:16,unroll:8}},{storage:"i4",n:4096,k:2560,variant:{cols:32,unroll:8}},{storage:"i4",n:1024,k:2560,variant:{cols:16,unroll:8}},{storage:"i4",n:256,k:5120,variant:{cols:16,unroll:8}},{storage:"i8",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"i8",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"i4",n:8192,k:3840,variant:{cols:32,unroll:8}},{storage:"i4",n:4096,k:3840,variant:{cols:32,unroll:8}},{storage:"i4",n:2048,k:3840,variant:{cols:32,unroll:8}},{storage:"i4",n:512,k:3840,variant:{cols:16,unroll:8}},{storage:"i4",n:3840,k:4096,variant:{cols:32,unroll:8}},{storage:"i4",n:3840,k:8192,variant:{cols:32,unroll:8}},{storage:"i4",n:3840,k:15360,variant:{cols:32,unroll:8}},{storage:"i4",n:1024,k:7680,variant:{cols:16,unroll:8}},{storage:"i4",n:1024,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:1024,k:8192,variant:{cols:16,unroll:8}},{storage:"i4",n:8192,k:2816,variant:{cols:32,unroll:8}},{storage:"i4",n:4096,k:2816,variant:{cols:32,unroll:8}},{storage:"i4",n:2048,k:2816,variant:{cols:32,unroll:8}},{storage:"i4",n:1024,k:2816,variant:{cols:16,unroll:8}},{storage:"i4",n:128,k:2816,variant:{cols:16,unroll:8}},{storage:"i4",n:2816,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:2816,k:8192,variant:{cols:16,unroll:8}},{storage:"i4",n:2816,k:2112,variant:{cols:32,unroll:8}},{storage:"i4",n:262144,k:2816,variant:{cols:32,unroll:16}}]},rowsThreadTarget:16384,parallelShapes:[{storage:"i4",n:8960,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:1536,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:6144,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:256,group:32,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:4096,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:12288,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:12288,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i8",n:262144,k:1536,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2048,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:256,k:1536,group:512,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:6144,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:6144,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:1536,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i8",n:1536,k:256,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:512,k:1536,group:512,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1536,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i2",n:12288,k:1536,lanes:4,packedActivations:!1,stagedActivations:!0},{storage:"i2",n:1536,k:12288,lanes:32,packedActivations:!0},{storage:"i4",n:10752,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:8},{storage:"i4",n:2048,k:2560,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:512,k:2560,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:256,k:2560,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2560,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:10240,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:8},{storage:"i4",n:2560,k:10240,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2560,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:2560,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2048,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:512,k:2560,group:512,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2560,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:10240,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2560,k:10240,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i8",n:2560,k:256,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:4096,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:2560,group:512,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2560,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i4",n:256,k:3072,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:256,k:1024,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:15360,k:3840,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:8192,k:3840,group:32,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:4096,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:3840,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:4096,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:3840,k:8192,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:3840,k:15360,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:262144,k:3840,group:32,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:7680,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:8192,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2112,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2816,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:128,k:2816,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2816,k:4096,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2816,k:8192,group:32,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2816,k:2112,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:262144,k:2816,group:32,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:2048,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"bf16",n:6144,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:6144,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:256,lanes:8,packedActivations:!1},{storage:"bf16",n:4096,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:512,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:1536,k:12288,lanes:16,packedActivations:!1},{storage:"bf16",n:2048,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:512,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:2560,k:2048,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:10240,lanes:16,packedActivations:!1},{storage:"bf16",n:4096,k:2560,lanes:8,packedActivations:!1},{storage:"bf16",n:1024,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:256,group:32,lanes:8,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2048,k:256,group:32,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:256,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:262144,k:256,group:32,lanes:4,packedActivations:!1,stagedActivations:!0,rowBlock:8},{storage:"i8",n:256,k:3072,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i8",n:1024,k:256,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:256,k:1024,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i8",n:2048,k:256,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:256,k:2048,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i2",n:262144,k:1536,lanes:2,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:256,k:5120,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i2",n:262144,k:2560,lanes:2,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:4096,k:1024,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:8192,k:1024,group:32,lanes:8,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:1024,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"bf16",n:8960,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:2048,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:12288,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:10240,k:2560,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:2560,k:256,lanes:8,packedActivations:!1}]},provenance:{adapter:{vendor:"nvidia",architecture:"blackwell",device:"0x2c05",description:"NVIDIA GeForce RTX 5070 Ti"},families:{gemm:{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"5beadfe7409496c8",caseSet:"e6ddd45226ab2155"},attention:{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"c3f4a946ccbf1df9",caseSet:"9ee211cf69674928"},conv2d:{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"82887096d13feac2",caseSet:"02186e45558e4151"},"i8a8-linear":{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"834e8806e13400a9",caseSet:"3d32dc6f10559af2"},"i8a8-attention":{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"b605a1cbd123789d",caseSet:"8ab1a86b13087640"},"i8a8-conv3d":{sweep:"outputs/workbench/browser-nvidia-geforce-rtx-5070-ti/geometry-sweep_2026-11-18T08-51-46.json",sha256:"b9c253ebc734730800b6efb5fed85c650c2926f1aa665b20f7abfb32aaf623d5",date:"2026-11-18T08:51:56.313Z",candidateSet:"quick+",userAgent:["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36"],kernels:"c91b3368411e71d9",caseSet:"27ce9da45b359b14"}}}};var qb={id:"apple-m5",match:{vendor:"apple",architecture:"metal-3",description:"Apple M5"},gemmRows:[{maxRows:16,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:32,geometry:{regM:4,regN:4,wgX:16,wgY:8,form:"tas-tb-un"}},{maxRows:64,geometry:{regM:4,regN:4,wgX:8,wgY:16,form:"tas-tb-un"}},{maxRows:128,geometry:{regM:4,regN:4,wgX:8,wgY:16,form:"tas-tb-un"}},{maxRows:256,geometry:{regM:4,regN:4,wgX:8,wgY:16,form:"tas-tb-un"}},{maxRows:512,geometry:{regM:8,regN:4,wgX:8,wgY:16,form:"tas-tb-un"}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:16,wgY:16}}],attention:{qk:{regM:8,regN:8,wgX:16,wgY:16},pv:{regM:8,regN:8,wgX:16,wgY:16}},conv2d:{rows64:{regM:8,regN:4,wgX:16,wgY:8,form:"tas-tb-un",decode:"counter"},rows32:{regM:4,regN:4,wgX:16,wgY:8,form:"tas-tb-un",decode:"counter"}},i8a8:{linear:[{maxRows:256,geometry:{regM:4,regN:4,wgX:16,wgY:4,tileK:32}},{maxRows:512,geometry:{regM:8,regN:4,wgX:16,wgY:4,tileK:16,skeleton:"vec4"}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}}],attentionQk:{regM:8,regN:8,wgX:8,wgY:16,tileK:16},attentionPv:{regM:8,regN:8,wgX:16,wgY:8,tileK:16},conv3d:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}},linearGemv:{sequential:{variant:{cols:32,unroll:4},shapes:[{storage:"bf16",n:8960,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:6144,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:6144,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:256,variant:{cols:32,unroll:16}},{storage:"bf16",n:4096,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:4096,variant:{cols:16,unroll:16}},{storage:"bf16",n:12288,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:12288,variant:{cols:16,unroll:16}},{storage:"bf16",n:10752,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:10240,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"bf16",n:4096,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:1024,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:4096,variant:{cols:16,unroll:8}},{storage:"i4",n:8960,k:1536,variant:{cols:32,unroll:2}},{storage:"i4",n:1536,k:256,variant:{cols:32,unroll:2}},{storage:"i4",n:1536,k:12288,variant:{cols:64,unroll:2}},{storage:"i4",n:262144,k:1536,variant:{cols:16,unroll:8}},{storage:"i4",n:256,k:3072,variant:{cols:16,unroll:2}},{storage:"i4",n:1024,k:256,variant:{cols:64,unroll:2}},{storage:"i4",n:256,k:1024,variant:{cols:16,unroll:2}},{storage:"i4",n:2048,k:256,variant:{cols:32,unroll:2}},{storage:"i4",n:256,k:2048,variant:{cols:16,unroll:2}},{storage:"i8",n:256,k:3072,variant:{cols:16,unroll:4}},{storage:"i8",n:256,k:1024,variant:{cols:16,unroll:4}},{storage:"i8",n:256,k:2048,variant:{cols:16,unroll:4}},{storage:"i8",n:256,k:1536,variant:{cols:16,unroll:4}},{storage:"i4",n:10752,k:2560,variant:{cols:16,unroll:2}},{storage:"i4",n:256,k:2560,variant:{cols:16,unroll:2}},{storage:"i4",n:2560,k:256,variant:{cols:32,unroll:2}},{storage:"i4",n:262144,k:2560,variant:{cols:128,unroll:8}},{storage:"i4",n:256,k:5120,variant:{cols:16,unroll:2}},{storage:"i4",n:15360,k:3840,variant:{cols:64,unroll:2}},{storage:"i4",n:8192,k:3840,variant:{cols:32,unroll:2}},{storage:"i4",n:4096,k:3840,variant:{cols:256,unroll:2}},{storage:"i4",n:2048,k:3840,variant:{cols:16,unroll:2}},{storage:"i4",n:512,k:3840,variant:{cols:16,unroll:2}},{storage:"i4",n:3840,k:4096,variant:{cols:32,unroll:2}},{storage:"i4",n:3840,k:8192,variant:{cols:256,unroll:2}},{storage:"i4",n:3840,k:15360,variant:{cols:256,unroll:2}},{storage:"i4",n:262144,k:3840,variant:{cols:16,unroll:2}},{storage:"i4",n:1024,k:7680,variant:{cols:32,unroll:2}},{storage:"i4",n:4096,k:1024,variant:{cols:32,unroll:2}},{storage:"i4",n:1024,k:4096,variant:{cols:32,unroll:2}},{storage:"i4",n:8192,k:1024,variant:{cols:32,unroll:2}},{storage:"i4",n:1024,k:8192,variant:{cols:32,unroll:2}},{storage:"i4",n:3840,k:1024,variant:{cols:32,unroll:2}},{storage:"i4",n:262144,k:1024,variant:{cols:16,unroll:8}},{storage:"i4",n:8192,k:2816,variant:{cols:32,unroll:8}},{storage:"i4",n:4096,k:2816,variant:{cols:32,unroll:2}},{storage:"i4",n:2048,k:2816,variant:{cols:16,unroll:2}},{storage:"i4",n:2112,k:2816,variant:{cols:256,unroll:2}},{storage:"i4",n:1024,k:2816,variant:{cols:32,unroll:2}},{storage:"i4",n:128,k:2816,variant:{cols:16,unroll:2}},{storage:"i4",n:2816,k:4096,variant:{cols:64,unroll:2}},{storage:"i4",n:2816,k:8192,variant:{cols:32,unroll:2}},{storage:"i4",n:262144,k:2816,variant:{cols:32,unroll:8}}]},rowsThreadTarget:16384,parallelShapes:[{storage:"i4",n:8960,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:1536,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:2048,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:6144,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1536,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:12288,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:12288,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:1536,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:1536,group:512,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:6144,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:1536,lanes:32,packedActivations:!1,rowBlock:4},{storage:"i8",n:1536,k:256,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:1536,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:1536,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i2",n:12288,k:1536,lanes:2,packedActivations:!1,rowBlock:4},{storage:"i2",n:1536,k:12288,lanes:32,packedActivations:!0},{storage:"i4",n:10752,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:2560,group:32,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:256,k:2560,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:2048,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:10240,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:10240,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1024,k:2560,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:2560,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:2560,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:10240,k:2560,group:512,lanes:16,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:2560,k:10240,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:2560,lanes:32,packedActivations:!1,rowBlock:4},{storage:"i8",n:2560,k:256,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2560,group:512,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1024,k:2560,group:512,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i4",n:256,k:3072,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:1024,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:15360,k:3840,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:8192,k:3840,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:3840,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:15360,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:262144,k:3840,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:1024,k:7680,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1024,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1024,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:8192,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2112,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:8},{storage:"i4",n:1024,k:2816,group:32,lanes:8,packedActivations:!1,rowBlock:4},{storage:"i4",n:128,k:2816,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:2816,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2816,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2816,k:2112,group:32,lanes:2,packedActivations:!1,rowBlock:4},{storage:"i4",n:262144,k:2816,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"bf16",n:2048,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"bf16",n:6144,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:6144,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:256,lanes:8,packedActivations:!1},{storage:"bf16",n:4096,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:512,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:1536,k:12288,lanes:16,packedActivations:!1},{storage:"bf16",n:2048,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:512,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:2560,k:2048,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:10240,lanes:16,packedActivations:!1},{storage:"bf16",n:4096,k:2560,lanes:8,packedActivations:!1},{storage:"bf16",n:1024,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:4096,lanes:16,packedActivations:!1},{storage:"i4",n:1024,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:256,group:32,lanes:4,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:256,k:2048,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i8",n:256,k:3072,lanes:16,packedActivations:!1,rowBlock:2},{storage:"i8",n:1024,k:256,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i8",n:256,k:1024,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i8",n:2048,k:256,lanes:4,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i8",n:256,k:2048,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:4},{storage:"i4",n:262144,k:2560,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:256,k:5120,group:32,lanes:16,packedActivations:!1,rowBlock:4},{storage:"i4",n:3840,k:1024,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"bf16",n:8960,k:1536,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:12288,k:1536,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:262144,k:1536,lanes:16,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:10752,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:10240,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:262144,k:2560,lanes:16,packedActivations:!1}]},provenance:{adapter:{vendor:"apple",architecture:"metal-3",device:"0x0000",description:"Apple M5"},families:{gemm:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"743eba3965aa8f5d",caseSet:"e6ddd45226ab2155"},attention:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"c3f4a946ccbf1df9",caseSet:"9ee211cf69674928"},conv2d:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"82887096d13feac2",caseSet:"02186e45558e4151"},"i8a8-linear":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"221915f80d9eaabf",caseSet:"3d32dc6f10559af2"},"i8a8-attention":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"43c3180afc0bc5cd",caseSet:"8ab1a86b13087640"},"i8a8-conv3d":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad",date:"2026-11-23T15:06:51.706Z",candidateSet:"full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"a1666319e42c7dcd",caseSet:"27ce9da45b359b14"}}}};var Ub={id:"apple-metal-3-shared",match:{vendor:"apple",architecture:"metal-3"},gemmRows:[{maxRows:16,geometry:{regM:1,regN:4,wgX:4,wgY:16}},{maxRows:32,geometry:{regM:2,regN:4,wgX:8,wgY:16}},{maxRows:64,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:128,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:256,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:512,geometry:{regM:4,regN:4,wgX:8,wgY:16}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:16,wgY:16}}],attention:{qk:{regM:8,regN:8,wgX:16,wgY:16},pv:{regM:8,regN:8,wgX:16,wgY:16}},conv2d:{rows64:{regM:8,regN:4,wgX:16,wgY:8,form:"tas-tb-un",decode:"counter"},rows32:{regM:8,regN:4,wgX:16,wgY:4,decode:"counter"}},i8a8:{linear:[{maxRows:256,geometry:{regM:4,regN:4,wgX:16,wgY:4,tileK:32}},{maxRows:512,geometry:{regM:8,regN:4,wgX:16,wgY:8,tileK:32}},{maxRows:Number.POSITIVE_INFINITY,geometry:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}}],attentionQk:{regM:8,regN:8,wgX:8,wgY:16,tileK:16},attentionPv:{regM:8,regN:8,wgX:16,wgY:8,tileK:16},conv3d:{regM:8,regN:8,wgX:8,wgY:16,tileK:16}},provenance:{adapters:[{vendor:"apple",architecture:"metal-3",device:"0x0000",description:"Apple M5"},{vendor:"apple",architecture:"metal-3",device:"0x0000",description:"Apple M2"}],families:{gemm:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-23T16-05-49.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-23T19-57-12.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, 549662a1b508bb221cdb9a92300b3931c423f11b7f660fa460580f3adedf6b20, 7c41b98e313f9ed0d1b0fc33afdb1396a305546beaafb556a2ade8b874e0ce0c",date:"2026-11-23T15:06:51.706Z, 2026-11-23T16:05:49.220Z, 2026-11-23T19:57:10.658Z",candidateSet:"full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"612164d8782b09d8",caseSet:"e6ddd45226ab2155"},attention:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-24T03-55-49.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, 16ecbb89ccff0ddfe807d10cd808e7feaf44afc623d71c1637cee45e0296d103",date:"2026-11-23T15:06:51.706Z, 2026-11-24T03:55:48.869Z",candidateSet:"full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"c3f4a946ccbf1df9",caseSet:"9ee211cf69674928"},conv2d:{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-23T15-54-00.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-24T03-55-49.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, f0509a5a73be99ae19c8d7935cbbbec7a192d717c18193b883cd301fb4568db1, 16ecbb89ccff0ddfe807d10cd808e7feaf44afc623d71c1637cee45e0296d103",date:"2026-11-23T15:06:51.706Z, 2026-11-23T15:54:00.903Z, 2026-11-24T03:55:48.869Z",candidateSet:"full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"d1e470feadf2879e",caseSet:"02186e45558e4151"},"i8a8-linear":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-23T15-53-18.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-23T19-57-12.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-24T03-55-49.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, b85e0950e55ff2b9eb14f788614c5f9e02663539da0bce34bb3fe45f7cd62d8e, 7c41b98e313f9ed0d1b0fc33afdb1396a305546beaafb556a2ade8b874e0ce0c, 16ecbb89ccff0ddfe807d10cd808e7feaf44afc623d71c1637cee45e0296d103",date:"2026-11-23T15:06:51.706Z, 2026-11-23T15:53:17.976Z, 2026-11-23T19:57:10.658Z, 2026-11-24T03:55:48.869Z",candidateSet:"full, full, full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"90d134c66b4e1e91",caseSet:"3d32dc6f10559af2"},"i8a8-attention":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-24T03-55-49.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, 16ecbb89ccff0ddfe807d10cd808e7feaf44afc623d71c1637cee45e0296d103",date:"2026-11-23T15:06:51.706Z, 2026-11-24T03:55:48.869Z",candidateSet:"full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"43c3180afc0bc5cd",caseSet:"8ab1a86b13087640"},"i8a8-conv3d":{sweep:"outputs/workbench/browser-apple-m5/geometry-sweep_2026-11-23T15-06-54.json, outputs/workbench/browser-apple-m2/geometry-sweep_2026-11-24T03-55-49.json",sha256:"afc2d8e55efba83fe92e394f78bc9f065d5597d3ad3cc88071b8d0bdb46f36ad, 16ecbb89ccff0ddfe807d10cd808e7feaf44afc623d71c1637cee45e0296d103",date:"2026-11-23T15:06:51.706Z, 2026-11-24T03:55:48.869Z",candidateSet:"full, full",userAgent:["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"],kernels:"a1666319e42c7dcd",caseSet:"27ce9da45b359b14"}}}};var cT=e=>{let t=n=>Object.freeze({...n});return Object.freeze({id:e.id,...e.match===void 0?{}:{match:Object.freeze({...e.match})},gemmRows:Object.freeze(e.gemmRows.map(n=>Object.freeze({maxRows:n.maxRows,geometry:t(n.geometry)}))),attention:Object.freeze({qk:t(e.attention.qk),pv:t(e.attention.pv)}),conv2d:Object.freeze({rows64:t(e.conv2d.rows64),rows32:t(e.conv2d.rows32)}),i8a8:Object.freeze({linear:Object.freeze(e.i8a8.linear.map(n=>Object.freeze({maxRows:n.maxRows,geometry:t(n.geometry)}))),attentionQk:t(e.i8a8.attentionQk),attentionPv:t(e.i8a8.attentionPv),conv3d:t(e.i8a8.conv3d)}),...e.attentionOnline===void 0?{}:{attentionOnline:Object.freeze({...e.attentionOnline})},...e.linearGemv===void 0?{}:{linearGemv:Object.freeze({sequential:Object.freeze({variant:Object.freeze({...e.linearGemv.sequential.variant}),shapes:Object.freeze(e.linearGemv.sequential.shapes.map(n=>Object.freeze({...n,variant:Object.freeze({...n.variant})})))}),rowsThreadTarget:e.linearGemv.rowsThreadTarget,parallelShapes:Object.freeze(e.linearGemv.parallelShapes.map(n=>Object.freeze({...n})))})},...e.provenance===void 0?{}:{provenance:Object.freeze({...e.provenance.adapters===void 0?{adapter:Object.freeze({...e.provenance.adapter})}:{adapters:Object.freeze(e.provenance.adapters.map(n=>Object.freeze({...n})))},families:Object.freeze(Object.fromEntries(Object.entries(e.provenance.families).map(([n,o])=>[n,Object.freeze({...o,...o.userAgent===void 0?{}:{userAgent:Object.freeze([...o.userAgent])}})]))),...e.provenance.attentionBench===void 0?{}:{attentionBench:Object.freeze({...e.provenance.attentionBench})}})}})},zh=Object.freeze([Db,Wb,zb,qb,Ub].map(cT));var Go=(e,t)=>{if(R("static_quantize params",{count:e}),!Number.isFinite(t)||t<0||Math.fround(t)!==t)throw new y("static_quantize: scale must be non-negative, finite and exactly representable as f32");let n=new Uint32Array(260),o=new Float32Array(1),r=new Uint32Array(o.buffer);if(n[0]=e,n[258]=t===0?1:0,t===0)return n;for(let s=0;s<128;s++){let a=s+.5,i=2**(Math.floor(Math.log2(a))-24),c=s%2===0,u=(a+(c?i:-i))*t;o[0]=u,(o[0]<u||c&&o[0]===u)&&r[0]++,n[1+s]=r[0]}for(let s=0;s<=128;s++)o[0]=s*t,n[129+s]=r[0];return n},ln=128,ka=(e,t="  ")=>`${t}let c_guess = min(u32(bitcast<f32>(magnitude) / bitcast<f32>(${e}(130u)) + 0.5), 128u);
${t}let off_guess = ((c_guess > 0u) & (magnitude < ${e}(c_guess))) |
${t}  ((c_guess < 128u) & (magnitude >= ${e}(c_guess + 1u)));`,Fb=`  var lo = 0u;
  var hi = 128u;
  while (lo < hi) {
    let mid = (lo + hi) >> 1u;
    if (magnitude >= word(1u + mid)) { lo = mid + 1u; }
    else { hi = mid; }
  }`,qh=`fn quantize(bits: u32) -> u32 {
  if (word(258u) != 0u) { return bits; }
  let magnitude = bits & 0x7fffffffu;
  if (magnitude > 0x7f800000u) { return bits | 0x00400000u; }
  let sign = bits & 0x80000000u;
  let cap = select(127u, 128u, sign != 0u);
${ka("word")}
  // The output word of the guess loads with the check (it is discarded when the check fails)
  let guessed = word(129u + min(c_guess, cap));
  if (!off_guess) { return guessed | sign; }
${Fb}
  let level = min(lo, cap);
  return word(129u + level) | sign;
}`,Kb="static_quantize:v2:f32:wg128",Vb=`// karume static_quantize: SRQ with a fixed f32 scale (ADR 0097)
@group(0) @binding(0) var<uniform> params: array<vec4<u32>, 65>;
@group(0) @binding(1) var<storage, read> input: array<u32>;
@group(0) @binding(2) var<storage, read_write> output: array<u32>;
fn word(index: u32) -> u32 { return params[index >> 2u][index & 3u]; }
${qh}
@compute @workgroup_size(${ln})
fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) groups: vec3<u32>) {
  let stride = groups.x * ${ln}u;
  var i = gid.x;
  while (i < word(0u)) {
    output[i] = quantize(input[i]);
    i += stride;
  }
}
`,Hb=(e,t)=>{if(!Number.isSafeInteger(e)||e<0||e%4!==0)throw new y(`static_quantize packed: element count ${e} is not a non-negative integer multiple of 4`);if(t===0)throw new y("static_quantize packed: scale 0 (identity) cannot be represented in packed int8");return Go(e,t)},Xb="static_quantize:v2:packed-i8:wg128",Yb=`// karume static_quantize packed: SRQ with a fixed f32 scale written as 4 int8 codes per u32 word (ADR 0105)
@group(0) @binding(0) var<uniform> params: array<vec4<u32>, 65>;
@group(0) @binding(1) var<storage, read> input: array<u32>;
@group(0) @binding(2) var<storage, read_write> output: array<u32>;
fn word(index: u32) -> u32 { return params[index >> 2u][index & 3u]; }
fn quantizeCode(bits: u32) -> u32 {
  let magnitude = bits & 0x7fffffffu;
${ka("word")}
  var lo = c_guess;
  if (off_guess) {
${Fb.replace("  var lo = 0u;","  lo = 0u;").replace(/^/gm,"  ")}
  }
  let sign = bits & 0x80000000u;
  let level = min(lo, select(127u, 128u, sign != 0u));
  // Negatives are the low 8 bits of the two's complement (level 0 has no sign slot and falls to +0)
  return select(level, (0u - level) & 255u, sign != 0u);
}
// Code storage for one tile (${ln} elements)
var<workgroup> codes: array<u32, ${ln}>;
@compute @workgroup_size(${ln})
fn main(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wg: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let count = word(0u);
  let tiles = (count + ${ln-1}u) / ${ln}u;
  // Tile selection depends on workgroup_id alone = the barrier below is uniform even at the edge
  for (var tile = wg.x; tile < tiles; tile += groups.x) {
    let index = tile * ${ln}u + lid;
    var code = 0u;
    if (index < count) { code = quantizeCode(input[index]); }
    codes[lid] = code;
    workgroupBarrier();
    // The element count is a multiple of 4 (the params check), so a word is either entirely in range
    // or entirely out of range
    if (lid < ${ln/4}u) {
      let base = lid * 4u;
      if (tile * ${ln}u + base < count) {
        output[tile * ${ln/4}u + lid] = codes[base] |
          (codes[base + 1u] << 8u) | (codes[base + 2u] << 16u) | (codes[base + 3u] << 24u);
      }
    }
    // Every thread finishes the reads above before the next tile overwrites codes (WAR)
    workgroupBarrier();
  }
}
`;var nt=e=>{if(e==="i2")return 64;if(e==="i4")return 32;if(e==="i8")return 16;if(e==="f16"||e==="bf16")return 8;if(e==="f32")return 4;let t=e;throw new y(`linear_gemv: unhandled weight storage: ${JSON.stringify(t)}`)},Uh=e=>{if(e==="f16"||e==="bf16"||e==="f32")throw new y(`linear_gemv: row blocks are not supported for ${e} storage (M=1 variant only)`)},Wo=e=>e==="f16"||e==="bf16"||e==="f32",Ii=(e,t)=>{if(Wo(e))throw new y(`linear_gemv_parallel: ${e} storage has no ${t} form (the plain and the staged-activation forms only)`)},Qb=256,Fh=(e,t)=>(t===void 0?void 0:e.sequential.shapes.find(n=>n.storage===t.storage&&n.n===t.n&&n.k===t.k)?.variant)??e.sequential.variant,Pr=64,uT=256,lT=(e,t,n,o,r=e.rowsThreadTarget)=>{if(Uh(t),!Number.isSafeInteger(n)||n<1||n>Pr)throw new y(`linear_gemv: row count ${n} is outside 1..${Pr}`);if(!Number.isSafeInteger(o)||o<1)throw new y(`linear_gemv: column count ${o} is not a positive integer`);let s=uT/nt(t),a=1;for(;a*2<=Math.min(n,s);)a*=2;for(;a>1&&o*Math.ceil(n/a)<r;)a/=2;return a},e0=(e,t,n,o,r)=>({...Fh(e),rows:lT(e,t,n,o,r)}),Bi=(e,t="linear_gemv")=>{let{cols:n,unroll:o}=e;if(!Number.isSafeInteger(n)||n<1||n>Qb)throw new y(`${t}: cols must be an integer in 1..${Qb} (${n})`);if(!Number.isSafeInteger(o)||o<1)throw new y(`${t}: unroll must be a positive integer (${o})`)},t0=e=>{Bi(e);let{rows:t}=e;if(!Number.isSafeInteger(t)||t<1||t>Pr)throw new y(`linear_gemv: rows must be an integer in 1..${Pr} (${t})`)},Mr=(e,t)=>{let n=nt(e),o=_t("linear_gemv",e,t);if(t===void 0)return o;if(o===void 0||t<n)throw new y(`linear_gemv: group_size ${t} is not a power of two that is at least ${n} (1 word = ${n} elements would cross a group)`);return o},va=(e,t,n,o,r)=>{let s=nt(e);if(Mr(e,r),(e==="f16"||e==="bf16"||e==="f32")&&t!==1)throw new y(`linear_gemv params: ${e} storage supports only m=1 (${t})`);if(!Number.isSafeInteger(t)||t<1||t>Pr)throw new y(`linear_gemv params: m must be an integer in 1..${Pr} (${t})`);if(!Number.isSafeInteger(o)||o<0||o%s!==0)throw new y(`linear_gemv params: k must be a non-negative integer multiple of ${s} (${o})`);if(r!==void 0&&o%r!==0)throw new y(`linear_gemv params: k=${o} is not divisible by group_size ${r}`);return Pe("linear",t,n,o)},Mi=8,n0=(e,t,n,o,r)=>{if(!Number.isSafeInteger(t)||t<1||t>Mi)throw new y(`linear_gemv_parallel params: m must be an integer in 1..${Mi} (${t})`);return Wo(e)?(va(e,1,n,o,r),Pe("linear",t,n,o)):va(e,t,n,o,r)},o0=(e,t,n)=>(Bi(n),Mr(e,t),`linear_gemv:v1:f32:c${n.cols}u${n.unroll}${Fe(e)}${Kt(t)}`),r0=(e,t,n)=>(t0(n),Uh(e),Mr(e,t),`linear_gemv:v2:f32:c${n.cols}u${n.unroll}r${n.rows}${Fe(e)}${Kt(t)}`),Ci=(e,t,n=!1,o=!1)=>`@group(0) @binding(1) var<storage, read> x: array<vec4<${o?"u32":"f32"}>>;
// Row starts are 16 B aligned because k % ${e} == 0 (guaranteed by the eligibility check)
@group(0) @binding(2) var<storage, read> w: array<vec4<${t==="f32"?"f32":"u32"}>>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${n?"u32":"f32"}>;
${t==="f16"||t==="bf16"||t==="f32"?"":"@group(0) @binding(5) var<storage, read> wscale: array<f32>;"}`,Nr=(e,t,n,o,r="",s=!1,a=!0)=>{let i=nt(e),c=e==="i4"?`
    let ws${t} = wscale[scale_base + ((unit${t} * ${i}u) >> ${o}u)];`:"",u=a?`
    let xq${t} = ${r}unit${t} * ${i/(s?16:4)}u;`:"";return`    let unit${t} = ${n};
    let pw${t} = w[row_base + unit${t}];${c}${u}`},ao=["x","y","z","w"],Cl=e=>`(${e}) ^ (((${e}) >> 3u) & 7u)`,As=(e,t,n,o,r=!1)=>{if(r){if(e)throw new y("linear_gemv: staged activations take f32 quads only");return`    let ${n} = sx[${Cl(`sx_base + ${o}u`)}];`}if(!e)return`    let ${n} = x[xq${t} + ${o}u];`;let s=o>>2;return`${o%4===0?`    let xp${t}_${s} = x[xq${t} + ${s}u];
`:""}    let ${n} = vec4<f32>(unpack4xI8(xp${t}_${s}.${ao[o&3]})) * dims.x_scale;`},Do=(e,t,n)=>e?`    acc = fma(${t}, ${n}, acc);`:`    acc = acc + ${t} * ${n};`,Bl=e=>`f32(i32(${e}) - 8)`,s0=(e,t=!1,n=!1,o=!1)=>{let r=["x","y","z","w"];return r.map((s,a)=>{let i=`b${e}_${a}`,c=`xa${e}_${a}`,u=`xb${e}_${a}`,l=r.flatMap((d,p)=>{let f=p<2?c:u,h=r[p*2%4],m=r[(p*2+1)%4];return[Do(n,`${f}.${h}`,`(${Bl(`${i}.${d} & 0xFu`)} * ws${e})`),Do(n,`${f}.${m}`,`(${Bl(`${i}.${d} >> 4u`)} * ws${e})`)]}).join(`
`);return`    let ${i} = unpack4xU8(pw${e}.${s});
${As(t,e,c,a*2,o)}
${As(t,e,u,a*2+1,o)}
${l}`}).join(`
`)},a0=(e,t=!1,n=!1,o=!1)=>{let r=["x","y","z","w"];return r.map((s,a)=>{let i=`b${e}_${a}`,c=`xa${e}_${a}`,u=r.map(l=>Do(n,`${c}.${l}`,`(f32(${i}.${l}) * ${it})`)).join(`
`);return`    let ${i} = unpack4xI8(pw${e}.${s});
${As(t,e,c,a,o)}
${u}`}).join(`
`)},dT=(e,t=!1,n=!1)=>{let o=["x","y","z","w"];return o.map((r,s)=>{let a=`h${e}_${s}`,i=`x${e}_${s}`;return`    let ${a} = unpack2x16float(pw${e}.${r});
${As(!1,e,i,Math.floor(s/2),n)}
${Do(t,`${i}.${o[s*2%4]}`,`${a}.x`)}
${Do(t,`${i}.${o[(s*2+1)%4]}`,`${a}.y`)}`}).join(`
`)},pT=(e,t=!1,n=!1)=>{let o=["x","y","z","w"];return o.map((r,s)=>{let a=`b${e}_${s}`,i=`x${e}_${s}`;return`    let ${a} = pw${e}.${r};
${As(!1,e,i,Math.floor(s/2),n)}
${Do(t,`${i}.${o[s*2%4]}`,`bitcast<f32>(${a} << 16u)`)}
${Do(t,`${i}.${o[(s*2+1)%4]}`,`bitcast<f32>(${a} & 0xFFFF0000u)`)}`}).join(`
`)},fT=(e,t=!1,n=!1)=>{let o=["x","y","z","w"].map(r=>Do(t,`xf${e}.${r}`,`pw${e}.${r}`)).join(`
`);return`${n?As(!1,e,`xf${e}`,0,!0):`    let xf${e} = x[xq${e}];`}
${o}`},i0=(e,t=!1,n=!1,o=!1)=>{let r=["x","y","z","w"];return r.flatMap((s,a)=>r.map((i,c)=>{let u=a*4+c,l=`q${e}_${u}`,d=`d${e}_${u}`,p=`x${e}_${u}_0`,f=`${As(t,e,p,u,o)}
${r.map(h=>Do(n,`${p}.${h}`,`${d}.${h}`)).join(`
`)}`;return`    let ${l} = (pw${e}.${s} >> ${c*8}u) & 255u;
    let ${d} = vec4<f32>(vec4<i32>(vec4<u32>(${l}, ${l} >> 2u, ${l} >> 4u, ${l} >> 6u) & vec4<u32>(3u)) - vec4<i32>(2)) * ${it};
${f}`})).join(`
`)},hT=()=>`
fn linear_i2_word(pwa: vec4<u32>, xqa: u32, wscale_v: f32, initial: f32) -> f32 {
  var acc = initial;
${i0("a")}
  return acc;
}
`,mT=(e,t)=>Array.from({length:t},(n,o)=>`    acc${o} = linear_i2_word(pw${e}, xr${o} + xq${e}, wscale_v, acc${o});`).join(`
`),Ir=(e,t,n=!1,o=!1,r=!1)=>e==="f32"?fT(t,o,r):e==="f16"?dT(t,o,r):e==="bf16"?pT(t,o,r):e==="i4"?s0(t,n,o,r):e==="i2"?i0(t,n,o,r):a0(t,n,o,r),Zb=(e,t,n)=>Array.from({length:n},(o,r)=>{let s=e==="i4"?`ws${t}`:"wscale_v";return`    acc${r} = linear_${e}_word(pw${t}, xr${r} + xq${t}, ${s}, acc${r});`}).join(`
`),gT=e=>e==="i2"?hT():e==="f16"||e==="bf16"||e==="f32"?"":`
fn linear_${e}_word(pwa: vec4<u32>, xqa: u32, ${e==="i4"?"wsa":"wscale_v"}: f32, initial: f32) -> f32 {
  var acc = initial;
${e==="i4"?s0("a"):a0("a")}
  return acc;
}
`,Jb=(e,t,n)=>e==="i4"?Zb("i4",t,n):e==="i2"?mT(t,n):Zb("i8",t,n),_a=(e,t,n="col")=>e==="i4"?`
  let scale_base = ${n} * (dims.k >> ${t}u);`:Lt(e,n,"  "),c0=(e,t,n)=>{Bi(n);let o=nt(e),r=Mr(e,t),{cols:s,unroll:a}=n,i=Array.from({length:a},(l,d)=>`${d}`),c=i.map(l=>Nr(e,l,`unit + ${l}u`,r)).join(`
`),u=i.map(l=>Ir(e,l)).join(`
`);return`// karume linear gemv (M=1: out[n] = x[k] \xB7 w\u1D40[n,k] + bias[n], f32${yt(e)}, ${s} cols / wg, ${a} words prefetched)
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
${Ci(o,e)}

@compute @workgroup_size(${s})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let col = gid.x;
  // No shared memory and no barrier, so edge workgroups may return early
  if (col >= dims.n) {
    return;
  }
  let units = dims.k / ${o}u;
  let row_base = col * units;${_a(e,r)}
  var acc = 0.0;
  var unit = 0u;
  // Issue all prefetched weight words **first**, then do the multiply-adds (memory parallelism).
  // Words are still processed in ascending order, so the addition order per output element is the
  // same whatever the prefetch count
  for (; unit + ${a}u <= units; unit = unit + ${a}u) {
${c}
${u}
  }
  // Remainder words (units % ${a} of them) \u2014 walk the same order one word at a time
  for (; unit < units; unit = unit + 1u) {
${Nr(e,"t","unit",r)}
${Ir(e,"t")}
  }
  out[col] = acc + bias[col];
}
`},u0=(e,t,n)=>{t0(n),Uh(e);let o=nt(e),r=Mr(e,t),{cols:s,unroll:a,rows:i}=n,c=Array.from({length:a},(m,w)=>`${w}`),u=Array.from({length:i},(m,w)=>w),l=c.map(m=>Nr(e,m,`unit + ${m}u`,r)).join(`
`),d=c.map(m=>Jb(e,m,i)).join(`
`),p=u.map(m=>`  let xr${m} = min(row0 + ${m}u, dims.m - 1u) * kq;`).join(`
`),f=u.map(m=>`  var acc${m} = 0.0;`).join(`
`),h=u.map(m=>`  if (row0 + ${m}u < dims.m) {
    out[(row0 + ${m}u) * dims.n + col] = acc${m} + bias[col];
  }`).join(`
`);return`// karume linear gemv rows (M\u22652: out[m,n] = x[m,k] \xB7 w\u1D40[n,k] + bias[n], f32${yt(e)}, ${s} cols / wg, ${a} words prefetched, ${i} rows / thread)
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
${Ci(o,e)}${gT(e)}

@compute @workgroup_size(${s})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let col = gid.x;
  // No shared memory and no barrier, so edge workgroups may return early
  if (col >= dims.n) {
    return;
  }
  let units = dims.k / ${o}u;
  let row_base = col * units;
  // The first row of the row block and the start of x per row (in quads). Rows beyond m re-read the
  // last row (only to keep reads in range; write-back is only inside the row count)
  let kq = dims.k / 4u;
  let row0 = gid.y * ${i}u;
${p}${_a(e,r)}
${f}
  var unit = 0u;
  // Issue all prefetched weight words **first**, then do the multiply-adds (memory parallelism).
  // Words are still processed in ascending order, so the addition order per output element is the
  // same whatever the prefetch count
  for (; unit + ${a}u <= units; unit = unit + ${a}u) {
${l}
${d}
  }
  // Remainder words (units % ${a} of them) \u2014 walk the same order one word at a time
  for (; unit < units; unit = unit + 1u) {
${Nr(e,"t","unit",r)}
${Jb(e,"t",i)}
  }
${h}
}
`},Li=[2,4,8],Ll=(e,t,n,o,r,s)=>{if(!(n<1||n>Mi))return e.parallelShapes.find(a=>a.storage===t&&a.n===o&&a.k===r&&a.group===s)},Kh=(e,t,n,o,r,s)=>Ll(e,t,n,o,r,s)?.lanes,Es=(e,t,n,o,r,s)=>{if(un(r,o)&&!(r<=0||r%nt(t)!==0)){if(t==="i4"){if(s===void 0||s%nt("i4")!==0)return}else if(s!==void 0)return;return Kh(e,t,n,o,r,s)}},l0=(e,t,n,o,r,s)=>{if(Wo(t))return;let a=Es(e,t,n,o,r,s);if(a!==void 0)return Ll(e,t,n,o,r,s)?.packedActivations===!0?a:void 0},d0=(e,t,n,o,r,s)=>{let a=Es(e,t,n,o,r,s);if(a===void 0)return;let i=Ll(e,t,n,o,r,s);return i?.stagedActivations===!0&&!i.packedActivations?a:void 0},wT=(e,t)=>Li.findLast(n=>n<=e&&n<=t),p0=(e,t,n,o,r,s)=>{if(n<2||Es(e,t,n,o,r,s)===void 0)return;let i=Ll(e,t,n,o,r,s);if(!(i?.rowBlock===void 0||i.packedActivations))return wT(n,i.rowBlock)},ya=(e,t,n)=>`linear_gemv_parallel${Fe(e)}${Kt(t)}:l${n}`,f0=(e,t,n)=>ji(e,t,n,!1),Vh=(e,t,n)=>`${ya(e,t,n)}:static-quantize:v2`,Hh=(e,t,n,o,r,s)=>{if(t<1||t>Mi)throw new y(`linear static_quantize: supports only m in 1..${Mi}`);Ii(e,"static-quantize");let a=new Uint32Array(264);return a.set(va(e,t,n,o,s)),a.set(Go(t*n,r),4),a},h0=(e,t,n)=>ji(e,t,n,!0),m0=":packed-x-i8",g0=(e,t,n)=>`${ya(e,t,n)}${m0}`,w0=(e,t,n)=>ji(e,t,n,!1,!0),$0=(e,t,n)=>`${Vh(e,t,n)}${m0}`,b0=(e,t,n)=>ji(e,t,n,!0,!0),Xh=(e,t,n)=>`${ya(e,t,n)}:staged-x`,k0=(e,t,n)=>ji(e,t,n,!1,!1,!0),v0=e=>{if(!Number.isFinite(e)||e<=0||Math.fround(e)!==e)throw new y(`linear_gemv packed: activation scale ${e} must be positive, finite and exactly representable as f32`);let t=new Float32Array(1);return t[0]=e,new Uint32Array(t.buffer)[0]},_0=(e,t,n,o,r,s)=>{Ii(e,"packed-activation");let a=va(e,t,n,o,s);return a[3]=v0(r),a},y0=(e,t,n,o,r,s,a)=>{let i=new Uint32Array(268);return i.set(Hh(e,t,n,o,s,a)),i[264]=v0(r),i},$T=()=>`
fn srqWord(index: u32) -> u32 { return dims.srq[index >> 2u][index & 3u]; }
fn quantize(bits: u32) -> u32 {
  if (srqWord(258u) != 0u) { return bits; }
  let magnitude = bits & 0x7fffffffu;
  if (magnitude > 0x7f800000u) { return bits | 0x00400000u; }
  let sign = bits & 0x80000000u;
  let cap = select(127u, 128u, sign != 0u);
${ka("srqWord")}
  let guessed = srqWord(129u + min(c_guess, cap));
  if (!off_guess) { return guessed | sign; }
  var lo = 0u;
${[64,32,16,8,4,2,1].map(e=>`  lo += select(0u, ${e}u, magnitude >= srqWord(lo + ${e}u));`).join(`
`)}
  lo += select(0u, 1u, magnitude >= srqWord(128u));
  let level = min(lo, cap);
  return srqWord(129u + level) | sign;
}
`,bT=(e,t,n,o)=>`  // Edge columns also write a partial sum of 0, so every thread passes the same barriers.
  if (col < dims.n) {
    let units = dims.k / ${nt(e)}u;
    let row_base = col * units;${_a(e,n)}
    for (var unit = lane; unit < units; unit += ${t}u) {
${Nr(e,"t","unit",n,`wg.y * (dims.k / ${o?16:4}u) + `,o)}
${Ir(e,"t",o,!0)}
    }
  }`,kT=(e,t,n)=>{let o=nt(e),r=o/4,s=t*r;return`  // Edge columns load their share of the staged activation and pass every barrier; their hoisted
  // reads take the last column, and their sums are never stored.
  let units = dims.k / ${o}u;
  let col_read = min(col, dims.n - 1u);
  let row_base = col_read * units;${_a(e,n,"col_read")}
  let sx_base = lane * ${r}u;
  let chunks = (units + ${t-1}u) / ${t}u;
  for (var chunk = 0u; chunk < chunks; chunk += 1u) {
    // Chunk c stages the activation quads of words c\xB7${t} \u2026 c\xB7${t} + ${t-1}.
    for (var q = lid; q < ${s}u; q += 128u) {
      let v = chunk * ${s}u + q;
      var staged_quad = vec4<f32>(0.0);
      if (v < dims.k / 4u) {
        staged_quad = x[wg.y * (dims.k / 4u) + v];
      }
      sx[${Cl("q")}] = staged_quad;
    }
    workgroupBarrier();
    let unit = chunk * ${t}u + lane;
    if (col < dims.n && unit < units) {
${Nr(e,"t","unit",n,"",!1,!1)}
${Ir(e,"t",!1,!0,!0)}
    }
    workgroupBarrier();
  }`},ji=(e,t,n,o,r=!1,s=!1)=>{if(![2,4,8,16,32].includes(n))throw new y("linear_gemv_parallel: invalid lane count");if(s&&(r||o))throw new y("linear_gemv_parallel: staged activations exist for the plain variant only");r&&Ii(e,"packed-activation"),o&&Ii(e,"static-quantize");let a=nt(e),i=Mr(e,t);return`// karume linear gemv K parallel (${e}, ${n} lanes/output${r?", packed int8 activations":""}${s?", staged activations":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,${o?`
  rounding_mask: u32,
  srq: array<vec4<u32>, 65>,`:""}${r?`
  x_scale: f32,`:""}
}
@group(0) @binding(0) var<uniform> dims: Dims;
${Ci(a,e,o,r)}${o?$T():""}
var<workgroup> partial: array<f32, 128>;${s?`
var<workgroup> sx: array<vec4<f32>, ${n*(a/4)}u>;`:""}

@compute @workgroup_size(128)
fn main(@builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wg: vec3<u32>) {
  let lane = lid % ${n}u;
  let col = wg.x * ${128/n}u + lid / ${n}u;
  var acc = 0.0;
${s?kT(e,n,i):bT(e,n,i,r)}
  partial[lid] = acc;
  workgroupBarrier();
  for (var width = ${n/2}u; width > 0u; width /= 2u) {
    if (lane < width) {
      partial[lid] = partial[lid] + partial[lid + width];
    }
    workgroupBarrier();
  }
  if (col < dims.n && lane == 0u) {
    out[wg.y * dims.n + col] = ${o?"quantize(bitcast<u32>(partial[lid] + bias[col]) ^ dims.rounding_mask)":"partial[lid] + bias[col]"};
  }
}
`},x0=16384,Yh=(e,t,n)=>(e==="i2"||e==="i4"||e==="i8")&&Li.includes(n)&&dt(128*n*4)+dt(t*(nt(e)/4)*n*16)<=x0,S0=(e,t,n,o)=>`${Xh(e,t,n)}:r${o}`,vT=(e,t,n)=>{let o=Array.from({length:t},(s,a)=>a),r=(s,a,i)=>`    let ${s} = sx[${Cl(`${a*n}u + sx_base + ${i}u`)}];`;return e==="i4"?ao.map((s,a)=>{let i=`bt_${a}`,c=ao.flatMap((l,d)=>[`    let dt_${a}_${d*2} = (${Bl(`${i}.${l} & 0xFu`)} * wst);`,`    let dt_${a}_${d*2+1} = (${Bl(`${i}.${l} >> 4u`)} * wst);`]).join(`
`),u=o.map(l=>{let d=`xat_${a}_${l}`,p=`xbt_${a}_${l}`,f=Array.from({length:8},(h,m)=>`    acc${l} = fma(${m<4?d:p}.${ao[m%4]}, dt_${a}_${m}, acc${l});`).join(`
`);return`${r(d,l,a*2)}
${r(p,l,a*2+1)}
${f}`}).join(`
`);return`    let ${i} = unpack4xU8(pwt.${s});
${c}
${u}`}).join(`
`):e==="i8"?ao.map((s,a)=>{let i=`bt_${a}`,c=ao.map((l,d)=>`    let dt_${a}_${d} = (f32(${i}.${l}) * ${it});`).join(`
`),u=o.map(l=>{let d=`xat_${a}_${l}`,p=ao.map((f,h)=>`    acc${l} = fma(${d}.${f}, dt_${a}_${h}, acc${l});`).join(`
`);return`${r(d,l,a)}
${p}`}).join(`
`);return`    let ${i} = unpack4xI8(pwt.${s});
${c}
${u}`}).join(`
`):ao.flatMap((s,a)=>ao.map((i,c)=>{let u=a*4+c,l=`qt_${u}`,d=`dt_${u}`,p=o.map(f=>{let h=`xt_${u}_${f}`,m=ao.map(w=>`    acc${f} = fma(${h}.${w}, ${d}.${w}, acc${f});`).join(`
`);return`${r(h,f,u)}
${m}`}).join(`
`);return`    let ${l} = (pwt.${s} >> ${c*8}u) & 255u;
    let ${d} = vec4<f32>(vec4<i32>(vec4<u32>(${l}, ${l} >> 2u, ${l} >> 4u, ${l} >> 6u) & vec4<u32>(3u)) - vec4<i32>(2)) * ${it};
${p}`})).join(`
`)},A0=(e,t,n,o)=>{if(![2,4,8,16,32].includes(n))throw new y("linear_gemv_parallel: invalid lane count");if(e!=="i2"&&e!=="i4"&&e!=="i8")throw new y(`linear_gemv_parallel: no row block for ${e} storage`);if(!Yh(e,n,o))throw new y(`linear_gemv_parallel: no row block of ${o} rows for ${e} at ${n} lanes (rows are ${Li.join(" / ")}, and the staged activations and partial sums fit ${x0} B of workgroup storage)`);let r=nt(e),s=Mr(e,t),a=r/4,i=n*a,c=Array.from({length:o},(l,d)=>d),u=(l,d)=>`partial[${l===0?"":`${l*128}u + `}${d}]`;return`// karume linear gemv K parallel rows (${e}, ${n} lanes/output, ${o} rows / thread, staged activations)
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
${Ci(r,e)}
var<workgroup> partial: array<f32, ${128*o}>;
var<workgroup> sx: array<vec4<f32>, ${i*o}u>;

@compute @workgroup_size(128)
fn main(@builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wg: vec3<u32>) {
  let lane = lid % ${n}u;
  let col = wg.x * ${128/n}u + lid / ${n}u;
  // The first row of the row block and the start of x per row (in quads). Rows beyond m re-read the
  // last row (only to keep reads in range; write-back is only inside the row count)
  let kq = dims.k / 4u;
  let row0 = wg.y * ${o}u;
${c.map(l=>`  let xr${l} = min(row0 + ${l}u, dims.m - 1u) * kq;`).join(`
`)}
${c.map(l=>`  var acc${l} = 0.0;`).join(`
`)}
  // Edge columns load their share of the staged activation and pass every barrier; their hoisted
  // reads take the last column, and their sums are never stored.
  let units = dims.k / ${r}u;
  let col_read = min(col, dims.n - 1u);
  let row_base = col_read * units;${_a(e,s,"col_read")}
  let sx_base = lane * ${a}u;
  let chunks = (units + ${n-1}u) / ${n}u;
  for (var chunk = 0u; chunk < chunks; chunk += 1u) {
    // Chunk c stages, per row, the activation quads of words c\xB7${n} \u2026 c\xB7${n} + ${n-1}.
    for (var q = lid; q < ${i}u; q += 128u) {
      let v = chunk * ${i}u + q;
${c.map(l=>`      var staged_quad${l} = vec4<f32>(0.0);
      if (v < kq) {
        staged_quad${l} = x[xr${l} + v];
      }
      sx[${Cl(`${l*i}u + q`)}] = staged_quad${l};`).join(`
`)}
    }
    workgroupBarrier();
    let unit = chunk * ${n}u + lane;
    if (col < dims.n && unit < units) {
${Nr(e,"t","unit",s,"",!1,!1)}
${vT(e,o,i)}
    }
    workgroupBarrier();
  }
${c.map(l=>`  ${u(l,"lid")} = acc${l};`).join(`
`)}
  workgroupBarrier();
  for (var width = ${n/2}u; width > 0u; width /= 2u) {
    if (lane < width) {
${c.map(l=>`      ${u(l,"lid")} = ${u(l,"lid")} + ${u(l,"lid + width")};`).join(`
`)}
    }
    workgroupBarrier();
  }
  if (col < dims.n && lane == 0u) {
${c.map(l=>`    if (row0 + ${l}u < dims.m) {
      out[(row0 + ${l}u) * dims.n + col] = ${u(l,"lid")} + bias[col];
    }`).join(`
`)}
  }
}
`},E0=(e,t,n)=>`${ya(e,t,n)}:subgroup32`,T0=(e,t,n)=>{if(![2,4,8,16,32].includes(n))throw new y("linear_gemv_parallel: invalid lane count");Ii(e,"subgroup");let o=nt(e),r=Mr(e,t);return`enable subgroups, subgroup_size_control;
// karume linear gemv K subgroup32 (${e}, ${n} lanes/output)
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
${Ci(o,e)}

@compute @workgroup_size(128) @subgroup_size(32)
fn main(
  @builtin(subgroup_invocation_id) sub: u32,
  @builtin(subgroup_id) sg: u32,
  @builtin(workgroup_id) wg: vec3<u32>,
) {
  let lane = sub % ${n}u;
  let col = wg.x * ${128/n}u + sg * ${32/n}u + sub / ${n}u;
  var acc = 0.0;
  // All lanes of edge columns also take part in the shuffle. No layout of local ID vs subgroup ID
  // is assumed.
  if (col < dims.n) {
    let units = dims.k / ${o}u;
    let row_base = col * units;${_a(e,r)}
    for (var unit = lane; unit < units; unit += ${n}u) {
${Nr(e,"t","unit",r,"wg.y * (dims.k / 4u) + ")}
${Ir(e,"t",!1,!0)}
    }
  }
  for (var width = ${n/2}u; width > 0u; width /= 2u) {
    let other = subgroupShuffleXor(acc, width);
    if (lane < width) { acc = acc + other; }
  }
  if (col < dims.n && lane == 0u) {
    out[wg.y * dims.n + col] = acc + bias[col];
  }
}
`};var _T=["gemm","attention","conv2d","i8a8-linear","i8a8-attention","i8a8-conv3d"],yT=e=>{if(e.length<2)return`names ${e.length} adapter${e.length===1?"":"s"} (a shared table is derived from two or more)`;let t=new Map;for(let[n,{description:o}]of e.entries()){if(o==="")return`[${n}] has no description (a shared table tells its devices apart by their descriptions)`;let r=t.get(o);if(r!==void 0)return`[${r}] and [${n}] are one device (both ${JSON.stringify(o)} \u2014 a shared table tells its devices apart by their descriptions and names each once)`;t.set(o,n)}},B0={sequential:{variant:{cols:32,unroll:4},shapes:[{storage:"bf16",n:8960,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:6144,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:6144,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:256,variant:{cols:32,unroll:16}},{storage:"bf16",n:4096,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:1536,variant:{cols:16,unroll:16}},{storage:"bf16",n:1536,k:4096,variant:{cols:16,unroll:16}},{storage:"bf16",n:12288,k:1536,variant:{cols:16,unroll:8}},{storage:"bf16",n:1536,k:12288,variant:{cols:16,unroll:16}},{storage:"bf16",n:10752,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:2048,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:512,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:256,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:2048,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:10240,variant:{cols:16,unroll:8}},{storage:"bf16",n:2560,k:256,variant:{cols:16,unroll:16}},{storage:"bf16",n:4096,k:2560,variant:{cols:16,unroll:8}},{storage:"bf16",n:1024,k:2560,variant:{cols:16,unroll:16}},{storage:"bf16",n:2560,k:4096,variant:{cols:16,unroll:8}}]},rowsThreadTarget:16384,parallelShapes:[{storage:"i4",n:8960,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:256,k:1536,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:1536,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:6144,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:6144,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:1536,k:256,group:32,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:512,k:1536,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:1536,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:12288,k:1536,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:1536,k:12288,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:1536,lanes:16,packedActivations:!1},{storage:"i4",n:2048,k:1536,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:256,k:1536,group:512,lanes:32,packedActivations:!1},{storage:"i4",n:1536,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:6144,k:1536,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:1536,k:6144,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"i8",n:1536,k:256,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:1536,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:512,k:1536,group:512,lanes:32,packedActivations:!1},{storage:"i4",n:1536,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i2",n:12288,k:1536,lanes:2,packedActivations:!1},{storage:"i2",n:1536,k:12288,lanes:32,packedActivations:!0},{storage:"i4",n:10752,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2048,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:2560,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:256,k:2560,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:2560,k:2048,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:10240,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:2560,k:10240,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:2560,k:256,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:4096,k:2560,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2560,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:2560,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i8",n:262144,k:2560,lanes:16,packedActivations:!1},{storage:"i4",n:2048,k:2560,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:512,k:2560,group:512,lanes:32,packedActivations:!1},{storage:"i4",n:2560,k:2048,group:2048,lanes:32,packedActivations:!0},{storage:"i4",n:10240,k:2560,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:2560,k:10240,group:2048,lanes:32,packedActivations:!0},{storage:"i8",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"i8",n:2560,k:256,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:2560,group:512,lanes:4,packedActivations:!1},{storage:"i4",n:1024,k:2560,group:512,lanes:32,packedActivations:!1},{storage:"i4",n:2560,k:4096,group:4096,lanes:32,packedActivations:!0},{storage:"i4",n:256,k:3072,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:256,k:1024,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:15360,k:3840,group:32,lanes:4,packedActivations:!1},{storage:"i4",n:8192,k:3840,group:32,lanes:4,packedActivations:!1},{storage:"i4",n:4096,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:3840,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:512,k:3840,group:32,lanes:32,packedActivations:!1,rowBlock:2},{storage:"i4",n:3840,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:3840,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:3840,k:15360,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:262144,k:3840,group:32,lanes:16,packedActivations:!1},{storage:"i4",n:1024,k:7680,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:1024,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:8192,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:4},{storage:"i4",n:4096,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2048,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:2112,k:2816,group:32,lanes:4,packedActivations:!1,rowBlock:2},{storage:"i4",n:1024,k:2816,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:128,k:2816,group:32,lanes:32,packedActivations:!1},{storage:"i4",n:2816,k:4096,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2816,k:8192,group:32,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"i4",n:2816,k:2112,group:32,lanes:32,packedActivations:!1,stagedActivations:!0,rowBlock:2},{storage:"i4",n:262144,k:2816,group:32,lanes:4,packedActivations:!1},{storage:"bf16",n:2048,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:256,k:1536,lanes:32,packedActivations:!1},{storage:"bf16",n:6144,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:1536,k:6144,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:256,lanes:8,packedActivations:!1},{storage:"bf16",n:4096,k:1536,lanes:8,packedActivations:!1},{storage:"bf16",n:512,k:1536,lanes:16,packedActivations:!1},{storage:"bf16",n:1536,k:4096,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:1536,k:12288,lanes:16,packedActivations:!1},{storage:"bf16",n:2048,k:2560,lanes:32,packedActivations:!1,stagedActivations:!0},{storage:"bf16",n:512,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:256,k:2560,lanes:32,packedActivations:!1},{storage:"bf16",n:2560,k:2048,lanes:8,packedActivations:!1},{storage:"bf16",n:2560,k:10240,lanes:16,packedActivations:!1},{storage:"bf16",n:4096,k:2560,lanes:8,packedActivations:!1},{storage:"bf16",n:1024,k:2560,lanes:16,packedActivations:!1},{storage:"bf16",n:2560,k:4096,lanes:16,packedActivations:!1}]},Dl={id:"default",match:{},gemmRows:yi,attention:{qk:_r(),pv:_r()},conv2d:{rows64:Vt(Ot),rows32:Vt(vs)},i8a8:{linear:[{maxRows:Number.POSITIVE_INFINITY,geometry:Gt("linear")}],attentionQk:Gt("attention_qk"),attentionPv:Gt("attention_pv"),conv3d:Gt("conv3d")},linearGemv:B0},C0=e=>({...e,linearGemv:e.linearGemv??B0}),L0=(e,t,n,o)=>{if(!Array.isArray(e))throw new y(`${n}: ${t} is not an array`);if(e.length===0)throw new y(`${n}: ${t} is empty (no geometry matches any row count)`);e.forEach((r,s)=>{if(s===e.length-1){if(r.maxRows!==Number.POSITIVE_INFINITY)throw new y(`${n}: the last maxRows of ${t} must be Infinity (${r.maxRows} \u2014 no rule covers a larger M)`)}else{R(`${n}: ${t}[${s}]`,{maxRows:r.maxRows});let i=e[s+1].maxRows;if(!(r.maxRows<i))throw new y(`${n}: maxRows of ${t} is not strictly increasing ([${s}] ${r.maxRows} \u2192 [${s+1}] ${i} \u2014 no row count is left for the later rule)`)}o(r.geometry,`${n}: ${t}[${s}]`)})},j0=(e,t)=>L0(e,"gemmRows",t,xi),G0=(e,t)=>L0(e,"i8a8.linear",t,so),D0=(e,t)=>e.find(n=>t<=n.maxRows)??e[e.length-1],ot=(e,t,n)=>{if(typeof e!="object"||e===null||Array.isArray(e))throw new y(`${t}: ${n} is not an object`);return{...e}},Br=(e,t,n)=>{if(typeof e=="string")return e;throw new y(`${t}: ${n} is not a string (${e===void 0?"missing":typeof e})`)},jl=(e,t,n)=>e===void 0?void 0:Br(e,t,n),Wl=(e,t,n)=>{let o=[];for(let r=0;r<e.length;r+=1){if(!(r in e))throw new y(`${t}: ${n}[${r}] is missing (a hole in a sparse array)`);o.push(e[r])}return o},Gi=(e,t,n,o)=>{if(typeof e=="number")return e;throw new y(`${t}: ${n}: geometry ${o} must be a positive integer (${String(e)})`)},xT=(e,t,n)=>{if(e==="tb-un"||e==="tas-tb-un")return e;throw new y(`${t}: ${n}: geometry form must be "tb-un", "tas-tb-un" or absent (${JSON.stringify(e)})`)},ST=(e,t,n)=>{if(e==="counter")return e;throw new y(`${t}: ${n}: geometry decode must be "counter" or absent (${JSON.stringify(e)})`)},Qh=(e,t,n)=>{let{regM:o,regN:r,wgX:s,wgY:a,form:i,decode:c}=ot(e,t,n);return{regM:Gi(o,t,n,"regM"),regN:Gi(r,t,n,"regN"),wgX:Gi(s,t,n,"wgX"),wgY:Gi(a,t,n,"wgY"),...i===void 0?{}:{form:xT(i,t,n)},...c===void 0?{}:{decode:ST(c,t,n)}}},R0=(e,t,n,o)=>{if(e.form!==void 0&&!o.form)throw new y(`${t}: ${n}: the skeleton form is taken only by linear / matmul / bmm and conv2d (form ${JSON.stringify(e.form)} \u2014 the fused attention kernels keep the original form)`);if(e.decode!==void 0&&!o.decode)throw new y(`${t}: ${n}: the counter decode is conv2d's alone (decode ${JSON.stringify(e.decode)})`)},AT=(e,t,n)=>{if(e==="vec4")return e;throw new y(`${t}: ${n}: geometry skeleton must be "vec4" or absent (${JSON.stringify(e)})`)},O0=(e,t,n)=>{let{tileK:o,skeleton:r}=ot(e,t,n),s={...Qh(e,t,n),tileK:Gi(o,t,n,"tileK")};return r===void 0?s:{...s,skeleton:AT(r,t,n)}},P0=(e,t,n,o)=>{if(!Array.isArray(e))throw new y(`${t}: ${n} is not an array`);return Wl(e,t,n).map((r,s)=>{let a=ot(r,t,`${n}[${s}]`);if(typeof a.maxRows!="number")throw new y(`${t}: maxRows of ${n}[${s}] is not a number`);return{maxRows:a.maxRows,geometry:o(a.geometry,`${n}[${s}].geometry`)}})},ET=(e,t)=>{let n=ot(e,t,"provenance"),o=(s,a)=>{let i=ot(s,t,a);return{vendor:Br(i.vendor,t,`${a}.vendor`),architecture:Br(i.architecture,t,`${a}.architecture`),device:Br(i.device,t,`${a}.device`),description:Br(i.description,t,`${a}.description`)}};if(n.adapters===void 0)o(n.adapter,"provenance.adapter");else{if(n.adapter!==void 0)throw new y(`${t}: provenance has both adapter and adapters (a table is measured on one adapter or shared by several, not both)`);if(!Array.isArray(n.adapters))throw new y(`${t}: provenance.adapters is not an array`);let s=Wl(n.adapters,t,"provenance.adapters").map((i,c)=>o(i,`provenance.adapters[${c}]`)),a=yT(s);if(a!==void 0)throw new y(`${t}: provenance.adapters ${a}`)}let r=ot(n.families,t,"provenance.families");for(let s of _T)r[s]!==void 0&&TT(r[s],t,`provenance.families.${s}`);n.attentionBench!==void 0&&RT(n.attentionBench,t)},TT=(e,t,n)=>{let o=ot(e,t,n);for(let s of["sweep","sha256","date","candidateSet","kernels","caseSet"])Br(o[s],t,`${n}.${s}`);if(o.userAgent===void 0)return;if(!Array.isArray(o.userAgent))throw new y(`${t}: ${n}.userAgent is not an array`);Wl(o.userAgent,t,`${n}.userAgent`).forEach((s,a)=>Br(s,t,`${n}.userAgent[${a}]`))},RT=(e,t)=>{let n=ot(e,t,"provenance.attentionBench");for(let o of["records","sha256","date","shapes"])Br(n[o],t,`provenance.attentionBench.${o}`);jl(n.kernels,t,"provenance.attentionBench.kernels")},OT=(e,t)=>{let{keyWords:n}=ot(e,t,"attentionOnline");if(n!=="tiled")throw new y(`${t}: attentionOnline.keyWords must be "tiled" (${JSON.stringify(n)} \u2014 omit the field for the form N gives)`)},PT=["f32","f16","bf16","i8","i4","i2"],N0=["i2","i4","i8","bf16","f16","f32"],I0=[2,4,8,16,32],xa=(e,t,n)=>{if(!(typeof e=="number"&&Number.isSafeInteger(e)&&e>=1))throw new y(`${t}: ${n} must be a positive integer (${String(e)})`)},Gl=(e,t,n,o)=>{if(!e.some(r=>r===t))throw new y(`${n}: ${o} must be one of ${e.join(" / ")} (${JSON.stringify(t)})`)},M0=(e,t,n)=>{if(!Array.isArray(e))throw new y(`${t}: ${n} is not an array`);return Wl(e,t,n)},W0=(e,t,n)=>{let{cols:o,unroll:r}=ot(e,t,n);if(typeof o!="number"||typeof r!="number")throw new y(`${t}: ${n}: cols and unroll must be numbers`);Bi({cols:o,unroll:r},`${t}: ${n}`)},NT=(e,t,n)=>{let{storage:o,n:r,k:s,variant:a}=ot(e,t,n);Gl(PT,o,t,`${n}.storage`),xa(r,t,`${n}.n`),xa(s,t,`${n}.k`),W0(a,t,`${n}.variant`)},IT=(e,t,n)=>{let{storage:o,n:r,k:s,group:a,lanes:i,packedActivations:c,stagedActivations:u,rowBlock:l}=ot(e,t,n);if(Gl(N0,o,t,`${n}.storage`),xa(r,t,`${n}.n`),xa(s,t,`${n}.k`),a!==void 0&&xa(a,t,`${n}.group`),Gl(I0,i,t,`${n}.lanes`),typeof c!="boolean")throw new y(`${t}: ${n}.packedActivations is not a boolean`);if(u!==void 0&&u!==!0)throw new y(`${t}: ${n}.stagedActivations must be true or absent (${JSON.stringify(u)})`);let d=N0.find(f=>f===o);if(d!==void 0&&Wo(d)&&(a!==void 0||c))throw new y(`${t}: ${n}: a row of ${String(o)} storage takes no group and no packedActivations`);if(l===void 0)return;if(Gl(Li,l,t,`${n}.rowBlock`),c)throw new y(`${t}: ${n}.rowBlock is set on a row that takes packed activations (the row-blocked kernel reads f32 activations)`);if(d!==void 0&&Wo(d))throw new y(`${t}: ${n}.rowBlock is set on a row of ${d} storage (the row-blocked kernel exists for i2 / i4 / i8 storage)`);let p=I0.find(f=>f===i);if(d===void 0||p===void 0||typeof l!="number"||!Yh(d,p,l))throw new y(`${t}: ${n}.rowBlock ${JSON.stringify(l)} has no kernel for ${JSON.stringify(o)} at ${JSON.stringify(i)} lanes (its staged activations exceed the workgroup storage)`)},MT=(e,t)=>{let{sequential:n,rowsThreadTarget:o,parallelShapes:r}=ot(e,t,"linearGemv"),{variant:s,shapes:a}=ot(n,t,"linearGemv.sequential");W0(s,t,"linearGemv.sequential.variant"),M0(a,t,"linearGemv.sequential.shapes").forEach((i,c)=>NT(i,t,`linearGemv.sequential.shapes[${c}]`)),xa(o,t,"linearGemv.rowsThreadTarget"),M0(r,t,"linearGemv.parallelShapes").forEach((i,c)=>IT(i,t,`linearGemv.parallelShapes[${c}]`))},Zh=e=>{let t=ot(e,"Geometry profile","table"),{id:n}=t;if(typeof n!="string")throw new y(`Geometry profile: id is not a string (${typeof n})`);if(n.length===0)throw new y("Geometry profile: id is empty (diagnostics could not name the selected table)");let o=`Geometry profile '${n}'`;if(t.match!==void 0){let i=ot(t.match,o,"match"),c=jl(i.vendor,o,"match.vendor"),u=jl(i.architecture,o,"match.architecture"),l=jl(i.description,o,"match.description");if(c===""||u===""||l==="")throw new y(`${o}: match vendor / architecture / description must not be an empty string (omit a field that is not specified)`);if(u!==void 0&&c===void 0)throw new y(`${o}: match architecture must be given together with vendor`);if(l!==void 0&&(c===void 0||u===void 0))throw new y(`${o}: match description must be given together with both vendor and architecture`)}j0(P0(t.gemmRows,o,"gemmRows",(i,c)=>{let u=Qh(i,o,c);return R0(u,o,c,{form:!0,decode:!1}),u}),o);let r=ot(t.attention,o,"attention"),s=ot(t.conv2d,o,"conv2d");for(let[i,c,u]of[["attention.qk",r.qk,!1],["attention.pv",r.pv,!1],["conv2d.rows64",s.rows64,!0],["conv2d.rows32",s.rows32,!0]]){let l=Qh(c,o,i);R0(l,o,i,{form:u,decode:u}),xi(l,`${o}: ${i}`)}let a=ot(t.i8a8,o,"i8a8");G0(P0(a.linear,o,"i8a8.linear",(i,c)=>O0(i,o,c)),o);for(let[i,c]of[["i8a8.attentionQk",a.attentionQk],["i8a8.attentionPv",a.attentionPv],["i8a8.conv3d",a.conv3d]])so(O0(c,o,i),`${o}: ${i}`);t.attentionOnline!==void 0&&OT(t.attentionOnline,o),t.linearGemv!==void 0&&MT(t.linearGemv,o),t.provenance!==void 0&&ET(t.provenance,o)},BT=e=>`regM=${e.regM} regN=${e.regN} wgX=${e.wgX} wgY=${e.wgY}${"tileK"in e?` tileK=${e.tileK}`:""}`,z0=(e,t)=>{let n=[],o=(a,i,c)=>{let u=(l,d,p)=>{d>t[p]&&n.push(`${a} (${BT(i)}): ${l} ${d} exceeds ${p} ${t[p]}`)};u("thread count wgX \xD7 wgY",i.wgX*i.wgY,"maxComputeInvocationsPerWorkgroup"),u("wgX",i.wgX,"maxComputeWorkgroupSizeX"),u("wgY",i.wgY,"maxComputeWorkgroupSizeY"),u("shared memory (bytes)",c,"maxComputeWorkgroupStorageSize")},r=(a,i)=>o(a,i,Ol(i,"f32")),s=(a,i)=>o(a,i,Lb(i));if(e.gemmRows.forEach((a,i)=>r(`gemmRows[${i}]`,a.geometry)),r("attention.qk",e.attention.qk),r("attention.pv",e.attention.pv),r("conv2d.rows64",e.conv2d.rows64),r("conv2d.rows32",e.conv2d.rows32),e.i8a8.linear.forEach((a,i)=>s(`i8a8.linear[${i}]`,a.geometry)),s("i8a8.attentionQk",e.i8a8.attentionQk),s("i8a8.attentionPv",e.i8a8.attentionPv),s("i8a8.conv3d",e.i8a8.conv3d),n.length>0)throw new y(`Geometry profile '${e.id}': geometry exceeds the device limits (${n.join(" / ")})`)},q0=(e,t=zh)=>{let n=new Set([Dl.id]),o=new Set;for(let c of t){if(Zh(c),n.has(c.id))throw new y(`Geometry profile '${c.id}': duplicate id (diagnostics could not name the table)`);if(n.add(c.id),c.match===void 0)continue;let{vendor:u,architecture:l,description:d}=c.match;if(u===void 0)throw new y(`Geometry profile '${c.id}': match is empty (only the default profile matches every adapter \u2014 an injection-only table omits match)`);let p=JSON.stringify([u,l??null,d??null]);if(o.has(p))throw new y(`Geometry profile '${c.id}': match (vendor=${u} / architecture=${l??"(unspecified)"} / description=${d??"(unspecified)"}) is the same as another profile's (two tables would match at the same rank)`);o.add(p)}let r=e.description===""?void 0:e.description,s=r===void 0?void 0:t.find(c=>c.match?.vendor===e.vendor&&c.match.architecture===e.architecture&&c.match.description===r);if(s!==void 0)return s;let a=t.find(c=>c.match?.vendor===e.vendor&&c.match.architecture!==void 0&&c.match.architecture===e.architecture&&c.match.description===void 0);return a!==void 0?a:t.find(c=>c.match?.vendor===e.vendor&&c.match.architecture===void 0)??Dl},Di=(e,t)=>(R("Geometry selection",{"row count M":t}),j0(e.gemmRows,`Geometry profile '${e.id}'`),D0(e.gemmRows,t).geometry),U0=(e,t)=>(R("Geometry selection",{"row count M":t}),G0(e.i8a8.linear,`Geometry profile '${e.id}'`),D0(e.i8a8.linear,t).geometry),F0=(e,t)=>{if(t===Ot)return e.conv2d.rows64;if(t===vs)return e.conv2d.rows32;throw new y(`Geometry profile '${e.id}': no class matches conv2d m tile ${t} (only ${Ot} / ${vs})`)};var Sa=class extends Error{name="GpuUnavailableError"},Wi=class extends Error{name="GpuLimitError"},ht=class extends Error{name="GpuFeatureError"},em=["maxBufferSize","maxStorageBufferBindingSize","maxUniformBufferBindingSize","maxStorageBuffersPerShaderStage","maxUniformBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxComputeInvocationsPerWorkgroup","maxComputeWorkgroupSizeX","maxComputeWorkgroupSizeY","maxComputeWorkgroupSizeZ","maxComputeWorkgroupsPerDimension"],tm=(e,t={})=>{let n=Math.min(e.maxBufferSize,t.maxBufferSize??1/0),o={maxBufferSize:n,maxStorageBufferBindingSize:Math.min(e.maxStorageBufferBindingSize,n),maxUniformBufferBindingSize:e.maxUniformBufferBindingSize,maxStorageBuffersPerShaderStage:e.maxStorageBuffersPerShaderStage,maxUniformBuffersPerShaderStage:e.maxUniformBuffersPerShaderStage,maxComputeWorkgroupStorageSize:e.maxComputeWorkgroupStorageSize,maxComputeInvocationsPerWorkgroup:e.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupSizeX:e.maxComputeWorkgroupSizeX,maxComputeWorkgroupSizeY:e.maxComputeWorkgroupSizeY,maxComputeWorkgroupSizeZ:e.maxComputeWorkgroupSizeZ,maxComputeWorkgroupsPerDimension:e.maxComputeWorkgroupsPerDimension};for(let r of em){let s=t[r];s!==void 0&&(o[r]=Math.min(o[r],s))}return o},K0=(e,t)=>{let n=em.filter(o=>t[o]<e[o]).map(o=>`${o}: granted ${t[o]} < required ${e[o]}`);if(n.length>0)throw new Wi(`requiredLimits are not satisfied: ${n.join(", ")}`)},CT=[],V0=(e,t)=>{if(t!==!0)return!1;if(!e.has(_i))throw new ht(`gpuTiming: true was specified, but the adapter lacks '${_i}' (available: ${[...e].sort().join(", ")||"none"}). To continue without timing, omit gpuTiming (= do not request it) or set it to false`);return!0},H0=(e,t)=>{if(t!==!0)return!1;if(!e.has(hs))throw new ht(`shaderF16: true was specified, but the adapter lacks '${hs}' (available: ${[...e].sort().join(", ")||"none"}). The f16 compute variants ('f16' of attentionCompute / linearCompute) cannot be used in this environment \u2014 omit shaderF16 to run on the default f32 path`);return!0},LT=`// karume shader-f16 canary (compare a known answer \u2014 a listed feature is no evidence that it "works")
enable f16;
@group(0) @binding(0) var<storage, read_write> out: array<f32>;

var<workgroup> tile: array<f16, 4>;

@compute @workgroup_size(4)
fn main(@builtin(local_invocation_id) lid: vec3<u32>) {
  // Pass run-time values (derived from lid) through the f16 shared tile \u2014 a path constant folding
  // cannot remove
  tile[lid.x] = f16(1.0 + f32(lid.x) * 0.00048828125);
  workgroupBarrier();
  if (lid.x == 0u) {
    // \u2460 round trip through the shared f16 tile + RTNE (1.0 + 1.0 + 1.0009765625 + 1.001953125)
    var acc = 0.0;
    for (var i = 0u; i < 4u; i = i + 1u) {
      acc = acc + f32(tile[i]);
    }
    out[0] = acc;
    // \u2461 f16 semantics in a constant expression (1 + 2^-11 is a binary16 tie \u2192 the even side, 1.0)
    out[1] = f32(f16(1.0 + 0.00048828125));
  }
}
`,Jh=[4.0029296875,1],Aa=(e,t,n,o="shader-f16")=>Promise.race([t,e.lost.then(r=>{throw new Zn(`${o} canary: device was lost during ${n} (rebuild required)${vi(r)}`)})]),X0=async e=>{let t=Jh.length*4,n=e.createBuffer({size:t,usage:H.STORAGE|H.COPY_SRC}),o=e.createBuffer({size:t,usage:H.COPY_DST|H.MAP_READ});try{let r=await Aa(e,Po(e,"shader-f16 canary",()=>e.createComputePipeline({layout:"auto",compute:{module:e.createShaderModule({code:LT}),entryPoint:"main"}})),"pipeline creation"),s=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}}]}),a=e.createCommandEncoder(),i=a.beginComputePass();i.setPipeline(r),i.setBindGroup(0,s),i.dispatchWorkgroups(1),i.end(),a.copyBufferToBuffer(n,0,o,0,t),e.queue.submit([a.finish()]),await Aa(e,o.mapAsync(Rt.READ),"readback");let c=[...new Float32Array(o.getMappedRange().slice(0))];if(o.unmap(),!Jh.every((l,d)=>c[d]===l))throw new ht(`'${hs}' is listed, but an actual run of the f16 kernel does not match the known answer (expected [${Jh.join(", ")}] / observed [${c.join(", ")}]). The f16 implementation of this environment cannot be trusted (all zeros is the same silent failure as denoland/deno#23125; a mismatch in the first element alone means the rounding through the shared f16 tile did not happen). Omit shaderF16 and run on the default f32 path`)}finally{o.destroy(),n.destroy()}},jT=Object.freeze({vendor:"",architecture:"",device:"",description:"",subgroupMinSize:0,subgroupMaxSize:0,isFallbackAdapter:!1}),nm=e=>e.info??jT,GT=e=>{let n=e.wgslLanguageFeatures;return new Set(n??[])},zl=32,DT=e=>{let t=e?.subgroupMinSize??0,n=e?.subgroupMaxSize??0;if(!(t<=0||n<=0))return t<=zl&&zl<=n?void 0:[t,n]},Y0=(e,t,n,o)=>{if(n!==void 0&&typeof n!="boolean"&&n!=="available")throw new ht("subgroups must be a boolean or 'available'");let r=DT(o);if(n==="available")return e.has("subgroups")&&e.has("subgroup-size-control")&&t.has("subgroup_id")&&r===void 0?["subgroups","subgroup-size-control"]:[];if(n!==!0)return[];for(let s of["subgroups","subgroup-size-control"])if(!e.has(s))throw new ht(`subgroups: true was specified, but the adapter lacks '${s}'`);if(!t.has("subgroup_id"))throw new ht("subgroups: true requires the WGSL language feature 'subgroup_id'");if(r!==void 0)throw new ht(`subgroups: true was specified, but the adapter reports subgroup sizes [${r[0]}, ${r[1]}], which exclude ${zl}: the subgroup forms of the GEMV and of the RMS reduction need ${zl} lanes. Omit subgroups to run the portable forms (subgroups: "available" acquires without the features on such a device)`);return["subgroups","subgroup-size-control"]},om=async e=>{let t=`enable subgroups, subgroup_size_control;
@group(0) @binding(0) var<storage, read_write> out: array<f32>;
var<workgroup> partial: array<f32, 8>;
@compute @workgroup_size(256) @subgroup_size(32)
fn main(@builtin(local_invocation_index) lid: u32,
  @builtin(subgroup_invocation_id) sub: u32, @builtin(subgroup_id) sg: u32,
  @builtin(num_subgroups) count: u32, @builtin(subgroup_size) size: u32) {
  let value = subgroupAdd(f32(lid + 1u));
  if (subgroupElect()) { partial[sg] = value; }
  workgroupBarrier();
  var across = 0.0;
  if (sub < count) { across = partial[sub]; }
  let sum = subgroupAdd(across);
  out[lid] = select(-1.0, sum, size == 32u && count == 8u);
}`,n=e.createBuffer({size:1024,usage:H.STORAGE|H.COPY_SRC}),o=e.createBuffer({size:1024,usage:H.COPY_DST|H.MAP_READ});try{await Aa(e,Po(e,"subgroups canary",()=>{let s=e.createComputePipeline({layout:"auto",compute:{module:e.createShaderModule({code:t}),entryPoint:"main"}}),a=e.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}}]}),i=e.createCommandEncoder(),c=i.beginComputePass();c.setPipeline(s),c.setBindGroup(0,a),c.dispatchWorkgroups(1),c.end(),i.copyBufferToBuffer(n,0,o,0,1024),e.queue.submit([i.finish()])}),"execution","subgroups"),await Aa(e,o.mapAsync(Rt.READ),"readback","subgroups");let r=new Float32Array(o.getMappedRange().slice(0));if(o.unmap(),r.length!==256||r.some(s=>s!==32896))throw new ht("subgroups canary: the 32-lane reduction does not match the known answer")}finally{o.destroy(),n.destroy()}},WT="subgroups-canary-failed",zT=e=>`@karume/runtime: this device advertises 32-lane subgroups, but the subgroups canary failed
  (${e.message}),
  so acquireGpu({ subgroups: "available" }) acquired the device without the subgroup features.
Kernels whose subgroup form is optional take their portable form (the same numbers, more slowly).
Pass subgroups: true to make this an error instead.`,qT=async e=>{try{await om(e);return}catch(t){if(t instanceof Ro)return{notice:void 0};if(t instanceof ht||t instanceof br)return{notice:zT(t)};throw t}},Q0=async e=>{let t=`enable subgroups, subgroup_size_control;
@group(0) @binding(0) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(256) @subgroup_size(32)
fn main(@builtin(local_invocation_index) lid: u32,
  @builtin(subgroup_invocation_id) sub: u32, @builtin(subgroup_id) sg: u32) {
  out[lid] = select(0.0, 1.0, sub == lid % 32u && sg == lid / 32u);
}`,n=e.createBuffer({size:1024,usage:H.STORAGE|H.COPY_SRC}),o=e.createBuffer({size:1024,usage:H.COPY_DST|H.MAP_READ});try{await Aa(e,Po(e,"subgroup lane-mapping probe",()=>{let s=e.createComputePipeline({layout:"auto",compute:{module:e.createShaderModule({code:t}),entryPoint:"main"}}),a=e.createBindGroup({layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}}]}),i=e.createCommandEncoder(),c=i.beginComputePass();c.setPipeline(s),c.setBindGroup(0,a),c.dispatchWorkgroups(1),c.end(),i.copyBufferToBuffer(n,0,o,0,1024),e.queue.submit([i.finish()])}),"execution","subgroups"),await Aa(e,o.mapAsync(Rt.READ),"readback","subgroups");let r=new Float32Array(o.getMappedRange().slice(0));return o.unmap(),r.length===256&&r.every(s=>s===1)}finally{n.destroy(),o.destroy()}},Z0=Symbol("karume.limitCaps"),rm=async(e,t)=>{let n=t??navigator.gpu;if(n===void 0)throw new Sa("navigator.gpu does not exist (an environment without WebGPU; on Node, pass an implementation in AcquireGpuOptions.gpu)");let o=await n.requestAdapter(e);if(o===null)throw new Sa("Cannot obtain a GPUAdapter (no supported GPU / driver)");return{gpu:n,adapter:o}},J0=(e,t,n,o,r,s)=>{let a=tm(e.limits,o[Z0]);if(r!==void 0)try{z0(r,a)}catch(l){throw o1(typeof o.geometryProfile=="function"?n1:t1,l)}let i=V0(e.features,o.gpuTiming),c=H0(e.features,o.shaderF16),u=Y0(e.features,n,s,t);return{limits:a,shaderF16:c,subgroupFeatures:u,requiredFeatures:[...CT,...i?[_i]:[],...c?[hs]:[],...u]}},e1=async(e,t)=>{let n=await e.requestDevice({requiredFeatures:[...t.requiredFeatures],requiredLimits:t.limits});try{K0(t.limits,n.limits),t.shaderF16&&await X0(n)}catch(o){throw n.destroy(),o}return n},ql=async(e={})=>{let t=e.geometryProfile,n=t===void 0||typeof t=="function"?void 0:r1(t,t1),{gpu:o,adapter:r}=await rm(e.adapter,e.gpu),s=nm(r),a=typeof t=="function"?HT(t(s)):n,i=GT(o),c=J0(r,s,i,e,a,e.subgroups),u=await e1(r,c),l=!1,d;try{c.subgroupFeatures.length>0&&(e.subgroups==="available"?d=await qT(u):await om(u),l=d===void 0&&await Q0(u))}catch(p){throw u.destroy(),p}return d===void 0?new ca(u,s,c.limits,i,e.onDeviceLost,a,l):(u.destroy(),UT(o,e,i,a,d.notice))},UT=async(e,t,n,o,r)=>{let{adapter:s}=await rm(t.adapter,e),a=nm(s),i=J0(s,a,n,t,o,!1),c=await e1(s,i),u=new ca(c,a,i.limits,n,t.onDeviceLost,o,!1);return r!==void 0&&u[B].warnOnce(WT,r),u},t1="geometryProfile",n1="geometryProfile (callback return value)",o1=(e,t)=>t instanceof y?new ht(`${e}: ${t.message}`):t,r1=(e,t)=>{try{Zh(e)}catch(n){throw o1(t,n)}return structuredClone(e)},FT=e=>typeof e=="object"&&e!==null&&"then"in e&&typeof e.then=="function",KT=()=>{},VT=e=>{try{Reflect.apply(Promise.prototype.then,e,[void 0,KT])}catch(t){if(!(t instanceof TypeError))throw t}},HT=e=>{if(FT(e))throw VT(e),new ht("geometryProfile: the callback returned a Promise (it must be a synchronous function \u2014 load the saved table before acquireGpu, and let the callback only pick a table from the loaded values)");return e===void 0?void 0:r1(e,n1)},Ul=async(e={})=>{let{adapter:t}=await rm(e.adapter,e.gpu);return tm(t.limits)};var zo=class extends Error{name="SubmitPolicyError"},a1=Object.freeze({timeBudgetMs:100,initialChunkSize:16,minChunkSize:1,maxChunkSize:1024}),sm=e=>({timeBudgetMs:e.timeBudgetMs,initialChunkSize:e.initialChunkSize,minChunkSize:e.minChunkSize,maxChunkSize:e.maxChunkSize}),XT=.5,YT=64,QT=2,ZT=e=>{for(let t of["initialChunkSize","minChunkSize","maxChunkSize"]){let n=e[t];if(!Number.isInteger(n)||n<1)throw new zo(`SubmitPolicy.${t} must be an integer >= 1: ${n}`)}if(e.minChunkSize>e.maxChunkSize)throw new zo(`SubmitPolicy.minChunkSize (${e.minChunkSize}) exceeds maxChunkSize (${e.maxChunkSize})`);if(e.initialChunkSize<e.minChunkSize||e.initialChunkSize>e.maxChunkSize)throw new zo(`SubmitPolicy.initialChunkSize (${e.initialChunkSize}) is outside [${e.minChunkSize}, ${e.maxChunkSize}]`);if(!(e.timeBudgetMs>0)||!Number.isFinite(e.timeBudgetMs))throw new zo(`SubmitPolicy.timeBudgetMs must be a positive finite number: ${e.timeBudgetMs}`)},JT=32,eR=8,Ea=2048,s1=e=>{e.readBuffer.destroy(),e.resolveBuffer.destroy(),e.querySet.destroy()},Fl=class{#e;#t;#n;#o;#s=[];#i=0;#c=0;#r=0;#a=[];#d=0;#u=0;#p;#l=0;#f=0;#h=0;#g=[];#w;#$=0;#b;#v;#x;#y=[];#E=new Map;#T=0;#k;constructor(t,n=a1,o=()=>performance.now()){let r=sm(n);if(ZT(r),this.#e=t,this.#t=t.device,this.#n=r,this.#o=o,this.#x=t.gpuTimingEnabled,this.#x&&r.maxChunkSize*2>Ea)throw new zo(`On a device with GPU timing enabled, SubmitPolicy.maxChunkSize (${r.maxChunkSize}) exceeds the querySet capacity (${r.maxChunkSize*2} queries > ${Ea}). Set maxChunkSize to ${Ea/2} or less, or set gpuTiming: false to turn timing off`)}dispatch(t,n,o,r){let s=o[0]*o[1]*o[2];this.#M(this.#i+s)&&this.#m(),this.#s.push({kind:"dispatch",pipeline:t,bindGroup:n,workgroups:o,work:s,key:r}),this.#i+=s,this.#r+=1,this.#s.length>=this.#R()&&this.#m()}copyBuffer(t,n,o,r,s){this.#s.push({kind:"copy",source:t,sourceOffset:n,destination:o,destinationOffset:r,size:s}),this.#s.length>=this.#R()&&this.#m()}submitPending(){this.#m()}backpressure(){for(this.#f-this.#h>=YT&&this.#O();this.#g[0]?.settled===!0;)this.#g.shift();let t=this.#g[0];if(!(t===void 0||this.#g.length<=QT))return this.#m(),this.#e[B].raceDeviceLost(t.work,"in-flight submit bound wait")}closeMeasurementWindowAfterFence(){this.#C()}discardMeasurementWindow(){this.#p=void 0,this.#l=0,this.#f=0,this.#h=0}discard(){this.#u+=this.#s.filter(t=>t.kind==="dispatch").length,this.#s.length=0,this.#i=0;for(let t of this.#y)s1(t);this.#y.length=0}async flush(){this.#m(),await this.#e[B].raceDeviceLost(this.#t.queue.onSubmittedWorkDone(),"flush"),this.#C(),await this.#A()}async releaseDestroyed(){this.#t.queue.submit([]),await this.#e[B].raceDeviceLost(this.#t.queue.onSubmittedWorkDone(),"the release of destroyed buffers")}get timing(){if(!this.#x)return;let t=[...this.#E].map(([n,o])=>({key:n,...o})).sort((n,o)=>o.ns-n.ns||(n.key<o.key?-1:n.key>o.key?1:0));return{entries:t,totalNs:t.reduce((n,o)=>n+o.ns,0),dispatchCount:t.reduce((n,o)=>n+o.dispatchCount,0),clampedNegativeSamples:this.#T}}resetTiming(){this.#E.clear(),this.#T=0}get submitCount(){return this.#c}get stats(){return{submitCount:this.#c,dispatchCount:this.#r,measuredMs:[...this.#a],measuredCount:this.#d,discardedDispatches:this.#u,currentChunkSize:this.#R(),msPerWorkgroup:this.#v,chunkBudget:{budgetMs:this.#_(),maxEstimatedMs:this.#w,overBudgetChunks:this.#$,maxWindowMeanMs:this.#b,...this.#k===void 0?{}:{submitGpuTime:{submits:this.#k.submits,maxNs:this.#k.maxNs,unbackedSubmits:this.#k.unbackedSubmits,...this.#k.maxUnbackedNs===void 0?{}:{maxUnbackedNs:this.#k.maxUnbackedNs},maxDispatchNs:this.#k.maxDispatchNs,...this.#k.maxDispatchKey===void 0?{}:{maxDispatchKey:this.#k.maxDispatchKey}}}}}}#_(){return this.#n.timeBudgetMs*XT}#R(){return this.#v===void 0?this.#n.initialChunkSize:this.#n.maxChunkSize}#M(t){let n=this.#v;return n===void 0||this.#s.length<this.#n.minChunkSize?!1:t*n>this.#_()}#m(){let t=this.#s;if(t.length===0)return;this.#s=[];let n=this.#i;this.#i=0;let o=this.#t.createCommandEncoder();this.#x&&!this.#e[B].timingSuspended()?this.#P(o,t,this.#v!==void 0):this.#N(o,t);let r=this.#o();this.#t.queue.submit([o.finish()]),this.#c+=1,this.#p??=r,this.#l+=n,this.#f+=1,this.#S(n)}#O(){this.#h=this.#f;let t={work:this.#t.queue.onSubmittedWorkDone(),settled:!1},n=()=>{t.settled=!0};t.work.then(n,n),this.#g.push(t)}#S(t){let n=this.#v;if(n===void 0)return;let o=t*n;(this.#w===void 0||o>this.#w)&&(this.#w=o),o>this.#_()&&(this.#$+=1)}#N(t,n){let o;for(let r of n){if(r.kind==="copy"){o?.end(),o=void 0,t.copyBufferToBuffer(r.source,r.sourceOffset,r.destination,r.destinationOffset,r.size);continue}o??=t.beginComputePass(),o.setPipeline(r.pipeline),o.setBindGroup(0,r.bindGroup),o.dispatchWorkgroups(...r.workgroups)}o?.end()}#P(t,n,o){let r=n.filter(f=>f.kind==="dispatch");if(r.length===0){this.#N(t,n);return}let s=r.length*2;if(s>Ea)throw new zo(`GPU timing querySet capacity exceeded (${r.length} dispatches = ${s} queries > ${Ea}). Set SubmitPolicy.maxChunkSize to ${Ea/2} or less, or set gpuTiming: false to turn timing off`);let a=s*eR,i=[],c;try{let f=this.#t.createQuerySet({type:"timestamp",count:s});i.push(f);let h=this.#t.createBuffer({size:a,usage:H.QUERY_RESOLVE|H.COPY_SRC});i.push(h);let m=this.#t.createBuffer({size:a,usage:H.COPY_DST|H.MAP_READ});c={querySet:f,resolveBuffer:h,readBuffer:m,entries:r.map(w=>({key:w.key,work:w.work})),backed:o}}catch(f){for(let h of i)h.destroy();throw f}this.#y.push(c);let{querySet:u,resolveBuffer:l,readBuffer:d}=c,p=0;for(let f of n){if(f.kind==="copy"){t.copyBufferToBuffer(f.source,f.sourceOffset,f.destination,f.destinationOffset,f.size);continue}let h=t.beginComputePass({timestampWrites:{querySet:u,beginningOfPassWriteIndex:p*2,endOfPassWriteIndex:p*2+1}});h.setPipeline(f.pipeline),h.setBindGroup(0,f.bindGroup),h.dispatchWorkgroups(...f.workgroups),h.end(),p+=1}t.resolveQuerySet(u,0,s,l,0),t.copyBufferToBuffer(l,0,d,0,a)}async#A(){if(this.#y.length===0)return;let t=this.#y;this.#y=[];try{await this.#e[B].raceDeviceLost(Promise.all(t.map(n=>n.readBuffer.mapAsync(Rt.READ))),"timestamp collection");for(let n of t){let o=new BigUint64Array(n.readBuffer.getMappedRange());this.#L(n.entries,o),this.#j(n,o),n.readBuffer.unmap()}}finally{for(let n of t)s1(n)}}#L(t,n){for(let[o,r]of t.entries()){let s=n[o*2+1]-n[o*2];s<0n&&(this.#T+=1);let a=this.#E.get(r.key)??{ns:0,dispatchCount:0,workgroupCount:0};a.ns+=s<0n?0:Number(s),a.dispatchCount+=1,a.workgroupCount+=r.work,this.#E.set(r.key,a)}}#j(t,n){let o=n[0],r=n[0];for(let i of n)i<o&&(o=i),i>r&&(r=i);let s=Number(r-o),a=this.#k??={submits:0,maxNs:0,unbackedSubmits:0,maxUnbackedNs:void 0,maxDispatchNs:0,maxDispatchKey:void 0};a.submits+=1,a.maxNs=Math.max(a.maxNs,s),t.backed||(a.unbackedSubmits+=1,a.maxUnbackedNs=Math.max(a.maxUnbackedNs??0,s));for(let[i,c]of t.entries.entries()){let u=n[i*2+1]-n[i*2],l=u<0n?0:Number(u);l>a.maxDispatchNs&&(a.maxDispatchNs=l,a.maxDispatchKey=c.key)}}#C(){let t=this.#p;if(t===void 0)return;let n=this.#o()-t,o=this.#l,r=n/this.#f;(this.#b===void 0||r>this.#b)&&(this.#b=r),this.#p=void 0,this.#l=0,this.#f=0,this.#h=0,this.#a.push(n),this.#a.length>JT&&this.#a.shift(),this.#d+=1,n>0&&o>0&&(this.#v=n/o)}};var E=class extends Error{name="OpContractError"},zi=["neg","abs","exp","log","log1p","sqrt","sin","tanh","sigmoid","relu","gelu","gelu_tanh","bitwise_not","clamp","clamp_min","leaky_relu","ge_scalar","le_scalar","gt_scalar"],qi=["add","sub","mul","div","ge","bitwise_and"],Ui=["sum","amax","amin"],Ta="argmax",Cr="topk",mt="where",Fi="cumsum",Kl="matmul",Ki="bmm",Vi="gather",Tn="cast",io="reshape",Hi="permute",Ra="expand",Xi="slice",Yi="cat",Qi="pad",Zi="flip",Lr="sym_prefix_slice",dn="linear",qo="layer_norm",Ji="attention",Yt="state_append",Uo="rms_norm",co="static_quantize",ec="softmax",Ts="safe_softmax",uo="embedding",tc="masked_fill",lo="conv1d",Rs="conv2d",Os="conv3d",Ps="conv_transpose1d",nc="deform_conv2d",oc="upsample_bilinear2d",rc="group_norm",am=["gru_scan","gru_scan_reverse"],sc="gated_delta_scan",Le="expert_linear",St=new Map([[dn,1],[lo,1],[Rs,1],[Os,1],[Ps,1],[uo,0],[Le,2]]),im=new Map([[dn,0],[lo,0],[Rs,0],[Os,0],[Ps,1],[uo,0],[Le,0]]);var tR=11754943508222875e-54,jr=e=>{if(!Number.isFinite(e)||e<=0)return"not-positive";let t=Math.fround(e);if(t<tR)return"subnormal";if(!Number.isFinite(t))return"overflow"};var c1=(e,t)=>{if(!ah(e))throw new E(`${t}: cast target is not a semantic dtype (${Cn.join(" / ")}): ${JSON.stringify(e)}`);return e},cm=(e,t)=>c1(Object.hasOwn(e,"to")?e.to:void 0,`${t} attrs.to`),u1={to:(e,t)=>{c1(e,t)}},l1=(e,t)=>{if(!Array.isArray(e)||e.length===0)throw new E(`${t}: permute dims is not a non-empty array: ${JSON.stringify(e)}`);let n=e.map(o=>{if(typeof o!="number"||!Number.isSafeInteger(o)||o<0)throw new E(`${t}: permute dims has an element that is not a non-negative integer: ${JSON.stringify(e)}`);return o});if(new Set(n).size!==n.length)throw new E(`${t}: permute dims [${n.join(",")}] has duplicates`);return n},Gr=(e,t)=>l1(Object.hasOwn(e,"dims")?e.dims:void 0,`${t} attrs.dims`),d1={dims:(e,t)=>{l1(e,t)}},ce=(e,t)=>Object.hasOwn(e,t)?e[t]:void 0,X=(e,t,n)=>{if(typeof e!="number"||!Number.isSafeInteger(e)||e<n)throw new E(`${t}: not an integer >= ${n}: ${JSON.stringify(e)}`);return e},p1={dim:(e,t)=>{X(e,t,0)},start:(e,t)=>{X(e,t,0)},end:(e,t)=>{X(e,t,0)}},Rn=(e,t)=>({dim:X(ce(e,"dim"),`${t} attrs.dim`,0),start:X(ce(e,"start"),`${t} attrs.start`,0),end:X(ce(e,"end"),`${t} attrs.end`,0)}),um={dim:(e,t)=>{X(e,t,0)}},fo=(e,t)=>X(ce(e,"dim"),`${t} attrs.dim`,0),Ns=(e,t)=>X(ce(e,"dim"),`${t} attrs.dim`,0),f1={left:(e,t)=>{X(e,t,0)},right:(e,t)=>{X(e,t,0)}},ac=(e,t)=>({left:X(ce(e,"left"),`${t} attrs.left`,0),right:X(ce(e,"right"),`${t} attrs.right`,0)}),i1=["dim","coeff","offset"],h1=(e,t)=>{if(!Array.isArray(e)||e.length===0)throw new E(`${t}: sym_prefix_slice slices is not a non-empty array: ${JSON.stringify(e)}`);let n=e.map((r,s)=>{let a=`${t}[${s}]`;if(typeof r!="object"||r===null||Array.isArray(r))throw new E(`${a}: not an object: ${JSON.stringify(r)}`);let i=r,c=Object.keys(i).filter(u=>!i1.some(l=>l===u));if(c.length>0)throw new E(`${a}: unknown keys [${c.sort().join(", ")}]`);for(let u of i1)if(!Object.hasOwn(i,u))throw new E(`${a}: key '${u}' is missing`);return{dim:X(i.dim,`${a}.dim`,0),coeff:X(i.coeff,`${a}.coeff`,1),offset:X(i.offset,`${a}.offset`,0)}}),o=n.map(r=>r.dim);if(new Set(o).size!==o.length)throw new E(`${t}: sym_prefix_slice slices has the same dim twice`);return n},m1=(e,t)=>{if(typeof e!="string"||!$i(e))throw new E(`${t}: sym_prefix_slice sym is not a symbol name: ${JSON.stringify(e)}`);return e},g1={sym:(e,t)=>{m1(e,t)},slices:(e,t)=>{h1(e,t)}},ic=(e,t)=>({sym:m1(ce(e,"sym"),`${t} attrs.sym`),slices:h1(ce(e,"slices"),`${t} attrs.slices`)}),w1=(e,t)=>{if(!Array.isArray(e)||e.length!==1)throw new E(`${t}: layer_norm normalized_shape must be an array of length 1 (only last-dimension normalisation can run): ${JSON.stringify(e)}`);return[X(e[0],`${t}[0]`,1)]},Pa=(e,t,n)=>{let o=typeof e=="number"?jr(e):"not-positive";if(typeof e!="number"||o==="not-positive")throw new E(`${t}: ${n} eps is not a finite positive number: ${JSON.stringify(e)}`);if(o==="subnormal")throw new E(`${t}: ${n} eps does not round to a normal f32 number (an FTZ implementation would run with eps=0 on the GPU side only): ${JSON.stringify(e)}`);if(o==="overflow")throw new E(`${t}: ${n} eps becomes infinite when rounded to f32 (the GPU side alone would run with eps=Inf): ${JSON.stringify(e)}`);return e},Dn=(e,t,n)=>{if(typeof e!="number"||!Number.isFinite(e))throw new E(`${t}: ${n} is not a finite number: ${JSON.stringify(e)}`);if(!Number.isFinite(Math.fround(e)))throw new E(`${t}: ${n} becomes infinite when rounded to f32: ${JSON.stringify(e)}`);return e},$1=(e,t)=>Dn(e,t,"masked_fill value"),b1={eps:(e,t)=>{Pa(e,t,"layer_norm")},normalized_shape:(e,t)=>{w1(e,t)}},k1={eps:(e,t)=>{Pa(e,t,"rms_norm")}},Fo=(e,t)=>Pa(ce(e,"eps"),`${t} attrs.eps`,"rms_norm"),lm={dim:(e,t)=>{X(e,t,0)}},v1={scale:(e,t)=>{Dn(e,t,"attention scale")}},Is=(e,t)=>Dn(ce(e,"scale"),`${t} attrs.scale`,"attention scale"),dm={window:(e,t)=>{X(e,t,1)}},pm={readonly:(e,t)=>{if(e!==!0)throw new E(`${t}: ${JSON.stringify(e)} is not allowed (readonly accepts only true \u2014 omitting the field means the states form that also reads this step's k/v)`)}},Wn=(e,t)=>Object.hasOwn(e,"readonly")?(pm.readonly(e.readonly,`${t} attrs.readonly`),!0):!1,_1={band:(e,t)=>{X(e,t,0)}},Ko=(e,t)=>Object.hasOwn(e,"band")?X(e.band,`${t} attrs.band`,0):void 0,Dt=(e,t)=>Object.hasOwn(e,"window")?X(e.window,`${t} attrs.window`,1):void 0,y1={padding_idx:(e,t)=>{X(e,t,-1)}},x1={value:(e,t)=>{$1(e,t)}},S1={min:(e,t)=>{Dn(e,t,"clamp min")},max:(e,t)=>{Dn(e,t,"clamp max")}},A1={min:(e,t)=>{Dn(e,t,"clamp_min min")}},E1={negative_slope:(e,t)=>{Dn(e,t,"leaky_relu negative_slope")}},Vl={value:(e,t)=>{Dn(e,t,"comparison op value")}},T1={dim:(e,t)=>{X(e,t,0)}},R1={dim:(e,t)=>{X(e,t,0)}},O1={k:(e,t)=>{X(e,t,1)}},P1={dilation:(e,t)=>{X(e,t,1)},groups:(e,t)=>{X(e,t,1)},padding:(e,t)=>{X(e,t,0)},stride:(e,t)=>{X(e,t,1)}},N1={padding:(e,t)=>{X(e,t,0)},stride:(e,t)=>{X(e,t,1)}},Dr=(e,t)=>({normalizedShape:w1(ce(e,"normalized_shape"),`${t} attrs.normalized_shape`),eps:Pa(ce(e,"eps"),`${t} attrs.eps`,"layer_norm")}),cc=(e,t)=>X(ce(e,"dim"),`${t} attrs.dim`,0),fm=(e,t)=>$1(ce(e,"value"),`${t} attrs.value`),hm=(e,t)=>X(ce(e,"dim"),`${t} attrs.dim`,0),uc=(e,t)=>X(ce(e,"dim"),`${t} attrs.dim`,0),Vo=(e,t)=>X(ce(e,"k"),`${t} attrs.k`,1),Hl=new Map([["clamp",["min","max"]],["clamp_min",["min"]],["leaky_relu",["negative_slope"]],["ge_scalar",["value"]],["le_scalar",["value"]],["gt_scalar",["value"]]]),Na=e=>Hl.get(e)?.length??0,po=(e,t,n,o)=>{if(!Array.isArray(e)||e.length!==2)throw new E(`${t}: ${o} is not an array [H, W] of length 2: ${JSON.stringify(e)}`);return[X(e[0],`${t}[0]`,n),X(e[1],`${t}[1]`,n)]},I1={dilation:(e,t)=>{po(e,t,1,"conv2d dilation")},groups:(e,t)=>{X(e,t,1)},padding:(e,t)=>{po(e,t,0,"conv2d padding")},stride:(e,t)=>{po(e,t,1,"conv2d stride")}},lc=(e,t)=>({stride:po(ce(e,"stride"),`${t} attrs.stride`,1,"conv2d stride"),padding:po(ce(e,"padding"),`${t} attrs.padding`,0,"conv2d padding"),dilation:po(ce(e,"dilation"),`${t} attrs.dilation`,1,"conv2d dilation"),groups:X(ce(e,"groups"),`${t} attrs.groups`,1)}),Oa=(e,t,n,o)=>{if(!Array.isArray(e)||e.length!==3)throw new E(`${t}: ${o} is not an array [T, H, W] of length 3: ${JSON.stringify(e)}`);return[X(e[0],`${t}[0]`,n),X(e[1],`${t}[1]`,n),X(e[2],`${t}[2]`,n)]},M1={dilation:(e,t)=>{Oa(e,t,1,"conv3d dilation")},groups:(e,t)=>{X(e,t,1)},padding:(e,t)=>{Oa(e,t,0,"conv3d padding")},stride:(e,t)=>{Oa(e,t,1,"conv3d stride")}},Wr=(e,t)=>({stride:Oa(ce(e,"stride"),`${t} attrs.stride`,1,"conv3d stride"),padding:Oa(ce(e,"padding"),`${t} attrs.padding`,0,"conv3d padding"),dilation:Oa(ce(e,"dilation"),`${t} attrs.dilation`,1,"conv3d dilation"),groups:X(ce(e,"groups"),`${t} attrs.groups`,1)}),B1={padding:(e,t)=>{po(e,t,0,"deform_conv2d padding")}},dc=(e,t)=>({padding:po(ce(e,"padding"),`${t} attrs.padding`,0,"deform_conv2d padding")}),C1={output_size:(e,t)=>{po(e,t,1,"upsample_bilinear2d output_size")}},L1={eps:(e,t)=>{Pa(e,t,"group_norm")},num_groups:(e,t)=>{X(e,t,1)}},Ms=(e,t)=>({groups:X(ce(e,"num_groups"),`${t} attrs.num_groups`,1),eps:Pa(ce(e,"eps"),`${t} attrs.eps`,"group_norm")}),mm=(e,t)=>({outputSize:po(ce(e,"output_size"),`${t} attrs.output_size`,1,"upsample_bilinear2d output_size")}),Bs=(e,t)=>({stride:X(ce(e,"stride"),`${t} attrs.stride`,1),padding:X(ce(e,"padding"),`${t} attrs.padding`,0),dilation:X(ce(e,"dilation"),`${t} attrs.dilation`,1),groups:X(ce(e,"groups"),`${t} attrs.groups`,1)}),pc=(e,t)=>({stride:X(ce(e,"stride"),`${t} attrs.stride`,1),padding:X(ce(e,"padding"),`${t} attrs.padding`,0)}),j1=(e,t)=>{let n=Dn(e,t,"static_quantize scale");if(n<0||Math.fround(n)!==n)throw new E(`${t}: static_quantize scale must be non-negative and an exact f32 value`);return n},G1={scale:(e,t)=>{j1(e,t)}},zn=(e,t)=>j1(ce(e,"scale"),`${t} attrs.scale`);var Yl=1,zr=["f32"],gm=["f32","i32"],Xl=["bool"],nR=["f32","bool"],wm=["i32"],$m=Cn,bm={},oR=new Map([["mul",gm],["sub",gm],["bitwise_not",Xl],["bitwise_and",Xl],["sum",nR],[io,$m],[Ra,$m],[Lr,gm]]),rR=e=>oR.get(e)??zr,sR=new Map([["ge",[new Map([["f32","bool"]])]],["ge_scalar",[new Map([["f32","bool"]])]],["le_scalar",[new Map([["f32","bool"]])]],["gt_scalar",[new Map([["f32","bool"]])]],["sum",[new Map([["f32","f32"],["bool","i32"]])]],[mt,[new Map([["bool","f32"]])]],[Ta,[new Map([["f32","i32"]])]],[Cr,[new Map,new Map([["f32","i32"]])]],[Yt,[]]]),aR=[new Map],hc=(e,t,n)=>{let o=Hl.get(e.name);if(o===void 0)return[];let r=o.map(s=>Dn(ce(t,s),`${n} attrs.${s}`,`op '${e.name}' ${s}`));if(e.name==="clamp"&&r[0]>r[1])throw new E(`${n}: clamp min ${r[0]} exceeds max ${r[1]}`);return r},iR=e=>e.kind==="uniform"?e.accept:Cn.filter(t=>e.slots.some(n=>n.includes(t))),ge=(e,t=bm)=>Cs(e,{kind:"uniform",accept:rR(e)},t),cR=e=>e.kind==="uniform"?e.accept:e.slots[0],Cs=(e,t,n=bm)=>{let o=cR(t),r=(sR.get(e)??aR).map(s=>new Map(o.map(a=>[a,s.get(a)??a])));return{dtypes:iR(t),slotDtypes:t,outputDtypes:r,attrs:n}},uR=new Map([["clamp",S1],["clamp_min",A1],["leaky_relu",E1],["ge_scalar",Vl],["le_scalar",Vl],["gt_scalar",Vl]]),mc=new Map([...zi.map(e=>[e,{...ge(e,uR.get(e)??bm),kind:"unary",name:e,arity:1}]),...qi.map(e=>[e,{...ge(e),kind:"binary",name:e,arity:2}]),...Ui.map(e=>[e,{...ge(e,R1),kind:"rowReduce",name:e,arity:1}]),[mt,{...Cs(mt,{kind:"perSlot",slots:[Xl,zr,zr]}),kind:"where",name:mt,arity:3}],[Fi,{...ge(Fi,T1),kind:"cumsum",name:Fi,arity:1}],[Kl,{...ge(Kl),kind:"matmul",name:Kl,arity:2}],[Ki,{...ge(Ki),kind:"bmm",name:Ki,arity:2}],[Vi,{...Cs(Vi,{kind:"perSlot",slots:[zr,wm]}),kind:"gather",name:Vi,arity:2}],[Ta,{...ge(Ta),kind:"argmax",name:Ta,arity:1}],[Cr,{...ge(Cr,O1),kind:"topk",name:Cr,arity:1}],[Tn,{...Cs(Tn,{kind:"uniform",accept:$m},u1),kind:"cast",name:Tn,arity:1}],[io,{...ge(io),kind:"reshape",name:io,arity:1}],[Hi,{...ge(Hi,d1),kind:"permute",name:Hi,arity:1}],[Ra,{...ge(Ra),kind:"expand",name:Ra,arity:1}],[Xi,{...ge(Xi,p1),kind:"slice",name:Xi,arity:1}],[Yi,{...ge(Yi,um),kind:"cat",name:Yi,arity:2,variadic:!0}],[Qi,{...ge(Qi,f1),kind:"pad",name:Qi,arity:1}],[Zi,{...ge(Zi,um),kind:"flip",name:Zi,arity:1}],[Lr,{...ge(Lr,g1),kind:"symPrefixSlice",name:Lr,arity:1}],[dn,{...ge(dn),kind:"linear",name:dn,arity:3}],[qo,{...ge(qo,b1),kind:"layerNorm",name:qo,arity:3}],[Uo,{...ge(Uo,k1),kind:"rmsNorm",name:Uo,arity:2}],[co,{...ge(co,G1),kind:"staticQuantize",name:co,arity:1}],[ec,{...ge(ec,lm),kind:"softmax",name:ec,arity:1}],[Ts,{...ge(Ts,lm),kind:"safeSoftmax",name:Ts,arity:1}],[Ji,{...ge(Ji,v1),kind:"attention",name:Ji,arity:3,maxArity:4,optionalAttrs:{...dm,...pm},plainOptionalAttrs:_1,readonlyArity:Yl,states:{keys:["k","v"],required:!1}}],[Yt,{...ge(Yt),kind:"stateAppend",name:Yt,arity:1,optionalAttrs:dm,states:{keys:["slot"],required:!0}}],[uo,{...Cs(uo,{kind:"perSlot",slots:[zr,wm]},y1),kind:"embedding",name:uo,arity:2}],[tc,{...Cs(tc,{kind:"perSlot",slots:[zr,Xl]},x1),kind:"maskedFill",name:tc,arity:2}],[lo,{...ge(lo,P1),kind:"conv1d",name:lo,arity:3}],[Rs,{...ge(Rs,I1),kind:"conv2d",name:Rs,arity:3}],[Os,{...ge(Os,M1),kind:"conv3d",name:Os,arity:3}],[Ps,{...ge(Ps,N1),kind:"convTranspose1d",name:Ps,arity:3}],[nc,{...ge(nc,B1),kind:"deformConv2d",name:nc,arity:5}],[oc,{...ge(oc,C1),kind:"upsampleBilinear2d",name:oc,arity:1}],[rc,{...ge(rc,L1),kind:"groupNorm",name:rc,arity:3}],...am.map(e=>[e,{...ge(e),kind:"gruScan",name:e,arity:4}]),[sc,{...ge(sc),kind:"gatedDeltaScan",name:sc,arity:5}],[Le,{...Cs(Le,{kind:"perSlot",slots:[zr,wm,zr]}),kind:"expertLinear",name:Le,arity:3}]]),km=e=>Object.keys(e.attrs),D1=e=>e.optionalAttrs===void 0?[]:Object.keys(e.optionalAttrs),W1=e=>e.plainOptionalAttrs===void 0?[]:Object.keys(e.plainOptionalAttrs),fc=e=>e.outputDtypes.length,Ql=e=>{let t=e.slotDtypes;return t.kind==="uniform"?Array.from({length:e.maxArity??e.arity},()=>t.accept):t.slots},gc=Cn,lR=()=>{let e=St.get(Le);if(e===void 0)throw new Error(`${Le} has no weight slot in WEIGHT_SLOTS`);return e},wc={ops:new Map([...mc].map(([e,t])=>[e,{dtypes:new Set(t.dtypes),slotDtypes:Ql(t).map(n=>new Set(n)),outDtypes:t.kind==="cast"?[new Set(Cn)]:t.outputDtypes.map(n=>new Set(n.values())),attrKeys:new Set([...km(t),...D1(t),...W1(t)])}])),storage:new Set(["f32","f16","bf16","i8","i4","i2","i32"]),opBoundStorage:new Map([["i4f16",new Map([[Le,lR()]])]]),io:new Set(gc)};var z1=(e,t)=>e.variadic===!0?t>=e.arity:t>=e.arity&&t<=(e.maxArity??e.arity),q1=e=>e.variadic===!0?`${e.arity} or more`:e.maxArity===void 0?`${e.arity}`:`${e.arity} or ${e.maxArity}`,Zl=(e,t,n,o)=>{if(!z1(e,t))throw new E(`${o}: op '${e.name}' ${n} is ${t} (contract: ${q1(e)})`)},Ls=e=>{let t=mc.get(e);if(t===void 0)throw new E(`op '${e}' is not in the contract table`);return t},Jl=(e,t)=>{let n=Ls(e.op),o=Object.keys(e.states);if(fR(n,e,o,t),pR(n,e,o,t)){if(e.ins.length!==n.readonlyArity)throw new E(`${t}: op '${e.op}' readonly (past-only) form takes exactly ${n.readonlyArity} inputs (${e.ins.length} given \u2014 this step's k / v are not taken)`)}else{if(o.length>0&&n.maxArity!==void 0&&e.ins.length>n.arity)throw new E(`${t}: op '${e.op}' states form takes exactly ${n.arity} inputs (${e.ins.length} given \u2014 no optional trailing input)`);Zl(n,e.ins.length,"input count",t),dR(n,e.attrs,e.ins.length,t)}if(e.outs.length!==fc(n))throw new E(`${t}: op '${e.op}' output count is ${e.outs.length} (contract: ${fc(n)})`);return F1(n,e.attrs,o.length>0,t),U1(n,e.attrs,t),n},U1=(e,t,n)=>{for(let o of km(e)){if(!Object.hasOwn(t,o))throw new E(`${n}: op '${e.name}' is missing required attr '${o}'`);e.attrs[o](t[o],`${n} attrs.${o}`)}for(let o of[e.optionalAttrs,e.plainOptionalAttrs])if(o!==void 0)for(let r of Object.keys(o))Object.hasOwn(t,r)&&o[r](t[r],`${n} attrs.${r}`)},dR=(e,t,n,o)=>{let r=e.plainOptionalAttrs;if(!(r===void 0||e.maxArity===void 0||n<=e.arity)){for(let s of Object.keys(r))if(Object.hasOwn(t,s))throw new E(`${o}: op '${e.name}' attrs.${s} cannot be declared together with the optional trailing input (${n} inputs given \u2014 one way to hide key columns per node)`)}},F1=(e,t,n,o)=>{let r=e.optionalAttrs,s=e.plainOptionalAttrs,a=Object.keys(t).filter(i=>!Object.hasOwn(e.attrs,i)&&(r===void 0||!Object.hasOwn(r,i))&&(s===void 0||!Object.hasOwn(s,i)));if(a.length>0)throw new E(`${o}: op '${e.name}' has attrs outside the contract [${a.sort().join(", ")}]`);if(s!==void 0&&n){for(let i of Object.keys(s))if(Object.hasOwn(t,i))throw new E(`${o}: op '${e.name}' attrs.${i} can be declared only on a node without a states field`)}if(!(r===void 0||n)){for(let i of Object.keys(r))if(Object.hasOwn(t,i))throw new E(`${o}: op '${e.name}' attrs.${i} can be declared only on a node with a states field`)}},pR=(e,t,n,o)=>{if(!Object.hasOwn(t.attrs,"readonly"))return!1;if(e.readonlyArity===void 0)throw new E(`${o}: op '${e.name}' has no attrs.readonly (only the states-form attention has a form that reads the past only)`);if(n.length===0)throw new E(`${o}: op '${e.name}' attrs.readonly can be declared only on a node with a states field`);return Wn(t.attrs,o)},fR=(e,t,n,o)=>{let r=e.states;if(r===void 0){if(n.length>0)throw new E(`${o}: op '${e.name}' has no states field ([${[...n].sort().join(", ")}])`);return}if(n.length===0){if(r.required)throw new E(`${o}: op '${e.name}' states field is missing (contract: exactly [${r.keys.join(", ")}])`);return}let s=[...r.keys].sort(),a=[...n].sort();if(a.length!==s.length||a.some((u,l)=>u!==s[l]))throw new E(`${o}: op '${e.name}' states field keys are [${a.join(", ")}] (contract: exactly [${s.join(", ")}])`);let i=r.keys.map(u=>t.states[u]),c=i.findIndex((u,l)=>i.indexOf(u)!==l);if(c>=0)throw new E(`${o}: op '${e.name}' states field references the same slot '${i[c]}' from more than one field (mix-up detection)`)},Ia=(e,t,n,o)=>{let r=e.outputDtypes[t];if(r===void 0)throw new E(`${o}: op '${e.name}' has no output slot ${t}`);let s=r.get(n);if(s===void 0)throw new E(`${o}: op '${e.name}' output dtype mapping has no input '${n}'`);return s},K1=(e,t,n)=>{if(!e.dtypes.includes(t))throw new E(`${n}: op '${e.name}' cannot run semantic dtype '${t}' (supported: ${e.dtypes.join(", ")})`)},V1=(e,t,n,o)=>{if(e.slotDtypes.kind==="uniform"){K1(e,n,o);return}let r=e.slotDtypes.slots[t];if(r===void 0)throw new E(`${o}: op '${e.name}' has no input slot ${t}`);if(!r.includes(n))throw new E(`${o}: op '${e.name}' input slot ${t} cannot run semantic dtype '${n}' (supported: ${r.join(", ")})`)},H1=(e,t,n,o)=>{if(t.forEach((r,s)=>{V1(e,s,r,n(s))}),e.slotDtypes.kind==="uniform"&&t.findIndex(s=>s!==t[0])>=0)throw new E(`${o}: op '${e.name}' input dtypes are mixed (${t.join(", ")})`)},vm=(e,t,n,o,r)=>{H1(e,n,a=>`${r} input '${t.ins[a]}'`,r);let s=e.kind==="cast"?[cm(t.attrs,r)]:e.outputDtypes.map((a,i)=>Ia(e,i,n[0],r));if(o.length!==s.length)throw new E(`${r}: op '${e.name}' declares ${o.length} outputs (contract: ${s.length})`);return s.forEach((a,i)=>{if(o[i]!==a)throw new E(`${r}: output '${t.outs[i]}' declared dtype '${o[i]}' differs from the contract's '${a}'`)}),s};var he=4,qr=256,X1={f32:"f32",i32:"i32",bool:"u32"},ed=e=>{let t=Cn.find(n=>n===e.dtype);if(t===void 0)throw new y(`strided codegen: element type '${e.dtype}' is not a semantic dtype`);return t},bc=e=>`strided:v1:${ed(e)}:r${he}:wg${qr}`,kc=e=>{let t=X1[ed(e)],n=i=>1+i,o=i=>1+he+i,r=1+2*he,s=["    var rem = i;"];for(let i=he-1;i>=1;i-=1)s.push(`    let c${i} = rem % params[${n(i)}u]; rem = rem / params[${n(i)}u];`);s.push("    let c0 = rem;");let a=Array.from({length:he},(i,c)=>`c${c} * params[${o(c)}u]`);return[`// karume strided copy (rank ${he}, ${t}, generated)`,"@group(0) @binding(0) var<storage, read> params: array<u32>;",`@group(0) @binding(1) var<storage, read> src: array<${t}>;`,`@group(0) @binding(2) var<storage, read_write> out: array<${t}>;`,"",`@compute @workgroup_size(${qr})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let n = params[0u];",`  let stride = nwg.x * ${qr}u;`,"  var i = gid.x;","  while (i < n) {",...s,`    let src_index = params[${r}u] + ${a.join(" + ")};`,"    out[i] = src[src_index];","    i = i + stride;","  }","}",""].join(`
`)},Ho=(e,t)=>{if(e.length<1||e.length>he)throw new y(`strided params: ${t} rank ${e.length} is outside 1..${he}`)},js=e=>{let t=new Array(e.length).fill(0),n=1;for(let o=e.length-1;o>=0;o-=1)t[o]=n,n*=e[o];return t},vc=(e,t)=>{if(Ho(e,"permute input"),t.length!==e.length)throw new y(`strided params: permute dims [${t.join(",")}] do not match input rank ${e.length}`);let n=js(e);return t.map(o=>{let r=n[o];if(r===void 0)throw new y(`strided params: permute dims contain out-of-range axis ${o}`);return r})},hR={src:"expand input",out:"expand output"},td=(e,t,n=hR)=>{if(Ho(e,n.src),Ho(t,n.out),t.length<e.length)throw new y(`strided params: ${n.out} rank ${t.length} is less than ${n.src} rank ${e.length}`);let o=js(e),r=t.length-e.length;return t.map((s,a)=>a<r||e[a-r]===1?0:o[a-r])},Y1=e=>(Ho(e,"slice input"),js(e)),Q1=(e,t,n)=>{if(Ho(e,"slice input"),!Number.isSafeInteger(t)||t<0||t>=e.length)throw new y(`strided params: slice dim ${t} is outside input rank ${e.length}`);if(!Number.isSafeInteger(n)||n<0||n>e[t])throw new y(`strided params: slice start ${n} is outside axis ${t} (length ${e[t]})`);return n*js(e)[t]},Z1=e=>(Ho(e,"sym_prefix_slice input"),js(e)),J1=(e,t,n,o)=>{if(Ho(e,o.shape),t.length!==e.length)throw new y(`strided params: stride count ${t.length} does not match ${o.rank} rank ${e.length}`);let r=e.reduce((i,c)=>i*c,1);R("strided params",{...Object.fromEntries(e.map((i,c)=>[`dims[${c}]`,i])),...Object.fromEntries(t.map((i,c)=>[`strides[${c}]`,i])),n:r,offset:n});let s=he-e.length,a=new Uint32Array(2+2*he);a[0]=r;for(let i=0;i<he;i+=1)a[1+i]=i<s?1:e[i-s],a[1+he+i]=i<s?0:t[i-s];return a[1+2*he]=n,a},_c=(e,t,n)=>J1(e,t,n,{shape:"strided output",rank:"output"}),$c=256,ek=e=>`strided_write:v1:${ed(e)}:r${he}:wg${$c}`,tk=e=>{let t=X1[ed(e)],n=i=>1+i,o=i=>1+he+i,r=1+2*he,s=["    var rem = i;"];for(let i=he-1;i>=1;i-=1)s.push(`    let c${i} = rem % params[${n(i)}u]; rem = rem / params[${n(i)}u];`);s.push("    let c0 = rem;");let a=Array.from({length:he},(i,c)=>`c${c} * params[${o(c)}u]`);return[`// karume strided write (rank ${he}, ${t}, generated)`,"@group(0) @binding(0) var<storage, read> params: array<u32>;",`@group(0) @binding(1) var<storage, read> src: array<${t}>;`,`@group(0) @binding(2) var<storage, read_write> out: array<${t}>;`,"",`@compute @workgroup_size(${$c})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let n = params[0u];",`  let stride = nwg.x * ${$c}u;`,"  var i = gid.x;","  while (i < n) {",...s,`    let out_index = params[${r}u] + ${a.join(" + ")};`,"    out[out_index] = src[i];","    i = i + stride;","  }","}",""].join(`
`)},nk=(e,t,n)=>J1(e,t,n,{shape:"strided write input",rank:"input"}),ok=e=>(Ho(e,"cat output"),js(e)),rk=(e,t,n)=>{if(Ho(e,"cat output"),!Number.isSafeInteger(t)||t<0||t>=e.length)throw new y(`strided params: cat dim ${t} is outside output rank ${e.length}`);if(!Number.isSafeInteger(n)||n<0||n>e[t])throw new y(`strided params: cat write position ${n} is outside axis ${t} (length ${e[t]})`);return n*js(e)[t]};var j=e=>e.reduce((t,n)=>t*n,1),nd=(e,t,n)=>{let o=Math.max(e.length,t.length),r=[];for(let s=0;s<o;s+=1){let a=e[e.length-o+s]??1,i=t[t.length-o+s]??1;if(a===i||i===1)r.push(a);else if(a===1)r.push(i);else throw new E(`${n}: shapes [${e.join(",")}] and [${t.join(",")}] cannot be broadcast right-aligned`)}return r},Ur=(e,t,n)=>{if(e<1||e>he)throw new E(`${n}: ${t} rank ${e} is outside 1..${he} (the limit of the strided kernels)`)},sk=(e,t,n)=>{if(e.declared===void 0)throw new E(`${n}: op '${t.name}' output shape is the declared target shape (ShapeContext.declared is required)`);return e.declared},le=e=>[e],ym=e=>e.states!==void 0&&Object.keys(e.states).length>0,yc=(e,t,n)=>{let o=e.states;if(o===void 0||!Object.hasOwn(o,t))throw new E(`${n}: states field has no '${t}'`);let r=o[t],s=e.stateShapes?.get(r);if(s===void 0)throw new E(`${n}: state slot '${r}' shape is not resolved (running a node that references state requires a GenerationContext)`);return{name:r,shape:s}},_m=(e,t,n,o)=>{let r=`state slot '${e.name}' [${e.shape.join(",")}] / input [${t.join(",")}]`;if(e.shape.length!==4)throw new E(`${o}: ${r} \u2014 the slot must be rank-4 [B,Hkv,C,D]`);if(e.shape[0]!==t[0]||e.shape[1]!==t[1]||e.shape[3]!==t[3])throw new E(`${o}: ${r} \u2014 slot and input B / Hkv / D mismatch`);if(n!==void 0&&n>e.shape[2])throw new E(`${o}: ${r} \u2014 attrs.window ${n} exceeds the slot capacity ${e.shape[2]}`)},ak=(e,t,n)=>e.readonlyArity!==void 0&&ym(t)&&Wn(t.attrs??{},n),mR=(e,t,n)=>{let o=yc(t,"k",n),r=yc(t,"v",n),s=`q [${e.join(",")}] / slot '${o.name}' [${o.shape.join(",")}]`;if(e.length!==4)throw new E(`${n}: readonly attention accepts only rank-4 q[B,H,1,D]: [${e.join(",")}]`);if(o.shape.length!==4||r.shape.length!==4)throw new E(`${n}: readonly attention slots must be rank-4 [B,Hkv,C,D] ${s} / slot '${r.name}' [${r.shape.join(",")}]`);if(o.shape.some((c,u)=>c!==r.shape[u]))throw new E(`${n}: readonly attention k / v slots differ in shape ('${o.name}' [${o.shape.join(",")}] / '${r.name}' [${r.shape.join(",")}])`);if(e[0]!==o.shape[0]||e[3]!==o.shape[3])throw new E(`${n}: readonly attention B / D mismatch ${s}`);if(e[0]<1)throw new E(`${n}: readonly attention B is not positive ${s}`);let a=o.shape[1];if(a<1||e[1]<a||e[1]%a!==0)throw new E(`${n}: readonly attention H ${e[1]} is not a positive integer multiple of Hkv ${a} (GQA needs H % Hkv == 0 and H \u2265 Hkv \u2265 1) ${s}`);if(e[2]!==1)throw new E(`${n}: readonly attention needs q M (axis 2) of exactly 1 (${e[2]}) \u2014 it reads only the one row at logical position P\u22121`);let i=Dt(t.attrs??{},n);if(i!==void 0&&i>o.shape[2])throw new E(`${n}: ${s} \u2014 attrs.window ${i} exceeds the slot capacity ${o.shape[2]}`);return[...e]},gR=(e,t,n)=>{let[o,r,s,a,i]=t,c=`q [${o.join(",")}] / k [${r.join(",")}] / v [${s.join(",")}] / g [${a.join(",")}] / beta [${i.join(",")}]`;if(o.length!==4||r.length!==4||s.length!==4||a.length!==3||i.length!==3)throw new E(`${n}: ${e.name} expects q[B,T,Hk,dk] / k[B,T,Hk,dk] / v[B,T,Hv,dv] / g[B,T,Hv] / beta[B,T,Hv] (rank 4/4/4/3/3): ${c}`);let[u,l,d,p]=o,[,,f,h]=s;if(r.some((m,w)=>m!==o[w]))throw new E(`${n}: ${e.name} k must have q's shape [B,T,Hk,dk]: ${c}`);if(s[0]!==u||s[1]!==l)throw new E(`${n}: ${e.name} B / T of v differ from q: ${c}`);for(let[m,w]of[["g",a],["beta",i]])if(w[0]!==u||w[1]!==l||w[2]!==f)throw new E(`${n}: ${e.name} ${m} should be [B,T,Hv] = [${u},${l},${f}]: ${c}`);if(u<1||l<1||p<1||h<1)throw new E(`${n}: ${e.name} needs B, T, dk and dv of at least 1 (B ${u} / T ${l} / dk ${p} / dv ${h}): ${c}`);if(d<1||f<d||f%d!==0)throw new E(`${n}: ${e.name} Hv ${f} is not a positive integer multiple of Hk ${d} (the head broadcast needs Hv % Hk == 0 and Hv \u2265 Hk \u2265 1): ${c}`);return[u,l,f,h]},wR=(e,t,n)=>{let[o,r,s]=t,a=`x [${o.join(",")}] / index [${r.join(",")}] / weight [${s.join(",")}]`;if(o.length!==2&&o.length!==3||r.length!==2||s.length!==3)throw new E(`${n}: ${e.name} expects x[T,in] or x[T,k,in] / index[T,k] / weight[E,out,in] (rank 2 or 3 / 2 / 3): ${a}`);let[i,c]=r,[u,l,d]=s;if(u<1||l<1||d<1||c<1)throw new E(`${n}: ${e.name} needs E, out, in and k of at least 1 (E ${u} / out ${l} / in ${d} / k ${c}): ${a}`);if(o[0]!==i)throw new E(`${n}: ${e.name} T of x differs from index's: ${a}`);if(o.length===3&&o[1]!==c)throw new E(`${n}: ${e.name} per-pick x has ${o[1]} rows per token, index has k = ${c}: ${a}`);if(o[o.length-1]!==d)throw new E(`${n}: ${e.name} input feature count of x differs from the weight's in: ${a}`);return[i,c,l]},xm=(e,t,n,o={})=>{if(ak(e,o,n)){if(t.length!==Yl)throw new E(`${n}: readonly attention takes exactly ${Yl} input shapes (${t.length} given)`)}else Zl(e,t.length,"input shape count",n);switch(e.kind){case"unary":return hc(e,o.attrs??{},n),le([...t[0]]);case"cast":return le([...t[0]]);case"binary":return le(nd(t[0],t[1],`${n} (${e.name})`));case"where":{let[r,s,a]=t,i=`${n} (${e.name})`;return le(nd(nd(r,s,i),a,i))}case"cumsum":{let r=t[0],s=hm(o.attrs??{},n);if(r.length<1||s!==r.length-1)throw new E(`${n}: cumsum accepts only the last dimension (attrs.dim=${s} / input [${r.join(",")}])`);return le([...r])}case"matmul":{let[r,s]=t;if(r.length!==2||s.length!==2)throw new E(`${n}: matmul accepts only rank-2 \xD7 rank-2 ([${r.join(",")}] \xD7 [${s.join(",")}])`);if(r[1]!==s[0])throw new E(`${n}: matmul contraction dimension mismatch [${r.join(",")}] \xD7 [${s.join(",")}]`);return le([r[0],s[1]])}case"bmm":{let[r,s]=t;if(r.length!==3||s.length!==3)throw new E(`${n}: bmm accepts only rank-3 \xD7 rank-3 (rank-2 is matmul): [${r.join(",")}] \xD7 [${s.join(",")}]`);if(r[0]!==s[0])throw new E(`${n}: bmm batch dimension mismatch [${r.join(",")}] \xD7 [${s.join(",")}]`);if(r[2]!==s[1])throw new E(`${n}: bmm contraction dimension mismatch [${r.join(",")}] \xD7 [${s.join(",")}]`);return le([r[0],r[1],s[2]])}case"gather":{let[r,s]=t;if(r.length===0||s.length!==r.length)throw new E(`${n}: gather needs src and index of the same rank (1 or more): [${r.join(",")}] / [${s.join(",")}]`);let a=r.findIndex((i,c)=>c<r.length-1&&i!==s[c]);if(a>=0)throw new E(`${n}: gather leading dimension ${a} mismatch [${r.join(",")}] / [${s.join(",")}]`);return le([...s])}case"rowReduce":{let r=t[0];if(r.length===0)throw new E(`${n}: reduce input must be rank 1 or more (a scalar cannot be reduced)`);let s=uc(o.attrs??{},n);if(s>=r.length)throw new E(`${n}: op '${e.name}' attrs.dim=${s} is out of range for rank ${r.length}`);if(r[s]===0&&e.name!=="sum")throw new E(`${n}: op '${e.name}' cannot reduce an axis of length 0`);return le([...r.slice(0,s),...r.slice(s+1)])}case"argmax":{let r=t[0];if(r.length===0)throw new E(`${n}: argmax input must be rank 1 or more (a scalar cannot be reduced)`);let s=r.length-1;if(r[s]===0)throw new E(`${n}: argmax cannot reduce a last dimension of length 0`);return le([...r.slice(0,s),1])}case"topk":{let r=t[0];if(r.length===0)throw new E(`${n}: topk input must be rank 1 or more (a scalar cannot be reduced)`);let s=r.length-1,a=Vo(o.attrs??{},n);if(a>r[s])throw new E(`${n}: topk attrs.k=${a} exceeds the last dimension ${r[s]} (input [${r.join(",")}])`);let i=[...r.slice(0,s),a];return[i,[...i]]}case"reshape":{let r=sk(o,e,n),s=t[0];if(j(s)!==j(r))throw new E(`${n}: reshape element count mismatch [${s.join(",")}] \u2192 [${r.join(",")}]`);return le([...r])}case"expand":{let r=sk(o,e,n),s=t[0];if(Ur(s.length,"expand input",n),Ur(r.length,"expand output",n),r.length<s.length)throw new E(`${n}: expand cannot lower the rank [${s.join(",")}] \u2192 [${r.join(",")}]`);let a=r.length-s.length;return s.forEach((i,c)=>{if(i!==1&&i!==r[a+c])throw new E(`${n}: expand cannot expand dimension ${c} (${i}), which is not of length 1, to ${r[a+c]}`)}),le([...r])}case"slice":{let r=t[0];Ur(r.length,"slice input",n);let{dim:s,start:a,end:i}=Rn(o.attrs??{},n);if(s>=r.length)throw new E(`${n}: slice dim ${s} is outside input rank ${r.length}`);if(i>r[s])throw new E(`${n}: slice end ${i} exceeds axis ${s} length ${r[s]}`);if(a>i)throw new E(`${n}: slice start ${a} exceeds end ${i}`);let c=[...r];return c[s]=i-a,le(c)}case"cat":{let r=fo(o.attrs??{},n),s=t[0];if(Ur(s.length,"cat input",n),r>=s.length)throw new E(`${n}: cat dim ${r} is outside input rank ${s.length}`);let a=0;t.forEach((c,u)=>{if(c.length!==s.length)throw new E(`${n}: cat input ${u} rank ${c.length} differs from input 0 rank ${s.length}`);c.forEach((l,d)=>{if(d!==r&&l!==s[d])throw new E(`${n}: cat input ${u} [${c.join(",")}] differs from input 0 [${s.join(",")}] on axis ${d} (the concatenation axis is ${r})`)}),a+=c[r]});let i=[...s];return i[r]=a,le(i)}case"pad":{let r=t[0];if(r.length<1)throw new E(`${n}: pad input must be rank 1 or more (it needs a last dimension)`);let{left:s,right:a}=ac(o.attrs??{},n),i=[...r];return i[i.length-1]=r[r.length-1]+s+a,le(i)}case"flip":{let r=t[0],s=Ns(o.attrs??{},n);if(r.length<1||s>=r.length)throw new E(`${n}: flip dim ${s} is outside input rank ${r.length}`);return le([...r])}case"symPrefixSlice":{let r=t[0];Ur(r.length,"sym_prefix_slice input",n);let{sym:s,slices:a}=ic(o.attrs??{},n),i=o.bindings;if(i===void 0||!Object.hasOwn(i,s))throw new E(`${n}: sym_prefix_slice sym '${s}' is not bound (ShapeContext.bindings)`);let c=i[s],u=[...r];for(let l of a){if(l.dim>=r.length)throw new E(`${n}: sym_prefix_slice dim ${l.dim} is outside input rank ${r.length}`);let d=l.coeff*c+l.offset;if(d>r[l.dim])throw new E(`${n}: sym_prefix_slice prefix length ${l.coeff}\xB7${s}+${l.offset}=${d} exceeds the constant dimension ${r[l.dim]} (Tmax exceeded)`);u[l.dim]=d}return le(u)}case"linear":{let[r,s,a]=t;if(r.length<1||s.length!==2||a.length!==1)throw new E(`${n}: linear expects x[\u2026,in] \xD7 W[out,in] + b[out] (rank \u2265 1 / 2 / 1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`);let[i,c]=s;if(r[r.length-1]!==c)throw new E(`${n}: linear input feature count mismatch [${r.join(",")}] \xD7 [${s.join(",")}]`);if(a[0]!==i)throw new E(`${n}: linear bias length ${a[0]} differs from the output feature count ${i}`);return le([...r.slice(0,-1),i])}case"layerNorm":{let[r,s,a]=t,{normalizedShape:i}=Dr(o.attrs??{},n);if(r.length<1||r[r.length-1]!==i[0])throw new E(`${n}: layer_norm normalized_shape [${i.join(",")}] differs from the last dimension of input [${r.join(",")}]`);for(let[c,u]of[["weight",s],["bias",a]])if(u.length!==1||u[0]!==i[0])throw new E(`${n}: layer_norm ${c} [${u.join(",")}] differs from normalized_shape [${i.join(",")}]`);return le([...r])}case"staticQuantize":return zn(o.attrs??{},n),le([...t[0]]);case"rmsNorm":{let[r,s]=t;if(Fo(o.attrs??{},n),r.length<1)throw new E(`${n}: rms_norm input must be rank 1 or more (it needs a last dimension)`);let a=r[r.length-1];if(a===0)throw new E(`${n}: rms_norm cannot normalise an axis of length 0`);if(s.length!==1||s[0]!==a)throw new E(`${n}: rms_norm weight [${s.join(",")}] does not match input [${r.join(",")}]: expected rank-1 of the last dimension length ${a}`);return le([...r])}case"conv2d":{let[r,s,a]=t,{stride:i,padding:c,dilation:u,groups:l}=lc(o.attrs??{},n);if(r.length!==4||s.length!==4||a.length!==1)throw new E(`${n}: conv2d expects x[B,Cin,H,W] / W[Cout,Cin/groups,Kh,Kw] / b[Cout] (rank 4 / 4 / 1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`);let[,d]=r,[p,f]=s;if(d%l!==0||p%l!==0)throw new E(`${n}: conv2d groups ${l} does not divide Cin ${d} / Cout ${p}`);if(f!==d/l)throw new E(`${n}: conv2d weight should be [Cout, Cin/groups, Kh, Kw] (Cin/groups = ${d/l}) but is [${s.join(",")}] (x is [${r.join(",")}] / groups ${l})`);if(a[0]!==p)throw new E(`${n}: conv2d bias length ${a[0]} differs from the output channels ${p}`);let h=(m,w)=>{let g=r[2+m],$=s[2+m];if($<1)throw new E(`${n}: conv2d kernel length K${w.toLowerCase()} must be a positive integer (weight [${s.join(",")}])`);let v=g+2*c[m]-u[m]*($-1)-1;if(v<0)throw new E(`${n}: conv2d input ${w} ${g} (padding ${c[m]}) is shorter than the kernel span with dilation ${u[m]}: ${u[m]*($-1)+1}`);return Math.floor(v/i[m])+1};return le([r[0],p,h(0,"H"),h(1,"W")])}case"conv3d":{let[r,s,a]=t,{stride:i,padding:c,dilation:u,groups:l}=Wr(o.attrs??{},n);if(r.length!==4||s.length!==5||a.length!==1)throw new E(`${n}: conv3d expects x[Cin,T,H,W] / W[Cout,Cin/groups,Kt,Kh,Kw] / b[Cout] (rank 4 / 5 / 1 \u2014 x is unbatched): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`);let[d]=r,[p,f]=s;if(d%l!==0||p%l!==0)throw new E(`${n}: conv3d groups ${l} does not divide Cin ${d} / Cout ${p}`);if(f!==d/l)throw new E(`${n}: conv3d weight should be [Cout, Cin/groups, Kt, Kh, Kw] (Cin/groups = ${d/l}) but is [${s.join(",")}] (x is [${r.join(",")}] / groups ${l})`);if(a[0]!==p)throw new E(`${n}: conv3d bias length ${a[0]} differs from the output channels ${p}`);let h=(m,w)=>{let g=r[1+m],$=s[2+m];if($<1)throw new E(`${n}: conv3d kernel length K${w.toLowerCase()} must be a positive integer (weight [${s.join(",")}])`);let v=g+2*c[m]-u[m]*($-1)-1;if(v<0)throw new E(`${n}: conv3d input ${w} ${g} (padding ${c[m]}) is shorter than the kernel span with dilation ${u[m]}: ${u[m]*($-1)+1}`);return Math.floor(v/i[m])+1};return le([p,h(0,"T"),h(1,"H"),h(2,"W")])}case"softmax":case"safeSoftmax":{let r=t[0],s=cc(o.attrs??{},n);if(r.length<1||s!==r.length-1)throw new E(`${n}: ${e.name} accepts only the last dimension (attrs.dim=${s} / input [${r.join(",")}])`);if(r[r.length-1]===0)throw new E(`${n}: ${e.name} cannot reduce an axis of length 0`);return le([...r])}case"attention":{if(Is(o.attrs??{},n),ym(o)&&Ko(o.attrs??{},n)!==void 0)throw new E(`${n}: states-form attention takes no band (its columns follow the causal rule and window)`);if(ak(e,o,n))return le(mR(t[0],o,n));let[r,s,a,i]=t,c=`[${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`;if(r.length!==4||s.length!==4||a.length!==4)throw new E(`${n}: attention accepts only rank-4 q[B,H,M,D] / k[B,Hkv,N,D] / v[B,Hkv,N,D]: ${c}`);if(r[0]!==s[0]||r[0]!==a[0])throw new E(`${n}: attention axis 0 (B) mismatch ${c}`);if(r[0]<1)throw new E(`${n}: attention B ${r[0]} is not positive ${c}`);if(s[1]!==a[1])throw new E(`${n}: attention Hkv (axis 1 of k / v) mismatch ${c}`);if(s[1]<1)throw new E(`${n}: attention Hkv ${s[1]} is not positive (H must be a positive integer multiple of Hkv \u2014 GQA needs H % Hkv == 0 and H \u2265 Hkv \u2265 1) ${c}`);if(r[1]!==s[1]&&(r[1]<s[1]||r[1]%s[1]!==0))throw new E(`${n}: attention H ${r[1]} is not a positive integer multiple of Hkv ${s[1]} (GQA needs H % Hkv == 0 and H \u2265 Hkv) ${c}`);if(r[3]!==s[3]||r[3]!==a[3])throw new E(`${n}: attention D (axis 3) mismatch ${c}`);if(ym(o)){if(i!==void 0)throw new E(`${n}: states-form attention takes no mask (causal is fixed) ${c} + mask [${i.join(",")}]`);if(s[2]!==r[2]||a[2]!==r[2])throw new E(`${n}: states-form attention needs the same M (axis 2) in q / k / v ${c}`);if(r[2]<1)throw new E(`${n}: states-form attention cannot handle a chunk with M = 0 ${c}`);let u=Dt(o.attrs??{},n),l=yc(o,"k",n),d=yc(o,"v",n);if(l.shape.length!==d.shape.length||l.shape.some((p,f)=>p!==d.shape[f]))throw new E(`${n}: attention k / v slots differ in shape ('${l.name}' [${l.shape.join(",")}] / '${d.name}' [${d.shape.join(",")}])`);return _m(l,s,u,n),_m(d,a,u,n),le([...r])}if(s[2]!==a[2])throw new E(`${n}: attention N (axis 2 of k / v) mismatch ${c}`);if(s[2]===0)throw new E(`${n}: attention cannot reduce an N of length 0 ${c}`);if(r[2]<1)throw new E(`${n}: attention cannot handle a q with M = 0 ${c}`);if(i!==void 0){let u=`${c} + mask [${i.join(",")}]`;if(i.length!==4||i[0]!==1||i[1]!==1)throw new E(`${n}: attention mask must be rank-4 [1,1,M,N] (B / H always broadcast): ${u}`);if(i[2]!==r[2]||i[3]!==s[2])throw new E(`${n}: attention mask M / N do not match q / k ${u}`);if(Ko(o.attrs??{},n)!==void 0)throw new E(`${n}: attention declares attrs.band and an additive mask together (one way to hide key columns per node) ${u}`)}return Ko(o.attrs??{},n),le([...r])}case"stateAppend":{let r=t[0];if(r.length!==4)throw new E(`${n}: state_append input must be rank-4 [B,Hkv,M,D]: [${r.join(",")}]`);let s=Dt(o.attrs??{},n);return _m(yc(o,"slot",n),r,s,n),[]}case"embedding":{let[r,s]=t;if(r.length!==2)throw new E(`${n}: embedding weight must be rank-2 [V,H]: [${r.join(",")}]`);if(s.length<1)throw new E(`${n}: embedding index must be rank 1 or more (there is no scalar index)`);return le([...s,r[1]])}case"maskedFill":{let[r,s]=t;if(Ur(r.length,"masked_fill x",n),Ur(s.length,"masked_fill mask",n),s.length>r.length)throw new E(`${n}: masked_fill mask rank ${s.length} exceeds x rank ${r.length} (mask broadcasts right-aligned only)`);let a=r.length-s.length;return s.forEach((i,c)=>{if(i!==1&&i!==r[a+c])throw new E(`${n}: masked_fill mask [${s.join(",")}] cannot be broadcast right-aligned to x [${r.join(",")}] (dimension ${c})`)}),le([...r])}case"conv1d":{let[r,s,a]=t,{stride:i,padding:c,dilation:u,groups:l}=Bs(o.attrs??{},n);if(r.length!==3||s.length!==3||a.length!==1)throw new E(`${n}: conv1d expects x[B,Cin,L] / W[Cout,Cin/groups,K] / b[Cout] (rank 3 / 3 / 1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`);let[,d,p]=r,[f,h,m]=s;if(d%l!==0||f%l!==0)throw new E(`${n}: conv1d groups ${l} does not divide Cin ${d} / Cout ${f}`);if(h!==d/l)throw new E(`${n}: conv1d weight should be [Cout, Cin/groups, K] (Cin/groups = ${d/l}) but is [${s.join(",")}] (x is [${r.join(",")}] / groups ${l})`);if(a[0]!==f)throw new E(`${n}: conv1d bias length ${a[0]} differs from the output channels ${f}`);if(m<1)throw new E(`${n}: conv1d kernel length K must be a positive integer (weight [${s.join(",")}])`);let w=p+2*c-u*(m-1)-1;if(w<0)throw new E(`${n}: conv1d input length ${p} (padding ${c}) is shorter than the kernel span with dilation ${u}: ${u*(m-1)+1}`);return le([r[0],f,Math.floor(w/i)+1])}case"convTranspose1d":{let[r,s,a]=t,{stride:i,padding:c}=pc(o.attrs??{},n);if(r.length!==3||s.length!==3||a.length!==1)throw new E(`${n}: conv_transpose1d expects x[B,Cin,L] / W[Cin,Cout,K] / b[Cout] (rank 3 / 3 / 1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}]`);let[,u,l]=r,[d,p,f]=s;if(d!==u)throw new E(`${n}: conv_transpose1d weight should be [Cin, Cout, K] (Cin = ${u}) but is [${s.join(",")}] (x is [${r.join(",")}])`);if(a[0]!==p)throw new E(`${n}: conv_transpose1d bias length ${a[0]} differs from the output channels ${p}`);if(2*c!==f-i)throw new E(`${n}: conv_transpose1d accepts only the form 2\xB7padding == K \u2212 stride (K ${f} / stride ${i} / padding ${c} \u2014 otherwise the output length is not L\xB7stride)`);return le([r[0],p,l*i])}case"deformConv2d":{let[r,s,a,i,c]=t,{padding:u}=dc(o.attrs??{},n);if(r.length!==4||s.length!==4||a.length!==4||i.length!==4||c.length!==1)throw new E(`${n}: deform_conv2d expects x[B,Cin,H,W] / W[Cout,Cin,Kh,Kw] / offset[B,2\xB7Kh\xB7Kw,Hout,Wout] / mask[B,Kh\xB7Kw,Hout,Wout] / b[Cout] (rank 4/4/4/4/1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}] / [${i.join(",")}] / [${c.join(",")}]`);let[l,d]=r,[p,f,h,m]=s;for(let[k,_]of[["batch",l],["channels_in",d],["channels_out",p],["height_in",r[2]],["width_in",r[3]],["kernel_h",h],["kernel_w",m]])if(_<1)throw new E(`${n}: deform_conv2d ${k} must be a positive integer (x [${r.join(",")}] / W [${s.join(",")}])`);if(f!==d)throw new E(`${n}: deform_conv2d weight should be [Cout, Cin, Kh, Kw] (Cin = ${d}) but is [${s.join(",")}] (x is [${r.join(",")}])`);if(c[0]!==p)throw new E(`${n}: deform_conv2d bias length ${c[0]} differs from the output channels ${p}`);let w=(k,_)=>{let x=s[2+k],A=r[2+k]+2*u[k]-(x-1);if(A<1)throw new E(`${n}: deform_conv2d input ${_} ${r[2+k]} (padding ${u[k]}) is shorter than the kernel span ${x}`);return A},g=w(0,"H"),$=w(1,"W"),v=h*m;for(let[k,_,x]of[["offset",a,2*v],["mask",i,v]])if(_[0]!==l||_[1]!==x||_[2]!==g||_[3]!==$)throw new E(`${n}: deform_conv2d ${k} should be [${l},${x},${g},${$}] (offset_groups = 1) but is [${_.join(",")}]`);return le([l,p,g,$])}case"upsampleBilinear2d":{let r=t[0],{outputSize:s}=mm(o.attrs??{},n);if(r.length!==4)throw new E(`${n}: upsample_bilinear2d accepts only x[B,C,H,W] (rank 4): [${r.join(",")}]`);for(let[a,i]of[["H",2],["W",3]])if(r[i]===0)throw new E(`${n}: upsample_bilinear2d cannot interpolate a spatial axis ${a} of length 0 ([${r.join(",")}])`);return le([r[0],r[1],s[0],s[1]])}case"groupNorm":{let[r,s,a]=t,{groups:i}=Ms(o.attrs??{},n);if(r.length<2)throw new E(`${n}: group_norm expects x[N,C,\u2026] (rank 2 or more): [${r.join(",")}]`);if(r.some(u=>u===0))throw new E(`${n}: group_norm cannot normalise an input with an axis of length 0 ([${r.join(",")}])`);let c=r[1];if(c%i!==0)throw new E(`${n}: group_norm num_groups ${i} does not divide the channels ${c} ([${r.join(",")}])`);for(let[u,l]of[["weight",s],["bias",a]])if(l.length!==1||l[0]!==c)throw new E(`${n}: group_norm ${u} [${l.join(",")}] is not [C] for input [${r.join(",")}]`);return le([...r])}case"gruScan":{let[r,s,a,i]=t;if(r.length!==3||s.length!==2||a.length!==2||i.length!==1)throw new E(`${n}: ${e.name} expects gi[T,N,3H] / h0[N,H] / W_hh[3H,H] / b_hh[3H] (rank 3/2/2/1): [${r.join(",")}] / [${s.join(",")}] / [${a.join(",")}] / [${i.join(",")}]`);let[c,u,l]=r,[d,p]=s;if(p<1||p>256)throw new E(`${n}: ${e.name} hidden width H ${p} is outside 1..${256} (h0 [${s.join(",")}] \u2014 the limit of the one-lane-per-hidden-unit assignment)`);if(u!==d)throw new E(`${n}: ${e.name} batch differs between gi [${r.join(",")}] and h0 [${s.join(",")}]`);if(l!==3*p)throw new E(`${n}: ${e.name} gi last dimension ${l} is not 3\xB7H (H = ${p}) (the gates are r / z / n, three in all)`);if(a[0]!==3*p||a[1]!==p)throw new E(`${n}: ${e.name} W_hh should be [3H, H] = [${3*p},${p}] but is [${a.join(",")}]`);if(i[0]!==3*p)throw new E(`${n}: ${e.name} b_hh length ${i[0]} differs from 3\xB7H = ${3*p}`);return le([c,u,p])}case"gatedDeltaScan":return le(gR(e,t,n));case"expertLinear":return le(wR(e,t,n));case"permute":{let r=t[0];Ur(r.length,"permute input",n);let s=Gr(o.attrs??{},n);if(s.length!==r.length)throw new E(`${n}: permute dims [${s.join(",")}] do not match input rank ${r.length}`);return le(s.map(a=>{if(a>=r.length)throw new E(`${n}: permute dims has an axis outside input rank ${r.length}: ${a}`);return r[a]}))}}};var od=class extends Error{constructor(t){super(t),this.name="RuntimeSupportError"}},ik=(e,t)=>{let n=e.inputs.find(o=>o.name===t);return n!==void 0?n.dtype:e.values[t].dtype},bR=(e,t,n)=>{let o=0;for(let r of e.nodes)for(let[s,a]of r.ins.entries())if(a===t){if(n.get(r.op)!==s)return!1;o+=1}return o>0},rd=(e,t)=>{let n=new Set,o=new Map,r=[];for(let i of e.inputs)t.io.has(i.dtype)||o.set(i.name,i.dtype);e.nodes.forEach((i,c)=>{let u=t.ops.get(i.op);if(u===void 0){n.add(i.op);return}let l=`nodes[${c}] (${i.op})`;i.ins.forEach((p,f)=>{let h=u.slotDtypes[f]??u.dtypes,m=ik(e,p);h.has(m)||o.set(p,m)}),i.outs.forEach((p,f)=>{let h=u.outDtypes[f]??new Set(u.outDtypes.flatMap(w=>[...w])),m=ik(e,p);h.has(m)||o.set(p,m)});let d=Object.keys(i.attrs).filter(p=>!u.attrKeys.has(p)).sort();d.length>0&&r.push(`${l}: ${d.join(", ")}`)});let s=new Map;for(let[i,c]of Object.entries(e.initializers)){if(c.shared!==void 0)continue;let u=en(c.storage.codec);if(t.storage.has(u))continue;let l=t.opBoundStorage?.get(u);if(l!==void 0&&bR(e,i,l))continue;let d=s.get(u)??[];d.push(i),s.set(u,d)}if(n.size===0&&o.size===0&&r.length===0&&s.size===0)return;let a=[];if(n.size>0&&a.push(`unsupported op (${n.size}): ${[...n].sort().join(", ")}`),o.size>0){let i=[...o].map(([c,u])=>`value '${c}': ${u}`);a.push(`unsupported semantic dtype (${o.size}): ${i.join(", ")}`)}r.length>0&&a.push(`unimplemented attrs (${r.length}): ${r.join(", ")}`);for(let[i,c]of[...s].sort((u,l)=>u[0].localeCompare(l[0])))a.push(`unsupported storage '${i}' (${c.length}): ${c.sort().join(", ")}`);throw new od(`Missing runtime capabilities \u2014 ${a.join(" / ")}`)};var At=256,xc=1024,kR=xc/At,Sm=`group_norm_partial:v1:f32:chunk${xc}:wg${At}`,Am=`group_norm_total:v1:f32:wg${At}`,Em=`group_norm_apply:v1:f32:wg${At}`,ck=`    workgroupBarrier();
    var stride = ${At/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = scratch[lid] + scratch[lid + stride];
      }
      workgroupBarrier();
      stride = stride / 2u;
    }`,uk=`// karume group_norm partial sums (pass 0: x, pass 1: (x - mean)^2; f32, ${xc}-element chunks, fixed tree)
struct Params {
  rows: u32,
  length: u32,
  chunks: u32,
  phase: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read_write> partial: array<f32>;

var<workgroup> scratch: array<f32, ${At}>;

@compute @workgroup_size(${At})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let total = params.rows * params.chunks;
  var p = wid.x;
  while (p < total) {
    let row = p / params.chunks;
    let begin = (p - row * params.chunks) * ${xc}u;
    let base = row * params.length;
    var mean = 0.0;
    if (params.phase == 1u) {
      mean = stats[2u * row];
    }
    var acc = 0.0;
    for (var k = 0u; k < ${kR}u; k = k + 1u) {
      let i = begin + k * ${At}u + lid;
      if (i < params.length) {
        let v = x[base + i];
        if (params.phase == 0u) {
          acc = acc + v;
        } else {
          let d = v - mean;
          acc = acc + d * d;
        }
      }
    }
    scratch[lid] = acc;
${ck}
    if (lid == 0u) {
      partial[p] = scratch[0u];
    }
    // make every read of scratch[0] finish before the next chunk overwrites scratch[lid]
    workgroupBarrier();
    p = p + nwg.x;
  }
}
`,lk=`// karume group_norm totals (pass 0: mean, pass 1: 1 / sqrt(variance + eps); f32, fixed tree)
struct Params {
  rows: u32,
  chunks: u32,
  phase: u32,
  inv_length: f32,
  eps: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> partial: array<f32>;
@group(0) @binding(2) var<storage, read_write> stats: array<f32>;

var<workgroup> scratch: array<f32, ${At}>;

@compute @workgroup_size(${At})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  var row = wid.x;
  while (row < params.rows) {
    let base = row * params.chunks;
    var acc = 0.0;
    var j = lid;
    while (j < params.chunks) {
      acc = acc + partial[base + j];
      j = j + ${At}u;
    }
    scratch[lid] = acc;
${ck}
    if (lid == 0u) {
      if (params.phase == 0u) {
        stats[2u * row] = scratch[0u] * params.inv_length;
      } else {
        stats[2u * row + 1u] = 1.0 / sqrt(scratch[0u] * params.inv_length + params.eps);
      }
    }
    // make every read of scratch[0] finish before the next row overwrites scratch[lid]
    workgroupBarrier();
    row = row + nwg.x;
  }
}
`,dk=`// karume group_norm apply ((x - mean) * rstd * weight[c] + bias[c]; f32, grid-stride, full-write)
struct Params {
  count: u32,
  length: u32,
  inner: u32,
  groups: u32,
  per_group: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> stats: array<f32>;
@group(0) @binding(3) var<storage, read> weight: array<f32>;
@group(0) @binding(4) var<storage, read> bias: array<f32>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(${At})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let step = nwg.x * ${At}u;
  var e = wid.x * ${At}u + lid3.x;
  while (e < params.count) {
    let row = e / params.length;
    let o = e - row * params.length;
    let c = (row % params.groups) * params.per_group + o / params.inner;
    out[e] = (x[e] - stats[2u * row]) * stats[2u * row + 1u] * weight[c] + bias[c];
    e = e + step;
  }
}
`,sd=(e,t)=>{if(e.length<2||e.some(l=>!Number.isInteger(l)||l<1))throw new y(`group_norm layout: x must be [N,C,\u2026] with positive extents ([${e.join(",")}])`);let[n,o]=e;if(!Number.isInteger(t)||t<1||o%t!==0)throw new y(`group_norm layout: ${t} groups do not divide ${o} channels`);let r=e.slice(2).reduce((l,d)=>l*d,1),s=o/t,a=s*r,i=n*t,c=i*a,u=Math.ceil(a/xc);return R("group_norm layout",{rows:i,length:a,inner:r,chunks:u,count:c,"rows * chunks":i*u}),{rows:i,length:a,inner:r,groups:t,perGroup:s,chunks:u,count:c}},ad=e=>({partials:e.rows*e.chunks*4,stats:e.rows*2*4}),pk=(e,t)=>{let n=new Uint32Array(4);return n[0]=e.rows,n[1]=e.length,n[2]=e.chunks,n[3]=t,n},fk=(e,t,n)=>{let o=jr(n);if(o!==void 0)throw new y(`group_norm params: eps must be a finite positive f32 value that rounds to a normal number (at least 2^-126) (${n}, ${o})`);let r=new Uint32Array(8),s=new Float32Array(r.buffer);return r[0]=e.rows,r[1]=e.chunks,r[2]=t,s[3]=1/e.length,s[4]=n,r},hk=e=>{let t=new Uint32Array(8);return t[0]=e.count,t[1]=e.length,t[2]=e.inner,t[3]=e.groups,t[4]=e.perGroup,t};var Sc=xt+1,gt=131072,mk=2113664,id=(e,t)=>({xq:Math.max(4,e*(t/4)*4),xs:Math.max(4,e*4)}),Tm="packed_4x8_integer_dot_product",cd=e=>e.has(Tm),gk=e=>e%C===0,wk=(e,t,n)=>e.skeleton==="vec4"&&t==="i8"&&n%(C*C)===0,$k=(e,t,n=Gt("linear"),o="i8",r,s=!1)=>{if(o!=="i8"&&o!=="i4")throw new y(`linear i8a8: weight storage must be i8 / i4 (${o})`);if(s&&(n.skeleton!=="vec4"||o!=="i8"))throw new y("linear i8a8: the vec4 fill needs a geometry with the vec4 skeleton and i8 weights");return _t("linear i8a8",o,r),`linear:v${o==="i4"?5:4}:i8a8:${ys(n,e)}:${t?"dp4a":"dp4aEmu"}`+(o==="i8"?"":`${Fe(o)}${Kt(r)}`)+(s?":fill16":"")},Fr=e=>e?`// integer dot product (WGSL language extension packed_4x8_integer_dot_product); returns **the same integer** as the emulated variant
fn idot(a: u32, b: u32) -> i32 {
  return dot4I8Packed(a, b);
}`:`// emulation of the integer dot product (core WGSL only); returns **the same integer** as dot4I8Packed \u2014
// integer addition is associative and exact, and the intermediates stay at most 4\xB7127\xB7128 = 65,024, so nothing wraps
fn idot(a: u32, b: u32) -> i32 {
  return dot(unpack4xI8(a), unpack4xI8(b));
}`,Ma=e=>e===0?"":` + ${e}u`,vR=e=>{let t=me(e),n=ct(e),o=Array.from({length:Ht(e)},(r,s)=>`  let arow${s} = ${s===0?`wid.y * ${t}u + ar`:`arow0 + ${s*n}u`};
  let arow_base${s} = arow${s} * k4;`).join(`
`);return`  // x tile assignment (${t} rows \xD7 ${be(e)} packs over ${En(e)} threads in ${Ht(e)} rounds)
  let ar = tid / ${be(e)}u;
  let ap = tid % ${be(e)}u;
  let sa_at = ap * ${t}u + ar;
${o}`},_R=(e,t="k4")=>{let n=de(e),o=ct(e),r=Array.from({length:Xt(e)},(s,a)=>`  let wcol${a} = ${a===0?`wid.x * ${n}u + wc`:`wcol0 + ${a*o}u`};
  let wrow_base${a} = wcol${a} * ${t};`).join(`
`);return`  // W tile assignment (${n} output channels \xD7 ${be(e)} packs over ${En(e)} threads in ${Xt(e)} rounds).
  // Weights are read as [n,k] (the contiguous direction is k = the pack direction, so **no
  // transpose is needed**)
  let wc = tid / ${be(e)}u;
  let wp = tid % ${be(e)}u;
  let sb_at = wp * ${n}u + wc;
${r}`},bk=e=>{let t=be(e),n=ct(e),o=Array.from({length:Ht(e)},(r,s)=>`    var av${s} = 0u;
    if (arow${s} < dims.m && apack < k4) {
      av${s} = xq[arow_base${s} + apack];
    }
    sa[sa_at${Ma(s*n)}] = av${s};`).join(`
`);return`    // Zero-fill out of range (dot4I8Packed(0, x) == 0, so the result is exact even with a K
    // remainder)
    let apack = t * ${t}u + ap;
${o}`},yR=e=>{let t=be(e),n=ct(e),o=Array.from({length:Xt(e)},(r,s)=>`    var wv${s} = 0u;
    if (wcol${s} < dims.n && wpack < k4) {
      wv${s} = w[wrow_base${s} + wpack];
    }
    sb[sb_at${Ma(s*n)}] = wv${s};`).join(`
`);return`    let wpack = t * ${t}u + wp;
${o}`},xR=e=>`${bk(e)}
${yR(e)}`,SR=e=>{let t=me(e),n=de(e),o=Oi(e),r=Ni(e,t).map((a,i)=>`  let arow${i} = wid.y * ${t}u + ar${Ma(a)};
  let arow_base${i} = arow${i} * k16;`).join(`
`),s=Ni(e,n).map((a,i)=>`  let wcol${i} = wid.x * ${n}u + wc${Ma(a)};
  let wrow_base${i} = wcol${i} * k16;`).join(`
`);return`  // k % 16 == 0 on this form, so a row is whole vec4s (16 i8 each)
  let k16 = dims.k / ${C*C}u;
  // x tile assignment (vec4 fill: ${t} rows \xD7 ${o} quads, ${Ml(e,t)} slots)
${Gh(e,t,{quad:"aq",row:"ar",at:"sa_at"})}
${r}
  // W tile assignment (vec4 fill: ${n} output channels \xD7 ${o} quads, ${Ml(e,n)} slots)
${Gh(e,n,{quad:"wq4",row:"wc",at:"sb_at"})}
${s}`},AR=e=>{let t=me(e),n=de(e),o=Oi(e),r=Ni(e,t).map((a,i)=>`    var av${i} = vec4<u32>(0u);
    if (arow${i} < dims.m && aquad < k16${Wh(e,t,i,"ar")}) {
      av${i} = xq[arow_base${i} + aquad];
    }
${Dh(e,t,i,{tile:"sa",at:"sa_at",row:"ar",value:`av${i}`},"    ")}`).join(`
`),s=Ni(e,n).map((a,i)=>`    var wv${i} = vec4<u32>(0u);
    if (wcol${i} < dims.n && wquad < k16${Wh(e,n,i,"wc")}) {
      wv${i} = w[wrow_base${i} + wquad];
    }
${Dh(e,n,i,{tile:"sb",at:"sb_at",row:"wc",value:`wv${i}`},"    ")}`).join(`
`);return`    let aquad = t * ${o}u + aq;
${r}
    let wquad = t * ${o}u + wq4;
${s}`},ER=e=>{let t=ct(e),n=Array.from({length:Xt(e)},(o,r)=>`    var wv${r} = 0u;
    if (wcol${r} < dims.n) {
      wv${r} = i4lanes(wrow_base${r} + welem);
    }
    sb[sb_at${Ma(r*t)}] = wv${r};`).join(`
`);return`    // i4 has 8 elements per word, so the pack index is in flat elements (k % g == 0 \u2227
    // g % tileK == 0 leaves no K remainder)
    let welem = t * ${e.tileK}u + wp * ${C}u;
${n}`},TR=(e,t)=>{let{regM:n,regN:o}=e,r=o/C,s=Array.from({length:n},(c,u)=>u===0?`  let orow0 = wid.y * ${me(e)}u + lid.y * ${n}u;`:`  let orow${u} = orow0 + ${u}u;`).join(`
`);if(t){let c=Array.from({length:r},(l,d)=>d===0?`  let ocq0 = wid.x * ${de(e)/C}u + lid.x * ${r}u;`:`  let ocq${d} = ocq0 + ${d}u;`).join(`
`),u=Array.from({length:r},(l,d)=>{let p=Array.from({length:n},(f,h)=>`    if (orow${h} < dims.m) {
      out[orow${h} * n4 + ocq${d}] = fma(vec4<f32>(acc${h}_${d}), xscale[orow${h}] * ws, biasv);
    }`).join(`
`);return`  if (ocq${d} < n4) {
    // n % ${C} == 0 and ocq${d} < n4, so oc + ${C-1} < n (bias is always f32 \u2014 ADR 0006)
    let oc = ocq${d} * ${C}u;
    let ws = vec4<f32>(wscale[oc], wscale[oc + 1u], wscale[oc + 2u], wscale[oc + 3u]);
    let biasv = vec4<f32>(bias[oc], bias[oc + 1u], bias[oc + 2u], bias[oc + 3u]);
    // MUST: fold xs\xB7wscale into one f32 first; the multiply-add is fma (single rounding)
${p}
  }`}).join(`
`);return`  let n4 = dims.n / ${C}u;
${c}
${s}
${u}`}let a=["x","y","z","w"],i=Array.from({length:n},(c,u)=>{let l=Array.from({length:o},(d,p)=>{let f=Ma(p),h=`acc${u}_${Math.floor(p/C)}.${a[p%C]}`;return`    if (ocol${f} < dims.n) {
      out[obase + ocol${f}] = fma(f32(${h}), xs * wscale[ocol${f}], bias[ocol${f}]);
    }`}).join(`
`);return`  if (orow${u} < dims.m) {
    let obase = orow${u} * dims.n;
    // MUST: fold xs\xB7wscale into one f32 first; the multiply-add is fma (single rounding)
    let xs = xscale[orow${u}];
${l}
  }`}).join(`
`);return`  let ocol = wid.x * ${de(e)}u + lid.x * ${o}u;
${s}
${i}`},kk=e=>e===0?"ocol":`ocol + ${e}u`,RR=(e,t)=>{let{regM:n,regN:o}=e,r=Array.from({length:n},(i,c)=>c===0?`  let orow0 = wid.y * ${me(e)}u + lid.y * ${n}u;`:`  let orow${c} = orow0 + ${c}u;`).join(`
`),s=Array.from({length:o},(i,c)=>`  let wsb${c} = min(${kk(c)}, dims.n - 1u) * groups;`).join(`
`),a=Array.from({length:n},(i,c)=>Array.from({length:o/C},(u,l)=>`  var accf${c}_${l} = vec4<f32>(0.0);`).join(`
`)).join(`
`);return`  // Output assignment is **outside the loop** (the flush at a group boundary looks up
  // per-column scales)
  let ocol = wid.x * ${de(e)}u + lid.x * ${o}u;
${r}
  // group scales are a flat [n, k/g]. Invalid columns are clamped to the last valid column, so
  // nothing out of range is read. The row start is loop-invariant and hoisted (output of invalid
  // columns is discarded by the store guard)
  let groups = dims.k >> ${t}u;
${s}
  // f32 accumulator (written only at group boundaries \u2014 k/g roundings)
${a}`},OR=e=>{let{regM:t,regN:n}=e,o=n/C;return`    // Flush to f32 exactly at the group boundary (MUST: single rounding of fma; xs is not
    // applied until the end)
${Array.from({length:o},(s,a)=>{let i=Array.from({length:C},(u,l)=>`wscale[wsb${a*C+l} + gi]`).join(", "),c=Array.from({length:t},(u,l)=>`    accf${l}_${a} = fma(vec4<f32>(acc${l}_${a}), ws${a}, accf${l}_${a});`).join(`
`);return`    let ws${a} = vec4<f32>(${i});
${c}`}).join(`
`)}`},PR=(e,t)=>{let n=t/e.tileK;return`  // The loop condition is uniform (dims is a uniform buffer) \u2014 needed for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement
  for (var gi = 0u; gi < groups; gi = gi + 1u) {
    // The i32 accumulator is reset per group (|acci| \u2264 g\xB7127\xB78 \u2014 limit: LINEAR_W4A8_MAX_GROUP)
${Array.from({length:e.regM},(r,s)=>Array.from({length:e.regN/C},(a,i)=>`    var acc${s}_${i} = vec4<i32>(0);`).join(`
`)).join(`
`)}
    // 1 group = exactly ${n} K tiles (the g % tileK == 0 check). t is the running number
    let gbase = gi * ${n}u;
    for (var gt = 0u; gt < ${n}u; gt = gt + 1u) {
      let t = gbase + gt;
${bk(e)}
${ER(e)}
      workgroupBarrier();
${Or(e)}
      workgroupBarrier();
    }
${OR(e)}
  }`},NR=(e,t)=>{let{regM:n,regN:o}=e,r=o/C;if(t){let i=Array.from({length:r},(u,l)=>l===0?`  let ocq0 = ocol / ${C}u;`:`  let ocq${l} = ocq0 + ${l}u;`).join(`
`),c=Array.from({length:r},(u,l)=>{let d=Array.from({length:n},(p,f)=>`    if (orow${f} < dims.m) {
      out[orow${f} * n4 + ocq${l}] = fma(accf${f}_${l}, vec4<f32>(xscale[orow${f}]), biasv);
    }`).join(`
`);return`  if (ocq${l} < n4) {
    // n % ${C} == 0 and ocq${l} < n4, so oc + ${C-1} < n (bias is always f32 \u2014 ADR 0006)
    let oc = ocq${l} * ${C}u;
    let biasv = vec4<f32>(bias[oc], bias[oc + 1u], bias[oc + 2u], bias[oc + 3u]);
    // MUST: xs goes to the final fma (single rounding) \u2014 wscale was folded at the group boundaries
${d}
  }`}).join(`
`);return`  let n4 = dims.n / ${C}u;
${i}
${c}`}let s=["x","y","z","w"];return Array.from({length:n},(i,c)=>{let u=Array.from({length:o},(l,d)=>{let p=kk(d),f=`accf${c}_${Math.floor(d/C)}.${s[d%C]}`;return`    if (${p} < dims.n) {
      out[obase + ${p}] = fma(${f}, xs, bias[${p}]);
    }`}).join(`
`);return`  if (orow${c} < dims.m) {
    let obase = orow${c} * dims.n;
    // MUST: xs goes to the final fma (single rounding) \u2014 wscale was folded at the group boundaries
    let xs = xscale[orow${c}];
${u}
  }`}).join(`
`)},vk=(e,t,n=Gt("linear"),o="i8",r,s=!1)=>{if(so(n,"linear i8a8"),o!=="i8"&&o!=="i4")throw new y(`linear i8a8: weight storage must be i8 / i4 (${o})`);if(s&&(n.skeleton!=="vec4"||o!=="i8"))throw new y("linear i8a8: the vec4 fill needs a geometry with the vec4 skeleton and i8 weights");let a=_t("linear i8a8",o,r);a!==void 0&&r!==void 0&&jb(n,r,"linear w4a8");let i=be(n);return`// karume linear (x[m,k] \xB7 w\u1D40[k,n] + bias[n], integer dot product of per-token i8 activations \xD7 ${a===void 0?"i8":`i4 group ${r}`} weights${t?"":" (emulated)"}, ${Ss(n)}${e?" + vec4":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> xq: array<${s?"vec4<u32>":"u32"}>;
@group(0) @binding(2) var<storage, read> w: array<${s?"vec4<u32>":"u32"}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${e?"vec4<f32>":"f32"}>;
@group(0) @binding(${xt}) var<storage, read> wscale: array<f32>;
@group(0) @binding(${Sc}) var<storage, read> xscale: array<f32>;

${Fr(t)}
${a===void 0?"":yb("w")}
// Shared tiles are laid out **[pack][row] / [pack][column]** (rearranged from the prototype's
// [row][pack] \u2014 the inner reads get word stride ${C} and bank conflicts drop from 8-way to
// 2-way)
var<workgroup> sa: array<u32, ${i*me(n)}>;
var<workgroup> sb: array<u32, ${i*de(n)}>;

@compute @workgroup_size(${n.wgX}, ${n.wgY})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let tid = lid.y * ${n.wgX}u + lid.x;
  // Eligibility requires k % 4 == 0, so a row always starts on a word boundary (the i8 payload
  // packs 4 per flat index)
  let k4 = dims.k / ${C}u;
${s?SR(n):`${vR(n)}
${_R(n,a===void 0?"k4":"dims.k")}`}
${a===void 0||r===void 0?`  // The loop condition is uniform (dims is a uniform buffer) \u2014 needed for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement
  let tiles = (k4 + ${i-1}u) / ${i}u;
${xs(n)}
  for (var t = 0u; t < tiles; t = t + 1u) {
${s?AR(n):xR(n)}
    workgroupBarrier();
${Or(n)}
    workgroupBarrier();
  }
${TR(n,e)}`:`${RR(n,a)}
${PR(n,r)}
${NR(n,e)}`}
}
`},_k=(e,t,n,o)=>{if(!Number.isSafeInteger(n)||n<0||n%4!==0)throw new y(`linear i8a8 params: k must be a non-negative integer multiple of 4 (${n})`);if(o===void 0){if(n>gt)throw new y(`linear i8a8 params: k=${n} exceeds the i32 reduction guard ${gt}`);return Pe("linear",e,t,n)}if(n%o!==0)throw new y(`linear w4a8 params: k=${n} is not divisible by group_size ${o}`);if(o>mk)throw new y(`linear w4a8 params: group_size ${o} exceeds the i32 reduction guard ${mk}`);let r=Pe("linear",e,t,n);return R("linear w4a8 params",{"n * k":t*n}),r};var IR=256,Yo=8,Ba=256,yk=e=>[16,8,4,2].find(t=>e%t===0&&e/t>=IR),xk=(e,t,n)=>n*e*t*4,Sk=(e,t,n,o)=>{if(R("linear split-K params",{m:e,n:t,k:n,slices:o}),o<1||n%o!==0)throw new RangeError(`linear split-K: ${o} slices do not divide k = ${n}`);return R("linear split-K params",{partials:o*e*t}),new Uint32Array([e,t,n,o])},Ak=`struct Dims {
  m: u32,
  n: u32,
  k: u32,
  slices: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;`,Ek=()=>`linear_splitk_partial:v1:f32:wg${Yo}x${Yo}`,Tk=()=>`// karume linear split-K, pass 1 (partial sums of x[m,k] \xB7 w\u1D40[k,n] over K slices, f32, one output per thread / wg ${Yo}x${Yo})
${Ak}
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<f32>;
@group(0) @binding(3) var<storage, read_write> partials: array<f32>;

@compute @workgroup_size(${Yo}, ${Yo})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let col = gid.x;
  let row = gid.y;
  let slice = gid.z;
  if (col >= dims.n || row >= dims.m) {
    return;
  }
  let per = dims.k / dims.slices;
  let first = slice * per;
  // Ascending k inside the slice, one accumulator from 0: the reference kernel's order.
  var acc = 0.0;
  for (var kk = first; kk < first + per; kk = kk + 1u) {
    acc = acc + x[row * dims.k + kk] * w[col * dims.k + kk];
  }
  partials[(slice * dims.m + row) * dims.n + col] = acc;
}
`,Rk=()=>`linear_splitk_combine:v1:f32:wg${Ba}`,Ok=()=>`// karume linear split-K, pass 2 (the K-slice partial sums added in slice order, then + bias[n], f32, grid-stride / wg ${Ba})
${Ak}
@group(0) @binding(1) var<storage, read> partials: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(${Ba})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let total = dims.m * dims.n;
  let stride = nwg.x * ${Ba}u;
  var i = gid.x;
  while (i < total) {
    var acc = partials[i];
    for (var slice = 1u; slice < dims.slices; slice = slice + 1u) {
      acc = acc + partials[slice * total + i];
    }
    // The bias is added once, last (not as the accumulator's initial value).
    out[i] = acc + bias[i % dims.n];
    i = i + stride;
  }
}
`;var Gs=256,Om=e=>zi.some(t=>t===e),MR=e=>qi.some(t=>t===e),Ac=(e,t,n)=>{let o=Ql(Ls(e))[t];if(o===void 0||!o.includes(n))throw new y(`elementwise codegen: op '${e}' slot ${t} cannot run dtype '${n}'`)},Rm=(e,t)=>Ia(Ls(e),0,t,"elementwise codegen"),Nm=e=>{if(!Number.isSafeInteger(e.rank)||e.rank<1)throw new y(`elementwise codegen: rank must be an integer >= 1 (${e.rank})`);let{op:t,rank:n,dtype:o}=e;if(t===Tn)return Ac(t,0,o),Ac(t,0,e.to),{kind:"cast",op:t,rank:n,arity:1,from:o,to:e.to,slots:[o],scalars:0};if(t===mt)return Ac(t,1,o),{kind:"where",op:t,rank:n,arity:3,from:o,to:Rm(t,"bool"),slots:["bool",o,o],scalars:0};if(Om(t))return Ac(t,0,o),{kind:"unary",op:t,rank:n,arity:1,from:o,to:Rm(t,o),slots:[o],scalars:Na(t)};if(MR(t))return Ac(t,0,o),{kind:"binary",op:t,rank:n,arity:2,from:o,to:Rm(t,o),slots:[o,o],scalars:Na(t)};throw new y(`elementwise codegen: op '${t}' is not in the elementwise vocabulary`)},Pm={f32:"f32",i32:"i32",bool:"u32"},BR={f32:"0.0",i32:"0",bool:"0u"},CR=`fn erf_approx(x: f32) -> f32 {
  let s = sign(x);
  let a = abs(x);
  let t = 1.0 / (1.0 + 0.3275911 * a);
  var p = 1.061405429;
  p = -1.453152027 + p * t;
  p = 1.421413741 + p * t;
  p = -0.284496736 + p * t;
  p = 0.254829592 + p * t;
  return s * (1.0 - p * t * exp(-a * a));
}`,LR=.25,Pk=10,jR=()=>{let e=xr(1/Pk);for(let t=Pk-1;t>=1;t-=1)e=`${xr(1/t)} - x * (${e})`;return`x * (${e})`},GR=`fn log1p_series(x: f32) -> f32 {
  // The coefficients are 1/k (Horner form). Outside the switch point, log(1+x) is used as is.
  let series = ${jR()};
  return select(log(1.0 + x), series, abs(x) < ${xr(LR)});
}`,Im={neg:e=>`-${e}`,abs:e=>`abs(${e})`,exp:e=>`exp(${e})`,log:e=>`log(${e})`,log1p:e=>`log1p_series(${e})`,sqrt:e=>`sqrt(${e})`,sin:e=>`sin(${e})`,tanh:e=>`tanh_stable(${e})`,sigmoid:e=>`sigmoid_stable(${e})`,relu:e=>Ai(e,`max(${e}, 0.0)`),gelu:e=>`0.5 * ${e} * (1.0 + erf_approx(${e} * 0.7071067811865476))`,gelu_tanh:e=>`0.5 * ${e} * (1.0 + tanh_stable(0.7978845608028654 * (${e} + 0.044715 * ${e} * ${e} * ${e})))`,bitwise_not:e=>`select(1u, 0u, ${e} != 0u)`,clamp:(e,t)=>Ai(e,`select(select(${e}, ${t(0)}, ${e} < ${t(0)}), ${t(1)}, ${e} > ${t(1)})`),clamp_min:(e,t)=>Ai(e,`select(${e}, ${t(0)}, ${e} < ${t(0)})`),leaky_relu:(e,t)=>`select(${t(0)} * ${e}, ${e}, ${e} >= 0.0)`,ge_scalar:(e,t)=>`select(0u, 1u, ${e} >= ${t(0)})`,le_scalar:(e,t)=>`select(0u, 1u, ${e} <= ${t(0)})`,gt_scalar:(e,t)=>`select(0u, 1u, ${e} > ${t(0)})`},Mm={add:(e,t)=>`${e} + ${t}`,sub:(e,t)=>`${e} - ${t}`,mul:(e,t)=>`${e} * ${t}`,div:(e,t)=>`${e} / ${t}`,ge:(e,t)=>`select(0u, 1u, ${e} >= ${t})`,bitwise_and:(e,t)=>`select(0u, 1u, (${e} != 0u) && (${t} != 0u))`},DR=(e,t,n)=>n==="bool"?`select(0u, 1u, ${e} != ${BR[t]})`:`${Pm[n]}(${e})`,Nk=[["erf_approx",CR],["is_nan_bits",Oe],["log1p_series",GR],["sigmoid_stable",gs],["tanh_stable",Ei]],Bm=e=>{let t=new Set,n=e;for(;;){let o=Nk.filter(([r])=>!t.has(r)&&n.includes(r));if(o.length===0)return Nk.filter(([r])=>t.has(r)).map(([,r])=>r);for(let[r,s]of o)t.add(r),n=`${n}
${s}`}},Ca=(e,t)=>{let n=Im[e](t,()=>{throw new y(`${e} takes no scalar operand`)});return{value:n,helpers:Bm(n)}},ud=(e,t,n)=>Mm[e](t,n),WR=["neg","abs","exp","log","log1p","sqrt","sin","tanh","sigmoid","relu","gelu","gelu_tanh","clamp","clamp_min","leaky_relu","add","sub","mul","div"],ho=(e,t,n=[])=>{if(!WR.some(s=>s===e))throw new y(`elementwise value: op '${e}' has no f32 value expression`);let o=Om(e)?1:2;if(t.length!==o||n.length!==Na(e))throw new y(`elementwise value: op '${e}' takes ${o} operands and ${Na(e)} scalars (${t.length} and ${n.length} given)`);let r=Om(e)?Im[e](t[0],s=>n[s]):Mm[e](t[0],t[1]);return{value:r,helpers:Bm(r)}},ld=e=>{let{op:t,rank:n,from:o,to:r}=Nm(e);return`ew:v3:${t}:${o}>${r}:r${n}:wg${Gs}`},dd=e=>{let t=Nm(e),{op:n,rank:o,arity:r,from:s,to:a,slots:i,scalars:c}=t,u=$=>1+o+$*o,l=$=>1+o+r*o+$,d=["@group(0) @binding(0) var<storage, read> params: array<u32>;"];for(let $=0;$<r;$+=1)d.push(`@group(0) @binding(${$+1}) var<storage, read> in${$}: array<${Pm[i[$]]}>;`);d.push(`@group(0) @binding(${r+1}) var<storage, read_write> out: array<${Pm[a]}>;`);let p=["    var rem = i;"];for(let $=o-1;$>=1;$-=1)p.push(`    let c${$} = rem % params[${1+$}u]; rem = rem / params[${1+$}u];`);p.push("    let c0 = rem;");let f=[];for(let $=0;$<r;$+=1){let v=Array.from({length:o},(k,_)=>`c${_} * params[${u($)+_}u]`);f.push(`    let v${$} = in${$}[${v.join(" + ")}];`)}let h=Array.from({length:c},($,v)=>`  let s${v} = bitcast<f32>(params[${l(v)}u]);`),m=$=>`s${$}`,w=t.kind==="cast"?DR("v0",s,a):t.kind==="unary"?Im[t.op]("v0",m):t.kind==="binary"?Mm[t.op]("v0","v1"):"select(v2, v1, v0 != 0u)",g=Bm(w);return[`// karume elementwise ${n} (rank ${o}, generated)`,...d,"",...g.flatMap($=>[$,""]),`@compute @workgroup_size(${Gs})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let n = params[0u];",...h,`  let stride = nwg.x * ${Gs}u;`,"  var i = gid.x;","  while (i < n) {",...p,...f,`    out[i] = ${w};`,"    i = i + stride;","  }","}",""].join(`
`)},zR=(e,t)=>{if(e.length>t)throw new y(`elementwise params: input rank ${e.length} exceeds output rank ${t}`);return[...Array(t-e.length).fill(1),...e]},pd=(e,t,n,o=[])=>{let{rank:r,arity:s,scalars:a}=Nm(e);if(t.length!==r)throw new y(`elementwise params: output rank ${t.length} does not match the rank ${r} at generation time`);if(n.length!==s)throw new y(`elementwise params: ${n.length} inputs do not match op '${e.op}' arity ${s}`);if(o.length!==a)throw new y(`elementwise params: ${o.length} scalars do not match op '${e.op}' scalar count ${a}`);let i=t.reduce((l,d)=>l*d,1);R("elementwise params",{...Object.fromEntries(t.map((l,d)=>[`out_dims[${d}]`,l])),n:i});let c=new Uint32Array(1+r+n.length*r+o.length);c[0]=i;for(let l=0;l<r;l+=1)c[1+l]=t[l];n.forEach((l,d)=>{let p=zR(l,r);for(let m=0;m<r;m+=1)if(p[m]!==1&&p[m]!==t[m])throw new y(`elementwise params: input ${d} axis ${m} length ${p[m]} matches neither output ${t[m]} nor 1`);let f=1,h=new Array(r).fill(0);for(let m=r-1;m>=0;m-=1)h[m]=p[m]===1?0:f,f*=p[m];R("elementwise params",Object.fromEntries(h.map((m,w)=>[`in${d}_strides[${w}]`,m])));for(let m=0;m<r;m+=1)c[1+r+d*r+m]=h[m]});let u=new Float32Array(c.buffer);return o.forEach((l,d)=>{if(!Number.isFinite(Math.fround(l)))throw new y(`elementwise params: scalar attr is not finite as f32 (${l})`);u[1+r+n.length*r+d]=l}),c};var Ke=256,jm=127,qR=11754943508222875e-54,UR=1/jm,fd=`select(max(amax * ${UR}, ${qR}), amax, is_nan_bits(amax))`,La=e=>`clamp(round(${e}), vec4<f32>(-${jm}.0), vec4<f32>(${jm}.0))`,Ds=`quantize_rows:v1:f32>i8:pertoken:wg${Ke}`,FR=`// karume quantize_rows (per-row per-token symmetric i8: s = max(amax/127, tiny), q = clamp(round(x/s), \xB1127))
struct Params {
  rows: u32,
  dim: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> xq: array<u32>;
@group(0) @binding(3) var<storage, read_write> xs: array<f32>;

${Oe}

${Nt}

var<workgroup> scratch: array<f32, ${Ke}>;

@compute @workgroup_size(${Ke})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  // The caller guarantees dim % 4 == 0 (the i8 payload packs 4 per flat index)
  let quads = dim / 4u;
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;

    // \u2460 Absolute maximum of the row (NaN propagates by a bit-pattern check \u2014 plain max swallows it)
    var acc = 0.0;
    var i = lid;
    while (i < dim) {
      acc = nan_max(acc, abs(x[base + i]));
      i = i + ${Ke}u;
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride = ${Ke/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let amax = scratch[0u];
    // An all-zero row is exact: s = tiny \u2192 q = 0 \u2192 0\xB7tiny = 0. max swallows NaN, so the outer
    // select passes it.
    // MUST: **multiplication by 1/127**, not division by 127 (only multiplication is correctly
    // rounded \u2014 the MUST above)
    let s = ${fd};
    if (lid == 0u) {
      xs[row] = s;
    }

    // \u2461 Quantize each 4 consecutive elements (quad) and pack them into one word
    let qbase = row * quads;
    var q = lid;
    while (q < quads) {
      let e = base + q * 4u;
      let v = vec4<f32>(x[e], x[e + 1u], x[e + 2u], x[e + 3u]) / s;
      let r = ${La("v")};
      xq[qbase + q] = pack4xI8(vec4<i32>(r));
      q = q + ${Ke}u;
    }

    // Make sure scratch[0] has been read before the next row overwrites scratch[lid]
    workgroupBarrier();
    row = row + nwg.x;
  }
}
`,Kr=(e,t)=>{if(R("quantize_rows params",{rows:e,dim:t}),Ee("quantize_rows params",{dim:t},Ke),t<1)throw new y(`quantize_rows params: dim must be a positive integer (${t})`);if(t%4!==0)throw new y(`quantize_rows params: dim must be a multiple of 4 (${t})`);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n},Ws=e=>{if(!Number.isSafeInteger(e)||e<1||e%4!==0)throw new y(`quantize_rows geometry: dim must be a positive integer multiple of 4 (${e})`);let t=e/4,n=1;for(;n<t&&n<Ke;)n*=2;return{lanesPerRow:n,rowsPerGroup:Ke/n}},Tc=e=>e.rowsPerGroup===1?Ds:`${Ds}:r${e.rowsPerGroup}w${e.lanesPerRow}`,Rc=e=>e.rowsPerGroup===1?FR:hd(e),Cm={rows:{header:"",params:"",base:"    let base = row * dim;"},bshd:{header:", rows read from a token-major [B, S, H, D] input",params:`
  seq: u32,
  heads: u32,`,base:`    // Output row (b\xB7H + h)\xB7S + s reads token s, head h of batch b
    let bh = row / params.seq;
    let base = ((bh / params.heads * params.seq + row % params.seq) * params.heads + bh % params.heads) * dim;`}},KR=`  // The caller guarantees dim % 4 == 0 (the i8 payload packs 4 per flat index)
  let quads = dim / 4u;`,VR=`        let e = base + q * 4u;
        let v = vec4<f32>(x[e], x[e + 1u], x[e + 2u], x[e + 3u]) / s;
        let r = ${La("v")};`,Ik={base:"      let qbase = row * quads;",at:"qbase + q"},Lm={header:", rows of any length (the last word zero-padded)",quads:`  // Rows of any length: ceil(dim / 4) words per row, the bytes from element dim on are 0
  let quads = (dim + 3u) / 4u;`,word:`        let e = base + q * 4u;
        // In the last word the elements from dim on are padding: clamped reads, bytes forced to 0
        let last = base + dim - 1u;
        let inside = vec4<u32>(0u, 1u, 2u, 3u) + q * 4u < vec4<u32>(dim);
        let v = vec4<f32>(x[e], x[min(e + 1u, last)], x[min(e + 2u, last)], x[min(e + 3u, last)]) / s;
        let r = select(vec4<f32>(0.0), ${La("v")}, inside);`},Ec={header:", rows cut into 64-element tiles (word q = the elements 64\xB7(q/16) + q%16 + 16\xB7i), four rows interleaved",quads:`  // 16 words per 64-element tile; the bytes from element dim on are 0
  let quads = ((dim + 63u) / 64u) * 16u;`,word:`        // Word q = the elements 64\xB7(q/16) + q%16 + 16\xB7i; from dim on: clamped reads, bytes forced to 0
        let last = base + dim - 1u;
        let e = (q / 16u) * 64u + q % 16u;
        let keys = vec4<u32>(e, e + 16u, e + 32u, e + 48u);
        let inside = keys < vec4<u32>(dim);
        let v = vec4<f32>(x[min(base + keys.x, last)], x[min(base + keys.y, last)], x[min(base + keys.z, last)], x[min(base + keys.w, last)]) / s;
        let r = select(vec4<f32>(0.0), ${La("v")}, inside);`,base:"      let qbase = (row / 4u) * quads * 4u + row % 4u;",at:"qbase + q * 4u"},hd=({lanesPerRow:e,rowsPerGroup:t},n="rows",o="quads")=>`// karume quantize_rows (per-row per-token symmetric i8: s = max(amax/127, tiny), q = clamp(round(x/s), \xB1127)) \u2014 ${t} rows \xD7 ${e} lanes / workgroup${Cm[n].header}${o==="padded"?Lm.header:o==="tiled"?Ec.header:""}
struct Params {
  rows: u32,
  dim: u32,${Cm[n].params}
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> xq: array<u32>;
@group(0) @binding(3) var<storage, read_write> xs: array<f32>;

${Oe}

${Nt}

var<workgroup> scratch: array<f32, ${Ke}>;

@compute @workgroup_size(${Ke})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
${o==="padded"?Lm.quads:o==="tiled"?Ec.quads:KR}
  // Lane groups: width ${e} \xD7 ${t} groups. lane = position in a group, slot = group
  let lane = lid % ${e}u;
  let slot = lid / ${e}u;
  var rowBase = wid.x * ${t}u;
  while (rowBase < params.rows) {
    let row = rowBase + slot;
    // A group without a row at the tail does not read or write and only joins the barriers (the
    // row loop is workgroup-uniform)
    let has_row = row < params.rows;
${Cm[n].base}

    // \u2460 Absolute maximum of the row (NaN propagates by a bit-pattern check \u2014 plain max swallows it)
    var acc = 0.0;
    if (has_row) {
      var i = lane;
      while (i < dim) {
        acc = nan_max(acc, abs(x[base + i]));
        i = i + ${e}u;
      }
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride = ${Math.floor(e/2)}u;
    while (stride > 0u) {
      if (lane < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let amax = scratch[slot * ${e}u];
    // An all-zero row is exact: s = tiny \u2192 q = 0 \u2192 0\xB7tiny = 0. max swallows NaN, so the outer
    // select passes it.
    // MUST: **multiplication by 1/127**, not division by 127 (only multiplication is correctly
    // rounded \u2014 the MUST above)
    let s = ${fd};
    if (has_row && lane == 0u) {
      xs[row] = s;
    }

    // \u2461 Quantize each 4 consecutive elements (quad) and pack them into one word
    if (has_row) {
${(o==="tiled"?Ec:Ik).base}
      var q = lane;
      while (q < quads) {
${o==="padded"?Lm.word:o==="tiled"?Ec.word:VR}
        xq[${(o==="tiled"?Ec:Ik).at}] = pack4xI8(vec4<i32>(r));
        q = q + ${e}u;
      }
    }

    // Make sure scratch has been read before the next row overwrites scratch[lid]
    workgroupBarrier();
    rowBase = rowBase + nwg.x * ${t}u;
  }
}
`,Mk=64*Ke,Dm=e=>Number.isSafeInteger(e)&&e>=4&&e%4===0&&e<=Mk,Bk=e=>{if(!Dm(e))throw new y(`quantize_rows prologue: dim must be a multiple of 4 in 4..${Mk} (${e})`);return Math.ceil(e/4/Ke)},Ck=(e,t)=>`${Ds}:${e}:reg${Bk(t)}`,Lk=(e,t)=>{let n=Bk(t),o=Ke,r=c=>`vec4<f32>(${["x","y","z","w"].map(u=>Ca(e,`x${c}.${u}`).value).join(", ")})`,s=[...Ca(e,"v").helpers];for(let c of[Oe,Nt])s.includes(c)||s.push(c);let a=Array.from({length:n},(c,u)=>`    let q${u} = lid + ${u*o}u;
    var y${u} = vec4<f32>(0.0);
    if (q${u} < quads) {
      let x${u} = x[base + q${u}];
      y${u} = ${r(u)};
      acc = nan_max(acc, nan_max(nan_max(abs(y${u}.x), abs(y${u}.y)), nan_max(abs(y${u}.z), abs(y${u}.w))));
    }`).join(`
`),i=Array.from({length:n},(c,u)=>`    if (q${u} < quads) {
      let r${u} = ${La(`y${u} / s`)};
      xq[qbase + q${u}] = pack4xI8(vec4<i32>(r${u}));
    }`).join(`
`);return`// karume quantize_rows with a ${e} prologue (per-row per-token symmetric i8 of y = ${e}(x); y is never stored) \u2014 the row in registers, ${n} vec4 per lane
struct Params {
  rows: u32,
  dim: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> xq: array<u32>;
@group(0) @binding(3) var<storage, read_write> xs: array<f32>;

${s.join(`

`)}

var<workgroup> scratch: array<f32, ${o}>;

@compute @workgroup_size(${o})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  // The caller guarantees dim % 4 == 0 and dim <= ${o*4*n} (quantizeRowsPrologueEligible)
  let quads = params.dim / 4u;
  var row = wid.x;
  while (row < params.rows) {
    let base = row * quads;

    // \u2460 y = ${e}(x) once per element, kept in registers, and the absolute maximum of y (NaN
    // propagates by a bit-pattern check \u2014 plain max swallows it)
    var acc = 0.0;
${a}
    scratch[lid] = acc;
    workgroupBarrier();
    var stride = ${o/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let amax = scratch[0u];
    // MUST: **multiplication by 1/127** (the MUST above), and NaN passes through the outer select
    let s = ${fd};
    if (lid == 0u) {
      xs[row] = s;
    }

    // \u2461 Quantize the kept quads (the plain form's pass \u2461 on y)
    let qbase = row * quads;
${i}

    // Make sure scratch[0] has been read before the next row overwrites scratch[lid]
    workgroupBarrier();
    row = row + nwg.x;
  }
}
`},jk=e=>`${Ds}:r${e.rowsPerGroup}w${e.lanesPerRow}:bshd`,Gk=e=>hd(e,"bshd"),Dk=(e,t,n,o)=>{let r=Kr(e,t);if(R("quantize_rows bshd params",{seq:n,heads:o}),n<1||o<1||e%(n*o)!==0)throw new y(`quantize_rows bshd params: rows (${e}) must be a positive multiple of seq\xB7heads (${n}\xB7${o})`);return r[2]=n,r[3]=o,r},Wk=(e,t)=>{if(!Number.isSafeInteger(t)||t<1||t%4===0)throw new y(`${e}: dim must be a positive integer that is not a multiple of 4 (${t}) \u2014 a multiple of 4 takes the plain form`)},zk=e=>(Wk("quantize_rows padded geometry",e),Ws(Math.ceil(e/4)*4)),qk=e=>`${Ds}:r${e.rowsPerGroup}w${e.lanesPerRow}:pad`,Uk=e=>hd(e,"rows","padded"),Fk=(e,t)=>{R("quantize_rows padded params",{rows:e,dim:t}),Ee("quantize_rows padded params",{dim:t},Ke),Wk("quantize_rows padded params",t);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n},Gm=64,HR=e=>Math.ceil(e/Gm)*(Gm/4),Kk=e=>{if(!Number.isSafeInteger(e)||e<1)throw new y(`quantize_rows tiled geometry: dim must be a positive integer (${e})`);return Ws(HR(e)*4)},Vk=e=>`${Ds}:r${e.rowsPerGroup}w${e.lanesPerRow}:tile${Gm}`,Hk=e=>hd(e,"rows","tiled"),Xk=(e,t)=>{if(R("quantize_rows tiled params",{rows:e,dim:t}),Ee("quantize_rows tiled params",{dim:t},Ke),!Number.isSafeInteger(t)||t<1||e%4!==0)throw new y(`quantize_rows tiled params: dim must be a positive integer and rows a multiple of 4 (rows ${e}, dim ${t})`);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n},Wm=e=>{let{pixels:t}=e;if(!Number.isInteger(Math.log2(t))||t<4||t>64)throw new y(`quantize_rows channel-major: pixels per workgroup ${t} is not a power of 2 in [4, 64]`);let n=Ke/t;return{pixels:t,lanes:n,blockWords:Math.max(16,n)}},Yk=e=>{let{pixels:t,lanes:n,blockWords:o}=Wm(e);return`${Ds}:cm:p${t}l${n}b${o}`},Qk=e=>{let{pixels:t,lanes:n,blockWords:o}=Wm(e),r=t*o;return`// karume quantize_rows channel-major (x[C][P] \u2192 xq[P][C/4], xs[P]; ${t} pixels \xD7 ${n} lanes, ${o}-word blocks)
struct Params {
  rows: u32,
  dim: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> xq: array<u32>;
@group(0) @binding(3) var<storage, read_write> xs: array<f32>;

${Oe}

${Nt}

var<workgroup> partial: array<f32, ${Ke}>;
var<workgroup> staged: array<u32, ${r}>;

@compute @workgroup_size(${Ke})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let px = lid % ${t}u;
  let lane = lid / ${t}u;
  let pixelCount = params.rows;
  let dim = params.dim;
  // The caller guarantees dim % 4 == 0 (the i8 payload packs 4 per word)
  let quads = dim / 4u;
  var block = wid.x * ${t}u;
  while (block < pixelCount) {
    let p = block + px;
    let inside = p < pixelCount;

    // \u2460 Absolute maximum of the pixel over its channels (NaN propagates by a bit-pattern check)
    var acc = 0.0;
    if (inside) {
      var c = lane;
      while (c < dim) {
        acc = nan_max(acc, abs(x[c * pixelCount + p]));
        c = c + ${n}u;
      }
    }
    partial[lid] = acc;
    workgroupBarrier();
    var amax = partial[px];
    for (var l = 1u; l < ${n}u; l = l + 1u) {
      amax = nan_max(amax, partial[l * ${t}u + px]);
    }
    // MUST: the same scale text as the row form (multiplication by 1/127, the tiny floor, NaN kept)
    let s = ${fd};
    if (inside && lane == 0u) {
      xs[p] = s;
    }

    // \u2461 Quantise ${o} words per pixel at a time into the stage, then write each pixel's words
    // contiguously
    var w0 = 0u;
    while (w0 < quads) {
      var j = lane;
      while (j < ${o}u) {
        let q = w0 + j;
        if (inside && q < quads) {
          let c = q * 4u;
          let v = vec4<f32>(
            x[c * pixelCount + p],
            x[(c + 1u) * pixelCount + p],
            x[(c + 2u) * pixelCount + p],
            x[(c + 3u) * pixelCount + p],
          ) / s;
          let r = ${La("v")};
          staged[px * ${o}u + j] = pack4xI8(vec4<i32>(r));
        }
        j = j + ${n}u;
      }
      workgroupBarrier();
      var t = lid;
      while (t < ${r}u) {
        let wp = block + t / ${o}u;
        let wq = w0 + t % ${o}u;
        if (wp < pixelCount && wq < quads) {
          xq[wp * quads + wq] = staged[t];
        }
        t = t + ${Ke}u;
      }
      // The stage and the partials are rewritten by the next block
      workgroupBarrier();
      w0 = w0 + ${o}u;
    }
    block = block + nwg.x * ${t}u;
  }
}
`},Zk=(e,t,n)=>Q(e,Wm(t).pixels,n);var qn=128,Qo=16,Jk=4,XR=2**24,YR=2**31-1,qm={i2:2,i4:8,i8:0},ev={i2:3,i4:15,i8:128},QR={i2:"u32",i4:"vec2<u32>",i8:"vec4<u32>"},ZR=e=>e.storage==="i4"?e.groups:1,tv=(e,t)=>e.storage==="i4"?e.groupSize:t,JR=(e,t)=>Math.ceil(tv(e.weight,t)/Qo/e.lanes)*Qo*ev[e.weight.storage]*128,eO=(e,t)=>tv(e,t)*(ev[e.storage]+qm[e.storage])*128,nv=(e,t)=>{let{weight:n}=e;if(!Number.isSafeInteger(t)||t<=0||t%Qo!==0)return`k must be a positive multiple of ${Qo} (${t})`;if(n.storage==="i4"&&t!==n.groupSize*n.groups)return`k=${t} is not ${n.groups} groups of ${n.groupSize}`;if(JR(e,t)>XR)return`k=${t} lets a lane sum pass 2^24 (no longer exact)`;if(eO(n,t)>YR)return`k=${t} lets a group sum overflow i32`},tO=[{storage:"i2",n:12288,k:1536,lanes:8,rows:4},{storage:"i2",n:1536,k:12288,lanes:16,rows:4},{storage:"i4",groupSize:2048,n:1536,k:2048,lanes:16,rows:4},{storage:"i4",groupSize:4096,n:1536,k:4096,lanes:16,rows:2},{storage:"i4",groupSize:2048,n:1536,k:6144,lanes:8,rows:2}],ov=(e,t,n,o,r)=>{if(n<1||n>8)return;let s=tO.find(c=>c.storage===e&&(c.storage==="i4"?c.groupSize:void 0)===t&&c.n===o&&c.k===r);if(s===void 0)return;let a=s.storage==="i4"?{storage:"i4",groupSize:s.groupSize,groups:r/s.groupSize}:{storage:s.storage},i={weight:a,lanes:s.lanes,rows:s.rows};return rv(a)===void 0&&nv(i,r)===void 0?i:void 0},rv=e=>{if(e.storage!=="i4")return;let{groupSize:t,groups:n}=e;if(!Number.isInteger(Math.log2(t))||t<Qo)return`i4 group_size ${t} is not a power of two that is at least ${Qo}`;if(!Number.isInteger(n)||n<1||n>Jk)return`i4 groups ${n} is not in 1..${Jk}`},Um=e=>{if(![4,8,16,32].includes(e.lanes)||![1,2,4,8].includes(e.rows))throw new y(`linear_gemv_integer: invalid variant (lanes ${e.lanes}, rows ${e.rows})`);if(e.rows>e.lanes)throw new y("linear_gemv_integer: rows must not exceed lanes (one writer per row)");let t=rv(e.weight);if(t!==void 0)throw new y(`linear_gemv_integer: ${t}`)},sv=e=>e.storage==="i4"?`wi4g${e.groupSize}x${e.groups}`:`w${e.storage}`,gd=(e,t)=>(Um(e),`linear_gemv_integer:v2:${sv(e.weight)}:l${e.lanes}r${e.rows}${t?":static-quantize:v2":""}`),wd=(e,t)=>Math.ceil(e/(qn/t.lanes*t.rows)),nO=(e,t)=>{if(!Number.isFinite(e)||e<=0||Math.fround(e)!==e)throw new y(`linear_gemv_integer: ${t} ${e} must be positive, finite and exactly representable as f32`);return new Uint32Array(Float32Array.of(e).buffer)[0]},$d=(e,t,n,o,r,s)=>{if(Um(e),!Number.isSafeInteger(t)||t<1||t>8)throw new y(`linear_gemv_integer params: m must be in 1..8 (${t})`);let a=nv(e,o);if(a!==void 0)throw new y(`linear_gemv_integer params: ${a}`);let i=new Uint32Array(s===void 0?8:268);return i.set(Pe("linear",t,n,o)),i[3]=0,i[4]=nO(r,"activation scale"),s!==void 0&&i.set(Go(t*n,s),8),i},md=["x","y","z","w"],oO=()=>`
fn srqWord(index: u32) -> u32 { return dims.srq[index >> 2u][index & 3u]; }
fn quantize(bits: u32) -> u32 {
  if (srqWord(258u) != 0u) { return bits; }
  let magnitude = bits & 0x7fffffffu;
  if (magnitude > 0x7f800000u) { return bits | 0x00400000u; }
  let sign = bits & 0x80000000u;
  let cap = select(127u, 128u, sign != 0u);
${ka("srqWord")}
  let guessed = srqWord(129u + min(c_guess, cap));
  if (!off_guess) { return guessed | sign; }
  var lo = 0u;
${[64,32,16,8,4,2,1].map(e=>`  lo += select(0u, ${e}u, magnitude >= srqWord(lo + ${e}u));`).join(`
`)}
  lo += select(0u, 1u, magnitude >= srqWord(128u));
  let level = min(lo, cap);
  return srqWord(129u + level) | sign;
}
`,zm=(e,t,n,o)=>`dot(unpack4x8unorm(${t===0?e:`(${e} >> ${t}u)`} & ${n}), ${o})`,rO=e=>e==="i2"?md.map((t,n)=>`    let p${n} = vec4<f32>(a0.${t}, a1.${t}, a2.${t}, a3.${t});`):e==="i4"?[0,1].flatMap(t=>{let[n,o]=[`a${2*t}`,`a${2*t+1}`];return[`    let e${t} = vec4<f32>(${n}.x, ${n}.z, ${o}.x, ${o}.z);`,`    let o${t} = vec4<f32>(${n}.y, ${n}.w, ${o}.y, ${o}.w);`]}):[],sO=(e,t)=>{let n=`pw${t}`;return e==="i2"?`round(255.0 * (${[0,1,2,3].map(r=>zm(n,2*r,"0x03030303u",`p${r}`)).join(" + ")}))`:e==="i4"?`round(255.0 * (${[0,1].flatMap(r=>{let s=`${n}.${md[r]}`;return[zm(s,0,"0x0f0f0f0fu",`e${r}`),zm(s,4,"0x0f0f0f0fu",`o${r}`)]}).join(" + ")}))`:md.map((o,r)=>`dot(vec4<f32>(unpack4xI8(${n}.${o})), a${r})`).join(" + ")},aO=(e,t)=>{let{storage:n}=e.weight,o=Array.from({length:e.rows},(r,s)=>`    let pw${s} = w[min(col0 + ${s}u, last) * units + unit];`);o.push("    let xe = x[xbase + unit];");for(let r=0;r<4;r++)o.push(`    let a${r} = vec4<f32>(unpack4xI8(xe.${md[r]}));`);qm[n]!==0&&o.push(`    asum${t} = asum${t} + dot(a0 + a1 + a2 + a3, vec4<f32>(1.0));`),o.push(...rO(n));for(let r=0;r<e.rows;r++)o.push(`    acc${r}_${t} = acc${r}_${t} + ${sO(n,r)};`);return o.join(`
`)},iO=(e,t)=>{let{weight:n,lanes:o}=e,[r,s]=n.storage==="i4"?[`${t*n.groupSize/Qo}u + lane`,`${(t+1)*n.groupSize/Qo}u`]:["lane","units"];return`  for (var unit = ${r}; unit < ${s}; unit += ${o}u) {
${aO(e,t)}
  }`},bd=(e,t)=>{Um(e);let{weight:n,lanes:o,rows:r}=e,s=ZR(n),a=qm[n.storage],i=r*s,c=i+(a===0?0:s),u=p=>Array.from({length:p},(f,h)=>h),l=p=>n.storage==="i4"?`wscale[col * ${s}u + ${p}u]`:"wscale[col]",d=p=>{let f=`red[(lane * ${s}u + ${p}u) * ${qn}u + head]`;return a===0?f:`${f} - ${a} * red[${(i+p)*qn}u + head]`};return`// karume linear gemv integer (${sv(n)}, ${o} lanes x ${r} rows, exact integer sums${t?", SRQ epilogue":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,
  rounding_mask: u32,
  x_scale: f32,
  pad0: u32,
  pad1: u32,
  pad2: u32,${t?`
  srq: array<vec4<u32>, 65>,`:""}
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<vec4<u32>>;
@group(0) @binding(2) var<storage, read> w: array<${QR[n.storage]}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${t?"u32":"f32"}>;
@group(0) @binding(5) var<storage, read> wscale: array<f32>;
${t?oO():""}
var<workgroup> red: array<i32, ${c*qn}>;

fn rounded(value: f32) -> f32 { return bitcast<f32>(bitcast<u32>(value) ^ dims.rounding_mask); }

// The exact integer to f32 with one correctly rounded add (both parts and the product are exact).
fn integerToF32(value: i32) -> f32 {
  return rounded(f32(value >> 12u) * 4096.0 + f32(value & 0xfff));
}

@compute @workgroup_size(${qn})
fn main(@builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wg: vec3<u32>) {
  let lane = lid % ${o}u;
  let col0 = (wg.x * ${qn/o}u + lid / ${o}u) * ${r}u;
  let units = dims.k / ${Qo}u;
  // Channels past n read the last channel's units (in range) and are never stored.
  let last = dims.n - 1u;
  let xbase = wg.y * units;
${u(s).flatMap(p=>[...u(r).map(f=>`  var acc${f}_${p} = 0.0;`),...a===0?[]:[`  var asum${p} = 0.0;`]]).join(`
`)}
${u(s).map(p=>iO(e,p)).join(`
`)}
  // Every lane sum is an exact integer within 2^24, so the conversions are exact.
${u(s).flatMap(p=>[...u(r).map(f=>`  red[${(f*s+p)*qn}u + lid] = i32(acc${f}_${p});`),...a===0?[]:[`  red[${(i+p)*qn}u + lid] = i32(asum${p});`]]).join(`
`)}
  workgroupBarrier();
  for (var width = ${o/2}u; width > 0u; width /= 2u) {
    if (lane < width) {
${u(c).map(p=>`      red[${p*qn}u + lid] = red[${p*qn}u + lid] + red[${p*qn}u + lid + width];`).join(`
`)}
    }
    workgroupBarrier();
  }
  // Lane j < rows of the group stores row j: its groups in ascending order, then the x scale.
  let head = lid - lane;
  let col = col0 + lane;
  if (lane < ${r}u && col < dims.n) {
    // MUST: the first group's term starts the sum. \`rounded(0.0 + rounded(t))\` simplifies to two
    // adjacent XORs that cancel, and Metal then reassociates \`(S \xB7 w_scale) \xB7 x_scale\` (measured on
    // the M2: 1-ulp mismatches on every f32-output case).
    var total = rounded(integerToF32(${d(0)}) * ${l(0)});
${u(s).slice(1).map(p=>`    total = rounded(total + rounded(integerToF32(${d(p)}) * ${l(p)}));`).join(`
`)}
    let scaled = rounded(total * dims.x_scale);
    out[wg.y * dims.n + col] = ${t?"quantize(bitcast<u32>(scaled + bias[col]) ^ dims.rounding_mask)":"scaled + bias[col]"};
  }
}
`};var Zo=128,Km=16,Fm=8,cO=[{n:262144,k:1536,variant:{lanes:8,rows:4}}],av=(e,t,n,o)=>{if(!(e!=="i2"||t<1||t>Fm||o<=0||o%Km!==0))return cO.find(r=>r.n===n&&r.k===o)?.variant},iv=e=>{if(![4,8,16,32].includes(e.lanes)||![1,2,4,8].includes(e.rows))throw new y(`linear_gemv_planes: invalid variant (lanes ${e.lanes}, rows ${e.rows})`);if(e.rows>e.lanes)throw new y("linear_gemv_planes: rows must not exceed lanes (one writer per row)")},cv=e=>(iv(e),`linear_gemv_planes:v1:wi2:l${e.lanes}r${e.rows}`),uv=(e,t)=>Math.ceil(e/(Zo/t.lanes*t.rows)),lv=(e,t,n)=>{if(!Number.isSafeInteger(e)||e<1||e>Fm)throw new y(`linear_gemv_planes params: m must be in 1..${Fm} (${e})`);if(!Number.isSafeInteger(n)||n<=0||n%Km!==0)throw new y(`linear_gemv_planes params: k must be a positive multiple of 16 (${n})`);return Pe("linear",e,t,n)},uO=["x","y","z","w"],lO=(e,t)=>`(fma(vec4<f32>(255.0), unpack4x8unorm(${t===0?`pw${e}`:`(pw${e} >> ${2*t}u)`} & 0x03030303u), vec4<f32>(12582912.0)) - vec4<f32>(12582914.0))`,dv=e=>{iv(e);let{lanes:t,rows:n}=e,o=r=>Array.from({length:r},(s,a)=>a);return`// karume linear gemv planes (i2, f32 activations, ${t} lanes x ${n} rows)
struct Dims {
  m: u32,
  n: u32,
  k: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> w: array<u32>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;
@group(0) @binding(5) var<storage, read> wscale: array<f32>;
var<workgroup> red: array<f32, ${n*Zo}>;

@compute @workgroup_size(${Zo})
fn main(@builtin(local_invocation_index) lid: u32, @builtin(workgroup_id) wg: vec3<u32>) {
  let lane = lid % ${t}u;
  let col0 = (wg.x * ${Zo/t}u + lid / ${t}u) * ${n}u;
  let units = dims.k / ${Km}u;
  // Channels past n read the last channel's words (in range) and are never stored.
  let last = dims.n - 1u;
  let xbase = wg.y * units * 4u;
${o(n).map(r=>`  let base${r} = min(col0 + ${r}u, last) * units;
  var acc${r} = 0.0;`).join(`
`)}
  for (var unit = lane; unit < units; unit += ${t}u) {
    // The step's loads come first, ahead of its arithmetic, so their latencies overlap.
${o(n).map(r=>`    let pw${r} = w[base${r} + unit];`).join(`
`)}
${o(4).map(r=>`    let a${r} = x[xbase + unit * 4u + ${r}u];`).join(`
`)}
    // Plane p pairs with elements 4b + p of the word: component p of each activation quad.
${uO.map((r,s)=>`    let p${s} = vec4<f32>(a0.${r}, a1.${r}, a2.${r}, a3.${r});`).join(`
`)}
${o(n).map(r=>`    acc${r} = acc${r} + (${o(4).map(s=>`dot(${lO(r,s)}, p${s})`).join(" + ")});`).join(`
`)}
  }
${o(n).map(r=>`  red[${r*Zo}u + lid] = acc${r};`).join(`
`)}
  workgroupBarrier();
  for (var width = ${t/2}u; width > 0u; width /= 2u) {
    if (lane < width) {
${o(n).map(r=>`      red[${r*Zo}u + lid] = red[${r*Zo}u + lid] + red[${r*Zo}u + lid + width];`).join(`
`)}
    }
    workgroupBarrier();
  }
  // Lane j < rows of the group stores row j.
  let head = lid - lane;
  let col = col0 + lane;
  if (lane < ${n}u && col < dims.n) {
    out[wg.y * dims.n + col] = red[lane * ${Zo}u + head] * wscale[col] + bias[col];
  }
}
`};var pv=(e,t,n)=>e==="a8"&&(t==="i8"||t==="i4")&&n>0&&n%4===0,kd=(e,t,n,o)=>{if(e!==!0||t.node.op!==dn||n===void 0)return;let[r,s]=t.inputShapes,[a,i]=s;return ov(n,o,j(r.slice(0,-1)),a,i)},vd=(e,t,n)=>{if(e!==!0||t.node.op!==dn||n===void 0)return;let[o,r]=t.inputShapes,[s,a]=r;return av(n,j(o.slice(0,-1)),s,a)};var dO=2147483647,Vm=(e,t)=>{for(let[n,o]of Object.entries(t))if(o>dO)throw new y(`${e}: ${n} ${o} exceeds the i32 maximum 2^31 \u2212 1 (GPU coordinate arithmetic is i32 \u2014 a wrapped coordinate returns a wrong value without an exception)`)},Jo=(e,t,n,o)=>{Vm(e,{[`input length of axis ${t} + 2\xB7padding`]:n+2*o})},mo=(e,t)=>{R(e,{"input element count":t.input,"output element count":t.output,"weight element count":t.weight})};var Hm=xt,fv=(e,t,n)=>e%4===0&&t%4===0&&n===1,hv=(e,t,n=Ot)=>{let o=Vt(n);return`conv3d:v1:f32:igemm${J(o)}x${re(o)}${t?"v4":""}:wg${o.wgX}x${o.wgY}${Fe(e)}`},mv=(e,t,n=Ot)=>ft({op:"conv3d",v4:t,weight:e,mTile:n}),gv=(e,t,n,o)=>{let r=Vt(t);return[G(e.timeOut*e.heightOut*e.widthOut,re(r),n,o),G(e.channelsOut,J(r),n,o),1]},_d=e=>{let t={channels_in:e.channelsIn,time_in:e.timeIn,height_in:e.heightIn,width_in:e.widthIn,height_out:e.heightOut,width_out:e.widthOut,kernel_t:e.kernelT,kernel_h:e.kernelH,kernel_w:e.kernelW,stride_t:e.strideT,stride_h:e.strideH,stride_w:e.strideW,padding_t:e.paddingT,padding_h:e.paddingH,padding_w:e.paddingW,dilation_t:e.dilationT,dilation_h:e.dilationH,dilation_w:e.dilationW};R("conv3d igemm params",{...t,channels_out:e.channelsOut,time_out:e.timeOut,groups:e.groups});let n=[["channels_in",e.channelsIn],["channels_out",e.channelsOut],["time_in",e.timeIn],["height_in",e.heightIn],["width_in",e.widthIn],["time_out",e.timeOut],["height_out",e.heightOut],["width_out",e.widthOut],["kernel_t",e.kernelT],["kernel_h",e.kernelH],["kernel_w",e.kernelW],["stride_t",e.strideT],["stride_h",e.strideH],["stride_w",e.strideW],["dilation_t",e.dilationT],["dilation_h",e.dilationH],["dilation_w",e.dilationW],["groups",e.groups]];for(let[a,i]of n)if(i<1)throw new y(`conv3d igemm params: ${a} must be a positive integer (${i})`);if(e.groups!==1)throw new y(`conv3d igemm params: groups must be 1 (${e.groups}) \u2014 there is no GPU execution path for groups > 1`);let o=e.timeOut*e.heightOut*e.widthOut,r=e.channelsIn*e.kernelT*e.kernelH*e.kernelW;R("conv3d igemm params",{n:o,k:r}),mo("conv3d igemm params",{input:e.channelsIn*e.timeIn*e.heightIn*e.widthIn,output:e.channelsOut*o,weight:e.channelsOut*r}),Jo("conv3d igemm params","t",e.timeIn,e.paddingT),Jo("conv3d igemm params","h",e.heightIn,e.paddingH),Jo("conv3d igemm params","w",e.widthIn,e.paddingW);let s=new Uint32Array(24);return s[0]=e.channelsOut,s[1]=o,s[2]=r,Object.values(t).forEach((a,i)=>{s[i+3]=a}),s};var Ym=Sc,Xm=gt,wv={pixels:16},Qm=(e,t)=>t===1&&e%C===0&&e<=Xm,$v=(e,t)=>t==="i8"&&Qm(e.channelsIn,e.groups),bv=(e,t,n,o)=>{let r=n*o;if(e.byteLength!==t*r)throw new y(`conv3d i8a8 weight reorder: ${e.byteLength} bytes for ${t} rows \xD7 ${n} channels \xD7 ${o} taps`);let s=new Uint8Array(e.byteLength);for(let a=0;a<t;a+=1){let i=a*r;for(let c=0;c<n;c+=1){let u=i+c*o;for(let l=0;l<o;l+=1)s[i+l*n+c]=e[u+l]}}return s},pO=e=>e%C===0,fO=(e,t,n)=>`conv3d:v1:i8a8:${ys(n,e)}:${t?"dp4a":"dp4aEmu"}`,ja=e=>e===0?"":` + ${e}u`,hO=e=>{let t=me(e),n=de(e),o=ct(e),r=be(e),{regM:s,regN:a}=e,i=Array.from({length:Ht(e)},(d,p)=>`  let arow${p} = ${p===0?`wid.y * ${t}u + ar`:`arow0 + ${p*o}u`};
  let abase${p} = arow${p} * taps * cin4;`).join(`
`),c=Array.from({length:Xt(e)},(d,p)=>`  let wcol${p} = ${p===0?`wid.x * ${n}u + wc`:`wcol0 + ${p*o}u`};`).join(`
`),u=Array.from({length:s},(d,p)=>p===0?`  let orow0 = wid.y * ${t}u + lid.y * ${s}u;`:`  let orow${p} = orow0 + ${p}u;`).join(`
`),l=Array.from({length:s},(d,p)=>Array.from({length:a/C},(f,h)=>`  var accf${p}_${h} = vec4<f32>(0.0);`).join(`
`)).join(`
`);return`  // W tile assignment (${t} output channels \xD7 ${r} packs over ${En(e)} threads in ${Ht(e)} rounds). abase is the word number of the row's first pack
  // (tap-major [Cout][taps][Cin], four channels per word)
  let ar = tid / ${r}u;
  let ap = tid % ${r}u;
  let sa_at = ap * ${t}u + ar;
${i}
  // x tile assignment (${n} output pixels \xD7 ${r} packs over ${En(e)} threads in ${Xt(e)} rounds)
  let wc = tid / ${r}u;
  let wp = tid % ${r}u;
  let sb_at = wp * ${n}u + wc;
${c}
  // Output assignment is **outside the loop** (the flush at every tap looks up per-column pixel
  // scales)
  let ocol = wid.x * ${n}u + lid.x * ${a}u;
${u}
  // f32 accumulator (written only at tap boundaries \u2014 Kt\xB7Kh\xB7Kw roundings)
${l}`},mO=e=>{let t=be(e),n=ct(e),o=Array.from({length:Ht(e)},(s,a)=>`      var av${a} = 0u;
      if (arow${a} < dims.m && apack < cin4) {
        av${a} = w[abase${a} + tap * cin4 + apack];
      }
      sa[sa_at${ja(a*n)}] = av${a};`).join(`
`),r=Array.from({length:Xt(e)},(s,a)=>`      var bv${a} = 0u;
      if (bpix${a} >= 0 && wpack < cin4) {
        bv${a} = xq[u32(bpix${a}) * cin4 + wpack];
      }
      sb[sb_at${ja(a*n)}] = bv${a};`).join(`
`);return`      // A side: one word of the row's pack at this tap (tap-major [Cout][taps][Cin])
      let apack = t * ${t}u + ap;
${o}
      // B side: one word of the input pixel's packed channels (0 out of range \u2014 the MUST of the
      // out-of-range tap)
      let wpack = t * ${t}u + wp;
${r}`},gO=e=>Array.from({length:Xt(e)},(t,n)=>`    var bpix${n} = -1;
    if (wcol${n} < dims.n) {
      bpix${n} = xpix(wcol${n}, kt, ky, kx);
    }`).join(`
`),wO=e=>{let{regM:t,regN:n}=e,o=n/C,r=Array.from({length:n},(a,i)=>`    var xs${i} = 0.0;
    if (ocol${ja(i)} < dims.n) {
      let pix${i} = xpix(ocol${ja(i)}, kt, ky, kx);
      if (pix${i} >= 0) {
        xs${i} = xscale[u32(pix${i})];
      }
    }`).join(`
`),s=Array.from({length:o},(a,i)=>{let c=Array.from({length:C},(l,d)=>`xs${i*C+d}`).join(", "),u=Array.from({length:t},(l,d)=>`    accf${d}_${i} = fma(vec4<f32>(acc${d}_${i}), xsv${i}, accf${d}_${i});`).join(`
`);return`    let xsv${i} = vec4<f32>(${c});
${u}`}).join(`
`);return`    // Flush to f32 exactly at the tap boundary with the input pixel's scale per column (MUST:
    // single rounding of fma; wscale is not applied until the end)
${r}
${s}`},$O=(e,t)=>{let{regM:n,regN:o}=e,r=o/C;if(t){let a=Array.from({length:r},(c,u)=>u===0?`  let ocq0 = ocol / ${C}u;`:`  let ocq${u} = ocq0 + ${u}u;`).join(`
`),i=Array.from({length:r},(c,u)=>{let l=Array.from({length:n},(d,p)=>`    if (orow${p} < dims.m) {
      out[orow${p} * n4 + ocq${u}] = fma(accf${p}_${u}, vec4<f32>(wscale[orow${p}]), vec4<f32>(bias[orow${p}]));
    }`).join(`
`);return`  if (ocq${u} < n4) {
    // n % ${C} == 0 and ocq${u} < n4, so the four pixels of the word are in range (bias is
    // always f32 \u2014 ADR 0006)
    // MUST: wscale goes to the final fma (single rounding) \u2014 xs was folded at the tap boundaries
${l}
  }`}).join(`
`);return`  let n4 = dims.n / ${C}u;
${a}
${i}`}let s=["x","y","z","w"];return Array.from({length:n},(a,i)=>{let c=Array.from({length:o},(u,l)=>{let d=`accf${i}_${Math.floor(l/C)}.${s[l%C]}`;return`    if (ocol${ja(l)} < dims.n) {
      out[obase + ocol${ja(l)}] = fma(${d}, ws, b);
    }`}).join(`
`);return`  if (orow${i} < dims.m) {
    let obase = orow${i} * dims.n;
    // MUST: wscale goes to the final fma (single rounding) \u2014 xs was folded at the tap boundaries
    let ws = wscale[orow${i}];
    let b = bias[orow${i}];
${c}
  }`}).join(`
`)},bO=(e,t,n)=>{so(n,"conv3d i8a8");let o=be(n);return`// karume conv3d (x[Cin,T,H,W] * W[Cout,Cin,Kt,Kh,Kw] + b[Cout], integer dot product of per-pixel i8 activations \xD7 i8 weights${t?"":" (emulated)"}, ${Ss(n)}${e?" + vec4":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,
${jh}}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> xq: array<u32>;
@group(0) @binding(2) var<storage, read> w: array<u32>; // tap-major [Cout][Kt\xB7Kh\xB7Kw][Cin], four channels per word
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<${e?"vec4<f32>":"f32"}>;
@group(0) @binding(${xt}) var<storage, read> wscale: array<f32>;
@group(0) @binding(${Ym}) var<storage, read> xscale: array<f32>;

${Fr(t)}

// Input pixel of output pixel n under the tap offsets (the dilated tap minus the padding); \u22121 out of
// range. n = (ot\xB7Hout + oy)\xB7Wout + ox; the pixel is (it\xB7Hin + iy)\xB7Win + ix of the transposed
// [T\xB7H\xB7W][Cin] activation
fn xpix(n: u32, kt: i32, ky: i32, kx: i32) -> i32 {
  let plane = dims.height_out * dims.width_out;
  let pixel = n % plane;
  let it = i32((n / plane) * dims.stride_t) + kt;
  let iy = i32((pixel / dims.width_out) * dims.stride_h) + ky;
  let ix = i32((pixel % dims.width_out) * dims.stride_w) + kx;
  if (it < 0 || u32(it) >= dims.time_in || iy < 0 || u32(iy) >= dims.height_in ||
      ix < 0 || u32(ix) >= dims.width_in) {
    return -1;
  }
  return i32((u32(it) * dims.height_in + u32(iy)) * dims.width_in + u32(ix));
}

// Shared tiles are laid out [pack][row] / [pack][column] (the i8a8 family's layout)
var<workgroup> sa: array<u32, ${o*me(n)}>;
var<workgroup> sb: array<u32, ${o*de(n)}>;

@compute @workgroup_size(${n.wgX}, ${n.wgY})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let tid = lid.y * ${n.wgX}u + lid.x;
  // Eligibility requires Cin % 4 == 0, so a pixel's channels start on a word boundary
  let cin4 = dims.channels_in / ${C}u;
  let khw = dims.kernel_h * dims.kernel_w;
  let taps = dims.kernel_t * khw;
${hO(n)}
  // The loop bounds are uniform (dims is a uniform buffer) \u2014 needed for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement
  let tiles = (cin4 + ${o-1}u) / ${o}u;
  for (var tap = 0u; tap < taps; tap = tap + 1u) {
    // The tap's offsets into the input (dilated, minus the padding \u2014 the decomposition of
    // src/kernels/gemm.ts conv3dKDecode, with ci taken out of the flat k)
    let kt = i32((tap / khw) * dims.dilation_t) - i32(dims.padding_t);
    let ks = tap % khw;
    let ky = i32((ks / dims.kernel_w) * dims.dilation_h) - i32(dims.padding_h);
    let kx = i32((ks % dims.kernel_w) * dims.dilation_w) - i32(dims.padding_w);
${gO(n)}
    // The i32 accumulator is reset per tap (|acci| \u2264 Cin\xB7127\xB7128 \u2014 limit: CONV3D_I8A8_MAX_CHANNELS_IN)
${xs(n).replace(/^/gm,"  ")}
    for (var t = 0u; t < tiles; t = t + 1u) {
${mO(n)}
      workgroupBarrier();
${Or(n).replace(/^/gm,"  ")}
      workgroupBarrier();
    }
${wO(n)}
  }
${$O(n,e)}
}
`},kv=(e,t,n)=>{let o=pO(e.timeOut*e.heightOut*e.widthOut);return{v4:o,key:fO(o,t,n),wgsl:bO(o,t,n)}},vv=e=>{if(e.channelsIn%C!==0)throw new y(`conv3d i8a8 params: channels_in must be a multiple of ${C} (${e.channelsIn})`);if(e.channelsIn>Xm)throw new y(`conv3d i8a8 params: channels_in=${e.channelsIn} exceeds the i32 reduction guard ${Xm}`);return _d(e)},_v=(e,t,n,o)=>[G(e.timeOut*e.heightOut*e.widthOut,de(t),n,o),G(e.channelsOut,me(t),n,o),1];var b=class extends Error{name="ExecutionError"},Ae=e=>typeof e=="number"?String(e):typeof e=="string"?JSON.stringify(e):typeof e,Zm=(e,t)=>e.map(n=>typeof n=="number"?n:fl(bn(n),t)),er=(e,t)=>{let n=e.inputs.find(r=>r.name===t);if(n!==void 0)return{dtype:n.dtype,shape:n.shape};if(!Object.hasOwn(e.values,t))throw new b(`Value '${t}' has no declaration`);let o=e.values[t];return{dtype:o.dtype,shape:o.shape}},Sv=(e,t,n,o)=>{let r=t.ins.map(a=>er(e,a).dtype),s=t.outs.map(a=>er(e,a).dtype);return{inputs:r,outputs:vm(n,t,r,s,o)}},yd=e=>{e.nodes.forEach((t,n)=>{let o=`nodes[${n}] (${t.op})`,r=Jl(t,o);Sv(e,t,r,o),r.kind==="symPrefixSlice"&&AO(e,t,o),(r.kind==="slice"||r.kind==="flip")&&EO(e,t,r.kind,o),r.kind==="cat"&&TO(e,t,o),r.kind==="conv3d"&&kO(t,o),r.kind==="gatedDeltaScan"&&vO(e,t,o),r.kind==="expertLinear"&&(_O(e,t,o),yO(e,t,o))}),xO(e),SO(e);for(let t of e.inputs)if(!gc.includes(t.dtype))throw new b(`Input '${t.name}': semantic dtype '${t.dtype}' cannot be transferred (${gc.join(" / ")} only)`)},kO=(e,t)=>{let{groups:n}=Wr(e.attrs,t);if(n!==1)throw new b(`${t}: conv3d groups ${n} cannot run on the GPU (the implemented subset is the groups == 1 implicit GEMM only; the CPU reference holds the semantics)`)},vO=(e,t,n)=>{for(let[o,r]of[["q (dk)",0],["v (dv)",2]]){let s=er(e,t.ins[r]).shape,a=s[s.length-1];if(a!==128)throw new b(`${n}: gated_delta_scan head dim of ${o} ${JSON.stringify(a)} cannot run on the GPU (the implemented subset is dk = dv = ${128}; the CPU reference holds the semantics)`)}},_O=(e,t,n)=>{let o=t.ins[1],r=er(e,t.ins[2]).shape[0],s=`an ${t.op} index MUST be output 1 of a topk over the weight's E (${JSON.stringify(r)})`,a=e.nodes.find(u=>u.outs.includes(o));if(a===void 0){let u=e.inputs.some(l=>l.name===o)?"a graph input":Object.hasOwn(e.initializers,o)?"an initializer":"no node";throw new b(`${n}: index '${o}' comes from ${u}; ${s}`)}if(a.op!=="topk"||a.outs.indexOf(o)!==1)throw new b(`${n}: index '${o}' is output ${a.outs.indexOf(o)} of ${a.op}; ${s}`);let i=er(e,a.ins[0]).shape,c=i[i.length-1];if(typeof r!="number"||c!==r)throw new b(`${n}: index '${o}' comes from a topk over ${JSON.stringify(c)} values; ${s}`)},yO=(e,t,n)=>{let o=t.ins[2],r=er(e,o).shape[2],s=Object.hasOwn(e.initializers,o)?e.initializers[o].storage:void 0,a=s===void 0?"f32":en(s.codec),i=a==="i4"||a==="i4f16"?32:4,c=a==="i4"||a==="i4f16"?s?.groupSize:void 0;if(typeof r!="number"||r%i!==0||c!==void 0&&r%c!==0)throw new b(`${n}: ${t.op} input width ${JSON.stringify(r)} of weight '${o}' (${a}${c===void 0?"":`, group ${c}`}) cannot run on the GPU (the implemented subset is a multiple of ${i}${c===void 0?"":" and of the group"}; the CPU reference holds the semantics)`)},xO=e=>{let t=Object.keys(e.states),n=t.filter(o=>e.states[o].external);if(e.nodes.forEach((o,r)=>{let s=Object.values(o.states);if(s.length===0)return;let a=`nodes[${r}] (${o.op})`,i=Wn(o.attrs,a);for(let c of s){let u=e.states[c].external;if(i&&!u)throw new b(`${a}: a readonly attention reads the non-external state slot '${c}' (readonly is only for slots of the context borrowed from)`);if(!(i||!u))throw new b(o.op===Yt?`State slot '${c}': external, yet ${Yt} (${a}) is present (only the lender may write to a borrowed slot)`:`${a}: external state slot '${c}' is read by the non-readonly ${o.op} (the only readers of an external slot are attentions with attrs.readonly)`)}}),!(n.length===0||n.length===t.length))throw new b(`State slots mix external and non-external slots (external: [${n.join(", ")}] / own: [${t.filter(o=>!e.states[o].external).join(", ")}]) \u2014 a borrowing context has no slots of its own`)},SO=e=>{let t=new Set(Object.keys(e.states).filter(o=>e.states[o].external)),n=new Map;e.nodes.forEach((o,r)=>{let s=Object.values(o.states);if(s.length===0)return;let a=Dt(o.attrs,`nodes[${r}] (${o.op})`);for(let i of s){let c=n.get(i)??[];c.push({index:r,op:o.op,appends:o.op===Yt,window:a}),n.set(i,c)}});for(let[o,r]of n){let s=r.filter(i=>i.appends);if(t.has(o)){yv(o,r);continue}if(s.length>1)throw new b(`State slot '${o}': ${Yt} appears ${s.length} times (nodes[${s.map(i=>i.index).join("], nodes[")}]) \u2014 at most once per step`);if(s.length===0)throw new b(`State slot '${o}': no ${Yt} at all (readers nodes[${r.map(i=>i.index).join("], nodes[")}] only) \u2014 a slot with readers MUST have exactly one terminal ${Yt} (without a writer the readers read an uninitialised past and only the logical length advances)`);let a=r[r.length-1];if(!a.appends)throw new b(`State slot '${o}': after ${Yt} (nodes[${s[0].index}]) comes the reader nodes[${a.index}] (${a.op}) (the append MUST be the last node touching the slot)`);yv(o,r)}},yv=(e,t)=>{let n=t[0],o=t.find(s=>s.window!==n.window);if(o===void 0)return;let r=s=>`nodes[${s.index}] (${s.op}): ${s.window??"undeclared"}`;throw new b(`State slot '${e}': attrs.window disagrees (${r(n)} / ${r(o)}) \u2014 the logical col \u2192 physical row mapping MUST use the same formula for reads and writes`)},AO=(e,t,n)=>{let{sym:o,slices:r}=ic(t.attrs,n);if(!e.symbols.includes(o))throw new b(`${n}: sym_prefix_slice sym '${o}' is not in graph.symbols [${e.symbols.join(", ")}]`);let s=er(e,t.ins[0]).shape;if(s.some(a=>typeof a!="number"))throw new b(`${n}: sym_prefix_slice input '${t.ins[0]}' has a symbolic dimension in its declared shape [${s.join(",")}] (the input must be a static shape baked at Tmax)`);for(let a of r)if(a.dim>=s.length)throw new b(`${n}: sym_prefix_slice dim ${a.dim} is outside the input rank ${s.length}`)},EO=(e,t,n,o)=>{let r=n==="slice"?Rn(t.attrs,o).dim:Ns(t.attrs,o);for(let s of t.ins){let a=er(e,s).shape;if(r<a.length&&typeof a[r]!="number")throw new b(`${o}: ${t.op} axis ${r} of input '${s}' is symbolic in the declaration [${a.join(",")}] (slicing a symbolic axis is the job of sym_prefix_slice)`)}},TO=(e,t,n)=>{let o=fo(t.attrs,n),r;for(let s of t.ins){let a=er(e,s).shape;if(o>=a.length)continue;let i=a[o];if(typeof i=="number")continue;let c=bn(i);if(r!==void 0&&r!==c.sym)throw new b(`${n}: ${t.op} concatenation axis ${o} mixes different symbols (${r} and ${c.sym}) (input '${s}' declared [${a.join(",")}]) \u2014 the sum does not fit the dimension language coeff\xB7sym+offset`);r=c.sym}},Av=e=>{let t=new Map;for(let n of e.inputs)t.set(n.name,n.dtype);for(let[n,o]of Object.entries(e.values))t.set(n,o.dtype);return t},Ev=e=>{let t=new Map;for(let n of e.nodes){let o=St.get(n.op);if(o===void 0)continue;let r=n.ins[o];if(r===void 0||!Object.hasOwn(e.initializers,r))continue;let s=im.get(n.op);if(s===void 0)throw new b(`Op '${n.op}' has no channel axis definition for per-channel scales`);let a=t.get(r);if(a!==void 0&&a!==s)throw new b(`Initializer '${r}': consumers disagree on the channel axis (${a} and ${s})`);t.set(r,s)}return t},Tv=e=>{let t=new Set,n=new Set(e.outputs);for(let o of e.nodes)o.ins.forEach((r,s)=>{if(!Object.hasOwn(e.initializers,r))return;let a=e.initializers[r].storage;if(o.op!=="conv3d"||s!==1||a===void 0){n.add(r);return}let i=e.values[r].shape.map(Number),{groups:c}=Wr(o.attrs,`nodes (${o.op})`);en(a.codec)==="i8"&&Qm(i[1],c)?t.add(r):n.add(r)});return new Set([...t].filter(o=>!n.has(o)))},Rv=e=>{let t=new Set(Object.keys(e.initializers)),n=new Set,o=new Set(e.outputs);for(let r of e.nodes){let s=St.get(r.op);r.ins.forEach((a,i)=>{t.has(a)&&(i===s?n.add(a):o.add(a))})}for(let r of o)n.delete(r);return n},RO=new Set([dn,uo,lo,Le]),OO=e=>RO.has(e.op)&&(e.op!==lo||Bs(e.attrs,`nodes (${e.op})`).groups===1),Ov=e=>{let t=new Set,n=new Set;for(let o of e.nodes){let r=St.get(o.op);if(r===void 0)continue;let s=o.ins[r];s===void 0||!Object.hasOwn(e.initializers,s)||(o.op===dn||o.op===uo?t:n).add(s)}for(let o of n)t.delete(o);return t},Pv=e=>{let t=new Set,n=new Set;for(let o of e.nodes){let r=St.get(o.op);if(r===void 0)continue;let s=o.ins[r];s===void 0||!Object.hasOwn(e.initializers,s)||(OO(o)?t:n).add(s)}for(let o of n)t.delete(o);return t},Nv=e=>{let t=St.get(Le),n=new Set;for(let o of e.nodes){if(o.op!==Le||t===void 0)continue;let r=o.ins[t];r!==void 0&&Object.hasOwn(e.initializers,r)&&n.add(r)}return n},Iv=e=>{let t=St.get(Le),n=new Set,o=new Set;for(let r of e.nodes)r.ins.forEach((s,a)=>{Object.hasOwn(e.initializers,s)&&(r.op===Le&&a===t?n:o).add(s)});for(let r of o)n.delete(r);return n},xd=e=>{let t=new Map;for(let n of e.nodes)for(let o of n.ins)t.set(o,(t.get(o)??0)+1);return t},xv=(e,t)=>{if(!Number.isSafeInteger(e)||e<0)throw new b(`${t}: dimension ${String(e)} is not a non-negative integer`);return e},Oc=e=>{let t=new Set;for(let n of e.inputs)for(let o of n.shape)typeof o=="string"&&t.add(bn(o).sym);return new Set(e.symbols.filter(n=>!t.has(n)))},Sd=(e,t)=>{for(let[n,o]of Object.entries(e))if(Object.hasOwn(t,n)&&t[n]!==o)throw new b(`Symbol '${n}' differs between the GenerationContext binding ${o} and the run's resolved value ${t[n]} (a symbol that appears in both states and inputs must have the same value at both binding points)`)},Mv=(e,t,n={},o)=>{let r=new Set(e.symbols),s=Object.create(null),a=Oc(e);for(let[c,u]of Object.entries(n)){if(!r.has(c))throw new b(`Binding '${c}' is not in the graph's symbols [${e.symbols.join(", ")}]`);if(a.has(c))throw new b(`Binding '${c}' is a states-only symbol \u2014 its binding point is createGenerationContext(spec.bindings); it cannot be given in the run / enqueue bindings`);s[c]=xv(u,`Binding '${c}'`)}let i=new Set(e.inputs.map(c=>c.name));for(let c of[...Object.keys(t),...o??[]])if(!i.has(c))throw new b(`'${c}' is not a graph input`);for(let c of e.inputs){if(o?.has(c.name)===!0)continue;if(!Object.hasOwn(t,c.name))throw new b(`Input '${c.name}' was not passed`);let u=t[c.name];if(u.length!==c.shape.length)throw new b(`Input '${c.name}': rank ${u.length} differs from the declaration [${c.shape.join(",")}]`);c.shape.forEach((l,d)=>{let p=`Input '${c.name}' dimension ${d}`,f=xv(u[d],p);if(typeof l=="number")return;let h=bn(l),m=hl(h,f);if(m===void 0)throw new b(`${p}: actual ${f} does not have the declared form '${l}' (needs a length divisible by ${h.coeff} and at least ${h.offset})`);if(!Object.hasOwn(s,h.sym)){s[h.sym]=m;return}if(s[h.sym]!==m)throw new b(`${p}: conflicting bindings for symbol '${h.sym}' (${s[h.sym]} and ${m})`)})}for(let c of e.symbols)if(!a.has(c)&&!Object.hasOwn(s,c))throw new b(`Symbol '${c}' could not be bound from the input shapes`);for(let c of e.inputs){if(o?.has(c.name)===!0)continue;let u=Zm(c.shape,s),l=t[c.name];if(u.some((d,p)=>d!==l[p]))throw new b(`Input '${c.name}': shape [${l.join(",")}] does not match the declaration [${c.shape.join(",")}] (after binding [${u.join(",")}])`)}return s},Ad=(e,t,n)=>{let o=new Map;for(let s of e.inputs)o.set(s.name,Zm(s.shape,t));for(let[s,a]of Object.entries(e.values))o.set(s,Zm(a.shape,t));for(let[s,a]of o){let i=1;for(let c of a)if(i*=c,!Number.isSafeInteger(i))throw new b(`Value '${s}': the element count of shape [${a.join(",")}] exceeds the safe integer range`)}let r=e.nodes.map((s,a)=>{let i=`nodes[${a}] (${s.op})`,c=Jl(s,i),u=s.ins.map(f=>{let h=o.get(f);if(h===void 0)throw new b(`${i}: shape of input '${f}' is unresolved`);return h}),l=s.outs.map(f=>{let h=o.get(f);if(h===void 0)throw new b(`${i}: output '${f}' has no declaration`);return h}),d=xm(c,u,i,{declared:l[0],attrs:s.attrs,bindings:t,states:s.states,stateShapes:n});if(d.length!==l.length)throw new b(`${i}: output shape computation returned ${d.length} shapes (${l.length} declared)`);l.forEach((f,h)=>{let m=d[h];if(f.length!==m.length||f.some((w,g)=>w!==m[g]))throw new b(`${i}: output '${s.outs[h]}': computed shape [${m.join(",")}] does not match the declaration [${f.join(",")}]`)});let p=Sv(e,s,c,i);return{node:s,contract:c,inputShapes:u,inputDtypes:p.inputs,outputs:s.outs.map((f,h)=>({name:f,shape:d[h],dtype:p.outputs[h]}))}});return{bindings:t,shapes:o,nodes:r}};var Pc=e=>({linearCompute:e.linearCompute??"f32",linearGemvReduce:e.linearGemvReduce??"sequential",integerGemv:e.integerGemv??!1,linearGemvPlanes:e.linearGemvPlanes??!1,linearGemvRowsThreadTarget:e.linearGemvRowsThreadTarget,linearSplitK:e.linearSplitK??!1}),Jm=e=>e>=1&&e<=Pr,Ed=(e,t,n,o)=>{let{m:r,n:s,k:a,knobs:i,linearGemv:c}=e,u=i.linearGemvReduce==="parallel-subgroup32"&&!Wo(t),l=i.linearGemvReduce!=="sequential"?Kh(c,t,r,s,a,n):void 0,d=r===1||l!==void 0?void 0:e0(c,t,r,s,i.linearGemvRowsThreadTarget),p=d??Fh(c,{storage:t,n:s,k:a}),f=l!==void 0&&!u&&o===void 0?p0(c,t,r,s,a,n):void 0,h=l!==void 0&&!u&&o===void 0&&(f!==void 0||d0(c,t,r,s,a,n)!==void 0);return{id:l!==void 0?u?"gemv-parallel-subgroup32":o!==void 0?"gemv-parallel-packed":h?"gemv-parallel-staged":"gemv-parallel":d===void 0?"gemv-m1":"gemv-rows",storage:t,groupSize:n,lanes:l,variant:p,rowsVariant:d,...f===void 0?{}:{parallelRows:f}}},PO=[{refuse:({weightStorage:e,knobs:t})=>e==="i2"&&t.linearCompute!=="f32"?"linear: i2 residency supports only linearCompute 'f32'":void 0},{refuse:({packed:e,planes:t,where:n})=>e!==void 0&&t!==void 0?`${n}: declared as packed activations but is a byte-plane GEMV linear, which reads f32 activations`:void 0},{refuse:e=>{let{packed:t,knobs:n,linearGemv:o,integer:r,weightStorage:s,groupSize:a,m:i,n:c,k:u,where:l}=e;return t===void 0||t.role==="read"&&n.linearGemvReduce==="parallel"&&n.linearCompute==="f32"&&(r!==void 0||l0(o,s,i,c,u,a)!==void 0)?void 0:`${l}: declared as packed activations but lands on neither the parallel GEMV nor the integer GEMV`}},{choose:({packed:e,integer:t})=>e!==void 0&&t!==void 0?{id:"integer-gemv",variant:t}:void 0},{refuse:({prologue:e,i8a8:t,k:n,where:o})=>e!==void 0&&!(t&&Dm(n))?`${o}: declared with a ${e.op} prologue (perf-ledger F-4) but does not take the i8a8 path with a prologue-eligible row`:void 0},{choose:({i8a8:e})=>e?{id:"i8a8"}:void 0},{refuse:({compute:e,weightStorage:t,where:n})=>e==="f16"&&t==="i8"?`${n}: linearCompute 'f16' cannot be combined with i8-resident weights (w8a16 is not implemented). Set linearCompute to 'a8', or store this weight as f32 / f16 / bf16`:void 0},{refuse:({compute:e,weightStorage:t,where:n})=>e==="f16"&&t==="i4"?`${n}: linearCompute 'f16' cannot be combined with i4-resident weights (w4a16 is not implemented). Set linearCompute to 'a8', or store this weight as f32 / f16 / bf16`:void 0},{choose:e=>{let{m:t,n,weightStorage:o,compute:r,v4:s,k:a,knobs:i,linearGemv:c}=e;if(!Wo(o)||r!=="f32"||!s||a<=0||a%nt(o)!==0)return;let u=i.linearGemvReduce!=="sequential"&&Es(c,o,t,n,a)!==void 0;return t===1||u?Ed(e,o,void 0,void 0):void 0}},{choose:({planes:e})=>e!==void 0?{id:"planes-gemv",variant:e}:void 0},{choose:e=>{let{m:t,weightStorage:n,compute:o,v4:r,k:s,packed:a}=e;return Jm(t)&&n==="i2"&&o==="f32"&&r&&s%nt("i2")===0?Ed(e,"i2",void 0,a):void 0}},{choose:e=>{let{m:t,weightStorage:n,compute:o,v4:r,k:s,groupSize:a,packed:i}=e,c=nt("i4");return Jm(t)&&n==="i4"&&o==="f32"&&r&&a!==void 0&&a%c===0&&s%c===0?Ed(e,"i4",a,i):void 0}},{choose:e=>{let{m:t,weightStorage:n,compute:o,v4:r,k:s,packed:a}=e;return Jm(t)&&n==="i8"&&o==="f32"&&r&&s%nt("i8")===0?Ed(e,"i8",void 0,a):void 0}},{choose:({knobs:e,weightStorage:t,compute:n,k:o})=>{if(!e.linearSplitK||t!=="f32"||n!=="f32")return;let r=yk(o);return r===void 0?void 0:{id:"gemm-splitk",slices:r}}},{choose:({compute:e,v4:t,groupSize:n})=>({id:e==="f16"?"gemm-f16":"gemm-f32",compute:e,v4:t,groupSize:n})}],Ga=e=>{let{plan:t,weightStorage:n,groupSize:o,knobs:r}=e,[s,a]=t.inputShapes,i=a[0],c=a[1],u={...e,m:j(s.slice(0,-1)),n:i,k:c,where:`linear [${s.join(",")}] \xD7 [${a.join(",")}]`,v4:un(c,i),compute:r.linearCompute==="f16"?"f16":"f32",integer:kd(r.integerGemv,t,n,o),planes:vd(r.linearGemvPlanes,t,n),i8a8:pv(r.linearCompute,n,c)};for(let l of PO){if("refuse"in l){let p=l.refuse(u);if(p!==void 0)return{refusal:p};continue}let d=l.choose(u);if(d!==void 0)return{choice:d}}return{refusal:`${u.where}: no linear strategy applies`}},Bv=e=>{let t=Ga(e);if("refusal"in t)throw new b(t.refusal);return t.choice};var Nc=4,Ic=5,Mc=5,Cv=e=>e%C===0,Lv=e=>e%C===0,jv=127,NO=1/jv,Bc=e=>e===0?"":` + ${e}u`,Gv=e=>Array.from({length:e.regM},(t,n)=>n===0?`  let orow0 = wid.y * ${me(e)}u + lid.y * ${e.regM}u;`:`  let orow${n} = orow0 + ${n}u;`).join(`
`),Dv=e=>{let t=e.regN/C;return Array.from({length:t},(n,o)=>o===0?`  let ocq0 = wid.x * ${de(e)/C}u + lid.x * ${t}u;`:`  let ocq${o} = ocq0 + ${o}u;`).join(`
`)},Wv=(e,t,n)=>{let o=me(e),r=ct(e),s=Array.from({length:Ht(e)},(a,i)=>`  let arow${i} = ${i===0?`wid.y * ${o}u + ar`:`arow0 + ${i*r}u`};
  let arow_base${i} = ${t} + arow${i} * k4;`).join(`
`);return`  // ${n} (${o} rows \xD7 ${be(e)} packs over ${En(e)} threads in ${Ht(e)} rounds)
  let ar = tid / ${be(e)}u;
  let ap = tid % ${be(e)}u;
  let sa_at = ap * ${o}u + ar;
${s}`},zv=(e,t,n,o)=>{let r=de(e),s=ct(e),a=Array.from({length:Xt(e)},(i,c)=>`  let wcol${c} = ${c===0?`wid.x * ${r}u + wc`:`wcol0 + ${c*s}u`};
  let ${n}${c} = ${t} + wcol${c} * k4;`).join(`
`);return`  // B tile assignment (${r} columns \xD7 ${be(e)} packs over ${En(e)} threads in ${Xt(e)} rounds).
  // ${o}
  let wc = tid / ${be(e)}u;
  let wp = tid % ${be(e)}u;
  let sb_at = wp * ${r}u + wc;
${a}`},IO=(e,t)=>{let n=ct(e),o=Array.from({length:Ht(e)},(r,s)=>`    var av${s} = 0u;
    if (arow${s} < dims.m && apack < k4) {
      av${s} = ${t}[arow_base${s} + apack];
    }
    sa[sa_at${Bc(s*n)}] = av${s};`).join(`
`);return`    let apack = t * ${be(e)}u + ap;
${o}`},qv=(e,t,n,o)=>{let r=ct(e),s=Array.from({length:Xt(e)},(a,i)=>`    var bv${i} = 0u;
    if (wcol${i} < dims.n && ${o}pack < k4) {
      bv${i} = ${t}[${n}${i} + ${o}pack];
    }
    sb[sb_at${Bc(i*r)}] = bv${i};`).join(`
`);return`    let ${o}pack = t * ${be(e)}u + wp;
${s}`},Td=(e,t,n="f32",o=Gt("attention_qk"),r=!1)=>`attention_qk:v3:i8a8:${ys(o,e)}:${t?"dp4a":"dp4aEmu"}${bs(n)}${r?":rwa":""}`,Uv=e=>e%C===0,MO=(e,t,n)=>{let{regM:o,regN:r}=e,s=r/C,a=Gv(e);if(t){let u=Array.from({length:s},(l,d)=>{let p=Array.from({length:o},(f,h)=>`    if (orow${h} < dims.m) {
      ${Tl("s",n,`sbase + orow${h} * n4 + ocq${d}`,`vec4<f32>(acc${h}_${d}) * ((qscale[qsbase + orow${h}] * dims.scale) * ks)`)}
    }`).join(`
`);return`  if (ocq${d} < n4) {
    // n % ${C} == 0 and ocq${d} < n4, so oc + ${C-1} < n.
    // MUST: the half scale goes to **both** q and k on the dequant side (the column side once, here)
    let oc = ocq${d} * ${C}u;
    let ks = vec4<f32>(
      kscale[ksbase + oc],
      kscale[ksbase + oc + 1u],
      kscale[ksbase + oc + 2u],
      kscale[ksbase + oc + 3u],
    ) * dims.scale;
    // MUST: fold qs'\xB7ks' into one f32 first, then multiply f32(acc) by it (no bias, so no fma)
${p}
  }`}).join(`
`);return`${Dv(e)}
${a}
${u}`}let i=["x","y","z","w"],c=Array.from({length:o},(u,l)=>{let d=Array.from({length:r},(p,f)=>{let h=Bc(f),m=`acc${l}_${Math.floor(f/C)}.${i[f%C]}`;return`    if (ocol${h} < dims.n) {
      s[obase + ocol${h}] = f32(${m}) * (qs * (kscale[ksbase + ocol${h}] * dims.scale));
    }`}).join(`
`);return`  if (orow${l} < dims.m) {
    let obase = sbase + orow${l} * dims.n;
    // MUST: fold qs'\xB7ks' into one f32 first, then multiply f32(acc) by it (no bias, so no fma)
    let qs = qscale[qsbase + orow${l}] * dims.scale;
${d}
  }`}).join(`
`);return`  let ocol = wid.x * ${de(e)}u + lid.x * ${r}u;
${a}
${c}`},Rd=(e,t,n="f32",o=Gt("attention_qk"),r=!1)=>{ks("attention_qk i8a8",n,e),so(o,"attention_qk i8a8");let s=be(o),a=r?"dims.rows_full":"dims.m";return`// karume attention_qk (S[b,m,n] = q[b,m,d] \xB7 k[b,n,d]\u1D40, integer dot product of per-token i8 q and k${t?"":" (emulated)"}, half scale on the dequant side${Er(n)}${r?", row window a":""}, ${Ss(o)}${e?" + vec4":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,
  scale: f32,
${r?ba:""}}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> qq: array<u32>;
@group(0) @binding(2) var<storage, read> kq: array<u32>;
@group(0) @binding(3) var<storage, read_write> s: array<${Tr(n,e?"vec4<f32>":"f32")}>;
@group(0) @binding(${Nc}) var<storage, read> qscale: array<f32>;
@group(0) @binding(${Ic}) var<storage, read> kscale: array<f32>;
${Al("s",n)}
${Fr(t)}

// Shared tiles are laid out **[pack][row] / [pack][column]** (as in linear's i8a8 \u2014 the inner reads
// get word stride ${C} and bank conflicts drop from 8-way to 2-way)
var<workgroup> sa: array<u32, ${s*me(o)}>;
var<workgroup> sb: array<u32, ${s*de(o)}>;

@compute @workgroup_size(${o.wgX}, ${o.wgY})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let tid = lid.y * ${o.wgX}u + lid.x;
  // Eligibility requires D % 4 == 0, so a row always starts on a word boundary (the i8 payload
  // packs 4 per flat index)
  let k4 = dims.k / ${C}u;
${e?`  let n4 = dims.n / ${C}u;
`:""}  // The batch axis folding B and H (uniform per workgroup \u2014 a precondition for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement). MUST: the q / k payloads count in
  // **packs**, the scales in rows, S in elements${e?" (quads in v4)":""} \u2014 mixing up the units
  // reads and writes the next head when B\xB7H \u2265 2 (a wrong value without an exception, invisible
  // to tests with B=H=1)
  let qbase = wid.z * ${a} * k4${r?" + dims.row_offset * k4":""};
  let kbase = wid.z * dims.n * k4;
  let qsbase = wid.z * ${a}${r?" + dims.row_offset":""};
  let ksbase = wid.z * dims.n;
  let sbase = wid.z * dims.m * ${e?"n4":"dims.n"};
${Wv(o,"qbase","q tile assignment")}
${zv(o,"kbase","krow_base","k is read as [N,D] as is (the contiguous direction D is the pack direction, so **no transpose is needed**)")}
  // The loop condition is uniform (dims is a uniform buffer) \u2014 needed for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement
  let tiles = (k4 + ${s-1}u) / ${s}u;
${xs(o)}
  for (var t = 0u; t < tiles; t = t + 1u) {
    // Zero-fill out of range (dot4I8Packed(0, x) == 0, so the result is exact even with a K remainder)
${IO(o,"qq")}
${qv(o,"kq","krow_base","k")}
    workgroupBarrier();
${Or(o)}
    workgroupBarrier();
  }
${MO(o,e,n)}
}
`},Od=(e,t,n,o,r)=>{if(!Number.isFinite(Math.fround(o)))throw new y(`attention_qk i8a8 params: scale must be a finite number as f32 (${o})`);if(!Number.isSafeInteger(n)||n<0||n%4!==0)throw new y(`attention_qk i8a8 params: k must be a non-negative integer multiple of 4 (${n})`);if(n>gt)throw new y(`attention_qk i8a8 params: k=${n} exceeds the i32 reduction guard ${gt}`);let s=Pe("attention_qk",e,t,n);if(r===void 0)return new Float32Array(s.buffer)[3]=o,s;Rr("attention_qk i8a8 row window params",e,r);let a=new Uint32Array(8);return a.set(s.subarray(0,3)),new Float32Array(a.buffer)[3]=o,a[4]=r.offset,a[5]=r.rowsFull,a},Pd=(e,t,n="f32",o=Gt("attention_pv"),r=!1)=>`attention_pv:v3:i8a8:${ys(o,e)}:${t?"dp4a":"dp4aEmu"}${bs(n)}${r?":rwc":""}`,Fv=e=>e%C===0,BO=(e,t)=>{let n=ct(e),o=(s,a)=>`round(exp(raw${s}.${a} - row_max${s}) * ${jv}.0)`,r=Array.from({length:Ht(e)},(s,a)=>`    var av${a} = 0u;
    if (arow${a} < dims.m && apack < k4) {
      let raw${a} = ${El("s",t,`arow_base${a} + apack`)};
      // P\u0303's scale is **fixed at 1/127** (the in-row max is exp(0) = 1 by construction \u2014 no amax).
      // There is not a single division, so this stays outside WGSL's 2.5 ULP problem
      let p${a} = vec4<f32>(
        ${["x","y","z","w"].map(i=>o(a,i)).join(`,
        `)},
      );
      av${a} = pack4xI8(vec4<i32>(p${a}));
    }
    sa[sa_at${Bc(a*n)}] = av${a};`).join(`
`);return`    // Zero-fill out of range (qP = 0 adds nothing to the dot product, so the result is exact
    // even with a K remainder)
    let apack = t * ${be(e)}u + ap;
${r}`},CO=e=>Array.from({length:Ht(e)},(t,n)=>`  let stat_at${n} = select(0u, (rbase + arow${n}) * 2u, arow${n} < dims.m);
  let row_max${n} = stats[stat_at${n}];`).join(`
`),LO=(e,t)=>{let{regM:n,regN:o}=e,r=o/C,s=Gv(e),a=(u,l)=>`${l}let prow = stats[(rbase + orow${u}) * 2u + 1u] * ${NO};`;if(t){let u=Array.from({length:r},(l,d)=>{let p=Array.from({length:n},(f,h)=>`    if (orow${h} < dims.m) {
${a(h,"      ")}
      o[obase + orow${h} * n4 + ocq${d}] = vec4<f32>(acc${h}_${d}) * (prow * vs);
    }`).join(`
`);return`  if (ocq${d} < n4) {
    // D % ${C} == 0 and ocq${d} < n4, so oc + ${C-1} < D.
    // MUST: the column scale is a **row** of V\u1D40 = (b, h, d) (= V's per-column scale). Mixing it
    // up with the row scale raises no exception
    let oc = ocq${d} * ${C}u;
    let vs = vec4<f32>(
      vscale[vsbase + oc],
      vscale[vsbase + oc + 1u],
      vscale[vsbase + oc + 2u],
      vscale[vsbase + oc + 3u],
    );
    // MUST: fold prow\xB7vs into one f32 first, then multiply f32(acc) by it (no bias, so no fma)
${p}
  }`}).join(`
`);return`${Dv(e)}
${s}
${u}`}let i=["x","y","z","w"],c=Array.from({length:n},(u,l)=>{let d=Array.from({length:o},(p,f)=>{let h=Bc(f),m=`acc${l}_${Math.floor(f/C)}.${i[f%C]}`;return`    if (ocol${h} < dims.n) {
      o[orow_base + ocol${h}] = f32(${m}) * (prow * vscale[vsbase + ocol${h}]);
    }`}).join(`
`);return`  if (orow${l} < dims.m) {
    let orow_base = obase + orow${l} * dims.n;
    // MUST: fold prow\xB7vs into one f32 first, then multiply f32(acc) by it (no bias, so no fma)
${a(l,"    ")}
${d}
  }`}).join(`
`);return`  let ocol = wid.x * ${de(e)}u + lid.x * ${o}u;
${s}
${c}`},Nd=(e,t,n="f32",o=Gt("attention_pv"),r=!1)=>{so(o,"attention_pv i8a8");let s=be(o),a=e?"n4":"dims.n";return`// karume attention_pv (O[b,m,d] = P[b,m,n] \xB7 v[b,n,d], P\u0303 = round(127\xB7exp(S \u2212 m)) not materialised${t?"":" (emulated)"}, v is per-column i8 (V\u1D40 contiguous)${Er(n)}${r?", row window c":""}, ${Ss(o)}${e?" + vec4":""})
struct Dims {
  m: u32,
  n: u32,
  k: u32,
${r?ba:""}}
@group(0) @binding(0) var<uniform> dims: Dims;
// Eligibility requires N % 4 == 0, so a row of S always starts on a quad boundary (the same step
// as P\u0303's packing of 4)
@group(0) @binding(1) var<storage, read> s: array<${Tr(n,"vec4<f32>")}>;
@group(0) @binding(2) var<storage, read> vq: array<u32>;
@group(0) @binding(3) var<storage, read> stats: array<f32>;
@group(0) @binding(4) var<storage, read_write> o: array<${e?"vec4<f32>":"f32"}>;
@group(0) @binding(${Mc}) var<storage, read> vscale: array<f32>;
${Sl("s",n)}
${Fr(t)}

// Shared tiles are laid out **[pack][row] / [pack][column]** (as in \u2460QK / linear's i8a8 \u2014 the inner
// reads get word stride ${C} and bank conflicts drop from 8-way to 2-way)
var<workgroup> sa: array<u32, ${s*me(o)}>;
var<workgroup> sb: array<u32, ${s*de(o)}>;

@compute @workgroup_size(${o.wgX}, ${o.wgY})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let tid = lid.y * ${o.wgX}u + lid.x;
  // The reduction axis N counts in quads on the S side and in packs on the vq side (the same step
  // of 4 elements)
  let k4 = dims.k / ${C}u;
${e?`  let n4 = dims.n / ${C}u;
`:""}  // The batch axis folding B and H (uniform per workgroup \u2014 a precondition for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement). MUST: S counts in quads, vq in packs,
  // the row statistics in 2 words per row, vscale in D entries, O in elements${e?" (quads in v4)":""}
  // \u2014 mixing up the units reads and writes the next head when B\xB7H \u2265 2 (a wrong value without an
  // exception, invisible with B=H=1)
  let sbase = wid.z * dims.m * k4;
  let vbase = wid.z * dims.n * k4;
  let rbase = wid.z * dims.m;
  let vsbase = wid.z * dims.n;
  let obase = wid.z * ${r?"dims.rows_full":"dims.m"} * ${a}${r?` + dims.row_offset * ${a}`:""};
${Wv(o,"sbase","P\u0303 tile assignment")}
  // Row max m (invariant over the K tile loop, so read once). On the edge tile arow >= M can
  // happen, so the index falls back to 0 (the value read is used only in the arow < M branch)
${CO(o)}
${zv(o,"vbase","vrow_base","columns are D. vq is [D,N] with N contiguous (= the pack direction), so **no transpose is needed**")}
  // The loop condition is uniform (dims is a uniform buffer) \u2014 needed for the inner
  // workgroupBarrier to meet WGSL's uniformity requirement
  let tiles = (k4 + ${s-1}u) / ${s}u;
${xs(o)}
  for (var t = 0u; t < tiles; t = t + 1u) {
${BO(o,n)}
${qv(o,"vq","vrow_base","v")}
    workgroupBarrier();
${Or(o)}
    workgroupBarrier();
  }
${LO(o,e)}
}
`},Id=(e,t,n,o)=>{if(!Number.isSafeInteger(n)||n<0||n%4!==0)throw new y(`attention_pv i8a8 params: k (= N) must be a non-negative integer multiple of 4 (${n})`);if(n>gt)throw new y(`attention_pv i8a8 params: k=${n} exceeds the i32 reduction guard ${gt}`);let r=Pe("attention_pv",e,t,n);if(o===void 0)return r;Rr("attention_pv i8a8 row window params",e,o);let s=new Uint32Array(8);return s.set(r.subarray(0,3)),s[3]=o.offset,s[4]=o.rowsFull,s};var On=64,Fn=64,go=256,Wt=16,zs=On/Wt,jO=go/Wt,Kn=4,Hv=e=>e/(C*Kn),tg=e=>Hv(e)+1,Et=Fn/C,Xv=e=>e/Kn+1,Cc=jO+1,GO=Wt*Kn,Kv=127,DO="-3.0e38";var Yv=128,ng=(e,t)=>e%64===0&&e<=Yv&&t>=1,qs=e=>e%C===0?"whole":"padded",Qv=e=>Math.ceil(e/C),Zv=e=>Math.ceil(e/Fn)*Et,Jv=(e,t)=>dt(On*tg(e)*16)+dt(Fn*tg(e)*16)+dt(Et*Xv(e)*16)+dt(Et*Cc*16)+(t==="wg"?dt(On*Wt*4):0),e_=(e,t,n,o="bhsd",r="whole")=>`attention_online:v2:i8a8:d${t}:r${On}k${Fn}:${e?"dp4a":"emu"}:${n}${o==="bshd"?":obshd":""}${r==="padded"?":kpad":r==="tiled"?":ktile":""}`,t_=(e,t,n,o,r,s)=>{if(R("attention_online i8a8",{m:e,n:t,row_offset:n,heads:s??1}),!Number.isFinite(o))throw new y(`attention_online i8a8: scale must be finite (${o})`);if(r!=="tiled"&&r!==qs(t))throw new y(`attention_online i8a8: N = ${t} takes the '${qs(t)}' key axis, but the pipeline was compiled for '${r}'`);let a=new Uint32Array(s===void 0?4:8);return a[0]=e,a[1]=t,a[2]=n,new Float32Array(a.buffer,12,1)[0]=o,s!==void 0&&(a[4]=s),a},WO=e=>{if(!ng(e,C))throw new y(`attention_online i8a8: depth ${e} is not eligible (D % 64 == 0 and D \u2264 ${Yv})`)},Vr=e=>Array.from({length:e},(t,n)=>n),rt=Vr(zs),Md=["x","y","z","w"],Vv=Vr(4),eg=e=>e===0?"":`${e}u + `,zO=e=>e==="sg32"?rt.map(t=>`  l${t} = l${t} + subgroupShuffleXor(l${t}, 8u);
  l${t} = l${t} + subgroupShuffleXor(l${t}, 4u);
  l${t} = l${t} + subgroupShuffleXor(l${t}, 2u);
  l${t} = l${t} + subgroupShuffleXor(l${t}, 1u);`).join(`
`):`${rt.map(t=>`  red[(ty * ${zs}u + ${t}u) * ${Wt}u + tx] = l${t};`).join(`
`)}
  workgroupBarrier();
${rt.map(t=>`  {
    let b = (ty * ${zs}u + ${t}u) * ${Wt}u;
    // The butterfly pairing of the sg32 form, spelled out: a_i = l_i + l_{i+8}, b_i = a_i + a_{i+4},
    // c_i = b_i + b_{i+2}, l = c_0 + c_1 (MUST: the same pairing, or the two forms diverge in bits)
    let a0 = red[b] + red[b + 8u];   let a1 = red[b + 1u] + red[b + 9u];
    let a2 = red[b + 2u] + red[b + 10u]; let a3 = red[b + 3u] + red[b + 11u];
    let a4 = red[b + 4u] + red[b + 12u]; let a5 = red[b + 5u] + red[b + 13u];
    let a6 = red[b + 6u] + red[b + 14u]; let a7 = red[b + 7u] + red[b + 15u];
    let b0 = a0 + a4; let b1 = a1 + a5; let b2 = a2 + a6; let b3 = a3 + a7;
    let c0 = b0 + b2; let c1 = b1 + b3;
    l${t} = c0 + c1;
  }`).join(`
`)}`,qO=e=>e==="sg32"?rt.map(t=>`    tm${t} = max(tm${t}, subgroupShuffleXor(tm${t}, 8u));
    tm${t} = max(tm${t}, subgroupShuffleXor(tm${t}, 4u));
    tm${t} = max(tm${t}, subgroupShuffleXor(tm${t}, 2u));
    tm${t} = max(tm${t}, subgroupShuffleXor(tm${t}, 1u));`).join(`
`):`${rt.map(t=>`    red[(ty * ${zs}u + ${t}u) * ${Wt}u + tx] = tm${t};`).join(`
`)}
    workgroupBarrier();
${rt.map(t=>`    {
      let b = (ty * ${zs}u + ${t}u) * ${Wt}u;
      var mx = red[b];
      for (var i = 1u; i < ${Wt}u; i = i + 1u) { mx = max(mx, red[b + i]); }
      tm${t} = mx;
    }`).join(`
`)}`,UO=e=>`      var vw${e} = 0u;
      { let base = v_bh + (d4 * ${Kn}u + ${e}u) * n4 + gw; ${Vr(4).map(t=>`if (gw + ${4*t}u < n4) { vw${e} = vw${e} | (((vq[base + ${4*t}u] >> shift) & 0xffu) << ${8*t}u); }`).join(" ")} }`,n_=(e,t,n,o="bhsd",r="whole")=>{let s=o==="bshd",a=r==="padded",i=r==="tiled";WO(t);let c=Hv(t),u=tg(t),l=Xv(t),d=t/Kn,p=Vr(t/GO),f=Vr(Fn*c/go),h=Vr(Et*d/go),m=n==="sg32";return`${m?`enable subgroups, subgroup_size_control;
diagnostic(off, subgroup_uniformity);
`:""}// karume attention_online (O = softmax((q\xB7scale)(k\xB7scale)\u1D40) \xB7 v with S never stored \u2014 ADR 0132; q / k per-token i8, v per-column i8, P\u0303 = round(127\xB7exp(S \u2212 m)) against the running max${e?"":" (emulated)"}, D = ${t}, 64 rows \xD7 64-key tiles, 256 threads, vec4 tiles, ${m?"subgroup shuffle":"workgroup memory"} reductions${a?", V\u1D40 rows of ceil(N/4) words":i?", V\u1D40 in the kernel's key order":""})
struct Dims {
  m: u32,
  n: u32,
  row_offset: u32,
  scale: f32,${s?`
  heads: u32,`:""}
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> qq: array<vec4<u32>>;
@group(0) @binding(2) var<storage, read> kq: array<vec4<u32>>;
@group(0) @binding(3) var<storage, read> vq: array<${i?"vec4<u32>":"u32"}>;
@group(0) @binding(4) var<storage, read_write> o: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> qs: array<f32>;
@group(0) @binding(6) var<storage, read> ks: array<f32>;
@group(0) @binding(7) var<storage, read> vs: array<vec4<f32>>;
${Fr(e)}
// q tile: 64 rows \xD7 ${c} vec4 words, padded to ${u} per row (loaded once per workgroup)
var<workgroup> qt: array<vec4<u32>, ${On*u}>;
// k tile: 64 keys \xD7 ${c} vec4 words, padded to ${u} per key
var<workgroup> kt: array<vec4<u32>, ${Fn*u}>;
// V\u1D40 tile: [pack 0..15][column quad 0..${d-1}], padded to ${l} per pack; word w of a column packs the keys {w, w+16, w+32, w+48}
var<workgroup> vt: array<vec4<u32>, ${Et*l}>;
// P\u0303 tile, transposed: [word 0..15][row group 0..15] = that word of the rows ty\xB74..+3, padded to ${Cc} per word
var<workgroup> pt: array<vec4<u32>, ${Et*Cc}>;
${n==="wg"?`var<workgroup> red: array<f32, ${On*Wt}>;`:""}
const INV_P: f32 = ${1/Kv};
const NEG: f32 = ${DO};
@compute @workgroup_size(${go})${m?" @subgroup_size(32)":""}
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_index) t: u32,
) {
  let bh = wid.y;
  let row0 = dims.row_offset + wid.x * ${On}u;
  // the 16 lanes of a row: ${m?"one half of a subgroup under the measured linear lane mapping":"reduced through workgroup memory"}
  let tx = t % ${Wt}u;
  let ty = t / ${Wt}u;
${i?`  // V\u1D40 columns hold whole key tiles (${Et} words each), four columns interleaved: the vec4
  // at (d4, 16\xB7tile + pk) is word pk of the tile for the columns d4\xB74..+3 \u2014 the producer's layout
  let n4 = ((dims.n + ${Fn-1}u) / ${Fn}u) * ${Et}u;`:a?`  // V\u1D40 rows hold ceil(N/4) words: the producer zero-pads the last one, and its keys from N on
  // score NEG, so their P\u0303 is 0 and the padding never weighs in
  let n4 = (dims.n + ${C-1}u) / ${C}u;`:`  let n4 = dims.n / ${C}u;`}
  // this head's offsets: q / k in vec4 words, V\u1D40 in words, the k scales in elements
  let q_bh = bh * dims.m * ${c}u;
  let k_bh = bh * dims.n * ${c}u;
  let v_bh = bh * ${i?t/Kn:t}u * n4;
  let ks_bh = bh * dims.n;
${rt.map(g=>`  let qrow${g} = row0 + ty * ${zs}u + ${g}u;
  // the half scale on the q side (the scale of a row beyond M is never used \u2014 clamp keeps the read in range)
  let qsc${g} = qs[bh * dims.m + min(qrow${g}, dims.m - 1u)] * dims.scale;`).join(`
`)}
  for (var w = t; w < ${On*c}u; w = w + ${go}u) {
    let r = w / ${c}u;
    let pk = w % ${c}u;
    qt[r * ${u}u + pk] = select(vec4<u32>(0u), qq[q_bh + (row0 + r) * ${c}u + pk], row0 + r < dims.m);
  }
${rt.map(g=>`  var m${g}: f32 = NEG;
  var l${g}: f32 = 0.0;`).join(`
`)}
${rt.map(g=>p.map($=>`  var o${g}_${$}: vec4<f32> = vec4<f32>(0.0);`).join(`
`)).join(`
`)}
${f.map(g=>`  var kr${g}: vec4<u32>;`).join(`
`)}
${h.map(g=>`  var vr${g}: vec4<u32>;`).join(`
`)}
  let tiles = (dims.n + ${Fn-1}u) / ${Fn}u;
  for (var tile = 0u; tile < tiles; tile = tile + 1u) {
    let key0 = tile * ${Fn}u;
    // every load of the tile into registers first, then every store (the loads overlap)
${f.map(g=>`    { let w = t + ${g*go}u; let r = w / ${c}u; let pk = w % ${c}u; kr${g} = select(vec4<u32>(0u), kq[k_bh + (key0 + r) * ${c}u + pk], key0 + r < dims.n); }`).join(`
`)}
${h.map(g=>i?`    // V\u1D40 owner (pk, d4): one vec4 of the producer's key order (whole tiles, so no guard)
    { let w = t + ${g*go}u; let pk = w % ${Et}u; let d4 = w / ${Et}u; vr${g} = vq[v_bh + d4 * n4 + tile * ${Et}u + pk]; }`:`    // V\u1D40 owner (pk, d4): consecutive lanes take consecutive keys of the same four columns
    { let w = t + ${g*go}u; let pk = w % ${Et}u; let d4 = w / ${Et}u; let kg = key0 + pk; let shift = (kg % ${C}u) * 8u; let gw = kg / ${C}u;
${Vr(Kn).map(UO).join(`
`)}
      vr${g} = vec4<u32>(vw0, vw1, vw2, vw3); }`).join(`
`)}
${f.map(g=>`    { let w = t + ${g*go}u; let r = w / ${c}u; let pk = w % ${c}u; kt[r * ${u}u + pk] = kr${g}; }`).join(`
`)}
${h.map(g=>`    { let w = t + ${g*go}u; let pk = w % ${Et}u; let d4 = w / ${Et}u; vt[pk * ${l}u + d4] = vr${g}; }`).join(`
`)}
    workgroupBarrier();
    // ---- scores: my 4 rows \xD7 the keys {tx, tx+16, tx+32, tx+48} ----
${rt.map(g=>`    var acc${g}: vec4<i32> = vec4<i32>(0);`).join(`
`)}
    for (var p4 = 0u; p4 < ${c}u; p4 = p4 + 1u) {
${rt.map(g=>`      let qv${g} = qt[(ty * ${zs}u + ${g}u) * ${u}u + p4];`).join(`
`)}
${Vv.map(g=>`      let kv${g} = kt[(tx + ${16*g}u) * ${u}u + p4];`).join(`
`)}
${rt.map(g=>`      acc${g} = acc${g} + vec4<i32>(${Vv.map($=>Md.map(v=>`idot(qv${g}.${v}, kv${$}.${v})`).join(" + ")).join(", ")});`).join(`
`)}
    }
    let kidx = key0 + tx;
    let kok = vec4<bool>(kidx < dims.n, kidx + 16u < dims.n, kidx + 32u < dims.n, kidx + 48u < dims.n);
    let ksc = vec4<f32>(
      ks[ks_bh + min(kidx, dims.n - 1u)],
      ks[ks_bh + min(kidx + 16u, dims.n - 1u)],
      ks[ks_bh + min(kidx + 32u, dims.n - 1u)],
      ks[ks_bh + min(kidx + 48u, dims.n - 1u)],
    ) * dims.scale;
${rt.map(g=>`    // MUST: fold (qs\xB7scale)\xB7(ks\xB7scale) into one f32 first (the dequant order of \u2460QK)
    let sv${g} = select(vec4<f32>(NEG), vec4<f32>(acc${g}) * (qsc${g} * ksc), kok);
    var tm${g} = max(max(sv${g}.x, sv${g}.y), max(sv${g}.z, sv${g}.w));`).join(`
`)}
${qO(n)}
${rt.map(g=>`    let mn${g} = max(m${g}, tm${g});
    let alpha${g} = exp(m${g} - mn${g});
    m${g} = mn${g};
    l${g} = l${g} * alpha${g};
${p.map($=>`    o${g}_${$} = o${g}_${$} * alpha${g};`).join(`
`)}
    // MUST: exp per component (vector transcendentals are implementation-dependent)
    let pe${g} = vec4<f32>(${Md.map($=>`exp(sv${g}.${$} - mn${g})`).join(", ")});
    l${g} = l${g} + pe${g}.x + pe${g}.y + pe${g}.z + pe${g}.w;
    let pq${g} = pack4xI8(vec4<i32>(round(pe${g} * ${Kv}.0)));`).join(`
`)}
    pt[tx * ${Cc}u + ty] = vec4<u32>(${rt.map(g=>`pq${g}`).join(", ")});
    workgroupBarrier();
    // ---- PV: my 4 rows \xD7 the columns {64\xB7g + 4\xB7tx + c}, one column group at a time ----
${p.map(g=>`    {
${rt.map($=>`      var p${$}_${g}: vec4<i32> = vec4<i32>(0);`).join(`
`)}
      for (var p4 = 0u; p4 < ${Et/Kn}u; p4 = p4 + 1u) {
${Vr(Kn).map($=>`        {
          let pw = pt[(p4 * ${Kn}u + ${$}u) * ${Cc}u + ty];
          let vv = vt[(p4 * ${Kn}u + ${$}u) * ${l}u + ${eg(g*Wt)}tx];
${rt.map(v=>`          p${v}_${g} = p${v}_${g} + vec4<i32>(${Md.map(k=>`idot(pw.${Md[v]}, vv.${k})`).join(", ")});`).join(`
`)}
        }`).join(`
`)}
      }
${rt.map($=>`      o${$}_${g} = o${$}_${g} + vec4<f32>(p${$}_${g});`).join(`
`)}
    }`).join(`
`)}
    workgroupBarrier(); // the next tile overwrites kt / vt / pt
  }
${zO(n)}
${p.map(g=>`  let vs${g} = vs[bh * ${d}u + ${eg(g*Wt)}tx];`).join(`
`)}
${s?`  // Token-major O: row qrow of batch b, head h sits at ((b\xB7M + qrow)\xB7H + h)\xB7D
  let ob_b = bh / dims.heads;
  let ob_h = bh % dims.heads;
`:""}${rt.map(g=>`  if (qrow${g} < dims.m) {
    // MUST: 1/127 by multiplication; O \xB7 vs[d] first, then the row factor
    let f${g} = INV_P / l${g};
    let ob${g} = ${s?`((ob_b * dims.m + qrow${g}) * dims.heads + ob_h)`:`(bh * dims.m + qrow${g})`} * ${d}u;
${p.map($=>`    o[ob${g} + ${eg($*Wt)}tx] = (o${g}_${$} * vs${$}) * f${g};`).join(`
`)}
  }`).join(`
`)}
}
`};var og=(e,t)=>({subgroups:e.features.has("subgroups")&&e.features.has("subgroup-size-control")&&e.wgslLanguageFeatures.has("subgroup_id")&&e.subgroupLanesLinear,maxComputeWorkgroupStorageSize:e.limits.maxComputeWorkgroupStorageSize,...t.attentionOnline===void 0?{}:{onlineKeyWords:t.attentionOnline.keyWords}}),FO=(e,t)=>{let n=o=>Jv(e,o)<=t.maxComputeWorkgroupStorageSize;return t.subgroups&&n("sg32")?"sg32":n("wg")?"wg":void 0},Da=(e,t,n,o)=>{let r=e.attentionCompute==="a8",s=e.attentionScoreStorage==="none"&&r&&ng(t,n)?FO(t,o):void 0;if(s!==void 0){let a=o.onlineKeyWords??qs(n);return{qk:"i8a8",pv:"i8a8",score:"none",online:s,keyWords:a}}return{qk:r&&Cv(t)?"i8a8":"dense",pv:r&&Lv(n)?"i8a8":"dense",score:e.attentionScoreStorage==="f16"&&kb(t,n)?"f16":"f32"}},Bd={subgroups:!1,maxComputeWorkgroupStorageSize:0};var Vn=256,rg=`layer_norm:v1:f32:lastdim:wg${Vn}`,sg=`    let base = row * dim;

    // \u2460 sum \u2192 mean
    var acc = 0.0;
    var i = lid;
    while (i < dim) {
      acc = acc + x[base + i];
      i = i + ${Vn}u;
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride = ${Vn/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = scratch[lid] + scratch[lid + stride];
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let mean = scratch[0u] * scale;
    // make every read of scratch finish before \u2461 overwrites it
    workgroupBarrier();

    // \u2461 sum of squared deviations \u2192 population variance (correction = 0)
    var sq = 0.0;
    var j = lid;
    while (j < dim) {
      let d = x[base + j] - mean;
      sq = sq + d * d;
      j = j + ${Vn}u;
    }
    scratch[lid] = sq;
    workgroupBarrier();
    var stride2 = ${Vn/2}u;
    while (stride2 > 0u) {
      if (lid < stride2) {
        scratch[lid] = scratch[lid] + scratch[lid + stride2];
      }
      workgroupBarrier();
      stride2 = stride2 / 2u;
    }
    let inv = 1.0 / sqrt(scratch[0u] * scale + params.eps);
    // make every read of scratch[0] finish before the next row overwrites scratch[lid]
    workgroupBarrier();`,ag="(x[base + o] - mean) * inv * weight[o] + bias[o]",o_=`// karume layer_norm (last dim, affine, f32, 2 passes / population variance)
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;

var<workgroup> scratch: array<f32, ${Vn}>;

@compute @workgroup_size(${Vn})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  var row = wid.x;
  while (row < params.rows) {
${sg}

    var o = lid;
    while (o < dim) {
      out[base + o] = ${ag};
      o = o + ${Vn}u;
    }
    row = row + nwg.x;
  }
}
`,Wa=(e,t,n)=>{if(R("layer_norm params",{rows:e,dim:t}),Ee("layer_norm params",{dim:t},Vn),t<1)throw new y(`layer_norm params: dim must be a positive integer (${t})`);let o=jr(n);if(o!==void 0)throw new y(`layer_norm params: eps must be a finite positive f32 value that rounds to a normal number (at least 2^-126) (${n}, ${o})`);let r=new Uint32Array(4);return r[0]=e,r[1]=t,new Float32Array(r.buffer)[2]=n,r};var Hr=Vn,r_=`adaln_norm:v1:lastdim:f32:wg${Hr}`,s_=`adaln_norm:v1:lastdim:token:f32:wg${Hr}`,KO={broadcast:{title:"layer_norm -> 1 + scale -> mul -> add, f32, staged modulation",bindings:["@group(0) @binding(4) var<storage, read> scale_vec: array<f32>;","@group(0) @binding(5) var<storage, read> one: array<f32>;","@group(0) @binding(6) var<storage, read> shift: array<f32>;"].join(`
`),select:"",scale:"scale_vec[o]",shift:"shift[o]"},token:{title:"layer_norm -> 1 + scale -> mul -> add, f32, staged modulation, per-token where",bindings:["@group(0) @binding(4) var<storage, read> mask: array<u32>;","@group(0) @binding(5) var<storage, read> modulation_table: array<f32>;","@group(0) @binding(6) var<storage, read> one: array<f32>;"].join(`
`),select:["","    // where(mask, condition, generation) for this token: row 0 / 1 of the scale half of the","    // packed table, and the same row of the shift half","    let scale_base = select(dim, 0u, mask[row] != 0u);","    let shift_base = scale_base + 2u * dim;",""].join(`
`),scale:"modulation_table[scale_base + o]",shift:"modulation_table[shift_base + o]"}},ig=e=>{let t=KO[e];return`// karume adaLN (${t.title})
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
${t.bindings}
@group(0) @binding(7) var<storage, read_write> out: array<f32>;

var<workgroup> scratch: array<f32, ${Hr}>;
var<workgroup> staged: array<u32, ${Hr}>;

@compute @workgroup_size(${Hr})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  // NOTE: the ceiling is not written as (dim + 255) / 256 \u2014 it overflows at dim = u32::MAX.
  let blocks = dim / ${Hr}u +
    select(0u, 1u, dim % ${Hr}u != 0u);
  var row = wid.x;
  while (row < params.rows) {
${sg}
${t.select}
    var block = 0u;
    while (block < blocks) {
      let o = block * ${Hr}u + lid;
      // \u2462 materialize the modulation factor 1 + scale (where the add node writes to storage in the
      // plain sequence)
      if (o < dim) {
        staged[lid] = bitcast<u32>(${t.scale} + one[0u]);
      }
      workgroupBarrier();
      // \u2463 normalisation (the same expression as the plain layer_norm) \u2192 multiply. Rounded at the
      // same point as the plain mul.
      if (o < dim) {
        let modulation = bitcast<f32>(staged[lid]);
        staged[lid] = bitcast<u32>((${ag}) * modulation);
      }
      workgroupBarrier();
      // \u2464 add shift (the plain add node)
      if (o < dim) {
        out[base + o] = bitcast<f32>(staged[lid]) + ${t.shift};
      }
      workgroupBarrier();
      block = block + 1u;
    }
    row = row + nwg.x;
  }
}
`},a_=ig("broadcast"),Lc=256,i_=`adaln_modulation_pack:v1:u32:wg${Lc}`,c_=["// karume adaLN modulation pack (4 vectors -> one table, raw u32 copy, full-write)","struct Params {","  dim: u32,","  reserved0: u32,","  reserved1: u32,","  reserved2: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> scale_condition: array<u32>;","@group(0) @binding(2) var<storage, read> scale_generation: array<u32>;","@group(0) @binding(3) var<storage, read> shift_condition: array<u32>;","@group(0) @binding(4) var<storage, read> shift_generation: array<u32>;","@group(0) @binding(5) var<storage, read_write> modulation_table: array<u32>;","",`@compute @workgroup_size(${Lc})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let dim = params.dim;",`  let stride = nwg.x * ${Lc}u;`,"  var o = gid.x;","  while (o < dim) {","    modulation_table[o] = scale_condition[o];","    modulation_table[dim + o] = scale_generation[o];","    modulation_table[2u * dim + o] = shift_condition[o];","    modulation_table[3u * dim + o] = shift_generation[o];","    o = o + stride;","  }","}",""].join(`
`),u_=e=>{if(R("adaln modulation pack params",{dim:e,"4 \xD7 dim":4*e}),e<1)throw new y(`adaln modulation pack params: dim must be a positive integer (${e})`);return new Uint32Array([e,0,0,0])};var cg=e=>[e.q,e.k,e.v,e.o].filter(Boolean).length;var ug=e=>Object.freeze({useCounts:e.useCounts,outputNames:e.outputNames,limits:Object.freeze({maxStorageBufferBindingSize:e.limits.maxStorageBufferBindingSize,maxComputeWorkgroupsPerDimension:e.limits.maxComputeWorkgroupsPerDimension})}),O=(e,t)=>e.length===t.length&&e.every((n,o)=>n===t[o]),Cd=e=>e.every(t=>fc(t.contract)===1),Ld=e=>e.some(t=>Object.keys(t.node.states).length>0),we=e=>e.every(t=>t.outputs.every(n=>n.dtype==="f32")&&t.inputDtypes.every(n=>n==="f32")),jc=e=>e.node.op===mt&&e.inputDtypes.length===3&&e.inputDtypes[0]==="bool"&&e.inputDtypes[1]==="f32"&&e.inputDtypes[2]==="f32"&&e.outputs.every(t=>t.dtype==="f32"),tr=(e,t)=>e.slice(0,-1).every(n=>n.outputs.every(o=>(t.useCounts.get(o.name)??0)===1&&!t.outputNames.has(o.name))),VO=(e,t)=>{let n=new Map;for(let o of e)for(let r of o.node.ins)n.set(r,(n.get(r)??0)+1);return e.slice(0,-1).every(o=>o.outputs.every(r=>{let s=t.useCounts.get(r.name)??0;return s>0&&s===n.get(r.name)&&!t.outputNames.has(r.name)}))},l_=e=>{let t=new Set(e.slice(0,-1).flatMap(n=>n.outputs.map(o=>o.name)));return e.flatMap(n=>n.node.ins.filter(o=>!t.has(o)))},d_=(e,t)=>{if(t.length===0)return!0;let n=new Set(e.flatMap(o=>o.outputs.map(r=>r.name)));return t.every(o=>o.node.ins.every(r=>!n.has(r)))},HO=(e,t)=>{if(t.length===0)return!0;let n=new Set(t.flatMap(o=>o.outputs.map(r=>r.name)));return e.every(o=>o.node.ins.every(r=>!n.has(r)))},XO=(e,t,n)=>{t.forEach((o,r)=>{if(!Number.isSafeInteger(o.byteLength)||o.byteLength<1||!Number.isSafeInteger(o.allocBefore)||!Number.isSafeInteger(o.releaseAfter)||o.allocBefore<0||o.releaseAfter<o.allocBefore||o.releaseAfter>=n)throw new b(`fusion rule '${e}': temporary ${r} has a declared lifetime [${o.allocBefore}, ${o.releaseAfter}] that does not close within the ${n} dispatches (${o.byteLength}B)`)})},p_=Symbol("karume.fusionRule"),jd=e=>{if(typeof e!="object"||e===null)return;let t=Object.getOwnPropertyDescriptor(e,p_)?.value;return t==="built-in"||t==="external"?t:void 0},YO=/^([a-z][a-z0-9_]*)\/[a-z][a-z0-9_]*$/,f_=e=>typeof e=="string"?YO.exec(e)?.[1]:void 0,Xr=e=>f_(e)!==void 0,h_=e=>jd(e)==="external",QO={bind:!0,temp:!0,weightScale:!0,output:!0},ZO={E:!0,C:!0,R:!0,Q:!0},JO=e=>{let t=e.heads;if(!Array.isArray(t)||t.length===0||!t.every(r=>typeof r=="string"&&r.length>0))throw new b(`fusion rule '${String(e.name)}': heads must be a non-empty array of op names, got ${Array.isArray(t)?`[${t.map(Ae).join(", ")}]`:Ae(t)}`);for(let r of["match","build"])if(typeof e[r]!="function")throw new b(`fusion rule '${String(e.name)}': ${r} must be a function, got ${Ae(e[r])}`);let n=e.contract;if(typeof n!="string"||!Object.hasOwn(ZO,n))throw new b(`fusion rule '${String(e.name)}': contract must be "E", "C", "R" or "Q", got ${String(n)}`);let o=e.internals;if(o!=="private"&&o!=="stayInChain")throw new b(`fusion rule '${String(e.name)}': internals must be "private" or "stayInChain", got ${String(o)}`)},eP=(e,t,n,o)=>{let r=o.window.every((a,i)=>a===t[n+i]);if(o.window.length===0||o.chain.length===0||!r)throw new b(`fusion rule '${e}': the window of ${o.window.length} nodes (chain ${o.chain.length}) is not the run of nodes that starts at node ${n} (an external rule's window starts where it was tried, holds every node it covers, and folds at least one)`);let s=o.chain.map(a=>o.window.indexOf(a));if(!s.every((a,i)=>a>(i===0?-1:s[i-1])))throw new b(`fusion rule '${e}': the folded chain does not follow the window's node order (its nodes sit at window positions ${s.join(", ")})`);if(s[0]!==0)throw new b(`fusion rule '${e}': the folded chain starts at window position ${s[0]}, not at the node it was tried at (an external chain starts at its window's first node, the node whose op is one of its heads)`)},tP=(e,t,n,o)=>{let r=new Set(l_(n)),s=o.binds.filter((d,p)=>!r.has(d)||o.binds.indexOf(d)!==p);if(s.length>0)throw new b(`fusion rule '${e}': bind(s) '${s.join("', '")}' are not distinct external inputs of the folded chain (its inputs are ${[...r].map(d=>`'${d}'`).join(", ")})`);let a=n[n.length-1].outputs[0];if(o.outputName!==a.name||!O(o.outputShape,a.shape))throw new b(`fusion rule '${e}': the declared output '${o.outputName}' [${o.outputShape.join(",")}] is not the folded chain's last value '${a.name}' [${a.shape.join(",")}]`);if(o.dispatches.length===0)throw new b(`fusion rule '${e}': the step declares no dispatch`);if(!o.dispatches.some(d=>d.operands===void 0||d.operands.some(p=>p.kind==="output")))throw new b(`fusion rule '${e}': no dispatch binds the step's output '${o.outputName}' (its buffer would never be written, and its consumers would read stale data)`);for(let[d,p]of o.dispatches.entries()){let f=(p.operands??[]).find(h=>!Object.hasOwn(QO,h.kind));if(f!==void 0)throw new b(`fusion rule '${e}': dispatch ${d} ('${String(p.key)}') has an operand of kind '${String(f.kind)}' (the kinds are "bind", "temp" and "output")`)}let c=o.dispatches.findIndex(d=>d.operands?.some(p=>p.kind==="weightScale")===!0);if(c>=0)throw new b(`fusion rule '${e}': dispatch ${c} ('${String(o.dispatches[c].key)}') binds a weightScale operand (an external step binds f32 values only: its inputs, its output and its temporaries)`);let u=`ext:${t}:`,l=o.dispatches.map(d=>d.key).filter(d=>typeof d!="string"||!d.startsWith(u));if(l.length>0)throw new b(`fusion rule '${e}': dispatch key(s) '${l.map(String).join("', '")}' do not start with '${u}' (an external rule's pipeline keys live in its own namespace)`)},nP=(e,t,n,o,r,s)=>{if(s===void 0||t!==void 0&&(eP(e.name,n,o,s),!we(s.chain)||s.chain[s.chain.length-1].outputs.some(d=>j(d.shape)===0))||!(e.internals==="private"?tr(s.chain,r):VO(s.chain,r))||!Cd(s.window)||Ld(s.window))return;let i=new Set(s.chain),c=s.window.filter(d=>!i.has(d));if(c.length+s.chain.length!==s.window.length)throw new b(`fusion rule '${e.name}': the folded chain of ${s.chain.length} nodes is not a subsequence of the window of ${s.window.length} nodes`);if(!d_(s.chain,c))return;let u=s.others==="deferred";if(u&&!HO(s.chain,c))return;let l=Reflect.apply(e.build,void 0,[s]);if(XO(e.name,l.temps,l.dispatches.length),t!==void 0){tP(e.name,t,s.chain,l);let d=r.weightsNotF32;if(d!==void 0&&l.binds.some(p=>d.has(p)))return}return{passthrough:u?[]:c,deferred:u?c:[],advance:s.window.length,step:{kind:"fused",rule:e.name,ins:l_(s.chain),nodeCount:s.chain.length,...l}}},m_=e=>{let t=e;if(typeof t!="object"||t===null)throw new b(`fusion rule definition: expected an object, got ${t===null?"null":Ae(t)}`);let{name:n,heads:o,contract:r,internals:s,match:a,build:i}=e;return JO({name:n,heads:o,contract:r,internals:s,match:a,build:i}),Object.freeze({name:n,heads:Object.freeze([...o]),contract:r,internals:s,match:a,build:i})},za=(e,t,n)=>{if(n instanceof b&&n.message.startsWith(`fusion rule '${e}'`))return n;let o=n instanceof Error?`${n.name}: ${n.message}`:Ae(n);return new b(`fusion rule '${e}': ${t} threw ${o}`,{cause:n})},g_=(e,t,n)=>{let o=(a,i,c)=>nP(e,t,a,i,c,n(a,i,c)),r={name:e.name,heads:e.heads,contract:e.contract,apply:t===void 0?o:(a,i,c)=>{try{return o(a,i,c)}catch(u){throw za(e.name,"its match or build, or the runtime reading what they returned,",u)}}};return Object.defineProperty(r,p_,{value:t===void 0?"built-in":"external"}),Object.freeze(r)},je=e=>{let t=m_(e);return g_(t,void 0,t.match)},Gd=e=>{let t=m_(e),n=f_(t.name);if(n===void 0)throw new b(`fusion rule '${String(t.name)}': an external rule's name is '<namespace>/<rule>', two lowercase identifiers ([a-z][a-z0-9_]*) joined by one slash`);let o=t.heads.filter(s=>!mc.has(s));if(o.length>0)throw new b(`fusion rule '${t.name}': head(s) '${o.join("', '")}' are not ops of the runtime's op vocabulary (an external rule folds built-in ops only)`);let r=new Set(t.heads);return g_(t,n,(s,a,i)=>{let c=s[a]?.node.op;return c!==void 0&&r.has(c)?Reflect.apply(t.match,void 0,[s,a,i.matchContext]):void 0})};var w_=(e,t)=>[...e.slice(0,-1).map(()=>1),t],oP=(e,t)=>{let n=e[t],o=e[t+1],r=e[t+2],s=e[t+3],a=e[t+4],i=e[t+5];if(n?.node.op!==qo||o===void 0||r?.node.op!=="add"||s?.node.op!=="mul"||a===void 0||i?.node.op!=="add"||!jc(o)||!jc(a)||!we([n,r,s,i]))return;let c=[n,o,r,s,a,i],u=o.node.ins[0];if(a.node.ins[0]!==u||r.node.ins[0]!==o.outputs[0].name||s.node.ins[0]!==n.outputs[0].name||s.node.ins[1]!==r.outputs[0].name||i.node.ins[0]!==s.outputs[0].name||i.node.ins[1]!==a.outputs[0].name)return;let l=n.inputShapes[0];if(l.length<2||l.some(v=>v<1))return;let d=l[l.length-1],p=j(l.slice(0,-1)),f=[d],h=w_(l,d),m=[...l.slice(0,-1),1],w=v=>O(v.inputShapes[0],m)&&O(v.inputShapes[1],h)&&O(v.inputShapes[2],h)&&O(v.outputs[0].shape,l);if(!O(n.outputs[0].shape,l)||!O(n.inputShapes[1],f)||!O(n.inputShapes[2],f)||!w(o)||!w(a)||!O(r.inputShapes[0],l)||!O(r.inputShapes[1],[1])||!O(r.outputs[0].shape,l)||!O(s.inputShapes[0],l)||!O(s.inputShapes[1],l)||!O(s.outputs[0].shape,l)||!O(i.inputShapes[0],l)||!O(i.inputShapes[1],l)||!O(i.outputs[0].shape,l))return;let g=[n.node.ins[0],n.node.ins[1],n.node.ins[2],u,o.node.ins[1],o.node.ins[2],r.node.ins[1],a.node.ins[1],a.node.ins[2]];if(new Set(g).size!==g.length)return;let{eps:$}=Dr(n.node.attrs,`fusion adaln ${n.node.op}`);return{window:e.slice(t,t+c.length),chain:c,binds:g,outputName:i.outputs[0].name,outputShape:i.outputs[0].shape,rows:p,dim:d,eps:$,modulation:"token"}},rP=e=>({temps:[{byteLength:4*e.dim*4,allocBefore:0,releaseAfter:1}],dispatches:[{key:i_,wgsl:()=>c_,params:u_(e.dim),operands:[{kind:"bind",index:4},{kind:"bind",index:5},{kind:"bind",index:7},{kind:"bind",index:8},{kind:"temp",id:0}],workgroups:{kind:"gridStride",items:e.dim,size:Lc}},{key:s_,wgsl:()=>ig("token"),params:Wa(e.rows,e.dim,e.eps),operands:[{kind:"bind",index:0},{kind:"bind",index:1},{kind:"bind",index:2},{kind:"bind",index:3},{kind:"temp",id:0},{kind:"bind",index:6},{kind:"output"}],workgroups:{kind:"gridStride",items:e.rows,size:1}}]}),$_=je({name:"adaln",heads:[qo],contract:"E",internals:"private",match:(e,t)=>{let n=e[t];if(n?.node.op!==qo)return;if(e[t+1]?.node.op===mt)return oP(e,t);let o=t+1;for(;e[o]?.node.op==="reshape";)o+=1;let r=o-t-1;if(r<2||r>3)return;let s=e[o],a=e[o+1],i=e[o+2];if(s===void 0||a===void 0||i===void 0||s.node.op!=="add"||a.node.op!=="mul"||i.node.op!=="add")return;let c=[n,s,a,i];if(!we(c)||a.node.ins[0]!==n.outputs[0].name||a.node.ins[1]!==s.outputs[0].name||i.node.ins[0]!==a.outputs[0].name)return;let u=n.inputShapes[0];if(u.length<2||u.some(w=>w<1))return;let l=u[u.length-1],d=j(u.slice(0,-1)),p=[l],f=w_(u,l);if(!O(n.outputs[0].shape,u)||!O(n.inputShapes[1],p)||!O(n.inputShapes[2],p)||!O(s.inputShapes[0],f)||!O(s.inputShapes[1],[1])||!O(s.outputs[0].shape,f)||!O(a.inputShapes[0],u)||!O(a.inputShapes[1],f)||!O(a.outputs[0].shape,u)||!O(i.inputShapes[0],u)||!O(i.inputShapes[1],f)||!O(i.outputs[0].shape,u))return;let h=[n.node.ins[0],n.node.ins[1],n.node.ins[2],s.node.ins[0],s.node.ins[1],i.node.ins[1]];if(new Set(h).size!==h.length)return;let{eps:m}=Dr(n.node.attrs,`fusion adaln ${n.node.op}`);return{window:e.slice(t,o+3),chain:c,binds:h,outputName:i.outputs[0].name,outputShape:i.outputs[0].shape,rows:d,dim:l,eps:m,modulation:"broadcast"}},build:e=>({binds:e.binds,outputName:e.outputName,outputShape:e.outputShape,...e.modulation==="token"?rP(e):{temps:[],dispatches:[{key:r_,wgsl:()=>a_,params:Wa(e.rows,e.dim,e.eps),workgroups:{kind:"gridStride",items:e.rows,size:1}}]}})});var Us=256,b_=`gated_residual:v1:token:f32:wg${Us}`,k_=`// karume gated residual (residual + y * where(mask, gate_c, gate_g), f32, staged product)
struct Params {
  n: u32,
  dim: u32,
  reserved0: u32,
  reserved1: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> mask: array<u32>;
@group(0) @binding(2) var<storage, read> gate_condition: array<f32>;
@group(0) @binding(3) var<storage, read> gate_generation: array<f32>;
@group(0) @binding(4) var<storage, read> y: array<f32>;
@group(0) @binding(5) var<storage, read> residual: array<f32>;
@group(0) @binding(6) var<storage, read_write> out: array<f32>;
var<workgroup> products: array<u32, ${Us}>;

@compute @workgroup_size(${Us})
fn main(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${Us}u;
  var base = wid.x * ${Us}u;
  while (base < params.n) {
    let i = base + lid;
    if (i < params.n) {
      let row = i / params.dim;
      let o = i - row * params.dim;
      let gate = select(gate_generation[o], gate_condition[o], mask[row] != 0u);
      products[lid] = bitcast<u32>(y[i] * gate);
    }
    workgroupBarrier();
    if (i < params.n) {
      out[i] = residual[i] + bitcast<f32>(products[lid]);
    }
    workgroupBarrier();
    base = base + stride;
  }
}
`,v_=(e,t)=>{if(R("gated residual params",{n:e,dim:t}),t<1)throw new y(`gated residual params: dim must be at least 1 (${t})`);if(e%t!==0)throw new y(`gated residual params: n ${e} is not a whole number of rows of ${t}`);return new Uint32Array([e,t,0,0])};var __=je({name:"gatedResidual",heads:[mt],contract:"E",internals:"private",match:(e,t)=>{let n=e[t];if(n?.node.op!==mt)return;let o=e[t+1],r=e[t+2];if(o?.node.op!=="mul"||r?.node.op!=="add"||!jc(n)||!we([o,r]))return;let s=[n,o,r];if(o.node.ins[1]!==n.outputs[0].name||r.node.ins[1]!==o.outputs[0].name)return;let a=r.outputs[0].shape;if(a.length<2||a.some(d=>d<1))return;let i=a[a.length-1],c=[...a.slice(0,-1),1],u=[...a.slice(0,-1).map(()=>1),i];if(!O(n.inputShapes[0],c)||!O(n.inputShapes[1],u)||!O(n.inputShapes[2],u)||!O(n.outputs[0].shape,a)||!O(o.inputShapes[0],a)||!O(o.outputs[0].shape,a)||!O(r.inputShapes[0],a))return;let l=[n.node.ins[0],n.node.ins[1],n.node.ins[2],o.node.ins[0],r.node.ins[0]];if(new Set(l).size===l.length)return{window:e.slice(t,t+s.length),chain:s,binds:l,outputName:r.outputs[0].name,outputShape:r.outputs[0].shape,dim:i}},build:e=>{let t=j(e.outputShape);return{binds:e.binds,outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:b_,wgsl:()=>k_,params:v_(t,e.dim),workgroups:{kind:"gridStride",items:t,size:Us}}]}}});var Gc=128,y_=e=>{if(e==="gelu-other"||e==="other-gelu")return e;throw new y(`gelu_mul_static_quantize codegen: invalid input order of mul (${e})`)},x_=e=>`gelu_mul_static_quantize:v1:${y_(e)}:f32:wg${Gc}`,S_=e=>{let t=y_(e),n=Ca("gelu_tanh","v0"),o=t==="gelu-other"?ud("mul","act","v1"):ud("mul","v1","act");return`// karume gelu_tanh -> mul -> static_quantize (${t}, f32, SRQ v2, u32 out)
struct Params {
  n: u32,
  mask_act: u32,
  mask_mul: u32,
  reserved: u32,
  srq: array<vec4<u32>, 65>,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> gate: array<f32>;
@group(0) @binding(2) var<storage, read> other: array<f32>;
@group(0) @binding(3) var<storage, read_write> out: array<u32>;

${n.helpers.join(`

`)}

fn word(index: u32) -> u32 { return params.srq[index >> 2u][index & 3u]; }
${qh}
@compute @workgroup_size(${Gc})
fn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(num_workgroups) nwg: vec3<u32>) {
  let stride = nwg.x * ${Gc}u;
  var i = gid.x;
  while (i < params.n) {
    let v0 = gate[i];
    let v1 = other[i];
    // Rounding barriers: the two values the plain chain stores (masks are 0 at run time)
    let act = bitcast<f32>(bitcast<u32>(${n.value}) ^ params.mask_act);
    out[i] = quantize(bitcast<u32>(${o}) ^ params.mask_mul);
    i = i + stride;
  }
}
`},A_=(e,t)=>{R("gelu_mul_static_quantize params",{count:e});let n=new Uint32Array(264);return n[0]=e,n.set(Go(e,t),4),n};var sP=256,aP=8,E_=je({name:"geluMulStaticQuantize",heads:["gelu_tanh"],contract:"E",internals:"private",match:(e,t,n)=>{let o=e[t],r=e[t+1],s=e[t+2];if(o?.node.op!=="gelu_tanh"||r?.node.op!=="mul"||s?.node.op!==co)return;let a=[o,r,s];if(!we(a)||o.node.ins.length!==1||r.node.ins.length!==2||s.node.ins.length!==1)return;let i=o.outputs[0].name,c=r.node.ins[0]===i?"gelu-other":r.node.ins[1]===i?"other-gelu":void 0;if(c===void 0||s.node.ins[0]!==r.outputs[0].name)return;let u=c==="gelu-other"?1:0,l=o.node.ins[0],d=r.node.ins[u];if(d===l)return;let p=o.inputShapes[0],f=j(p.slice(0,-1));if(!(p[p.length-1]!==sP||f<1||f>aP)&&!(!O(o.outputs[0].shape,p)||r.inputShapes.some(h=>!O(h,p))||!O(r.outputs[0].shape,p)||!O(s.outputs[0].shape,p))&&!n.packedValues.has(s.outputs[0].name))return{window:a,chain:a,gate:l,other:d,order:c,outputName:s.outputs[0].name,outputShape:s.outputs[0].shape,count:j(p),scale:zn(s.node.attrs,"gelu_tanh mul static_quantize fusion")}},build:e=>({binds:[e.gate,e.other],outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:x_(e.order),wgsl:()=>S_(e.order),params:A_(e.count,e.scale),workgroups:{kind:"gridStride",items:e.count,size:Gc}}]})});var iP=e=>{if(e.packedX!==void 0&&e.integer!==void 0){let t=e.integer;return{key:gd(t,!0),wgsl:()=>bd(t,!0),params:$d(t,e.m,e.n,e.k,e.packedX,e.scale)}}return e.packedX!==void 0?{key:$0(e.storage,e.group,e.lanes),wgsl:()=>b0(e.storage,e.group,e.lanes),params:y0(e.storage,e.m,e.n,e.k,e.packedX,e.scale,e.group)}:{key:Vh(e.storage,e.group,e.lanes),wgsl:()=>h0(e.storage,e.group,e.lanes),params:Hh(e.storage,e.m,e.n,e.k,e.scale,e.group)}},T_=je({name:"linearStaticQuantize",heads:["linear"],contract:"E",internals:"private",match:(e,t,n)=>{if(n.linearGemvReduce!=="parallel"||n.linearCompute!=="f32")return;let o=e[t],r=e[t+1];if(o?.node.op!=="linear"||r?.node.op!=="static_quantize")return;let s=[o,r];if(!we(s)||o.node.ins.length!==3||new Set(o.node.ins).size!==3||r.node.ins[0]!==o.outputs[0].name||!O(o.outputs[0].shape,r.outputs[0].shape))return;let a=n.weightLayouts?.get(o.node.ins[1]);if(a===void 0||a.storage!=="i2"&&a.storage!=="i4"&&a.storage!=="i8"||vd(n.linearGemvPlanes,o,a.storage)!==void 0)return;let i=j(o.inputShapes[0].slice(0,-1)),[c,u]=o.inputShapes[1],l=a.storage==="i4"?a.groupSize:void 0,d=Es(n.linearGemv,a.storage,i,c,u,l);if(d===void 0)return;let p=n.packedValues.get(o.node.ins[0]),f=p===void 0?void 0:kd(n.integerGemv,o,a.storage,l),h=[f===void 0?G(c,128/d,n.limits.maxComputeWorkgroupsPerDimension,"linear static_quantize N"):G(wd(c,f),1,n.limits.maxComputeWorkgroupsPerDimension,"linear gemv integer static_quantize N"),G(i,1,n.limits.maxComputeWorkgroupsPerDimension,"linear static_quantize M"),1];return{window:s,chain:s,binds:o.node.ins,shape:r.outputs[0].shape,outputName:r.outputs[0].name,storage:a.storage,group:l,lanes:d,m:i,n:c,k:u,scale:zn(r.node.attrs,"linear static_quantize fusion"),packedX:p,integer:f,workgroups:h}},build:e=>({binds:e.binds,outputName:e.outputName,outputShape:e.shape,temps:[],dispatches:[{...iP(e),operands:[{kind:"bind",index:0},{kind:"bind",index:1},{kind:"bind",index:2},{kind:"output"},{kind:"weightScale",index:1}],workgroups:{kind:"tiled",counts:e.workgroups}}]})});var Ge=256,cP=`rms_norm:v1:f32:lastdim:wg${Ge}`,Dd=e=>`    // sum of squares (1 pass)
    var acc = 0.0;
    var i = lid;
    while (i < dim) {
      let v = x[base + i];
      acc = acc + v * v;
      i = i + ${e}u;
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride = ${e/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = scratch[lid] + scratch[lid + stride];
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let inv = inverseSqrt(scratch[0u] * scale + params.eps);
    // make every read of scratch[0] finish before the next row overwrites scratch[lid]
    workgroupBarrier();
`,Dc=(e,t={},n)=>{let o=`${t.x??`x[base + ${e}]`} * inv`,r=t.weight??`weight[${e}]`;return n===void 0?`${o} * ${r}`:`bitcast<f32>(bitcast<u32>(${o}) ^ ${n}) * ${r}`},R_=e=>`// karume rms_norm (last dim, weight only, f32, sum of squares in 1 pass)
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(3) var<storage, read_write> out: array<f32>;

var<workgroup> scratch: array<f32, ${e}>;

@compute @workgroup_size(${e})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;

${Dd(e)}
    var o = lid;
    while (o < dim) {
      out[base + o] = ${Dc("o")};
      o = o + ${e}u;
    }
    row = row + nwg.x;
  }
}
`,uP=R_(Ge),O_="rms_norm:v1:f32:lastdim:wg128",P_=R_(128),N_=4096,lg=e=>Number.isSafeInteger(e)&&e>=Ge&&e<=N_&&e%Ge===0?e/Ge:void 0,I_=(e,t)=>{let n=Dc("o",{x:"xv[t]",weight:"wv[t]"},"params.rounding_mask"),o=t===void 0?`out[base + o] = ${n};`:t==="norm-residual"?`out[base + o] = bitcast<f32>(bitcast<u32>(${n}) ^ params.rounding_mask) + rv[t];`:`out[base + o] = rv[t] + bitcast<f32>(bitcast<u32>(${n}) ^ params.rounding_mask);`,r=a=>`for (var t = 0u; t < ${e}u; t = t + 1u) { ${a} }`,s=`t * ${Ge}u`;return`// karume rms_norm (last dim, weight only, f32, sum of squares in 1 pass; weight, x${t===void 0?"":", residual"} prefetched, ${e} elements per thread)
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,
  rounding_mask: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(${t===void 0?3:4}) var<storage, read_write> out: array<f32>;

var<workgroup> scratch: array<f32, ${Ge}>;

${t===void 0?"":`@group(0) @binding(3) var<storage, read> residual: array<f32>;
`}@compute @workgroup_size(${Ge})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  var wv: array<f32, ${e}>;
  ${r(`wv[t] = weight[lid + ${s}];`)}
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;
    var xv: array<f32, ${e}>;
    ${r(`xv[t] = x[base + lid + ${s}];`)}${t===void 0?"":`
    var rv: array<f32, ${e}>;
    ${r(`rv[t] = residual[base + lid + ${s}];`)}`}

${Dd(Ge)}
    for (var t = 0u; t < ${e}u; t = t + 1u) {
      let o = lid + ${s};
      ${o}
    }
    row = row + nwg.x;
  }
}
`},M_=(e,t)=>{let n=lg(e);if(n===void 0)throw new y(`${t}: no prefetch form for a row of ${e} elements (a multiple of ${Ge} up to ${N_})`);return n},dg=e=>{let t=lg(e);return t===void 0?cP:`rms_norm:v3:f32:lastdim:wg${Ge}:trip${t}`},B_=e=>{let t=lg(e);return t===void 0?uP:I_(t)},Wd=(e,t)=>e>0&&e<=128?"workgroup128":t==="subgroup32"?"subgroup32":"workgroup256",C_=(e,t)=>(j_(e),I_(M_(t,"rms_norm_add"),e)),L_=(e,t)=>(j_(e),M_(t,"rms_norm_add"),`rms_norm_add:v3:${dg(t)}:${e}:xor-round`),j_=e=>{if(e!=="norm-residual"&&e!=="residual-norm")throw new y(`rms_norm_add: unsupported addition order '${String(e)}'`)},zd=(e,t,n)=>{if(R("rms_norm params",{rows:e,dim:t}),Ee("rms_norm params",{dim:t},Ge),t<1)throw new y(`rms_norm params: dim must be a positive integer (${t})`);let o=jr(n);if(o!==void 0)throw new y(`rms_norm params: eps must be a finite positive f32 value that rounds to a normal number (at least 2^-126) (${n}, ${o})`);let r=new Uint32Array(4);return r[0]=e,r[1]=t,new Float32Array(r.buffer)[2]=n,r};var qd=e=>(G_(e),e===void 0?"rms_norm:v1:f32:lastdim:wg256:subgroup32":`rms_norm_add:v1:f32:lastdim:wg256:subgroup32:${e}:xor-round`),G_=e=>{if(e!==void 0&&e!=="norm-residual"&&e!=="residual-norm")throw new y(`rms_norm subgroup32: unsupported addition order '${String(e)}'`)},Ud=e=>{G_(e);let t="bitcast<f32>(bitcast<u32>(x[base + o] * inv * weight[o]) ^ params.rounding_mask)",n=e===void 0?"x[base + o] * inv * weight[o]":e==="norm-residual"?`${t} + residual[base + o]`:`residual[base + o] + ${t}`;return`enable subgroups, subgroup_size_control;
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,${e===void 0?"":`
  rounding_mask: u32,`}
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(${e===void 0?3:4}) var<storage, read_write> out: array<f32>;
${e===void 0?"":"@group(0) @binding(3) var<storage, read> residual: array<f32>;"}
var<workgroup> scratch: array<f32, 8>;
@compute @workgroup_size(256) @subgroup_size(32)
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
  @builtin(subgroup_invocation_id) sub: u32,
  @builtin(subgroup_id) sg: u32,
  @builtin(num_subgroups) numsg: u32,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;
    var acc = 0.0;
    var i = lid;
    while (i < dim) {
      let v = x[base + i];
      acc = acc + v * v;
      i = i + 256u;
    }
    let subtotal = subgroupAdd(acc);
    if (subgroupElect()) { scratch[sg] = subtotal; }
    workgroupBarrier();
    // Do not assume a mapping between local_invocation_id and the position within a subgroup.
    // Every subgroup reads the 8 partial sums in the same order and hands the total to all lanes.
    var across = 0.0;
    if (sub < numsg) { across = scratch[sub]; }
    let sum = subgroupAdd(across);
    let inv = inverseSqrt(sum * scale + params.eps);
    // Finish reading before the next grid-stride row overwrites the shared partial sums.
    workgroupBarrier();
    var o = lid;
    while (o < dim) {
      out[base + o] = ${n};
      o = o + 256u;
    }
    row = row + nwg.x;
  }
}
`};var D_=je({name:"rmsNormAdd",heads:["rms_norm"],contract:"E",internals:"private",match:(e,t,n)=>{let o=e[t],r=e[t+1];if(o?.node.op!=="rms_norm"||r?.node.op!=="add")return;let s=[o,r],a=o.outputs[0].shape;if(!we(s)||a.some(u=>u<1)||![256,1536,2560,2816,3840].includes(a[a.length-1]))return;let i=r.node.ins.indexOf(o.outputs[0].name);if(i<0||!O(a,o.inputShapes[0])||r.inputShapes.some(u=>!O(u,a))||!O(a,r.outputs[0].shape))return;let c=[...o.node.ins,r.node.ins[1-i]];if(new Set(c).size===3)return{window:s,chain:s,binds:c,shape:a,outputName:r.outputs[0].name,eps:Fo(o.node.attrs,"rms_norm fusion"),order:i===0?"norm-residual":"residual-norm",subgroup:n.rmsNormReduce==="subgroup32"}},build:e=>({binds:e.binds,outputName:e.outputName,outputShape:e.shape,temps:[],dispatches:[{key:e.subgroup?qd(e.order):L_(e.order,e.shape[e.shape.length-1]),wgsl:()=>e.subgroup?Ud(e.order):C_(e.order,e.shape[e.shape.length-1]),params:zd(j(e.shape.slice(0,-1)),e.shape[e.shape.length-1],e.eps),workgroups:{kind:"gridStride",items:j(e.shape.slice(0,-1)),size:1}}]})});var nr=256,W_=`rope:v1:half:f32:wg${nr}`,z_=`rope:v1:half:bshd:f32:wg${nr}`,q_=`rope:v1:pair:bshd:f32:wg${nr}`,lP={half:["x","cos_table","sin_table"],pair:["x","pairs","cos_table","sin_table"]},pg=e=>`      var rotated_bits: u32;
      if ((i & 1u) == 0u) {
        rotated_bits = bitcast<u32>(${e("+ 1u")}) ^ 0x80000000u;
      } else {
        rotated_bits = bitcast<u32>(${e("- 1u")});
      }`,fg=e=>`      let table_index = token * params.head_dim + d;
      let direct_bits = bitcast<u32>(${e} * cos_table[table_index]);
      let cross_bits = bitcast<u32>(bitcast<f32>(rotated_bits) * sin_table[table_index]);
      products[lid] = vec2<u32>(direct_bits, cross_bits);`,hg="bitcast<f32>(pair.x) + bitcast<f32>(pair.y)",dP={half:`      let row_base = i - d;
      var rotated_bits: u32;
      if (d < params.half_dim) {
        rotated_bits = bitcast<u32>(x[row_base + d + params.half_dim]) ^ 0x80000000u;
      } else {
        rotated_bits = bitcast<u32>(x[row_base + d - params.half_dim]);
      }`,pair:pg(e=>`pairs[i ${e}]`)},U_=(e,t="half")=>{if(t==="pair"&&e!=="bshd")throw new y(`rope codegen: the pair rotation exists only for bshd (${e})`);let n=lP[t],o=[...n.map((r,s)=>`@group(0) @binding(${s+1}) var<storage, read> ${r}: array<f32>;`),`@group(0) @binding(${n.length+1}) var<storage, read_write> out: array<f32>;`].join(`
`);return`// karume RoPE (${t==="half"?"half split":"pair rotation"}, f32, full-write)
struct Params {
  n: u32,
  ${e==="bhsd"?"sequence":"heads"}: u32,
  head_dim: u32,
  half_dim: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
${o}
var<workgroup> products: array<vec2<u32>, ${nr}>;

@compute @workgroup_size(${nr})
fn main(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${nr}u;
  var base = wid.x * ${nr}u;
  while (base < params.n) {
    let i = base + lid;
    if (i < params.n) {
      let d = i % params.head_dim;
      let row = i / params.head_dim;
      let token = ${e==="bhsd"?"row % params.sequence":"row / params.heads"};
${dP[t]}
${fg("x[i]")}
    } else {
      products[lid] = vec2<u32>(0u);
    }
    workgroupBarrier();
    if (i < params.n) {
      let pair = products[lid];
      out[i] = ${hg};
    }
    workgroupBarrier();
    base = base + stride;
  }
}
`},F_=(e,t,n,o="bhsd")=>{let r=o==="bhsd"?"sequence":"heads";if(R("rope params",{n:e,[r]:t,headDim:n}),t===0)throw new y(`rope params: ${r} must be at least 1`);if(n===0||n%2!==0)throw new y(`rope params: headDim must be a positive even number (${n})`);let s=t*n;if(R("rope params",{[`${r} \xD7 headDim`]:s}),e%s!==0)throw new y(`rope params: n ${e} is not a whole number of rows of ${r} ${t} \xD7 headDim ${n}`);return new Uint32Array([e,t,n,n/2])};var K_=`rms_norm_rope:v1:pair:bshd:f32:wg${Ge}`,V_=`// karume rms_norm \u2192 RoPE (pair rotation, token-major, f32, full-write) \u2014 the normalised row is never stored
struct Params {
  rows: u32,
  dim: u32,
  eps: f32,
  head_dim: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> weight: array<f32>;
@group(0) @binding(3) var<storage, read> cos_table: array<f32>;
@group(0) @binding(4) var<storage, read> sin_table: array<f32>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;

var<workgroup> scratch: array<f32, ${Ge}>;
var<workgroup> products: array<vec2<u32>, ${Ge}>;

@compute @workgroup_size(${Ge})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let scale = 1.0 / f32(dim);
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;

${Dd(Ge)}
    // RoPE on the normalised row, ${Ge} elements per chunk (a workgroup-uniform loop: the
    // barriers below need every invocation). Every element of this row belongs to token \`row\`.
    let token = row;
    var chunk = 0u;
    while (chunk < dim) {
      let o = chunk + lid;
      let i = base + o;
      if (o < dim) {
        let d = o % params.head_dim;
${pg(e=>`(${Dc(`o ${e}`)})`)}
${fg(`(${Dc("o")})`)}
      } else {
        products[lid] = vec2<u32>(0u);
      }
      workgroupBarrier();
      if (o < dim) {
        let pair = products[lid];
        out[i] = ${hg};
      }
      workgroupBarrier();
      chunk = chunk + ${Ge}u;
    }
    row = row + nwg.x;
  }
}
`,H_=(e,t,n,o)=>{if(R("rms_norm_rope params",{rows:e,dim:t,head_dim:o,size:e*t}),Ee("rms_norm_rope params",{dim:t},Ge),o<2||o%2!==0||t%o!==0)throw new y(`rms_norm_rope params: head_dim (${o}) must be even and divide dim (${t})`);if(!Number.isFinite(n))throw new y(`rms_norm_rope params: eps must be finite (${n})`);let r=new Uint32Array(4);return r[0]=e,r[1]=t,new Float32Array(r.buffer,8,1)[0]=n,r[3]=o,r};var mg=(e,t,n)=>{let o=e[t],r=e[t+1],s=e[t+2],a=e[t+3],i=e[t+4],c=e[t+5],u=e[t+6],l=e[t+7];if(o?.node.op!=="slice"||r?.node.op!=="neg"||s?.node.op!=="slice"||a?.node.op!=="cat"||i?.node.op!=="reshape"||c?.node.op!=="mul"||u?.node.op!=="mul"||l?.node.op!=="add")return;let d=[o,r,s,a,i,c,u,l];if(!we(d))return;let p=o.node.ins[0],f=c.node.ins[0];if(s.node.ins[0]!==p||r.node.ins[0]!==o.outputs[0].name||a.node.ins[0]!==r.outputs[0].name||a.node.ins[1]!==s.outputs[0].name||i.node.ins[0]!==a.outputs[0].name||u.node.ins[0]!==i.outputs[0].name||l.node.ins[0]!==c.outputs[0].name||l.node.ins[1]!==u.outputs[0].name)return;let h=c.inputShapes[0];if(h.length!==4||h[0]!==1)return;let[,m,w,g]=h;if(m<1||w<1||g<2||g%2!==0)return;let $=w*g/2,v=[1,m,$,2],k=[1,m,$,1],_=[1,m,1,g];if(!O(o.inputShapes[0],v)||!O(o.outputs[0].shape,k)||!O(r.outputs[0].shape,k)||!O(s.outputs[0].shape,k)||!O(a.outputs[0].shape,v)||!O(i.outputs[0].shape,h)||!O(c.inputShapes[1],_)||!O(u.inputShapes[1],_)||!O(c.outputs[0].shape,h)||!O(u.outputs[0].shape,h)||!O(l.outputs[0].shape,h))return;let x=Rn(o.node.attrs,"RoPE pair odd slice"),A=Rn(s.node.attrs,"RoPE pair even slice");if(x.dim!==3||x.start!==1||x.end!==2||A.dim!==3||A.start!==0||A.end!==1||fo(a.node.attrs,"RoPE pair cat")!==3||!tr(d,n))return;let S=[f,p,c.node.ins[1],u.node.ins[1]];if(new Set(S).size===S.length)return{window:e.slice(t,t+d.length),chain:d,binds:S,outputName:l.outputs[0].name,outputShape:l.outputs[0].shape,tableAxisSize:w,headDim:g,layout:"bshd",rotation:"pair"}},X_=je({name:"rope",heads:["mul","slice"],contract:"E",internals:"private",match:(e,t,n)=>{let o=e[t],r=o?.node.op==="mul";if(!r&&o?.node.op!=="slice")return;if(!r&&e[t+1]?.node.op==="neg")return mg(e,t,n);let s=t+(r?1:0),a=e[s],i=e[s+1],c=e[s+2],u=e[s+3];if(a?.node.op!=="slice"||i?.node.op!=="slice"||c?.node.op!=="neg"||u?.node.op!=="cat")return;s+=4,e[s]?.node.op===Lr&&(s+=1);let l=r?o:e[s];r||(s+=1);let d=e[s],p=e[s+1];if(l?.node.op!=="mul"||d?.node.op!=="mul"||p?.node.op!=="add")return;let f=s+2,h=r?[l,a,i,c,u,d,p]:[a,i,c,u,l,d,p];if(!we(h))return;let m=a.node.ins[0];if(i.node.ins[0]!==m||c.node.ins[0]!==i.outputs[0].name||u.node.ins[0]!==c.outputs[0].name||u.node.ins[1]!==a.outputs[0].name||l.node.ins[0]!==m||d.node.ins[0]!==u.outputs[0].name||p.node.ins[0]!==l.outputs[0].name||p.node.ins[1]!==d.outputs[0].name)return;let w=a.inputShapes[0];if(w.length!==4||w[0]!==1)return;let[,g,$,v]=w;if(g<1||$<1||v<2||v%2!==0)return;let k=M=>O(l.inputShapes[1],M)&&O(d.inputShapes[1],M),_=k([1,1,$,v])?"bhsd":k([1,g,1,v])?"bshd":void 0;if(_===void 0)return;let x=$,A=v/2,S=Rn(a.node.attrs,"RoPE first slice"),T=Rn(i.node.attrs,"RoPE second slice");if(S.dim!==3||S.start!==0||S.end!==A||T.dim!==3||T.start!==A||T.end!==v||fo(u.node.attrs,"RoPE cat")!==3)return;let N=[1,g,$,A],L=[1,g,$,v];if(!(!O(a.outputs[0].shape,N)||!O(i.outputs[0].shape,N)||!O(c.outputs[0].shape,N)||!O(u.outputs[0].shape,L)||!O(l.outputs[0].shape,L)||!O(d.outputs[0].shape,L)||!O(p.outputs[0].shape,L)))return{window:e.slice(t,f),chain:h,binds:[m,l.node.ins[1],d.node.ins[1]],outputName:p.outputs[0].name,outputShape:p.outputs[0].shape,tableAxisSize:x,headDim:v,layout:_,rotation:"half"}},build:e=>{let t=j(e.outputShape);return{binds:e.binds,outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:e.rotation==="pair"?q_:e.layout==="bhsd"?W_:z_,wgsl:()=>U_(e.layout,e.rotation),params:F_(t,e.tableAxisSize,e.headDim,e.layout),workgroups:{kind:"gridStride",items:t,size:nr}}]}}});var pP=new Set([Uo,io]),Y_=(e,t,n)=>{for(let o=t;o<e.length;o+=1){let r=e[o];if(r.node.ins.includes(n))return o;if(!pP.has(r.node.op))return}},Q_=je({name:"rmsNormRope",heads:[Uo],contract:"E",internals:"stayInChain",match:(e,t,n)=>{let o=e[t];if(o?.node.op!==Uo)return;let r=Y_(e,t+1,o.outputs[0].name),s=r===void 0?void 0:e[r];if(r===void 0||s?.node.op!==io)return;let a=Y_(e,r+1,s.outputs[0].name),i=a===void 0?void 0:e[a];if(a===void 0||i?.node.op!==io)return;let c=mg(e,a+1,n);if(c===void 0)return;let[u,l,d,p]=c.binds;if(u!==s.outputs[0].name||l!==i.outputs[0].name)return;let[,f,h,m]=c.outputShape,w=h*m,g=[1,f,w];if(!O(o.inputShapes[0],g)||!O(o.outputs[0].shape,g)||!O(s.outputs[0].shape,c.outputShape)||Wd(w,n.rmsNormReduce)!=="workgroup256")return;let $=[o,s,i,...c.chain];if(!we([o,s,i]))return;let v=[o.node.ins[0],o.node.ins[1],d,p];if(new Set(v).size!==v.length)return;let k=a+1+c.window.length;return{window:e.slice(t,k),chain:$,others:"deferred",binds:v,outputName:c.outputName,outputShape:c.outputShape,rows:f,dim:w,eps:Fo(o.node.attrs,"rms_norm \u2192 RoPE fusion"),headDim:m}},build:e=>({binds:e.binds,outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:K_,wgsl:()=>V_,params:H_(e.rows,e.dim,e.eps,e.headDim),workgroups:{kind:"gridStride",items:e.rows,size:1}}]})});var Wc=(e,t,n,o)=>`bmm:v2:f32:${Lo(e,t,o,An("bmm",e))}${n===void 0?"":`:rw${n}`}`,zc=(e,t,n,o)=>ft({op:"bmm",v4:e,rows:t,rowWindow:n,geometry:o}),Z_=(e,t,n,o,r)=>{R(e,{batch:t}),R(e,{"A elements (batch * rows * k)":t*n.a*r,"B elements (batch * k * n)":t*r*o,"C elements (batch * rows * n)":t*n.c*o})},qc=(e,t,n,o)=>{let r=Pe("bmm",e,t,n);return Z_("bmm params",o,{a:e,c:e},t,n),r},gg=(e,t,n,o,r,s,a)=>{Rr("bmm row window params",e,{offset:o,rowsFull:r});let i=Pe("bmm",e,t,n);Z_("bmm row window params",a,s==="a"?{a:r,c:e}:{a:e,c:r},t,n);let c=new Uint32Array(8);return c.set(i.subarray(0,3)),c[3]=o,c[4]=r,c};var wo=256,J_=`softmax:v2:f32:lastdim:safe:wg${wo}`,Fd=`safe_softmax:v2:f32:lastdim:safe:emptyrow0:wg${wo}`,fP="3.402823466e38",Kd=4286578688,ey=e=>`// karume ${e?"safe_softmax":"softmax"} (last dim, f32, safe-softmax: exp(x - amax)${e?", rows whose max is -inf are all 0":""})
struct Params {
  rows: u32,
  dim: u32,
${e?`  neg_inf: u32,
`:""}}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> out: array<f32>;

${Oe}

${Nt}

var<workgroup> scratch: array<f32, ${wo}>;

@compute @workgroup_size(${wo})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
${e?`  let neg_inf = bitcast<f32>(params.neg_inf);
`:""}  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;

    // \u2460 row maximum (the subtrahend of safe-softmax${e?" \u2014 identity is -inf":""})
    var hi = ${e?"neg_inf":`-${fP}`};
    var i = lid;
    while (i < dim) {
      hi = nan_max(hi, x[base + i]);
      i = i + ${wo}u;
    }
    scratch[lid] = hi;
    workgroupBarrier();
    var stride = ${wo/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
${e?`    let row_max = scratch[0u];
    // a row of all -inf (the row torch's guard returns 0 for) \u2014 the subtrahend becomes 0 so no
    // NaN is made
    let empty = row_max == neg_inf;
    let amax = select(row_max, 0.0, empty);
`:`    let amax = scratch[0u];
`}    // make every read of scratch finish before \u2461 overwrites it
    workgroupBarrier();

    // \u2461 \u03A3 exp(x - amax) (the largest element yields exp(0) = 1, so the denominator is always \u2265 1)
    var acc = 0.0;
    var j = lid;
    while (j < dim) {
      acc = acc + exp(x[base + j] - amax);
      j = j + ${wo}u;
    }
    scratch[lid] = acc;
    workgroupBarrier();
    var stride2 = ${wo/2}u;
    while (stride2 > 0u) {
      if (lid < stride2) {
        scratch[lid] = scratch[lid] + scratch[lid + stride2];
      }
      workgroupBarrier();
      stride2 = stride2 / 2u;
    }
    let inv = 1.0 / scratch[0u];
    // make every read of scratch[0] finish before the next row overwrites scratch[lid]
    workgroupBarrier();

    // \u2462 write-out (exp takes the same argument as in \u2461 \u2014 it returns the same value, so it is
    // deterministic)
    var o = lid;
    while (o < dim) {
      out[base + o] = ${e?"select(exp(x[base + o] - amax) * inv, 0.0, empty)":"exp(x[base + o] - amax) * inv"};
      o = o + ${wo}u;
    }
    row = row + nwg.x;
  }
}
`,ty=ey(!1),Vd=ey(!0),Hd=(e,t,n=!1)=>{if(R("softmax params",{rows:e,dim:t}),Ee("softmax params",{dim:t},wo),t<1)throw new y(`softmax params: dim must be a positive integer (${t})`);let o=new Uint32Array(4);return o[0]=e,o[1]=t,n&&(o[2]=Kd),o};var Hn=(e,t)=>t!==void 0&&t<e?{bytes:t,source:"attentionRowBlockMaxBytes"}:{bytes:e,source:"maxStorageBufferBindingSize"},qa=(e,t,n,o)=>{let r=typeof n=="number"?Hn(n,void 0):n,s=r.source==="attentionRowBlockMaxBytes",a=`row-block split (rows ${e} \xD7 ${t}B / limit ${r.bytes}B${s?" \u2014 budget attentionRowBlockMaxBytes":""})`;for(let[p,f]of[["row count",e],["bytes per row",t]])if(!Number.isSafeInteger(f)||f<1)throw new b(`${a}: ${p} must be a positive integer (${f})`);if(t>r.bytes)throw new b(s?`${a}: the temporary for one query row, ${t}B, already exceeds the budget attentionRowBlockMaxBytes (row blocks cannot split it \u2014 set the budget to at least one row)`:`${a}: the temporary for one query row, ${t}B, already exceeds the storage binding limit (a shape row blocks cannot split)`);let i=o??Math.ceil(e/Math.floor(r.bytes/t));if(!Number.isSafeInteger(i)||i<1||i>e)throw new b(`${a}: the block count ${i} must be an integer from 1 to ${e}`);let c=Math.floor(e/i),u=e%i,l=c+(u>0?1:0);if(l*t>r.bytes)throw new b(`${a}: with ${i} blocks, one block of ${l*t}B does not fit ${s?"the budget attentionRowBlockMaxBytes":"the limit"}`);let d=[];for(let p=0,f=0;p<i;p+=1){let h=c+(p<u?1:0);d.push({offset:f,rows:h}),f+=h}return d},ny=je({name:"rowBlockAttention",heads:["bmm"],contract:"E",internals:"private",match:(e,t,n)=>{let o=e[t];if(o?.node.op!=="bmm")return;let r=e[t+1],s=e[t+2],a=e[t+3],i=e[t+4],c=e[t+5],u=e[t+6],l=e[t+7],d=e[t+8];if(r?.node.op!=="reshape"||s?.node.op!=="add"||a?.node.op!==Ts||i?.node.op!=="expand"||c?.node.op!=="reshape"||u?.node.op!=="expand"||l?.node.op!=="reshape"||d?.node.op!=="bmm")return;let p=[o,r,s,a,i,c,u,l,d];if(!we(p)||r.node.ins[0]!==o.outputs[0].name||s.node.ins[0]!==r.outputs[0].name||a.node.ins[0]!==s.outputs[0].name||i.node.ins[0]!==a.outputs[0].name||c.node.ins[0]!==i.outputs[0].name||l.node.ins[0]!==u.outputs[0].name||d.node.ins[0]!==c.outputs[0].name||d.node.ins[1]!==l.outputs[0].name)return;let[f,h]=o.inputShapes;if(f.length!==3||h.length!==3)return;let[m,w,g]=f,$=h[2];if(m<1||w<1||g<1||$<1)return;let v=[m,w,$],k=[1,m,w,$];if(!O(h,[m,g,$])||!O(o.outputs[0].shape,v)||!O(r.outputs[0].shape,k)||!O(s.inputShapes[1],[1,1,1,$])||!O(s.outputs[0].shape,k)||!O(a.outputs[0].shape,k)||!O(i.inputShapes[0],k)||!O(i.outputs[0].shape,k)||!O(c.outputs[0].shape,v)||!O(u.inputShapes[0],[1,m,$,g])||!O(u.outputs[0].shape,[1,m,$,g])||!O(l.outputs[0].shape,[m,$,g])||!O(d.outputs[0].shape,[m,w,g])||cc(a.node.attrs??{},"row-block attention safe_softmax")!==3||!tr(p,n))return;let _=[o.node.ins[0],o.node.ins[1],s.node.ins[1],u.node.ins[0]];if(new Set(_).size!==_.length)return;let x=qa(w,m*$*4,Hn(n.limits.maxStorageBufferBindingSize,n.attentionRowBlockMaxBytes),n.rowBlockSplit);return{window:p,chain:p,binds:_,outputName:d.outputs[0].name,outputShape:d.outputs[0].shape,heads:m,queries:w,keys:$,headDim:g,blocks:x,limits:n.limits}},build:e=>{let{heads:t,queries:n,keys:o,headDim:r,blocks:s,limits:a}=e,i=s.length>1,c=a.maxComputeWorkgroupsPerDimension,u=[],l=[];for(let d of s){let p=l.length,f=d.rows,h=t*f*o*4,m=u.length;u.push({byteLength:h,allocBefore:p,releaseAfter:p+1});let w=u.length;u.push({byteLength:h,allocBefore:p+1,releaseAfter:p+2});let g=u.length;u.push({byteLength:h,allocBefore:p+2,releaseAfter:p+3});let $=un(r,o),v=jn(f),k=`row-block bmm(QK) [${t},${f},${r}] \xD7 [${t},${r},${o}]`;l.push({key:Wc($,f,i?"a":void 0),wgsl:()=>zc($,f,i?"a":void 0),params:i?gg(f,o,r,d.offset,n,"a",t):qc(f,o,r,t),operands:[{kind:"bind",index:0},{kind:"bind",index:1},{kind:"temp",id:m}],workgroups:{kind:"tiled",counts:[G(o,re(v),c,k),G(f,J(v),c,k),G(t,1,c,k)]}});let _=[1,t,f,o],x={op:"add",rank:4,dtype:"f32"};l.push({key:ld(x),wgsl:()=>dd(x),params:pd(x,_,[_,[1,1,1,o]]),paramsStorage:!0,operands:[{kind:"temp",id:m},{kind:"bind",index:2},{kind:"temp",id:w}],workgroups:{kind:"gridStride",items:j(_),size:Gs}}),l.push({key:Fd,wgsl:()=>Vd,params:Hd(t*f,o,!0),operands:[{kind:"temp",id:w},{kind:"temp",id:g}],workgroups:{kind:"gridStride",items:t*f,size:1}});let A=un(o,r),S=jn(f),T=`row-block bmm(PV) [${t},${f},${o}] \xD7 [${t},${o},${r}]`;l.push({key:Wc(A,f,i?"c":void 0),wgsl:()=>zc(A,f,i?"c":void 0),params:i?gg(f,r,o,d.offset,n,"c",t):qc(f,r,o,t),operands:[{kind:"temp",id:g},{kind:"bind",index:3},{kind:"output"}],workgroups:{kind:"tiled",counts:[G(r,re(S),c,T),G(f,J(S),c,T),G(t,1,c,T)]}})}return{binds:e.binds,outputName:e.outputName,outputShape:e.outputShape,temps:u,dispatches:l}}});var Yr=256,oy=e=>{if(e==="x-sigmoid"||e==="sigmoid-x")return e;throw new y(`silu codegen: invalid input order of mul (${e})`)},ry=e=>`silu:v1:${oy(e)}:f32:wg${Yr}`,sy=e=>{let t=oy(e);return`// karume SiLU (${t}, f32, staged sigmoid, full-write)
struct Params {
  n: u32,
  reserved0: u32,
  reserved1: u32,
  reserved2: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> out: array<f32>;
var<workgroup> sigmoid_bits: array<u32, ${Yr}>;

${gs}

@compute @workgroup_size(${Yr})
fn main(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let blocks = params.n / ${Yr}u +
    select(0u, 1u, params.n % ${Yr}u != 0u);
  var block = wid.x;
  while (block < blocks) {
    let i = block * ${Yr}u + lid;
    if (i < params.n) {
      let x_for_sigmoid = x[i];
      sigmoid_bits[lid] = bitcast<u32>(sigmoid_stable(x_for_sigmoid));
    }
    workgroupBarrier();
    if (i < params.n) {
      let x_for_mul = x[i];
      let sigmoid_after_store = bitcast<f32>(sigmoid_bits[lid]);
      out[i] = ${t==="x-sigmoid"?"x_for_mul * sigmoid_after_store":"sigmoid_after_store * x_for_mul"};
    }
    workgroupBarrier();
    block = block + nwg.x;
  }
}
`},ay=e=>(R("silu params",{n:e}),new Uint32Array([e,0,0,0]));var iy=je({name:"silu",heads:["sigmoid"],contract:"E",internals:"private",match:(e,t)=>{let n=e[t];if(n?.node.op!=="sigmoid")return;let o=e[t+1];if(o?.node.op!=="mul")return;let r=[n,o];if(!we(r))return;let s=n.node.ins[0],a=n.outputs[0].name,i;if(o.node.ins[0]===s&&o.node.ins[1]===a)i="x-sigmoid";else if(o.node.ins[0]===a&&o.node.ins[1]===s)i="sigmoid-x";else return;let c=n.inputShapes[0];if(!(c.length<1||c.some(u=>u<1))&&!(!O(n.outputs[0].shape,c)||o.inputShapes.some(u=>!O(u,c))||!O(o.outputs[0].shape,c)))return{window:r,chain:r,xName:s,outputName:o.outputs[0].name,outputShape:o.outputs[0].shape,multiplyOrder:i}},build:e=>{let t=j(e.outputShape);return{binds:[e.xName],outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:ry(e.multiplyOrder),wgsl:()=>sy(e.multiplyOrder),params:ay(t),workgroups:{kind:"gridStride",items:t,size:Yr}}]}}});var Uc=256,cy=`upsample2x:v1:nchw:f32:wg${Uc}`,uy=`// karume upsample2x (NCHW nearest, f32 bits, full-write)
struct Params {
  n: u32,
  width: u32,
  out_width: u32,
  reserved: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<u32>;
@group(0) @binding(2) var<storage, read_write> out: array<u32>;

@compute @workgroup_size(${Uc})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${Uc}u;
  var i = gid.x;
  while (i < params.n) {
    let col = i % params.width;
    let row = i / params.width;
    let base = 2u * row * params.out_width + 2u * col;
    let value = x[i];
    out[base] = value;
    out[base + 1u] = value;
    out[base + params.out_width] = value;
    out[base + params.out_width + 1u] = value;
    i = i + stride;
  }
}
`,ly=(e,t)=>{if(R("upsample2x params",{n:e,width:t}),t===0)throw new y("upsample2x params: width must be at least 1");if(e%t!==0)throw new y(`upsample2x params: n ${e} is not a whole number of rows of width ${t}`);let n=t*2,o=e*4;return R("upsample2x params",{"2 * width":n,"4 * n":o}),new Uint32Array([e,t,n,0])};var dy=je({name:"upsample2x",heads:["reshape"],contract:"E",internals:"private",match:(e,t)=>{let n=e[t];if(n?.node.op!=="reshape")return;let o=e[t+1],r=e[t+2],s=e[t+3],a=e[t+4],i=e[t+5];if(o===void 0||r===void 0||s===void 0||a===void 0||i===void 0)return;let c=[n,o,r,s,a,i];if(o.node.op!=="expand"||r.node.op!=="reshape"||s.node.op!=="reshape"||a.node.op!=="expand"||i.node.op!=="reshape"||!we(c))return;let u=n.node.ins[0];if(o.node.ins[0]!==n.outputs[0].name||r.node.ins[0]!==o.outputs[0].name||s.node.ins[0]!==r.outputs[0].name||a.node.ins[0]!==s.outputs[0].name||i.node.ins[0]!==a.outputs[0].name)return;let l=n.inputShapes[0];if(l.length!==4||l.some(v=>v<1))return;let[d,p,f,h]=l,m=d*p,w=m*f,g=f*2,$=h*2;if([m,w,g,$].every(v=>Number.isSafeInteger(v))&&!(!O(n.outputs[0].shape,[w,h,1])||!O(o.outputs[0].shape,[w,h,2])||!O(r.outputs[0].shape,[m,f,$])||!O(s.outputs[0].shape,[m,f,1,$])||!O(a.outputs[0].shape,[m,f,2,$])||!O(i.outputs[0].shape,[d,p,g,$])))return{window:c,chain:c,inputName:u,inputShape:l,outputName:i.outputs[0].name,outputShape:i.outputs[0].shape,width:h}},build:e=>{let t=j(e.inputShape);return{binds:[e.inputName],outputName:e.outputName,outputShape:e.outputShape,temps:[],dispatches:[{key:cy,wgsl:()=>uy,params:ly(t,e.width),workgroups:{kind:"gridStride",items:t,size:Uc}}]}}});var mP=[T_,E_,D_,iy,dy,X_,Q_,$_,__,ny],py=mP,gP=e=>{let t=e.inputShapes[0];if(t.some(o=>o===0))return!1;let n=-1;for(let o of Gr(e.node.attrs,"permute alias"))if(t[o]!==1){if(o<=n)return!1;n=o}return!0},wP=(e,t)=>e.contract.kind==="reshape"||e.contract.kind==="permute"&&t.has(e.node.ins[0])&&gP(e)||e.contract.kind==="expand"&&O(e.inputShapes[0],e.outputs[0].shape),$P=e=>{let t=new Set,n=new Set;for(let o of e){let r=wP(o,t);if(r&&n.add(o),!r||t.has(o.node.ins[0]))for(let s of o.outputs)t.add(s.name)}return n},gy=new Map,bP=(e,t)=>{if(t.size===0)return{};if(e.node.op===co){let o=t.get(e.outputs[0].name);return o===void 0?{}:{packedActivations:{role:"write",scale:o}}}if(e.node.op!=="linear")return{};let n=t.get(e.node.ins[0]);return n===void 0?{}:{packedActivations:{role:"read",scale:n}}},kP=["gelu_tanh","gelu"],vP=(e,t,n)=>{let o=e[t],r=e[t+1];if(r===void 0||r.node.op!=="linear")return;let s=kP.find(d=>d===o.node.op);if(s===void 0)return;let a=[o,r];if(!Cd(a)||Ld(a)||!we([o])||!tr(a,n)||r.node.ins[0]!==o.outputs[0].name)return;let[i]=r.inputShapes,c=n.weightLayouts?.get(r.node.ins[1]),u=c?.storage??"f32",l=Ga({plan:r,weightStorage:u,groupSize:c?.storage==="i4"?c.groupSize:void 0,knobs:Pc(n),linearGemv:n.linearGemv,packed:void 0,prologue:{op:s}});if(!(!("choice"in l)||l.choice.id!=="i8a8")&&!(j(i.slice(0,-1))<1)){if(!O(o.inputShapes[0],i)||o.inputDtypes[0]!==r.inputDtypes[0])throw new b(`linear prologue: ${s} input [${o.inputShapes[0].join(",")}] (${o.inputDtypes[0]}) does not match the linear's input [${i.join(",")}] (${r.inputDtypes[0]})`);return{plan:{...r,node:{...r.node,ins:[o.node.ins[0],...r.node.ins.slice(1)]}},prologue:{op:s}}}},$g=[0,2,1,3],wg=["q","k","v"],fy=(e,t)=>e.node.op==="permute"&&e.contract.kind==="permute"&&e.inputShapes[0]?.length===$g.length&&O(Gr(e.node.attrs,"attention permute"),$g)&&we([e])&&!t.has(e),_P=(e,t)=>{let n={attentionCompute:t.attentionCompute??"f32",attentionScoreStorage:t.attentionScoreStorage??"f32"},[o,r]=e.inputShapes,s=t.attentionDevice;if(s===void 0){if(n.attentionCompute==="a8"&&n.attentionScoreStorage==="none")throw new b(`attention permute: attention [${o.join(",")}] \xD7 [${r.join(",")}]: attentionScoreStorage 'none' needs attentionDevice (whether the attention takes the online kernel, the one route that stores O token-major, depends on the device's subgroups and workgroup-storage limit)`);s=Bd}return Da(n,o[3],r[2],s).online!==void 0},yP=(e,t,n,o)=>{if(n.attentionCompute!=="a8")return;let r=t;for(;r-t<wg.length&&e[r]?.node.op==="permute";)r+=1;let s=e[r];if(s===void 0||s.contract.kind!=="attention"||Ld([s])||!Cd([s])||!we([s]))return;let a=new Map;for(let f of e.slice(t,r)){if(!fy(f,o)||!tr([f,s],n))return;let h=s.node.ins.indexOf(f.outputs[0].name);if(h<0||h>=wg.length)return;a.set(h,f)}let i=e[r+1],c=i!==void 0&&fy(i,o)&&i.node.ins[0]===s.outputs[0].name&&tr([s,i],n)&&_P(s,n)?i:void 0;if(a.size===0&&c===void 0)return;let u=f=>$g.map(h=>f[h]);for(let[f,h]of a)if(!O(u(h.inputShapes[0]),s.inputShapes[f]))throw new b(`attention permute: ${wg[f]} input [${h.inputShapes[0].join(",")}] is not the head swap of the operand [${s.inputShapes[f].join(",")}]`);if(c!==void 0&&!O(u(s.outputs[0].shape),c.outputs[0].shape))throw new b(`attention permute: output [${c.outputs[0].shape.join(",")}] is not the head swap of the attention's [${s.outputs[0].shape.join(",")}]`);let l={q:a.has(0),k:a.has(1),v:a.has(2),o:c!==void 0},d=(f,h,m)=>{let w=a.get(f);return w===void 0?h:m(w)},p=c===void 0?s.outputs:c.outputs;return{plan:{...s,node:{...s.node,ins:s.node.ins.map((f,h)=>d(h,f,m=>m.node.ins[0])),outs:p.map(f=>f.name)},inputShapes:s.inputShapes.map((f,h)=>d(h,f,m=>m.inputShapes[0])),inputDtypes:s.inputDtypes.map((f,h)=>d(h,f,m=>m.inputDtypes[0])),outputs:p},tokenMajor:l,advance:r-t+1+(c===void 0?0:1)}},bg={identityExpand:0,packedStaticQuantize:0,linearPrologue:0,attentionPermute:0},xP=(e,t)=>Object.keys(e).length===t.length+Object.keys(bg).length,SP=e=>{let t={...Object.fromEntries(e.map(n=>[n.name,0])),...bg};if(!xP(t,e)){let n=e.map(r=>r.name),o=n.filter((r,s)=>n.indexOf(r)!==s||Object.hasOwn(bg,r));throw new b(`fusion rules: the name(s) '${o.join("', '")}' do not have a counter of their own (each rule needs a name of its own, distinct from the annotation counters)`)}return t},kg=(e,t)=>{if(t===void 0||t==="all")return;let n=new Set(e.map(r=>r.name)),o=[...t].filter(r=>!n.has(r));if(o.length!==0)throw new b(`fusion rules: the disabled name(s) '${o.join("', '")}' are not names of the rule list (the rules are ${e.map(r=>`'${r.name}'`).join(", ")})`)},Xd=e=>{if(e===void 0)return py;if(!Array.isArray(e))throw new b(`options.fusionRules must be an array of rules built by defineRule of @karume/runtime/kernel (got ${Ae(e)})`);let t=[];for(let[n,o]of e.entries()){if(!h_(o))throw new b(`options.fusionRules[${n}] ${jd(o)==="built-in"?"is a built-in rule (the built-in rules are always on)":"is not a rule built by defineRule of @karume/runtime/kernel: either an object defineRule did not make (a hand-written object or a copy of a rule), or a rule defined by another copy of @karume/runtime in the dependency tree (a rule is bound to the runtime copy that defined it \u2014 install one copy)"}`);if(t.some(r=>r.name===o.name))throw new b(`options.fusionRules: the rule '${o.name}' is given twice`);t.push(o)}return[...t,...py]},AP=e=>{let t=e.disabledRules;return kg(e.rules,t),t===void 0?e.rules:t==="all"?[]:e.rules.filter(n=>!t.has(n.name))},EP=(e,t,n)=>{let o=new Set([...t.passthrough,...t.deferred]);for(let r of e){if(o.has(r))continue;let s=[...r.outputs.map(a=>a.name),...r.node.ins].find(a=>n.has(a));if(s!==void 0)throw new b(`fusion rule '${t.step.rule}': its step folds the '${r.node.op}' node that ${r.node.ins.includes(s)?"reads":"writes"} '${s}', a value handed over as packed int8 activations on the first scan; an external step may neither take nor produce one`)}},hy=(e,t,n,o)=>{let r=[],s=$P(e),a={...t,packedValues:o,matchContext:ug(t)},i=SP(t.rules);i.packedStaticQuantize=o.size;let c=i,u=p=>{if(!Object.hasOwn(c,p))throw new b(`fusion rule '${p}': the step's rule name has no counter (the plan's rules are ${t.rules.map(f=>`'${f.name}'`).join(", ")})`);c[p]+=1},l=p=>{let f=s.has(p);f&&p.contract.kind==="expand"&&(i.identityExpand+=1),r.push({kind:"node",plan:p,aliasesInput:f,...bP(p,o)})},d=[...e];for(let p=0;p<d.length;){let f=n.reduce((w,g)=>w??g.apply(d,p,a),void 0);if(f!==void 0){o.size>0&&Xr(f.step.rule)&&EP(d.slice(p,p+f.advance),f,o);for(let g of f.passthrough)l(g);r.push(f.step),u(f.step.rule);let w=p+f.advance-f.deferred.length;f.deferred.forEach((g,$)=>{d[w+$]=g}),p=w;continue}let h=vP(d,p,t);if(h!==void 0){r.push({kind:"node",plan:h.plan,aliasesInput:!1,prologue:h.prologue}),i.linearPrologue+=1,p+=2;continue}let m=yP(d,p,t,s);if(m!==void 0){r.push({kind:"node",plan:m.plan,aliasesInput:!1,tokenMajor:m.tokenMajor}),i.attentionPermute+=cg(m.tokenMajor),p+=m.advance;continue}l(d[p]),p+=1}return{steps:r,counts:i}},TP=e=>{let t=new Map;for(let n of e)for(let o of n.node.ins){let r=t.get(o);r===void 0?t.set(o,[n]):r.push(n)}return t},RP=(e,t,n)=>{if(e.node.op!=="linear"||e.node.ins.length!==3||e.node.ins[0]!==t||e.node.ins[1]===t||e.node.ins[2]===t||!we([e]))return!1;let o=n.weightLayouts?.get(e.node.ins[1]);if(o===void 0||o.storage==="f16"||o.storage==="bf16")return!1;let r=Ga({plan:e,weightStorage:o.storage,groupSize:o.storage==="i4"?o.groupSize:void 0,knobs:Pc(n),linearGemv:n.linearGemv,packed:{role:"read"},prologue:void 0});return"choice"in r&&(r.choice.id==="integer-gemv"||r.choice.id==="gemv-parallel-packed")},my=(e,t,n)=>{if(n.packedStaticQuantize!==!0||n.linearGemvReduce!=="parallel"||n.linearCompute!=="f32")return gy;let o=TP(e),r=new Set;for(let a of t)if(!(a.kind!=="fused"||a.rule==="linearStaticQuantize"))for(let i of a.ins)r.add(i);let s=new Map;for(let a of t){if(a.kind!=="node"||a.plan.node.op!==co)continue;let[i]=a.plan.outputs;if(n.outputNames.has(i.name)||r.has(i.name)||!we([a.plan]))continue;let c=i.shape[i.shape.length-1];if(c===void 0||c<=0||c%16!==0)continue;let u=zn(a.plan.node.attrs,"packed static_quantize");if(!Number.isFinite(u)||u<=0)continue;let l=o.get(i.name)??[];l.length!==0&&l.every(d=>RP(d,i.name,n))&&s.set(i.name,u)}return s},Yd=(e,t)=>{let n=AP(t),o=hy(e,t,n,gy),r=my(e,o.steps,t);if(r.size===0)return o;let s=hy(e,t,n,r);return OP(r,my(e,s.steps,t),t),s},OP=(e,t,n)=>{if(e.size===t.size&&[...e].every(([a,i])=>Object.is(t.get(a),i)))return;let r=n.rules.filter(a=>Xr(a.name)),s=a=>a.size===0?"none":[...a.keys()].map(i=>`'${i}'`).join(", ");throw new b(`fusion rules: the plan changed between the two planning scans (the packed int8 activations were planned as ${s(e)} from the first scan, and the final plan gives ${s(t)}): a rule's matcher is not a pure function of its arguments \u2014 `+(r.length===0?"the list has no external rule":`the external rules in the list are ${r.map(a=>`'${a.name}'`).join(", ")}`))};var Qd=(e,t,n)=>{let o=e.kind==="node"?e.plan.outputs:[{name:e.outputName,shape:e.outputShape}],r=e.kind==="node"&&e.aliasesInput;return o.map(({name:s,shape:a})=>{let i={name:s,uses:t.useCounts.get(s)??0,pinned:t.outputNames.has(s)};return r?{...i,kind:"alias",source:n}:{...i,kind:"alloc",byteLength:j(a)*4}})},Fc=e=>e.kind==="node"?e.plan.node.ins:e.ins,PP=(e,t)=>t.operands??[...e.binds.map((n,o)=>({kind:"bind",index:o})),{kind:"output"}],Zd=e=>{let t=[],n=[],o=s=>{if(s.kind==="output")return{kind:"output"};if(s.kind==="bind"){let i=e.binds[s.index];return i===void 0?{kind:"unresolved",operand:"bind",reason:`bind index ${s.index} is outside the ${e.binds.length} declared binds`}:{kind:"bind",index:s.index,name:i}}if(s.kind==="weightScale"){let i=e.binds[s.index];return{kind:"weightScale",index:s.index,name:i}}let a=n[s.id];return a===void 0?{kind:"unresolved",operand:"temp",reason:`unallocated temporary ${s.id}`}:{kind:"temp",temp:a}},r=e.dispatches.map((s,a)=>{let i=[];for(let[l,d]of e.temps.entries())d.allocBefore===a&&(n[l]=t.length,i.push(t.length),t.push(d));let c=PP(e,s).map(o),u=[];for(let l=e.temps.length-1;l>=0;l-=1){if(e.temps[l].releaseAfter!==a)continue;let d=n[l];if(d===void 0)throw new b(`fusion rule '${e.rule}': temporary ${l} is released after dispatch ${a}, before it is allocated`);u.push(d)}return{allocate:i,operands:c,release:u}});return{temps:t,dispatches:r}},Jd=(e,t,n,o)=>{let r=(s,a)=>{throw new b(`fusion rule '${e.rule}': dispatch ${t} ('${e.dispatches[t].key}') declares binding ${s} read_write, but it binds ${a} (an external step writes only its output and its temporaries)`)};o.writes.has(0)&&r(0,"the params");for(let[s,a]of n.entries()){let i=a.kind==="output"||a.kind==="temp"||a.kind==="unresolved"&&a.operand==="temp";if(!o.writes.has(s+1)||i)continue;let c=a.kind==="bind"||a.kind==="weightScale"?a.name:void 0;r(s+1,`the input '${String(c)}'`)}},ep=(e,t,n)=>{if(!t.dispatches.some((r,s)=>r.operands.some((a,i)=>a.kind==="output"&&n[s].writes.has(i+1))))throw new b(`fusion rule '${e.rule}': no dispatch declares the binding of the step's output '${e.outputName}' read_write (its buffer would never be written, and its consumers would read stale data)`)};var Fs=16,vg=H.UNIFORM|H.COPY_DST|H.COPY_SRC,_g=(e,t,n,o)=>{let r=eo(o,n);return vl(`state '${e}'`,t[t.length-1],r),j(t)*x2(r)},Qr=4294967295,Kc=e=>{let t=new Map;return e.nodes.forEach((n,o)=>{let r=Object.values(n.states);if(r.length===0)return;let s=Dt(n.attrs,`nodes[${o}] (${n.op})`);if(s!==void 0)for(let a of r)t.set(a,s)}),t},NP=(e,t)=>{let n;for(let[o,r]of t){let s=e.get(o)?.shape;if(s===void 0||s.length<3)throw new b(`state '${o}': sliding declaration (window ${r}), but the capacity shape [${s?.join(",")??"?"}] has no readable row capacity C (axis 2)`);let a=s[2]-r;if(a<0)throw new b(`state '${o}': window ${r} exceeds the row capacity ${s[2]}`);n=n===void 0?a:Math.min(n,a)}return n},yg=e=>{if(!Number.isSafeInteger(e)||e<1||e>Qr)throw new b(`chunkLength ${e} is not an integer in 1..${Qr} (the row count of the fixed-length prefill chunk, carried in a u32)`)},op=(e,t)=>{if(e===void 0)return;let n=1;for(let[o,r]of e.entries()){if(!Number.isSafeInteger(r)||r<2||r>=t)throw new b(`chunkBuckets[${o}] ${r} is not an integer in 2..${t-1} (1 is the decode shape and chunkLength is the prefill shape itself)`);if(r<=n)throw new b(`chunkBuckets[${o}] ${r} is not greater than the previous ${n} (not strictly ascending). The side that picks the smallest bucket \u2265 queryLength assumes no reordering`);n=r}},xg=(e,t)=>new Set([1,...t,e]),rp=(e,t)=>{let n=new Set(e.symbols),o=Object.create(null);for(let[r,s]of Object.entries(t??{})){if(!n.has(r))throw new b(`Binding '${r}' is not in the graph's symbols [${e.symbols.join(", ")}]`);if(!Number.isSafeInteger(s)||s<0)throw new b(`Binding '${r}': ${s} is not a non-negative integer`);o[r]=s}return o},tp=(e,t,n)=>t.map((o,r)=>{if(typeof o=="number")return o;let s=bn(o);if(!Object.hasOwn(n,s.sym))throw new b(`state '${e}': symbolic dimension '${o}' has the unbound symbol '${s.sym}' (give it in the createGenerationContext bindings \u2014 states are not a binding source)`);let a=fl(s,n);if(a<1)throw new b(`state '${e}': dimension ${r} has a non-positive capacity ${a} (binding '${s.sym}' = ${n[s.sym]})`);return a}),Sg=(e,t,n,o)=>{for(let r of["maxStorageBufferBindingSize","maxBufferSize"]){let s=o[r];if(s!==void 0&&n>s)throw new b(`state '${e}': capacity [${t.join(",")}] takes ${n} bytes, which exceeds ${r} ${s} bytes. Lower the capacity, or split the slot and rebuild the graph`)}},np=class e{chunkLength;chunkBuckets;slidingSlack;[B];#e;#t;#n;#o=new Set;#s;#i;#c=new Uint32Array(4);#r=0;#a;#d;#u=new Map;#p;#l;#f=!1;#h=!1;#g;constructor(t,n,o,r,s,a,i,c){this.#e=t,this.#t=n,this.#s=o,this.#n=c,this.slidingSlack=c===void 0?NP(n,o):c.slidingSlack,this.#i=r,this.chunkLength=s,this.chunkBuckets=Object.freeze([...a]),this[B]={slots:n,borrowing:c!==void 0,gpu:t.gpu,slidingSlots:o,allowedRows:xg(s,this.chunkBuckets),lengths:r,bytes:c===void 0?[...n.values()].reduce((u,l)=>u+l.byteLength,0)+Fs:Fs,bindings:i,assertLendable:u=>{if(this.#m(u),this.#n!==void 0)throw new b(`${u}: a borrowing context cannot be a lender (borrowing is not chained)`)},registerBorrower:u=>{this.#m("createGenerationContext(borrow)"),this.#o.add(u)},forgetBorrower:u=>{this.#o.delete(u)},acquireRun:u=>{if(this.#m("run"),this.#a!==void 0)throw new b(`run: a generation run is awaiting commit (written up to pastLength ${this.#a.pastLength} + queryLength ${this.#a.queryLength}). Commit the accepted row count with context.commit(rows) before issuing the next`);if(this.#l!==void 0)throw new b("run: issued concurrently to a GenerationContext with a generation run in progress (the second run would run at the logical length the first one advanced to, while its position inputs still carry the logical length at issue: a position shift that raises no exception). Await the settlement of the previous run before issuing, or use separate contexts");this.#n?.lender[B].acquireRun(u),this.#l=u??"run"},acquireChainedRun:(u,l)=>this.#E(u,l),assertCanDispose:()=>this.#b(),releaseRun:u=>{if(this.#l===void 0)throw new b("releaseRun: a lease was returned with no generation run in progress (broken bookkeeping)");if(u!==void 0||this.#d!==void 0){this.#T(u);return}this.#l=void 0,this.#n?.lender[B].releaseRun()},pastLength:u=>(this.#O("pastLength"),u!==void 0?(this.#k(u,"pastLength"),u.pastLength):(this.#n!==void 0&&(this.#r=this.#n.lender[B].pastLength()),this.#r)),bakedGroups:u=>this.#u.get(u),setBakedGroups:(u,l)=>{this.#u.set(u,l)},dropBakedGroups:u=>{this.#u.delete(u)},writeLengths:(u,l,d,p)=>this.#v(u,l,d,p),advance:(u,l)=>this.#x(u,l),defer:(u,l,d)=>this.#y(u,l,d),poison:u=>this.#M(u)}}static async create(t,n){let{gpu:o,graph:r}=t;Ce(o,"createGenerationContext");let s=Object.keys(r.states);if(s.length===0)throw new b("This graph has no states declarations (a GenerationContext is the owner of state slots, so it cannot be created for a model without state \u2014 for one-shot execution use Session.run / enqueue directly)");let a=n.chunkLength;yg(a);let i=Object.freeze([...n.chunkBuckets??[]]);op(i,a);let c=s.filter(g=>r.states[g].external);if(c.length>0&&n.borrow===void 0)throw new b(`This graph has external state slots [${c.join(", ")}] (the borrowed storage lives in the lender context, so createGenerationContext({ borrow }) is needed)`);if(n.borrow!==void 0){if(c.length===0)throw new b(`borrow can only be given for a graph whose slots are all external (this graph has own slots [${s.join(", ")}])`);return await e.#w(t,n,n.borrow,s)}let u=rp(r,n.bindings),l=Kc(r),d=s.map(g=>{let $=tp(g,r.states[g].shape,u),v=l.has(g),k=_g(g,$,v,t.fullStateStorage);return Sg(g,$,k,o.limits),{name:g,shape:$,byteLength:k,storage:eo(t.fullStateStorage,v)}});Ze(o.device);let p="GenerationContext state allocation",f=[],h=new Map,m=!1,w;try{for(let{name:k,shape:_,byteLength:x,storage:A}of d){let S=o.device.createBuffer({label:`state '${k}'`,size:x,usage:$r});f.push(S),h.set(k,{buffer:S,shape:_,byteLength:x,storage:A})}let g=o.device.createBuffer({label:"generation lengths",size:Fs,usage:vg});f.push(g);let $=Je(o.device,p);m=!0;let v=await o[B].raceDeviceLost($,p);if(v!==void 0)throw v;return w=new e(t,h,l,g,a,i,u),w}finally{if(m||await et(o.device),w===void 0)for(let g of f)g.destroy()}}static async#w(t,n,o,r){let{gpu:s,graph:a}=t,i=o[B];if(i.assertLendable("createGenerationContext(borrow)"),i.gpu!==s)throw new b("createGenerationContext(borrow): the lender context is on a different GpuContext (device) (slots of another device cannot be bound)");if(n.chunkLength!==1)throw new b(`createGenerationContext(borrow): chunkLength ${n.chunkLength} must be exactly 1 (a borrower's only execution shape is a single decode)`);if(n.bindings!==void 0)throw new b("createGenerationContext(borrow): bindings are inherited from the lender (cannot be passed) \u2014 with two binding points the capacity symbols would diverge and a slot of a different capacity would be read");let c=i.bindings,u=Kc(a),l=new Map;for(let m of r){let w=i.slots.get(m);if(w===void 0)throw new b(`state '${m}': the lender context has no slot of the same name (an external slot MUST be declared with the same name as the lender's)`);let g=u.get(m),$=i.slidingSlots.get(m);if(g!==$){let _=x=>x?.toString()??"undeclared";throw new b(`state '${m}': attrs.window disagrees with the lender (lender ${_($)} / borrower ${_(g)}) \u2014 the logical col \u2192 physical row mapping MUST use the same formula for reads and writes`)}let v=tp(m,a.states[m].shape,c);if(v.length!==w.shape.length||v.some((_,x)=>_!==w.shape[x]))throw new b(`state '${m}': the borrower's declaration [${v.join(",")}] (resolved with the lender's bindings) differs from the actual shape [${w.shape.join(",")}] of the lender's slot`);let k=eo(t.fullStateStorage,g!==void 0);if(k!==w.storage)throw new b(`state '${m}': this Session stores the slot as ${k} and the lender as ${w.storage} (give both Sessions the same fullStateStorage)`);l.set(m,w)}Ze(s.device);let d="GenerationContext (borrower) logical-length allocation",p=!1,f,h;try{f=s.device.createBuffer({label:"generation lengths (borrowed)",size:Fs,usage:vg});let m=Je(s.device,d);p=!0;let w=await s[B].raceDeviceLost(m,d);if(w!==void 0)throw w;let g=new e(t,l,Kc(a),f,1,[],c,{lender:o,slidingSlack:o.slidingSlack});return i.registerBorrower(g),h=g,h}finally{p||await et(s.device),h===void 0&&f?.destroy()}}static async#$(t,n,o){let{gpu:r}=t;Ze(r.device);let s="GenerationContext fork (state copy)",a=[],i=new Map,c=!1,u;try{let l=r.device.createCommandEncoder({label:"generation context fork"});for(let[m,w]of n.#t){let g=r.device.createBuffer({label:`state '${m}'`,size:w.byteLength,usage:$r});a.push(g),i.set(m,{buffer:g,shape:w.shape,byteLength:w.byteLength,storage:w.storage}),l.copyBufferToBuffer(w.buffer,0,g,0,w.byteLength)}let d=r.device.createBuffer({label:"generation lengths",size:Fs,usage:vg});a.push(d),r.device.queue.submit([l.finish()]);let p=Je(r.device,s);c=!0;let f=await r[B].raceDeviceLost(p,s);if(f!==void 0)throw f;let h=new e(t,i,n.#s,d,n.chunkLength,n.chunkBuckets,n[B].bindings);return h.#r=o,u=h,u}finally{if(c||await et(r.device),u===void 0)for(let l of a)l.destroy()}}get pastLength(){return this.#m("pastLength"),this.#r}get pendingCommit(){return this.#m("pendingCommit"),this.#a}commit(t){if(this.#m("commit"),this.#S("commit"),this.#l!==void 0)throw new b("commit: cannot commit while a generation run is in progress (await the run's settlement before calling)");let n=this.#a;if(n===void 0)throw new b("commit: no generation run is awaiting commit (only a run issued with GenerationRun.commit 'deferred' needs a commit)");if(!Number.isSafeInteger(t)||t<0)throw new b(`commit: accepted row count ${t} is not a non-negative integer`);if(t>n.queryLength)throw new b(`commit: accepted row count ${t} exceeds the queryLength ${n.queryLength} of the pending run (rows that were not written cannot be committed)`);this.#P(n.pastLength,"commit");let o=n.pastLength+t;if(o>Qr)throw new b(`commit: pastLength ${n.pastLength} + accepted row count ${t} = ${o} exceeds the u32 limit ${Qr} (the logical length is carried in a u32)`);this.#r=o,this.#a=void 0}rewind(t){if(this.#m("rewind"),this.#S("rewind"),this.#l!==void 0)throw new b("rewind: cannot rewind while a generation run is in progress (a run decides its uniform and dispatch count from the pastLength captured at its head, so moving it from the side splits the logical length the GPU saw from the basis of the advance). Await the run's settlement before calling");if(this.#a!==void 0)throw new b(`rewind: cannot rewind while a generation run is awaiting commit (pastLength ${this.#a.pastLength} + queryLength ${this.#a.queryLength} already written into the physical ring). Commit with context.commit(rows) before calling`);if(this.#s.size>0)throw new b(`rewind: a context with sliding slots [${[...this.#s.keys()].join(", ")}] cannot be rewound (after eviction the ring's physical layout no longer matches the logical range). Only a context whose slots are all non-sliding can rewind; recovery is a new context`);if(!Number.isSafeInteger(t)||t<0)throw new b(`rewind: position ${t} is not a non-negative integer`);if(t>this.#r)throw new b(`rewind: position ${t} exceeds the current pastLength ${this.#r} (moving forward happens only through a successful run)`);this.#r=t}fork(){let t;try{if(this.#m("fork"),this.#n!==void 0)throw new b("fork: a borrowing context cannot be forked (its slots belong to the lender \u2014 to branch, fork the lender and reopen the borrower against the copy)");if(this.#l==="batch")throw new b("fork: the GenerationContext is waiting for the final settlement of a batch (fork it after finish)");if(this.#l!==void 0)throw new b("fork: cannot fork while a generation run is in progress (a borrower's run also takes the lender's reservation). Await the run's settlement before calling");if(this.#a!==void 0)throw new b(`fork: a generation run is awaiting commit (written up to pastLength ${this.#a.pastLength} + queryLength ${this.#a.queryLength}). Commit with context.commit(rows) before calling`);t=this.#r}catch(o){return Promise.reject(o)}let n=this.#e;return n.adopt(()=>e.#$(n,this,t),"fork: cannot fork a GenerationContext on a disposed Session (the Session's dispose was issued before the fork, or while the copy was being allocated)")}dispose(){try{this.#b()}catch(t){return Promise.reject(t)}return this.#o.size>0&&this.#g===void 0?Promise.reject(new b(`dispose: ${this.#o.size} contexts are borrowing this GenerationContext (the borrowers' bind groups hold the lender's slots). Dispose the borrowers first`)):(this.#f=!0,this.#g??=this.#e.serialize(async()=>{this.#h=!0;try{await this.#e.flush()}finally{if(this.#n===void 0)for(let t of this.#t.values())t.buffer.destroy();else this.#n.lender[B].forgetBorrower(this);this.#i.destroy(),this.#u.clear(),this.#a=void 0,this.#e.forget(this)}this.#n===void 0&&await this.#e.releaseDestroyed()}),this.#g)}#b(){if(this.#l==="batch")throw new b("dispose: the GenerationContext is waiting for the final settlement of a batch (dispose it after finish)")}#v(t,n,o,r){this.#O("writeLengths"),o===void 0?this.#P(t,"writeLengths"):this.#_(o,t,n,"writeLengths"),this.#A(n,"writeLengths"),this.#c[0]=t,this.#c[1]=n,this.#c[2]=r===void 0?0:t+r.start,this.#c[3]=r===void 0?0:t+r.end,this.#e.gpu.device.queue.writeBuffer(this.#i,0,this.#c)}#x(t,n){this.#O("advance"),this.#S("advance"),this.#P(t,"advance"),this.#A(n,"advance");let o=this.#r+n;if(o>Qr)throw new b(`advance: pastLength ${this.#r} + queryLength ${n} = ${o} exceeds the u32 limit ${Qr} (the logical length is carried in a u32)`);this.#r=o}#y(t,n,o){if(this.#O("defer"),this.#S("defer"),o!==void 0){this.#R(o,t,n);return}if(this.#P(t,"defer"),this.#A(n,"defer"),this.#a!==void 0)throw new b(`defer: a generation run is already awaiting commit (pastLength ${this.#a.pastLength} / queryLength ${this.#a.queryLength}) \u2014 internal invariant violated`);this.#a=Object.freeze({pastLength:t,queryLength:n})}#E(t,n){this.#m("run"),this.#S("run (chain)"),this.#A(t,"run (chain)");let o=this.#d;if(this.#l!==void 0&&(o===void 0||n===void 0||o.scope!==n))throw new b("run: a chained run was issued to a GenerationContext with a generation run in progress outside its BatchScope (only the chained runs of one batch may be unsettled together). Await the settlement of the previous run before issuing");let r=this.#a,s=o?.end??(r===void 0?this.#r:r.pastLength+r.queryLength),a=s+t-this.#r,i=this.slidingSlack;if(i!==void 0&&a>i)throw new b(`run: the chained run would leave ${a} rows uncommitted (pastLength ${this.#r}, this run at ${s} + queryLength ${t}), more than the sliding ring's slack ${i} (rejected rows would overwrite live past KV). Commit before chaining further`);if(a>this.chunkLength)throw new b(`run: the chained run would leave ${a} rows uncommitted, more than chunkLength ${this.chunkLength} (a chain is bounded like one deferred run of its total rows)`);if(s+t>Qr)throw new b(`run: the chained run ends at ${s+t}, beyond the u32 limit ${Qr} (the logical length is carried in a u32)`);let c=Object.freeze({pastLength:s,queryLength:t});return o===void 0?this.#d={scope:n,runs:new Set([c]),end:s+t}:(o.runs.add(c),o.end=s+t),this.#l=n===void 0?"run":"batch",c}#T(t){let n=this.#d;if(t===void 0||n===void 0||!n.runs.delete(t))throw new b("releaseRun: a chained run's lease does not match the runs in flight (broken bookkeeping)");n.end===t.pastLength+t.queryLength&&(n.end=t.pastLength),!(n.runs.size>0)&&(this.#d=void 0,this.#l=void 0)}#k(t,n){if(this.#d?.runs.has(t)!==!0)throw new b(`${n}: the chained run (pastLength ${t.pastLength}) is not in flight on this context \u2014 internal invariant violated`)}#_(t,n,o,r){if(this.#k(t,r),t.pastLength!==n||t.queryLength!==o)throw new b(`${r}: the run captured pastLength ${n} / queryLength ${o}, but its reservation is ${t.pastLength} / ${t.queryLength} \u2014 internal invariant violated`)}#R(t,n,o){this.#_(t,n,o,"defer"),this.#A(o,"defer");let r=this.#a,s=r===void 0?this.#r:r.pastLength+r.queryLength;if(n!==s)throw new b(`defer: the chained run at pastLength ${n} does not continue the uncommitted range ending at ${s} \u2014 internal invariant violated`);this.#a=Object.freeze({pastLength:r?.pastLength??n,queryLength:(r?.queryLength??0)+o})}#M(t){this.#p??=t}#m(t){if(this.#f)throw new b(`${t}: a disposed GenerationContext cannot be used`);this.#N(t)}#O(t){if(this.#h)throw new b(`${t}: a disposed GenerationContext cannot be used`);this.#N(t)}#S(t){if(this.#n!==void 0)throw new b(`${t}: a borrowing context has no logical length (advancing and rewinding happen on the lender context's side)`)}#N(t){if(Ce(this.#e.gpu,t),this.#p!==void 0)throw new b(`${t}: a poisoned GenerationContext cannot be used (${this.#p}). Recovery is a new context + rebuilding the state on the host`)}#P(t,n){if(t!==this.#r)throw new b(`${n}: the pastLength ${t} the run captured differs from the context's current value ${this.#r} (the logical length of a run in progress moved from the side \u2014 internal invariant violated)`)}#A(t,n){if(!Number.isSafeInteger(t)||t<1)throw new b(`${n}: queryLength ${t} is not an integer \u2265 1`);if(t>this.chunkLength)throw new b(`${n}: queryLength ${t} exceeds chunkLength ${this.chunkLength} (prefill is a fixed-length chunk + pad, decode is 1)`)}};var Ua={maxBufferSize:256*1024*1024,maxStorageBufferBindingSize:128*1024*1024,offsetAlignment:256},IP=(e,t)=>e.start<t.end&&t.start<e.end,MP=e=>{for(let[t,n]of Object.entries(e))if(!Number.isSafeInteger(n)||n<4)throw new b(`invalid transient plan limit ${t}: ${n}`);if(e.offsetAlignment%4!==0)throw new b(`transient plan offsetAlignment must be a multiple of 4: ${e.offsetAlignment}`)},wy=(e,t,n,o)=>{let r=[],s=new Array(t.length),a=new Array(t.length).fill(-1),i=[],c=0,u=d=>Math.ceil(d/o.offsetAlignment)*o.offsetAlignment;for(let d of e){let p=t[d];for(let $ of n[d])a[$]>=0&&(i[a[$]]=d);let f;for(let $=0;$<r.length;$+=1){let v=r[$];if(i[$]===d)continue;let k=v.placed.filter(A=>IP(p,t[A])).map(A=>s[A]).sort((A,S)=>A.offset-S.offset),_=0;for(let A of k){if(_+p.byteLength<=A.offset)break;_=Math.max(_,u(A.offset+A.byteLength))}if(_+p.byteLength>o.maxBufferSize)continue;let x=Math.max(0,_+p.byteLength-v.size);(f===void 0||x<f.growth)&&(f={region:$,offset:_,growth:x})}if(f===void 0||f.growth>=p.byteLength){a[d]=r.length,s[d]={region:r.length,offset:0,byteLength:p.byteLength},r.push({placed:[d],size:p.byteLength});continue}let{region:h,offset:m}=f,w=r[h];a[d]=h,s[d]={region:h,offset:m,byteLength:p.byteLength};let g=m+p.byteLength;w.placed.some($=>s[$].offset<g&&m<s[$].offset+s[$].byteLength)&&(c+=1),w.placed.push(d),w.size=Math.max(w.size,g)}let l=r.map(d=>on(d.size));return{regions:l,slots:s,sharedSlots:c,totalBytes:l.reduce((d,p)=>d+p,0)}},sp=(e,t)=>{MP(t);let n=[],o=new Map,r=new Map,s=[],a=[],i=0,c=(_,x)=>{let A=n.length;return n.push({byteLength:on(_),start:i,end:1/0,label:x,pinned:!1}),s.push([]),i+=1,A},u=(_,x,A)=>{_!==void 0&&(A&&(n[_].pinned=!0),o.set(_,(o.get(_)??0)+x+1))},l=_=>{if(_===void 0)return;let x=(o.get(_)??0)-1;if(x<0)throw new b(`transient plan: '${n[_].label}' has a negative reference count (released too often \u2014 wrong consumer count)`);o.set(_,x),!(x>0||n[_].pinned)&&(n[_].end=i,i+=1)},d=(_,x)=>_.kind==="temp"?x[_.id]:r.get(_.name);e.forEach((_,x)=>{let A=_.outputs.map(T=>{let N=T.kind==="alias"?T.source===void 0?void 0:r.get(T.source):c(T.byteLength,T.name);return u(N,T.uses,T.pinned),N===void 0?r.delete(T.name):r.set(T.name,N),N}),S=[];_.dispatches.forEach((T,N)=>{_.temps.forEach((P,I)=>{if(P.allocBefore!==N)return;let q=c(P.byteLength,`step ${x} temporary ${I}`);u(q,0,!1),S[I]=q});let L=T.reads.map(P=>d(P,S)).filter(P=>P!==void 0),M=T.writes.map(P=>d(P,S)).filter(P=>P!==void 0);for(let P of L)for(let I of M)P!==I&&(s[P].push(I),s[I].push(P));for(let P=_.temps.length-1;P>=0;P-=1)_.temps[P].releaseAfter===N&&l(S[P])});for(let T of _.releases)l(r.get(T));for(let T of A)l(T);a.push({outputs:_.outputs.map((T,N)=>T.kind==="alias"?void 0:A[N]),temps:S})});let p=[...o].filter(([_,x])=>x>0&&!n[_].pinned);if(p.length>0)throw new b(`transient plan: intermediates are left unreleased (wrong consumer count): ${p.map(([_,x])=>`'${n[_].label}' (refs=${x})`).join(" / ")}`);let f=Math.min(t.maxStorageBufferBindingSize,t.maxBufferSize),h=n.filter(_=>_.byteLength>f);if(h.length>0)throw new b(`intermediate buffers exceed the device limits (maxStorageBufferBindingSize ${t.maxStorageBufferBindingSize} / maxBufferSize ${t.maxBufferSize}): ${h.map(_=>`'${_.label}' ${_.byteLength}B`).join(" / ")}`);let m=0;for(let _ of n){let x=0;for(let A of n)A.start<=_.start&&_.start<A.end&&(x+=A.byteLength);m=Math.max(m,x)}let w=(_,x)=>n[x].byteLength-n[_].byteLength,g=_=>(Number.isFinite(n[_].end)?n[_].end:i)-n[_].start,$=n.map((_,x)=>x),k=wy([...$].sort((_,x)=>w(_,x)||n[_].start-n[x].start||_-x),n,s,t);if(k.totalBytes>m){let _=wy([...$].sort((x,A)=>w(x,A)||g(A)-g(x)||n[x].start-n[A].start||x-A),n,s,t);_.totalBytes<k.totalBytes&&(k=_)}return{regions:k.regions,slots:k.slots,steps:a,pinned:new Set(n.flatMap((_,x)=>_.pinned?[x]:[])),totalBytes:k.totalBytes,peakLiveBytes:m,sharedSlots:k.sharedSlots}};var Fa=Symbol("karume.i8a8Dot"),Vc=Symbol("karume.linearSplitK"),Pn=Symbol("karume.reorderStrategies"),Ka=Symbol("karume.rowBlockSplit"),Va=Symbol("karume.disabledFusionRules"),Hc=256*1024*1024;var Ve=256,Ag=`argmax:v2:f32>i32:lastdim:minindex:wg${Ve}`,$y=4286578688,by=["// karume argmax (last dim, f32>i32, min-index tie-break, -inf identity)","struct Params {","  rows: u32,","  dim: u32,","  neg_inf: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> x: array<u32>;","@group(0) @binding(2) var<storage, read_write> out: array<i32>;","",la,"",`var<workgroup> scratch_value: array<u32, ${Ve}>;`,`var<workgroup> scratch_index: array<u32, ${Ve}>;`,"",`@compute @workgroup_size(${Ve})`,"fn main(","  @builtin(workgroup_id) wid: vec3<u32>,","  @builtin(local_invocation_id) lid3: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let lid = lid3.x;","  let dim = params.dim;","  let neg_inf = f32_rank_key(params.neg_inf);","  var row = wid.x;","  while (row < params.rows) {","    let base = row * dim;","    // the identity is the weakest in value and index (sentinel dim = no candidate) \u2014 even in","    // an all -inf row a real element wins on index, so the result is always the smallest index","    var best = neg_inf;","    var best_at = dim;","    var i = lid;","    while (i < dim) {","      let v = f32_rank_key(x[base + i]);","      if (rank_key_beats(v, i, best, best_at)) {","        best = v;","        best_at = i;","      }",`      i = i + ${Ve}u;`,"    }","    scratch_value[lid] = best;","    scratch_index[lid] = best_at;","    workgroupBarrier();",`    var stride = ${Ve/2}u;`,"    while (stride > 0u) {","      if (lid < stride) {","        let other = scratch_value[lid + stride];","        let other_at = scratch_index[lid + stride];","        if (rank_key_beats(other, other_at, scratch_value[lid], scratch_index[lid])) {","          scratch_value[lid] = other;","          scratch_index[lid] = other_at;","        }","      }","      workgroupBarrier();","      stride = stride / 2u;","    }","    if (lid == 0u) {","      out[row] = i32(scratch_index[0u]);","    }","    // make every read of scratch[0] finish before the next row overwrites scratch","    workgroupBarrier();","    row = row + nwg.x;","  }","}",""].join(`
`),ky=(e,t)=>{if(R("argmax params",{rows:e,dim:t}),Ee("argmax params",{dim:t},Ve),t<1)throw new y(`argmax params: dim must be a positive integer (${t})`);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n[2]=$y,n},vy=16,Xc=Ve*vy,BP=Xc*4,Eg=`argmax:v2:f32>i32:lastdim:minindex:split-partial:wg${Ve}e${vy}`,_y=`argmax:v2:f32>i32:lastdim:minindex:split-merge:wg${Ve}`,Ks=e=>e>=BP?Math.ceil(e/Xc):0,ap=e=>{let t=Ks(e);return t<=65535?t:0},ip=(e,t)=>e*t*8,yy=[`    var stride = ${Ve/2}u;`,"    while (stride > 0u) {","      if (lid < stride) {","        let other = scratch_value[lid + stride];","        let other_at = scratch_index[lid + stride];","        if (rank_key_beats(other, other_at, scratch_value[lid], scratch_index[lid])) {","          scratch_value[lid] = other;","          scratch_index[lid] = other_at;","        }","      }","      workgroupBarrier();","      stride = stride / 2u;","    }"].join(`
`),xy=["// karume argmax split partial (last dim, f32>i32, min-index tie-break, -inf identity)","struct Params {","  rows: u32,","  dim: u32,","  groups: u32,","  neg_inf: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> x: array<u32>;","@group(0) @binding(2) var<storage, read_write> partial: array<u32>;","",la,"",`var<workgroup> scratch_value: array<u32, ${Ve}>;`,`var<workgroup> scratch_index: array<u32, ${Ve}>;`,"",`@compute @workgroup_size(${Ve})`,"fn main(","  @builtin(workgroup_id) wid: vec3<u32>,","  @builtin(local_invocation_id) lid3: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let lid = lid3.x;","  let dim = params.dim;","  let neg_inf = f32_rank_key(params.neg_inf);","  // x axis = span (1 workgroup = 1 span; exceeding the limit fails loudly), y axis = row (grid-stride)","  let group = wid.x;",`  let start = group * ${Xc}u;`,`  let end = min(start + ${Xc}u, dim);`,"  var row = wid.y;","  while (row < params.rows) {","    let base = row * dim;","    var best = neg_inf;","    var best_at = dim;","    var i = start + lid;","    while (i < end) {","      let v = f32_rank_key(x[base + i]);","      if (rank_key_beats(v, i, best, best_at)) {","        best = v;","        best_at = i;","      }",`      i = i + ${Ve}u;`,"    }","    scratch_value[lid] = best;","    scratch_index[lid] = best_at;","    workgroupBarrier();",yy,"    if (lid == 0u) {","      let at = (row * params.groups + group) * 2u;","      partial[at] = scratch_value[0u];","      partial[at + 1u] = scratch_index[0u];","    }","    workgroupBarrier();","    row = row + nwg.y;","  }","}",""].join(`
`),Sy=e=>[e?"// karume topk k=1 split merge (raw input bits and minimum index)":"// karume argmax split merge (partials [rows, groups, 2] -> i32 index per row)","struct Params {","  rows: u32,","  dim: u32,","  groups: u32,","  neg_inf: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> partial: array<u32>;","@group(0) @binding(2) var<storage, read_write> out: array<i32>;",...e?["@group(0) @binding(3) var<storage, read_write> value: array<u32>;","@group(0) @binding(4) var<storage, read> input: array<u32>;"]:[],"",la,"",`var<workgroup> scratch_value: array<u32, ${Ve}>;`,`var<workgroup> scratch_index: array<u32, ${Ve}>;`,"",`@compute @workgroup_size(${Ve})`,"fn main(","  @builtin(workgroup_id) wid: vec3<u32>,","  @builtin(local_invocation_id) lid3: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let lid = lid3.x;","  let groups = params.groups;","  let neg_inf = f32_rank_key(params.neg_inf);","  var row = wid.x;","  while (row < params.rows) {","    let base = row * groups * 2u;","    var best = neg_inf;","    var best_at = params.dim;","    var g = lid;","    while (g < groups) {","      let v = partial[base + g * 2u];","      let v_at = partial[base + g * 2u + 1u];","      if (rank_key_beats(v, v_at, best, best_at)) {","        best = v;","        best_at = v_at;","      }",`      g = g + ${Ve}u;`,"    }","    scratch_value[lid] = best;","    scratch_index[lid] = best_at;","    workgroupBarrier();",yy,"    if (lid == 0u) {","      out[row] = i32(scratch_index[0u]);",...e?["      value[row] = input[row * params.dim + scratch_index[0u]];"]:[],"    }","    workgroupBarrier();","    row = row + nwg.x;","  }","}",""].join(`
`),Ay=Sy(!1),Ey=`topk:v2:f32+i32:lastdim:desc:minindex:k1:split-merge:wg${Ve}`,Ty=()=>Sy(!0),Ry=(e,t,n)=>{if(R("argmax split params",{rows:e,dim:t,groups:n}),Ee("argmax split params",{dim:t},Xc),t<1||n<1||n!==Ks(t))throw new y(`argmax split params: dim ${t} / groups ${n} does not match the split shape (expected ${Ks(t)} segments)`);let o=new Uint32Array(4);return o[0]=e,o[1]=t,o[2]=n,o[3]=$y,o};var cp=class{#e=[];#t=[];allocTemp(t){let n=this.#e.length;return this.#e.push({byteLength:t,allocBefore:this.#t.length,releaseAfter:-1}),{kind:"temp",id:n}}releaseTemp(t){this.#e[t.id].releaseAfter=this.#t.length-1}dispatch(t){this.#t.push(t)}get temps(){return this.#e}get dispatches(){return this.#t}},Ny=e=>{let t=e.outputs.map(r=>r.name),n=Iy(t),o=e.dispatches.length;e.temps.forEach((r,s)=>{if(!Number.isSafeInteger(r.byteLength)||r.byteLength<1||!Number.isSafeInteger(r.allocBefore)||!Number.isSafeInteger(r.releaseAfter)||r.allocBefore<0||r.releaseAfter<r.allocBefore||r.releaseAfter>=o)throw new b(`${n}: temporary ${s} has a declared lifetime [${r.allocBefore}, ${r.releaseAfter}] that does not close within the ${o} dispatches (${r.byteLength}B)`)}),e.dispatches.forEach((r,s)=>{for(let a of r.bindings){let{source:i}=a;if(i.kind==="temp"){if(!Number.isSafeInteger(i.id))throw new b(`${n}: dispatch '${r.key}' binding ${a.binding} has a temporary index ${i.id} that is not an integer`);if(i.id<0||i.id>=e.temps.length)throw new b(`${n}: dispatch '${r.key}' binding ${a.binding} points to temporary ${i.id}, but ${e.temps.length} are declared`);Tg(t,s,r.key,a.binding,i.id,e.temps[i.id])}}})},Iy=e=>`step '${e.join(", ")}'`,Tg=(e,t,n,o,r,s)=>{if(t<s.allocBefore||t>s.releaseAfter)throw new b(`${Iy(e)}: dispatch ${t} '${n}' binding ${o} references temporary ${r} outside its live range [${s.allocBefore}, ${s.releaseAfter}]`)},Rg=(e,t)=>{for(let n of e){if(t.has(n))continue;let o=[...t].filter(r=>r!==1);throw new b(`the physical chunk row count ${n} of the state node does not match the fixed chunk contract (only the prefill form's {${o.join(", ")}} or the decode form's 1 is allowed)`)}},Og=(e,t,n,o)=>{Rg(e.chunkRows,t);for(let r of e.chunkRows)if(o>r)throw new b(`queryLength ${o} exceeds the physical chunk row count ${r} of the state node (prefill is a fixed-length chunk + pad, decode is 1)`);for(let[r,s]of e.fullCapacities)if(n+o>s)throw new b(`state '${r}': pastLength ${n} + queryLength ${o} exceeds the full slot's capacity ${s} (a slot that is not sliding does not wrap)`)},Oy=e=>e.offset===void 0?{buffer:e.buffer}:{buffer:e.buffer,offset:e.offset,size:e.size},My=(e,t)=>{if(e.kind==="resident")return{buffer:e.buffer,readable:!0};let n=t.get(e.name);if(n===void 0)throw new b(`no buffer for value '${e.name}'`);return n},CP=(e,t)=>{if(t===void 0)throw new b(`${e.kind==="lengths"?"logical-length uniform":`state slot '${e.name}'`}: tried to run a dispatch that binds it without a GenerationContext`);if(e.kind==="lengths")return t.lengths;let n=t.slots.get(e.name);if(n===void 0)throw new b(`state slot '${e.name}' has no buffer in the GenerationContext`);return n},LP=(e,t,n,o)=>{switch(e.kind){case"temp":return Oy(n[e.id]);case"state":case"lengths":return{buffer:CP(e,o)};default:return Oy(My(e,t))}},jP=(e,t)=>{if(typeof e.workgroups!="function")return e.workgroups;if(t===void 0)throw new b(`dispatch '${e.key}': tried to run a dispatch whose workgroup count is derived from the logical length without a GenerationContext`);return e.workgroups(t.past,t.query)},GP=(e,t,n,o)=>{typeof t.workgroups=="function"&&(o[0]===0||o[1]===0||o[2]===0)||e.dispatch(t.pipeline,n,o,t.key)},By=e=>e.bindings.some(t=>t.source.kind==="state"||t.source.kind==="lengths"),DP=(e,t,n)=>e.createBindGroup({layout:t.layout,entries:[{binding:0,resource:{buffer:t.params}},...t.bindings.map(o=>({binding:o.binding,resource:n(o.source)}))]}),WP=e=>e.map(t=>({outputs:t.outputs.map(n=>({name:n.name,kind:n.kind,byteLength:n.kind==="alloc"?n.byteLength:0,source:n.kind==="alias"&&n.source.kind==="value"?n.source.name:void 0,uses:n.uses,pinned:n.pinned})),temps:t.temps,dispatches:t.dispatches.map(n=>{let o=[],r=[];for(let s of n.bindings){let{source:a}=s;if(a.kind!=="value"&&a.kind!=="temp")continue;let i=a.kind==="value"?{kind:"value",name:a.name}:{kind:"temp",id:a.id};if(n.roles.writes.has(s.binding))r.push(i);else if(n.roles.reads.has(s.binding))o.push(i);else throw new b(`dispatch '${n.key}' binding ${s.binding} has no WGSL storage declaration (the read / read-write role cannot be taken from it)`)}return{reads:o,writes:r}}),releases:t.releases})),Pg=(e,t)=>sp(WP(e),t),Py=(e,t,n)=>{let o=e===void 0?void 0:t.slots[e],r=o===void 0?void 0:n[o.region];if(e===void 0||o===void 0||r===void 0)throw new b(`no region buffer for slot ${e}`);return{buffer:r,offset:o.offset,size:o.byteLength,readable:t.pinned.has(e)}},Ng=(e,t,n,o)=>{let{device:r,plan:s,regions:a}=t,i=new Map([...t.inputs].map(([u,l])=>[u,{buffer:l,readable:!0}])),c=[];return e.forEach((u,l)=>{let d=s.steps[l];u.outputs.forEach((f,h)=>{i.set(f.name,f.kind==="alias"?My(f.source,i):Py(d.outputs[h],s,a))});let p=d.temps.map(f=>Py(f,s,a));c.push(u.dispatches.map(f=>n(f)?DP(r,f,h=>LP(h,i,p,o)):void 0))}),{groups:c,values:i}},Cy=(e,t)=>Ng(e,t,n=>!By(n),void 0),Ly=(e,t,n)=>Ng(e,t,()=>!0,n),jy=(e,t)=>Ng(e,t,By,t.generation).groups,Gy=e=>{let t=new Map;for(let n of e)for(let{key:o}of n.dispatches)t.set(o,(t.get(o)??0)+1);return[...t].sort(([n],[o])=>n<o?-1:n>o?1:0).map(([n,o])=>({key:n,dispatchCount:o}))},Dy=(e,t,n,o)=>{e.forEach((r,s)=>Wy(r,s,t,n,o))},Ig=(e,t,n,o)=>{let r=s=>{for(let a=s;a<e.length;a+=1){Wy(e[a],a,t,n,o);let i=n.backpressure();if(i!==void 0)return i.then(()=>r(a+1))}};return r(0)},Wy=(e,t,n,o,r)=>{r?.onStep(e);let s=n[t],a=r?.groups[t];e.dispatches.forEach((i,c)=>{let u=s[c]??a?.[c];if(u===void 0)throw new b(`dispatch '${i.key}': the bind group that binds objects owned by the GenerationContext is not baked (bind groups that bind state are baked separately, on the context side \u2014 reached the baked path without the context-side baking)`);GP(o,i,u,jP(i,r?.encoding))})};var zy=(e,t)=>e<=8&&t<=1024,qy=(e,t)=>"attention_state_stats_pv:v2:f32:wg16x16"+Bt(e,t),Uy=(e,t)=>`// karume attention_state_stats_pv (states-form O = P @ V, f32, KV-parallel reduction${e?", sliding window":""}${t?", GQA":""})
${Co}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<f32>;
@group(0) @binding(3) var<storage, read> ins_v: array<f32>;
@group(0) @binding(4) var<storage, read> slot_v: array<f32>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;
@group(0) @binding(6) var<uniform> lengths: Lengths;

${sn(e)}

${no(e)}

${Sn()}

${Oe}
${Nt}

var<workgroup> scratch: array<f32, ${ne*Mt}>;

@compute @workgroup_size(${ne}, ${Mt})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let d = wid.x * ${ne}u + lid.x;
  let local_row = wid.y;
  let lane = lid.y;
  let z = wid.z;
  let in_depth = d < params.depth;
  let at = (z * params.chunk_rows + params.row_offset + local_row) * params.depth + d;
  // Pad rows (row \u2265 Q) do not scan live and are exactly 0 (the same contract as \u2462). The local row is
  // workgroup-uniform, so returning before the barrier is allowed
  if (local_row >= effective_rows(lengths.query)) {
    if (lane == 0u && in_depth) {
      out[at] = 0.0;
    }
    return;
  }
  let past = lengths.past;
  let live = live_columns(past, lengths.query);
  let base_col = column_base(past);
  let kv_plane = ${oo(t)};
  let s_row = z * params.rows_block + local_row;
  let s_base = s_row * params.col_cap;
  // Row statistics use the same indices and summation order as the original 256 lanes. A mapping
  // separate from the PV KV lanes.
  let flat = lid.y * 16u + lid.x;
  let neg_inf = bitcast<f32>(params.neg_inf);
  var hi = neg_inf;
  for (var i = flat; i < live; i = i + 256u) {
    hi = nan_max(hi, s[s_base + i]);
  }
  scratch[flat] = hi;
  workgroupBarrier();
  for (var step = 128u; step > 0u; step = step / 2u) {
    if (flat < step) {
      scratch[flat] = nan_max(scratch[flat], scratch[flat + step]);
    }
    workgroupBarrier();
  }
  let maximum = scratch[0u];
  workgroupBarrier();
  var sum = 0.0;
  if (maximum != neg_inf) {
    for (var i = flat; i < live; i = i + 256u) {
      sum = sum + exp(s[s_base + i] - maximum);
    }
  }
  scratch[flat] = sum;
  workgroupBarrier();
  for (var step = 128u; step > 0u; step = step / 2u) {
    if (flat < step) {
      scratch[flat] = scratch[flat] + scratch[flat + step];
    }
    workgroupBarrier();
  }
  var amax = 0.0;
  var inv = 0.0;
  if (maximum != neg_inf) {
    amax = maximum;
    inv = 1.0 / scratch[0u];
  }
  // Reuse scratch for the PV partial sums only after the denominator has been read.
  workgroupBarrier();
  // Per-lane partial sum (ascending col, stride KV_LANES). A lane whose d is out of range does not
  // scan and contributes 0 (it does not return, so that it takes part in the barrier)
  var acc = 0.0;
  if (in_depth) {
${vh()}
  }
  scratch[lane * ${ne}u + lid.x] = acc;
  workgroupBarrier();
  // Fixed-order tree reduction (stride 8 \u2192 4 \u2192 2 \u2192 1) \u2014 the basis of determinism
  var stride = ${Mt/2}u;
  while (stride > 0u) {
    if (lane < stride) {
      let mine = lane * ${ne}u + lid.x;
      scratch[mine] = scratch[mine] + scratch[(lane + stride) * ${ne}u + lid.x];
    }
    workgroupBarrier();
    stride = stride / 2u;
  }
  if (lane == 0u && in_depth) {
    out[at] = scratch[lid.x];
  }
}
`;var up=(e,t)=>e==="parallel-fused"&&t==="f32",Yc=(e,t,n)=>{let{batchHeads:o,chunkRows:r,capacity:s}=e,a=e.window??0,i=xn(a)?a-1+r:s,c=e.fuseStatsPv===!0&&zy(r,i),u=c?0:to*4,l=o*Math.max(i*4,u),d=qa(r,l,t,n).map(p=>({offset:p.offset,rows:p.rows,scoreBytes:o*p.rows*i*4,statsBytes:o*p.rows*u}));return{colCap:i,fusedStatsPv:c,blocks:d}};var Nn=256,lp=2,zP=e=>e?":mask":"",Fy=e=>e?":gqa":"",Ky=(e,t)=>t?`:rw${e}`:"",qP=e=>e?":band":"",Vy=(e,t="f32",n="f32",o=!1,r=!1,s=!1,a,i=!1)=>`attention_qk:v1:f32:${Lo(e,void 0,a,An("attention_qk",e,t))}${ga(t)}${bs(n)}${zP(o)}${Fy(r)}${Ky("a",s)}${qP(i)}`,Hy=(e,t="f32",n="f32",o=!1,r=!1,s)=>`attention_pv:v1:f32:${Lo(e,void 0,s,An("attention_pv",e,t))}${ga(t)}${bs(n)}${Fy(o)}${Ky("c",r)}`,Mg=32,Xy=e=>{let t=Math.ceil(e/Nn);return t<=Mg?t:void 0},Bg=(e="f32",t="f32",n)=>`attention_stats:v2:f32:lastdim:safe:wg${Nn}${ga(e)}${bs(t)}${n===void 0?"":`:rc${n}`}`,$7=Bg(),Yy=(e,t="f32",n="f32",o=!1,r=!1,s=!1,a,i=!1)=>ft({op:"attention_qk",v4:e,compute:t,score:n,mask:o,gqa:r,rowWindow:s,geometry:a,band:i}),Qy=(e,t="f32",n="f32",o=!1,r=!1,s)=>ft({op:"attention_pv",v4:e,compute:t,score:n,gqa:o,rowWindow:r,geometry:s}),Cg=(e="f32",t="f32",n)=>{let o=e==="f16";ks("attention_stats",t,!0,o);let r=u=>o?`f32(s[${u}])`:_b("s",t,u),s=n===void 0?[]:Array.from({length:n},(u,l)=>l),a=n===void 0?"":`${s.map(u=>`  let i${u} = lid${u===0?"":` + ${u*Nn}u`};`).join(`
`)}
`,i=n===void 0?`    var i = lid;
    while (i < dim) {
      hi = nan_max(hi, ${r("base + i")});
      i = i + ${Nn}u;
    }`:s.map(u=>`    var c${u} = 0.0;
    if (i${u} < dim) {
      c${u} = ${r(`base + i${u}`)};
      hi = nan_max(hi, c${u});
    }`).join(`
`),c=n===void 0?`    var j = lid;
    while (j < dim) {
      acc = acc + exp(${r("base + j")} - amax);
      j = j + ${Nn}u;
    }`:s.map(u=>`    if (i${u} < dim) {
      acc = acc + exp(c${u} - amax);
    }`).join(`
`);return`// karume attention_stats (per-row m = amax(S) and inv = 1/\u03A3exp(S - m), f32${o?", S in f16 storage":""}${Er(t)}${n===void 0?"":`, S read once and held in registers (${n} elements per thread)`})${o?`
enable f16;`:""}
struct Params {
  rows: u32,
  dim: u32,
  neg_inf: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> s: array<${Tr(t,o?"f16":"f32")}>;
@group(0) @binding(2) var<storage, read_write> stats: array<f32>;
${vb("s",t)}
${Oe}

${Nt}

var<workgroup> scratch: array<f32, ${Nn}>;

@compute @workgroup_size(${Nn})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let neg_inf = bitcast<f32>(params.neg_inf);
${a}  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;

    // \u2460 Row maximum (the subtracted term of safe-softmax \u2014 identity is -inf)
    var hi = neg_inf;
${i}
    scratch[lid] = hi;
    workgroupBarrier();
    var stride = ${Nn/2}u;
    while (stride > 0u) {
      if (lid < stride) {
        scratch[lid] = nan_max(scratch[lid], scratch[lid + stride]);
      }
      workgroupBarrier();
      stride = stride / 2u;
    }
    let row_max = scratch[0u];
    // A row with every element -inf (no key visible) \u2014 make the subtracted term 0 so no NaN is
    // produced (same form as safe_softmax)
    let empty = row_max == neg_inf;
    let amax = select(row_max, 0.0, empty);
    // Make sure scratch has been read before \u2461 overwrites it
    workgroupBarrier();

    // \u2461 \u03A3 exp(S - amax) (the largest element gives exp(0) = 1, so the denominator is at least 1)
    var acc = 0.0;
${c}
    scratch[lid] = acc;
    workgroupBarrier();
    var stride2 = ${Nn/2}u;
    while (stride2 > 0u) {
      if (lid < stride2) {
        scratch[lid] = scratch[lid] + scratch[lid + stride2];
      }
      workgroupBarrier();
      stride2 = stride2 / 2u;
    }
    // MUST: the reciprocal is built here (going back to a division in \u2462 would change the operation
    // versus softmax pass \u2462)
    let inv = 1.0 / scratch[0u];
    if (lid == 0u) {
      // An empty row is (0.0, 0.0) \u2014 \u2462 multiplies exp(S - 0) = exp(-inf) = 0 by inv = 0, so the
      // output is exactly 0
      stats[row * ${lp}u] = amax;
      stats[row * ${lp}u + 1u] = select(inv, 0.0, empty);
    }
    // Make sure scratch[0] has been read before the next row overwrites scratch[lid]
    workgroupBarrier();
    row = row + nwg.x;
  }
}
`},b7=Cg(),Zy=(e,t)=>{if(R(e,{kv_repeat:t}),t<1)throw new y(`${e}: kv_repeat must be a positive integer (${t})`)},Jy=(e,t,n,o,r,s,a)=>{if(!Number.isFinite(Math.fround(o)))throw new y(`attention_qk params: scale must be a finite number as f32 (${o})`);r!==void 0&&Zy("attention_qk params",r),s!==void 0&&Rr("attention_qk row window params",e,s);let i=Pe("attention_qk",e,t,n),c=[];if(r!==void 0&&c.push(r),s!==void 0&&c.push(s.offset,s.rowsFull),a!==void 0&&c.push(UP(a,s?.rowsFull??e,t),Kd),c.length===0)return new Float32Array(i.buffer)[3]=o,i;let u=new Uint32Array(Math.ceil((4+c.length)/4)*4);return u.set(i.subarray(0,3)),new Float32Array(u.buffer)[3]=o,u.set(c,4),u},UP=(e,t,n)=>{if(!Number.isSafeInteger(e)||e<0)throw new y(`attention_qk params: band must be a non-negative integer (${e})`);let o=Math.min(e,Math.max(t,n));return R("attention_qk band params",{"M + band":t+o,"N + band":n+o}),o},e3=(e,t,n,o,r)=>{o!==void 0&&Zy("attention_pv params",o),r!==void 0&&Rr("attention_pv row window params",e,r);let s=Pe("attention_pv",e,t,n);if(r===void 0)return o!==void 0&&(s[3]=o),s;let a=new Uint32Array(8);a.set(s.subarray(0,3)),o!==void 0&&(a[3]=o);let i=o===void 0?3:4;return a[i]=r.offset,a[i+1]=r.rowsFull,a},t3=(e,t,n)=>{if(R("attention_stats params",{rows:e,dim:t}),Ee("attention_stats params",{dim:t},Nn),t<1)throw new y(`attention_stats params: dim must be a positive integer (${t})`);if(n!==void 0){if(!Number.isInteger(n))throw new y(`attention_stats params: regCache ${n} is not an integer`);if(n>Mg)throw new y(`attention_stats params: regCache ${n} exceeds the limit ${Mg}`);let r=n*Nn;if(t>r)throw new y(`attention_stats params: dim ${t} exceeds the range ${r} covered by the regcache variant (${n} \xD7 ${Nn})`)}let o=new Uint32Array(4);return o[0]=e,o[1]=t,o[2]=Kd,o};var FP=(e,t)=>{let{chunkRows:n,sliding:o,kvRepeat:r,depth:s,where:a}=e;if(e.reduce!=="sequential"&&T2(n)){let i=R2(o,r,s,n);return i<=1?{id:"qk-parallel"}:(O2(i,r,a),{id:"qk-folded",heads:i})}return I2(n)?{id:"qk-tiled",bidirectional:t}:{id:"qk-sequential"}},KP=({fusedStatsPv:e,chunkRows:t,reduce:n})=>e?{id:"stats-pv-fused"}:j2(t)?{id:"pv-tiled"}:{id:n!=="sequential"?"pv-parallel":"pv-sequential"},VP=e=>{let t=e.sliding&&e.bidirectionalRows,n=FP(e,t);return t&&n.id!=="qk-tiled"?{refusal:`${e.where}: generation.bidirectionalRows needs a plan of at least 16 rows (this one has ${e.chunkRows})`}:{choice:{qk:n,pv:KP(e)}}},n3=e=>{let t=VP(e);if("refusal"in t)throw new b(t.refusal);return t.choice};var pn=32,dp=8,Qc=pn+1,Lg=`transpose_tiled:v1:f32:t${pn}x${Qc}:wg${pn}x${dp}`,o3=`// karume transpose_tiled (f32 [batch, s, c] \u2192 [batch, c, s] through a ${pn}\xD7${Qc} workgroup tile)
struct Params {
  s: u32,
  c: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read_write> dst: array<f32>;

var<workgroup> tile: array<f32, ${pn*Qc}>;

@compute @workgroup_size(${pn}, ${dp})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let c0 = wid.x * ${pn}u;
  let s0 = wid.y * ${pn}u;
  let plane = wid.z * params.s * params.c;
  // Load: lane x walks c (a coalesced read of one source row), y steps through the block's rows
  for (var r = lid.y; r < ${pn}u; r = r + ${dp}u) {
    let s = s0 + r;
    let c = c0 + lid.x;
    if (s < params.s && c < params.c) {
      tile[r * ${Qc}u + lid.x] = src[plane + s * params.c + c];
    }
  }
  workgroupBarrier();
  // Store: lane x walks s (a coalesced write of one destination row)
  for (var r = lid.y; r < ${pn}u; r = r + ${dp}u) {
    let c = c0 + r;
    let s = s0 + lid.x;
    if (s < params.s && c < params.c) {
      dst[plane + c * params.s + s] = tile[lid.x * ${Qc}u + r];
    }
  }
}
`,r3=(e,t)=>{R("transpose_tiled params",{s:e,c:t,plane:e*t});let n=new Uint32Array(4);return n[0]=e,n[1]=t,n};var Zc=256,s3=(e,t="f32")=>`state_append:v1:f32:wg${Zc}${Bt(e,!1)}${_n(t)}`,a3=(e,t="f32")=>(yn("state_append",e,t),`// karume state_append (this step's k / v into the state slot, f32${e?", ring write of the sliding window":""}${t==="f16"?", KV in f16 storage, written a word at a time":""})
struct Params {
  kv_planes: u32,
  chunk_rows: u32,
  depth: u32,
  capacity: u32,
  window: u32,
}
${Ct}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<${Ft(t)}>;
@group(0) @binding(2) var<storage, read_write> slot: array<${Ft(t)}>;
@group(0) @binding(3) var<uniform> lengths: Lengths;

${sn(e)}
${t==="f16"?`
${S2()}
`:""}
@compute @workgroup_size(${Zc})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let past = lengths.past;
  let query = lengths.query;
${t==="f16"?`  // Total work is **B\xB7Hkv\xB7Q\xB7D/2** words (pad rows are not in the index space = not written). One
  // invocation owns one word, because writing half a word is a read-modify-write that races
  let words = params.depth / 2u;
  let total = params.kv_planes * query * words;
  let stride = nwg.x * ${Zc}u;
  var i = gid.x;
  while (i < total) {
    let w = i % words;
    let rest = i / words;
    let row = rest % query;
    let kv_plane = rest / query;
    let src = (kv_plane * params.chunk_rows + row) * params.depth + w * 2u;
    let dst = (kv_plane * params.capacity + slot_row(past + row)) * words + w;
    slot[dst] = f16_bits(x[src]) | (f16_bits(x[src + 1u]) << 16u);
    i = i + stride;
  }
}
`:`  // Total work is **B\xB7Hkv\xB7Q\xB7D** (pad rows are not in the index space = not written)
  let total = params.kv_planes * query * params.depth;
  let stride = nwg.x * ${Zc}u;
  var i = gid.x;
  while (i < total) {
    let d = i % params.depth;
    let rest = i / params.depth;
    let row = rest % query;
    let kv_plane = rest / query;
    let src = (kv_plane * params.chunk_rows + row) * params.depth + d;
    let dst = (kv_plane * params.capacity + slot_row(past + row)) * params.depth + d;
${e?`    // With Q > C the ring wraps and several logical rows map to the same physical row. **Only
    // the last logical row** writes (letting every row write in parallel makes the winner
    // implementation-dependent = silent nondeterminism). The modulus is **capacity**, as in
    // slot_row (cutting by window would, when C > W, silently skip rows that alias nothing)
    if (row + params.capacity >= query) {
      slot[dst] = x[src];
    }`:"    slot[dst] = x[src];"}
    i = i + stride;
  }
}
`}`),i3=(e,t="f32")=>{let{kvPlanes:n,chunkRows:o,depth:r,capacity:s,window:a}=e;if(vl("state_append params",r,t),R("state_append params",{kv_planes:n,chunk_rows:o,depth:r,capacity:s,window:a}),n<1||o<1||r<1||s<1)throw new y(`state_append params: kv_planes / chunk_rows / depth / capacity must be positive integers (${n} / ${o} / ${r} / ${s})`);if(a>s)throw new y(`state_append params: window ${a} exceeds capacity ${s}`);let i=new Uint32Array(8);return i[0]=n,i[1]=o,i[2]=r,i[3]=s,i[4]=a,i},c3=(e,t,n,o)=>{let{kvPlanes:r,depth:s}=e;if(R(o,{kv_planes:r,depth:s,query:t}),r<1||s<1||t<1)throw new y(`${o}: kv_planes / depth / query must be positive integers (${r} / ${s} / ${t})`);let a=r*t*s;return R(o,{"kv_planes * query * depth":a}),[Q(a,Zc,n),1,1]};var Xn=H.STORAGE|H.COPY_DST,K=H.UNIFORM|H.COPY_DST;var eu=(e,t,n)=>{let{batch:o,rows:r,cols:s,scoreBytes:a}=e,i=lp*4,c=o*Math.max(s*a,i);return qa(r,c,t,n).map(u=>({offset:u.offset,rows:u.rows,scoreBytes:o*u.rows*s*a,statsBytes:o*u.rows*i}))},HP=2**40,jg=(e,t)=>{let n=t.batch*t.cols*t.depth*2*On,o=Math.max(1,Math.floor(HP/n))*On,r=[];for(let s=0;s<e;s+=o)r.push({offset:s,rows:Math.min(o,e-s)});return r},Gg=(e,t)=>e==="f16"?2:bb(t.score),Dg=(e,t)=>{let{batch:n,cols:o,depth:r}=e,s=t==="tiled"?Zv(o):Qv(o);return{qk:u3(e),pv:{vt:Math.max(4,n*r*o*4),vq:Math.max(4,n*r*s*C),vs:Math.max(4,n*r*4)}}},u3=e=>{let{batch:t,rows:n,cols:o,depth:r}=e;return{qq:Math.max(4,t*n*r),qs:Math.max(4,t*n*4),kq:Math.max(4,t*o*r),ks:Math.max(4,t*o*4)}},l3=[0,2,1,3],d3=e=>l3.map(t=>e[t]),Wg=e=>[e?.q===!0,e?.k===!0,e?.v===!0],zg=(e,t)=>{let[n,o,r]=Wg(t).map((s,a)=>s?d3(e[a]):e[a]);return[n,o,r]},qg=(e,t,n,o)=>{if(e?.o===!0&&t.online===void 0)throw new b(`${o}: carries a token-major O (the absorbed output permute \u2014 perf-ledger F-3 A4) on a route other than the online kernel (\u2460QK ${t.qk} / \u2462PV ${t.pv} / S ${t.score}); only the online kernel stores O token-major (fusion.ts absorbs the permute only there)`);let[r,s,a]=Wg(e),i=(c,u)=>c?Math.max(4,j(u)*4):void 0;return{q:i(r&&t.qk!=="i8a8",n[0]),k:i(s&&t.qk!=="i8a8",n[1]),v:i(a&&t.pv!=="i8a8",n[2])}},XP=async(e,t,n,o,r)=>{let s={dtype:"f32"},a=bc(s),{pipeline:i,layout:c,roles:u}=await e.state.cache.get(a,kc(s)),l=d3(r);t.dispatch({key:a,pipeline:i,layout:c,roles:u,params:e.writeParams(_c(l,vc(r,l3),0),Xn),bindings:[{binding:1,source:n},{binding:2,source:o}],workgroups:[Q(j(l),qr,e.state.gpu.limits.maxComputeWorkgroupsPerDimension),1,1]})},Ug=(e,t,n)=>{let{heads:o,kvHeads:r,depth:s,cols:a}=t,{i8a8:i,mask:c,band:u,route:l}=n;if(c&&i)return`${e}: attention with an additive mask cannot be combined with attentionCompute 'a8' (the i8a8 variant of \u2460QK has no mask epilogue \u2014 set attentionCompute to 'f32' or 'f16')`;if(u&&i)return`${e}: attention with attrs.band cannot be combined with attentionCompute 'a8' (neither the i8a8 variant of \u2460QK nor the online kernel has the band predicate \u2014 set attentionCompute to 'f32' or 'f16')`;let d=o/r;if(d>1&&i)return`${e}: GQA (H=${o} / Hkv=${r} \u2192 r=${d}) \xD7 i8a8 is not supported (support planned \u2014 set attentionCompute to 'f32' or 'f16')`;if(l.qk==="i8a8"&&s>gt)return`${e}: D=${s} exceeds the i32 reduction guard ${gt} of the i8a8 path (set attentionCompute to 'f32')`;if(l.pv==="i8a8"&&a>gt)return`${e}: N=${a} exceeds the i32 reduction guard ${gt} of the i8a8 path (set attentionCompute to 'f32')`},pp=(e,t,n)=>{if(n.attentionCompute!=="f32")return t==="states"?`${e}: states-form attention cannot be combined with attentionCompute '${n.attentionCompute}' (only the separate f32 kernel family)`:`${e}: readonly attention cannot be combined with attentionCompute '${n.attentionCompute}' (only the separate f32 kernel family)`;if(n.attentionScoreStorage!=="f32")return`${e}: ${t==="states"?"states-form attention":"readonly attention"} cannot be combined with attentionScoreStorage '${n.attentionScoreStorage}' (S is stored as f32 only)`},p3=async(e,t,n,o,r,s)=>{let a=Wg(s),[i,c,u]=zg(t.inputShapes,s),l=i[0]*i[1],d=i[2],p=c[2],f=i[3],h=Is(t.node.attrs,`nodes (${t.node.op})`),m=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,w=`attention [${i.join(",")}] \xD7 [${c.join(",")}] \xD7 [${u.join(",")}]`,g=c[1],$=i[1]/g,v=$>1,k=e.state.attentionCompute==="f16"?"f16":"f32",_=e.state.attentionCompute==="a8",x=Da(e.state,f,p,e.state.attentionDevice),A=n[3],S=Ko(t.node.attrs,w),T=Ug(w,{heads:i[1],kvHeads:g,depth:f,cols:p},{i8a8:_,mask:A!==void 0,band:S!==void 0,route:x});if(T!==void 0)throw new b(T);let N=qg(s,x,t.inputShapes,w),L={q:a[0]&&N.q===void 0,k:a[1]&&N.k===void 0,v:a[2]&&N.v===void 0,heads:i[1],where:w};if(x.online!==void 0){await eN(e,r,n,o[0],{batch:l,rows:d,cols:p,depth:f},{scale:h,reduce:x.online,keyWords:x.keyWords,where:w,output:s?.o===!0?"bshd":"bhsd"},L);return}let M=x.score,P=[N.q,N.k,N.v].map((ke,st)=>ke===void 0?void 0:{byteLength:ke,source:n[st],slot:st}),I=[];for(let ke of P){if(ke===void 0){I.push(void 0);continue}let st=r.allocTemp(ke.byteLength);await XP(e,r,ke.source,st,t.inputShapes[ke.slot]),I.push(st)}let q=n.map((ke,st)=>I[st]??ke),Y=Gg(e.state.attentionCompute,x),oe=eu({batch:l,rows:d,cols:p,scoreBytes:Y},Hn(e.state.gpu.limits.maxStorageBufferBindingSize,e.state.attentionRowBlockMaxBytes),e.state.rowBlockSplit),se=oe.length>1,z=e.state.geometryProfile.attention.qk,U=e.state.geometryProfile.attention.pv,ie=A!==void 0,$e=S!==void 0,We=un(f,p),Bn=Vy(We,k,M,ie,v,se,z,$e),Z=x.qk==="i8a8"?await YP(e,r,n,M,{batch:l,rows:d,cols:p,depth:f},se,L):{kind:"dense",key:Bn,...await e.state.cache.get(Bn,Yy(We,k,M,ie,v,se,z,$e))},Ie=un(p,f),Ne=Hy(Ie,k,M,v,se,U),fe=x.pv==="i8a8"?await QP(e,r,n,M,{batch:l,rows:d,cols:p,depth:f},se,L):{kind:"dense",key:Ne,...await e.state.cache.get(Ne,Qy(Ie,k,M,v,se,U))},Xe=Xy(p),Ye=Bg(k,M,Xe),Eo=await e.state.cache.get(Ye,Cg(k,M,Xe));for(let ke of oe){let st=r.allocTemp(ke.scoreBytes),ve=r.allocTemp(ke.statsBytes),xe=se?{offset:ke.offset,rowsFull:d}:void 0;Z.kind==="i8a8"?r.dispatch({key:Z.key,pipeline:Z.pipeline,layout:Z.layout,roles:Z.roles,params:e.writeParams(Od(ke.rows,p,f,h,xe),K),bindings:[{binding:1,source:Z.qq},{binding:2,source:Z.kq},{binding:3,source:st},{binding:Nc,source:Z.qs},{binding:Ic,source:Z.ks}],workgroups:[G(p,de(Z.geometry),m,`${w} \u2460QK i8a8`),G(ke.rows,me(Z.geometry),m,`${w} \u2460QK i8a8`),G(l,1,m,`${w} \u2460QK i8a8`)]}):r.dispatch({key:Z.key,pipeline:Z.pipeline,layout:Z.layout,roles:Z.roles,params:e.writeParams(Jy(ke.rows,p,f,h,v?$:void 0,xe,S),K),bindings:[{binding:1,source:q[0]},{binding:2,source:q[1]},{binding:3,source:st},...A===void 0?[]:[{binding:Rh,source:A}]],workgroups:[G(p,re(z),m,`${w} \u2460QK`),G(ke.rows,J(z),m,`${w} \u2460QK`),G(l,1,m,`${w} \u2460QK`)]}),r.dispatch({key:Ye,pipeline:Eo.pipeline,layout:Eo.layout,roles:Eo.roles,params:e.writeParams(t3(l*ke.rows,p,Xe),K),bindings:[{binding:1,source:st},{binding:2,source:ve}],workgroups:[Q(l*ke.rows,1,m),1,1]}),fe.kind==="i8a8"?r.dispatch({key:fe.key,pipeline:fe.pipeline,layout:fe.layout,roles:fe.roles,params:e.writeParams(Id(ke.rows,f,p,xe),K),bindings:[{binding:1,source:st},{binding:2,source:fe.vq},{binding:3,source:ve},{binding:4,source:o[0]},{binding:Mc,source:fe.vs}],workgroups:[G(f,de(fe.geometry),m,`${w} \u2462PV i8a8`),G(ke.rows,me(fe.geometry),m,`${w} \u2462PV i8a8`),G(l,1,m,`${w} \u2462PV i8a8`)]}):r.dispatch({key:fe.key,pipeline:fe.pipeline,layout:fe.layout,roles:fe.roles,params:e.writeParams(e3(ke.rows,f,p,v?$:void 0,xe),K),bindings:[{binding:1,source:st},{binding:2,source:q[2]},{binding:3,source:ve},{binding:4,source:o[0]}],workgroups:[G(f,re(U),m,`${w} \u2462PV`),G(ke.rows,J(U),m,`${w} \u2462PV`),G(l,1,m,`${w} \u2462PV`)]}),r.releaseTemp(ve),r.releaseTemp(st)}fe.kind==="i8a8"&&(r.releaseTemp(fe.vs),r.releaseTemp(fe.vq),r.releaseTemp(fe.vt)),Z.kind==="i8a8"&&(r.releaseTemp(Z.ks),r.releaseTemp(Z.kq),r.releaseTemp(Z.qs),r.releaseTemp(Z.qq));for(let ke of[...I].reverse())ke!==void 0&&r.releaseTemp(ke)},Jc=(e,t,n,o)=>{let r=e.node.states[t];if(r===void 0)throw new b(`${o}: no '${t}' in the states field`);let s=n.shapes.get(r);if(s===void 0)throw new b(`${o}: state slot '${r}' has no resolved capacity (a node that references state cannot be built for a run without a GenerationContext)`);return{name:r,shape:s}},f3=async(e,t,n,o,r,s)=>{let[a,i]=t.inputShapes,c=`attention (states) [${a.join(",")}] \xD7 [${i.join(",")}]`,[u,l,d,p]=a,f=l/i[1],h=f>1,m=Jc(t,"k",s,c),w=Jc(t,"v",s,c),g=m.shape[2],$=Dt(t.node.attrs,c)??0,v=xn($),k=eo(e.state.fullStateStorage,v),_=Is(t.node.attrs,c),x=pp(c,"states",e.state);if(x!==void 0)throw new b(x);s.chunkRows.add(d),v||(s.fullCapacities.set(m.name,g),s.fullCapacities.set(w.name,g));let A=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,S=u*l,{colCap:T,fusedStatsPv:N,blocks:L}=Yc({batchHeads:S,chunkRows:d,capacity:g,window:$,fuseStatsPv:up(e.state.stateAttentionReduce,k)},Hn(e.state.gpu.limits.maxStorageBufferBindingSize,e.state.attentionRowBlockMaxBytes),e.state.rowBlockSplit),{qk:M,pv:P}=n3({where:c,chunkRows:d,depth:p,kvRepeat:f,sliding:v,reduce:e.state.stateAttentionReduce,fusedStatsPv:N,bidirectionalRows:s.bidirectional}),I=M.id==="qk-folded"?P2(M.heads,k):M.id==="qk-parallel"?E2(v,h,k):M.id==="qk-tiled"?N2(v,h,d,k,M.bidirectional):A2(v,h,k),q=M2(v),Y=P.id==="stats-pv-fused"?qy(v,h):P.id==="pv-tiled"?L2(v,h,d,k):P.id==="pv-parallel"?C2(v,h,k):B2(v,h,k),oe=await e.state.cache.get(I,M.id==="qk-folded"?H2(M.heads,k):M.id==="qk-parallel"?V2(v,h,k):M.id==="qk-tiled"?Mb(v,h,d,k,M.bidirectional):K2(v,h,k)),se=N?void 0:await e.state.cache.get(q,Y2(v)),z=await e.state.cache.get(Y,P.id==="stats-pv-fused"?Uy(v,h):P.id==="pv-tiled"?Bb(v,h,d,k):P.id==="pv-parallel"?J2(v,h,k):Q2(v,h,k));for(let U of L){let ie={rowsBlock:U.rows,rowOffset:U.offset,chunkRows:d,depth:p,kvRepeat:f,window:$,capacity:g,colCap:T,scale:_},$e,We=()=>$e??=e.writeParams(yh(ie),K),Bn=M.id==="qk-tiled"?e.writeParams(eb(ie),K):We(),Z=P.id==="pv-tiled"?e.writeParams(tb(ie),K):We(),Ie={batchHeads:S,rowsBlock:U.rows,rowOffset:U.offset,depth:p,window:$},Ne=r.allocTemp(U.scoreBytes),fe=N?void 0:r.allocTemp(U.statsBytes);r.dispatch({key:I,pipeline:oe.pipeline,layout:oe.layout,roles:oe.roles,params:Bn,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:{kind:"state",name:m.name}},{binding:4,source:Ne},{binding:5,source:{kind:"lengths"}}],workgroups:(Xe,Ye)=>M.id==="qk-folded"?sb(Ie,M.heads,Xe,Ye,A,`${c} \u2460QK`):M.id==="qk-parallel"?rb(Ie,Xe,Ye,A,`${c} \u2460QK`):M.id==="qk-tiled"?ab(Ie,d,Xe,Ye,A,`${c} \u2460QK`):ob(Ie,Xe,Ye,A,`${c} \u2460QK`)}),se!==void 0&&fe!==void 0&&r.dispatch({key:q,pipeline:se.pipeline,layout:se.layout,roles:se.roles,params:e.writeParams(xh(S,U.rows,U.offset,T,$),K),bindings:[{binding:1,source:Ne},{binding:2,source:fe},{binding:3,source:{kind:"lengths"}}],workgroups:(Xe,Ye)=>ib(Ie,Ye,A,`${c} \u2461stats`)}),r.dispatch({key:Y,pipeline:z.pipeline,layout:z.layout,roles:z.roles,params:Z,bindings:[{binding:1,source:Ne},...fe===void 0?[]:[{binding:2,source:fe}],{binding:3,source:n[2]},{binding:4,source:{kind:"state",name:w.name}},{binding:5,source:o[0]},{binding:6,source:{kind:"lengths"}}],workgroups:P.id==="pv-tiled"?ub(Ie,d,A,`${c} \u2462PV`):P.id==="pv-sequential"?cb(Ie,A,`${c} \u2462PV`):Sh(Ie,A,`${c} \u2462PV`)}),fe!==void 0&&r.releaseTemp(fe),r.releaseTemp(Ne)}},h3=async(e,t,n,o,r,s)=>{let a=t.inputShapes[0],i=`attention (readonly) [${a.join(",")}]`,[c,u,,l]=a,d=Jc(t,"k",s,i),p=Jc(t,"v",s,i),f=d.shape[2],h=u/d.shape[1],m=h>1,w=Dt(t.node.attrs,i)??0,g=xn(w),$=eo(e.state.fullStateStorage,g),v=Is(t.node.attrs,i),k=pp(i,"readonly",e.state);if(k!==void 0)throw new b(k);let _=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,x=c*u,{colCap:A,blocks:S}=Yc({batchHeads:x,chunkRows:1,capacity:f,window:w},Hn(e.state.gpu.limits.maxStorageBufferBindingSize,e.state.attentionRowBlockMaxBytes),e.state.rowBlockSplit),T=lb(g,m,$),N=db(g),L=pb(g,m,$),M=await e.state.cache.get(T,fb(g,m,$)),P=await e.state.cache.get(N,hb(g)),I=await e.state.cache.get(L,mb(g,m,$));for(let q of S){let Y={rowsBlock:q.rows,rowOffset:q.offset,chunkRows:1,depth:l,kvRepeat:h,window:w,capacity:f,colCap:A,scale:v},oe=e.writeParams(yh(Y),K),se={batchHeads:x,rowsBlock:q.rows,rowOffset:q.offset,depth:l,window:w},z=r.allocTemp(q.scoreBytes),U=r.allocTemp(q.statsBytes);r.dispatch({key:T,pipeline:M.pipeline,layout:M.layout,roles:M.roles,params:oe,bindings:[{binding:1,source:n[0]},{binding:2,source:{kind:"state",name:d.name}},{binding:3,source:z},{binding:4,source:{kind:"lengths"}}],workgroups:ie=>gb(se,ie,_,`${i} \u2460'QK(ro)`)}),r.dispatch({key:N,pipeline:P.pipeline,layout:P.layout,roles:P.roles,params:e.writeParams(xh(x,q.rows,q.offset,A,w),K),bindings:[{binding:1,source:z},{binding:2,source:U},{binding:3,source:{kind:"lengths"}}],workgroups:wb(se,_,`${i} \u2461stats(ro)`)}),r.dispatch({key:L,pipeline:I.pipeline,layout:I.layout,roles:I.roles,params:oe,bindings:[{binding:1,source:z},{binding:2,source:U},{binding:3,source:{kind:"state",name:p.name}},{binding:4,source:o[0]},{binding:5,source:{kind:"lengths"}}],workgroups:$b(se,_,`${i} \u2462'PV(ro)`)}),r.releaseTemp(U),r.releaseTemp(z)}},m3=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=`state_append [${s.join(",")}]`,i=Jc(t,"slot",r,a),c=i.shape[2],u=Dt(t.node.attrs,a)??0,l=xn(u),d={kvPlanes:s[0]*s[1],chunkRows:s[2],depth:s[3],capacity:c,window:u};r.chunkRows.add(s[2]),l||r.fullCapacities.set(i.name,c);let p=eo(e.state.fullStateStorage,l),f=s3(l,p),{pipeline:h,layout:m,roles:w}=await e.state.cache.get(f,a3(l,p)),g=e.state.gpu.limits.maxComputeWorkgroupsPerDimension;o.dispatch({key:f,pipeline:h,layout:m,roles:w,params:e.writeParams(i3(d,p),K),bindings:[{binding:1,source:n[0]},{binding:2,source:{kind:"state",name:i.name}},{binding:3,source:{kind:"lengths"}}],workgroups:($,v)=>c3(p==="f16"?{...d,depth:d.depth/2}:d,v,g,a)})},YP=async(e,t,n,o,r,s,a)=>{let i=await g3(e,t,n,r,a),c=Uv(r.cols),u=e.state.attentionI8a8Dot==="dp4a",l=e.state.geometryProfile.i8a8.attentionQk,d=Td(c,u,o,l,s),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(d,Rd(c,u,o,l,s));return{kind:"i8a8",key:d,pipeline:p,layout:f,roles:h,geometry:l,...i}},g3=async(e,t,n,o,r)=>{let{batch:s,rows:a,cols:i,depth:c}=o,u=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,l=u3(o),d=t.allocTemp(l.qq),p=t.allocTemp(l.qs),f=t.allocTemp(l.kq),h=t.allocTemp(l.ks),m=Ws(c),w=async(g,$,v,k,_)=>{let x=_===void 0?Tc(m):jk(m),{pipeline:A,layout:S,roles:T}=await e.state.cache.get(x,_===void 0?Rc(m):Gk(m));t.dispatch({key:x,pipeline:A,layout:S,roles:T,params:e.writeParams(_===void 0?Kr(k,c):Dk(k,c,_,r.heads),K),bindings:[{binding:1,source:g},{binding:2,source:$},{binding:3,source:v}],workgroups:[Q(k,m.rowsPerGroup,u),1,1]})};return await w(n[0],d,p,s*a,r.q?a:void 0),await w(n[1],f,h,s*i,r.k?i:void 0),{qq:d,qs:p,kq:f,ks:h}},QP=async(e,t,n,o,r,s,a)=>{let i=await w3(e,t,n,r,a,"whole"),c=Fv(r.depth),u=e.state.attentionI8a8Dot==="dp4a",l=e.state.geometryProfile.i8a8.attentionPv,d=Pd(c,u,o,l,s),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(d,Nd(c,u,o,l,s));return{kind:"i8a8",key:d,pipeline:p,layout:f,roles:h,geometry:l,...i}},w3=async(e,t,n,o,r,s)=>{let{batch:a,cols:i,depth:c}=o,u=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,l=Dg(o,s).pv,d=t.allocTemp(l.vt),p=t.allocTemp(l.vq),f=t.allocTemp(l.vs);if(r.v){let{pipeline:$,layout:v,roles:k}=await e.state.cache.get(Lg,o3),_=r.heads*c,x=`${r.where} V\u1D40 transpose`;t.dispatch({key:Lg,pipeline:$,layout:v,roles:k,params:e.writeParams(r3(i,_),K),bindings:[{binding:1,source:n[2]},{binding:2,source:d}],workgroups:[G(_,pn,u,x),G(i,pn,u,x),G(a/r.heads,1,u,x)]})}else await JP(e,t,n[2],d,o);let h=ZP(a*c,i,s),{pipeline:m,layout:w,roles:g}=await e.state.cache.get(h.key,h.wgsl);return t.dispatch({key:h.key,pipeline:m,layout:w,roles:g,params:e.writeParams(h.params,K),bindings:[{binding:1,source:d},{binding:2,source:p},{binding:3,source:f}],workgroups:[Q(a*c,h.geometry.rowsPerGroup,u),1,1]}),{vt:d,vq:p,vs:f}},ZP=(e,t,n)=>{if(n==="tiled"){let r=Kk(t);return{geometry:r,key:Vk(r),wgsl:Hk(r),params:Xk(e,t)}}if(n!==qs(t))throw new b(`attention V\u1D40 quantisation: N = ${t} takes the '${qs(t)}' key axis, but its reader takes '${n}' (\u2462PV's i8a8 reads only 'whole')`);if(n==="whole"){let r=Ws(t);return{geometry:r,key:Tc(r),wgsl:Rc(r),params:Kr(e,t)}}let o=zk(t);return{geometry:o,key:qk(o),wgsl:Uk(o),params:Fk(e,t)}},JP=async(e,t,n,o,r)=>{let{batch:s,cols:a,depth:i}=r,c=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,u={dtype:"f32"},l=bc(u),{pipeline:d,layout:p,roles:f}=await e.state.cache.get(l,kc(u));t.dispatch({key:l,pipeline:d,layout:p,roles:f,params:e.writeParams(_c([s,i,a],vc([s,a,i],[0,2,1]),0),Xn),bindings:[{binding:1,source:n},{binding:2,source:o}],workgroups:[Q(s*i*a,qr,c),1,1]})},eN=async(e,t,n,o,r,s,a)=>{let{batch:i,rows:c,cols:u,depth:l}=r,d=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,p=`${s.where} online`,f=await g3(e,t,n,r,a),{keyWords:h}=s,m=await w3(e,t,n,r,a,h),w=e.state.attentionI8a8Dot==="dp4a",g=e_(w,l,s.reduce,s.output,h),{pipeline:$,layout:v,roles:k}=await e.state.cache.get(g,n_(w,l,s.reduce,s.output,h));for(let _ of jg(c,{batch:i,cols:u,depth:l}))t.dispatch({key:g,pipeline:$,layout:v,roles:k,params:e.writeParams(t_(c,u,_.offset,s.scale,h,s.output==="bshd"?a.heads:void 0),K),bindings:[{binding:1,source:f.qq},{binding:2,source:f.kq},{binding:3,source:m.vq},{binding:4,source:o},{binding:5,source:f.qs},{binding:6,source:f.ks},{binding:7,source:m.vs}],workgroups:[G(_.rows,On,d,p),G(i,1,d,p),1]});t.releaseTemp(m.vs),t.releaseTemp(m.vq),t.releaseTemp(m.vt),t.releaseTemp(f.ks),t.releaseTemp(f.kq),t.releaseTemp(f.qs),t.releaseTemp(f.qq)};var tN={exact:!0,reorder:!0},Fg=["linear","attention","rms_norm"],$3=(e,t)=>typeof e=="string"&&Object.hasOwn(tN,e)?void 0:`${t} ${Ae(e)} must be "exact" or "reorder"`,v3=e=>{if(e===void 0)return;if(typeof e!="object"||e===null||Array.isArray(e))return`options.numerics must be an object { level?, ops? } (got ${Ae(e)})`;let t={...e};for(let s of Object.keys(t))if(s!=="level"&&s!=="ops")return`options.numerics.${s} is not a field`;if(t.level!==void 0){let s=$3(t.level,"options.numerics.level");if(s!==void 0)return s}let n=t.ops;if(n===void 0)return;if(typeof n!="object"||n===null||Array.isArray(n))return`options.numerics.ops must be an object of op kind \u2192 level (got ${Ae(n)})`;let o={...n},r=Fg;for(let[s,a]of Object.entries(o)){if(!r.includes(s))return`options.numerics.ops.${s} is not an op kind (${Fg.join(" / ")})`;if(a===void 0)continue;let i=$3(a,`options.numerics.ops.${s}`);if(i!==void 0)return i}},_3=e=>{let t=e?.level??"exact";return{linear:e?.ops?.linear??t,attention:e?.ops?.attention??t,rms_norm:e?.ops?.rms_norm??t}},b3=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),k3=(e,t)=>Object.keys(e).every(n=>t.includes(n)),y3=e=>{if(e===void 0||!b3(e)||!k3(e,["level","ops"]))return e;let{level:t,ops:n}=e,o=t===void 0?{}:{level:t};if(n===void 0)return o;if(!b3(n))return{...o,ops:n};if(!k3(n,Fg))return e;let{linear:r,attention:s,rms_norm:a}=n;return{...o,ops:{...r===void 0?{}:{linear:r},...s===void 0?{}:{attention:s},...a===void 0?{}:{rms_norm:a}}}};var x3=Object.freeze({}),S3=(e,t)=>{if(e===void 0)return;if(typeof e!="object"||e===null||Array.isArray(e))return`${t} must be an object { linearGemv?, linearGemvPlanes?, rmsNorm?, stateAttention? }`;let n={...e};for(let[o,r]of Object.entries(n))if(r!==void 0)if(o==="linearGemv"||o==="rmsNorm"){if(r!=="subgroup32")return`${t}.${o} must be "subgroup32" or omitted`}else if(o==="stateAttention"){if(r!=="parallel")return`${t}.stateAttention must be "parallel" or omitted`}else if(o==="linearGemvPlanes"){if(r!==!0)return`${t}.linearGemvPlanes must be true or omitted`}else return`${t}.${o} is not a field`},A3=e=>typeof e!="object"||e===null||Array.isArray(e)?e:{...e};var nN={f32:!0,a8:!0,f16:!0},oN={f32:!0,a8:!0},rN={f32:!0,f16:!0,a8:!0},sN={f32:!0,f16:!0,none:!0},aN={f32:!0,f16:!0};var iN=(e,t,n,o,r)=>{let a=[["linearCompute",e,nN],["convCompute",t,oN],["attentionCompute",n,rN],["attentionScoreStorage",o,sN],["fullStateStorage",r,aN]].filter(([,i,c])=>typeof i!="string"||!Object.hasOwn(c,i)).map(([i,c,u])=>`  - ${i}: ${typeof c=="string"?JSON.stringify(c):typeof c} (accepted: ${Object.keys(u).map(l=>`'${l}'`).join(" / ")})`);if(a.length!==0)return`SessionOptions: execution knobs outside the accepted set: ${a.length} (no silent fallback to the default):
${a.join(`
`)}
Check the spelling (linearCompute 'i8a8' was renamed to 'a8' in 0.5.0)`},Kg=e=>{if(e===void 0)return;if(typeof e!="object"||e===null)return`options.expertCache must be an object { slots, hostBytes? } (got ${e===null?"null":typeof e})`;let t=e.slots;if(Array.isArray(t))for(let o=0;o<t.length;o+=1){let r=t[o];if(typeof r!="number"||!Number.isSafeInteger(r)||r<1)return`options.expertCache.slots[${o}] ${Ae(r)} must be a positive safe integer (one entry per routed layer)`}else if(typeof t!="number"||!Number.isSafeInteger(t)||t<1)return`options.expertCache.slots ${Ae(t)} must be a positive safe integer (or an array of one per routed layer)`;let n=e.hostBytes;if(n!==void 0&&(!Number.isSafeInteger(n)||n<1))return`options.expertCache.hostBytes ${Ae(n)} must be a positive safe integer (bytes of experts held in RAM)`},Vs=e=>{let t=e[Pn]??x3,n=_3(e.numerics),o=e.linearCompute??"f32",r=n.linear==="reorder"&&o==="f32",s=n.rms_norm==="reorder"&&t.rmsNorm==="subgroup32"?"subgroup32":"workgroup",a=n.attention!=="reorder"?"sequential":t.stateAttention==="parallel"?"parallel":"parallel-fused",i=r?t.linearGemv==="subgroup32"&&e.packedStaticQuantize!==!0?"parallel-subgroup32":"parallel":"sequential";return{rmsNormReduce:s,linearGemvPlanes:r&&t.linearGemvPlanes===!0,linearCompute:o,convCompute:e.convCompute??"f32",attentionCompute:e.attentionCompute??"f32",attentionScoreStorage:e.attentionScoreStorage??"f32",stateAttentionReduce:a,linearGemvReduce:i,fullStateStorage:e.fullStateStorage??"f32",planBackingBudgetBytes:e.planBackingBudgetBytes??Hc}},Zr=e=>{let t=v3(e.numerics);if(t!==void 0)return t;let n=S3(e[Pn],"options[REORDER_STRATEGIES]");if(n!==void 0)return n;if(e.packedStaticQuantize!==void 0&&typeof e.packedStaticQuantize!="boolean")return"options.packedStaticQuantize must be a boolean";if(e.integerGemv!==void 0&&typeof e.integerGemv!="boolean")return"options.integerGemv must be a boolean";let o=Kg(e.expertCache);if(o!==void 0)return o;let{linearCompute:r,convCompute:s,attentionCompute:a,attentionScoreStorage:i,linearGemvReduce:c,fullStateStorage:u,planBackingBudgetBytes:l}=Vs(e),d=iN(r,s,a,i,u);if(d!==void 0)return d;if(e.packedStaticQuantize===!0&&(c!=="parallel"||r!=="f32"))return'packedStaticQuantize needs linear at the level "reorder" (numerics) with linearCompute "f32": it is a form of the parallel GEMV';if(e.integerGemv===!0&&e.packedStaticQuantize!==!0)return'integerGemv requires packedStaticQuantize: true (with linear at the level "reorder" and linearCompute "f32")';if(!Number.isSafeInteger(l)||l<0)return`options.planBackingBudgetBytes ${Ae(l)} must be a non-negative safe integer`;let p=e.linearGemvRowsThreadTarget;if(p!==void 0&&(!Number.isSafeInteger(p)||p<1))return`options.linearGemvRowsThreadTarget ${Ae(p)} must be a safe integer of at least 1`;let f=e.attentionRowBlockMaxBytes;if(f!==void 0&&(!Number.isSafeInteger(f)||f<1))return`options.attentionRowBlockMaxBytes ${Ae(f)} must be a positive safe integer`;if(i==="f16"&&a==="f16")return"attentionScoreStorage 'f16' and attentionCompute 'f16' cannot be given together (attentionCompute 'f16' is a different storage form that holds S as array<f16> \u2014 to halve S without shader-f16, set attentionCompute to 'f32' or 'a8')";if(i==="none"&&a!=="a8")return"attentionScoreStorage 'none' (the online kernel) is implemented only with attentionCompute 'a8'"};var cN=(e,t)=>{if(e===void 0||e==="all")return e;let n=e;if(!Array.isArray(n)||!n.every(r=>typeof r=="string"))throw new b(`options[DISABLED_FUSION_RULES] must be "all" or an array of rule names (got ${Ae(n)})`);let o=new Set(n);return kg(t,o),o},fp=(e,t)=>{let n=Vs(e);return{packedStaticQuantize:e.packedStaticQuantize??!1,integerGemv:e.integerGemv??!1,linearGemvPlanes:n.linearGemvPlanes,linearGemvReduce:n.linearGemvReduce,linearCompute:n.linearCompute,attentionCompute:n.attentionCompute,attentionScoreStorage:n.attentionScoreStorage,rmsNormReduce:n.rmsNormReduce,rowBlockSplit:e[Ka],disabledFusionRules:cN(e[Va],t),attentionRowBlockMaxBytes:e.attentionRowBlockMaxBytes}},E3=e=>new Map([...e].flatMap(([t,n])=>{switch(n.seat){case"i4":case"i4f16":return[[t,{storage:n.seat,groupSize:n.groupSize}]];case"f16":case"bf16":case"i8":case"i2":return[[t,{storage:n.seat}]];default:return[]}})),hp=(e,t)=>new Set([...[...e].flatMap(([n,o])=>o.seat==="shared"?[n]:[]),...t?.flatMap(n=>n.weights.map(o=>o.name))??[]]),uN=e=>new Map([...e].flatMap(([t,n])=>n.storage==="i4f16"?[]:[[t,n.storage==="i4"?{storage:n.storage,groupSize:n.groupSize}:{storage:n.storage}]])),mp=e=>{let{knobs:t}=e,n=t.linearGemvReduce==="parallel"||t.packedStaticQuantize||t.linearCompute==="a8"?uN(e.residentWeights):void 0;return{rules:e.rules,...t.disabledFusionRules===void 0?{}:{disabledRules:t.disabledFusionRules},useCounts:e.useCounts,packedStaticQuantize:t.packedStaticQuantize,integerGemv:t.integerGemv,linearGemvPlanes:t.linearGemvPlanes,linearGemvReduce:t.linearGemvReduce,linearCompute:t.linearCompute,attentionCompute:t.attentionCompute,attentionScoreStorage:t.attentionScoreStorage,...e.attentionDevice===void 0?{}:{attentionDevice:e.attentionDevice},linearGemv:e.linearGemv,...n===void 0?{}:{weightLayouts:n},weightsNotF32:new Set([...e.residentWeights.keys(),...e.sharedOrPooledWeights]),rmsNormReduce:t.rmsNormReduce,outputNames:e.outputNames,limits:e.limits,...t.rowBlockSplit===void 0?{}:{rowBlockSplit:t.rowBlockSplit},...t.attentionRowBlockMaxBytes===void 0?{}:{attentionRowBlockMaxBytes:t.attentionRowBlockMaxBytes}}};var T3=e=>`${e}: int4-sym-g-f16 (f16 steps) is read by expert_linear only`,lN=new Set(["f32","i4","i4f16"]),Vg=e=>{let t=Rv(e),n=Pv(e),o=Ov(e),r=Iv(e),s=Nv(e),a=Ev(e),i=new Map;for(let[c,u]of Object.entries(e.initializers)){let l=`initializer '${c}'`,d=e.values[c].shape.map(Number),p=j(d);if(u.shared!==void 0){let S=a.get(c);i.set(c,{seat:"shared",eligible:t.has(c),i4Eligible:n.has(c),i2Eligible:o.has(c),...S===0||S===1?{consumerAxis:S}:{}});continue}let{codec:f,groupSize:h,rowAxis:m}=u.storage,w=en(f),g=s.has(c);if(g&&!lN.has(w))throw new b(`${l}: expert_linear reads f32 / int4-sym-g / int4-sym-g-f16 weights only, not '${f}'`);if(w==="i4f16"&&!r.has(c))throw new b(T3(l));let $;try{$=dl(f,p,l)}catch(S){throw new b(S instanceof Error?S.message:String(S))}if(w==="f32"||w==="i32"){i.set(c,{seat:"raw",payloadBytes:$});continue}if(!(w==="i4"?t.has(c)&&n.has(c):w==="i2"?t.has(c)&&o.has(c):t.has(c))){if(g||w==="i4f16")throw new b(`${l}: an expert_linear weight is never expanded to f32 on the host, and this ${f} weight cannot stay resident (it is also consumed outside a weight slot, by an op without an i4 decode path, or is a graph output)`);i.set(c,{seat:"expanded",payloadBytes:$,expandedBytes:p*4});continue}if(w==="f16"||w==="bf16"){i.set(c,{seat:w,payloadBytes:$});continue}let k=m??0;if(h===void 0)throw new b(`${l}: quantized codec '${f}' but no groupSize`);let _=a.get(c);if(_!==void 0&&_!==k)throw new b(`${l}: the declared rowAxis ${k} differs from the consuming op's channel axis ${_}`);if(d[k]===void 0)throw new b(`${l}: weight [${d.join(",")}] has no row axis ${k}`);let A=gi(f,j(fr(d,k,h)),l);if(w==="i8"||w==="i2"){i.set(c,{seat:w,payloadBytes:$,scaleBytes:A,rowAxis:k});continue}if(w!=="i4"&&w!=="i4f16"){let S=w;throw new b(`${l}: unhandled codec layout ${JSON.stringify(S)}`)}if(k!==0)throw new b(`${l}: group quantization (${f}) supports rowAxis 0 only (declared ${k})`);i.set(c,{seat:w,payloadBytes:$,scaleBytes:A,groupSize:h})}return i},dN=(e,t)=>{let n=en(e);if(n==="f32"||n==="i32")return"raw";if(n==="i4f16")throw new b(T3(`lender codec '${e}'`));return(n==="i4"?t.eligible&&t.i4Eligible:n==="i2"?t.eligible&&t.i2Eligible:t.eligible)?n:"expanded"},tu=class{[B];constructor(t){this[B]=t}},R3=(e,t,n,o)=>{let r=Object.entries(e.initializers).filter(([,c])=>c.shared!==void 0).map(([c])=>c),s=Object.keys(o??{}),a=r.filter(c=>!Object.hasOwn(o??{},c)),i=s.filter(c=>!r.includes(c));if(a.length>0||i.length>0)throw new b(`options.sharedWeights does not match the graph's shared declarations: missing [${a.join(", ")}] / extra [${i.join(", ")}] (exactly one per shared declaration, none missing or extra, MUST)`);return r.map(c=>{let u=(o??{})[c];if(!(u instanceof tu))throw new b(`sharedWeights['${c}']: not a SharedWeight (${typeof u}) \u2014 pass what the lending Session's exportWeight returned`);let l=u[B],d=`sharedWeights['${c}' (lender initializer '${l.initializer}')`;if(l.gpu!==n)throw new b(`${d}: lender and borrower GpuContexts (devices) differ`);let p=e.values[c].shape.map(Number);if(p.length!==l.shape.length||p.some((g,$)=>g!==l.shape[$]))throw new b(`${d}: the declared shape [${p.join(",")}] differs from the lender's [${l.shape.join(",")}]`);let f=e.values[c].dtype;if(f!==l.dtype)throw new b(`${d}: the semantic dtype '${f}' differs from the lender's '${l.dtype}' (the resident form is the same, so the residency class check cannot tell them apart and the same bytes would be read as another type)`);let h=t.get(c);if(h===void 0||h.seat!=="shared")throw new b(`${d}: the residency class is not shared (broken bookkeeping)`);let m=dN(l.codec,h),w=m==="i8"||m==="i2"?h.consumerAxis??0:void 0;if(m!==l.seat||w!==l.rowAxis)throw new b(`${d}: the consuming residency class is not compatible with the lender's (borrower class '${m}'${w===void 0?"":`, row axis ${w}`}, lender class '${l.seat}'${l.rowAxis===void 0?"":`, row axis ${l.rowAxis}`}) \u2014 the same buffer would be read two ways`);return{name:c,shared:u}})},Hg=e=>{let t=[],n=(o,r,s,a)=>{t.push({name:o,seat:r,kind:s,byteLength:on(a),declaredBytes:a})};for(let[o,r]of e)r.seat!=="shared"&&(n(o,r.seat,"payload",r.seat==="expanded"?r.expandedBytes:r.payloadBytes),(r.seat==="i8"||r.seat==="i4"||r.seat==="i4f16"||r.seat==="i2")&&n(o,r.seat,"scale",r.scaleBytes));return t},pN=e=>e.kind==="scale"?"scale":e.seat==="expanded"?"payload (decoded to f32)":"payload",O3=(e,t)=>{let n=[["maxStorageBufferBindingSize",t.maxStorageBufferBindingSize],["maxBufferSize",t.maxBufferSize]],o=[];for(let r of Hg(e)){let s=n.filter(([,a])=>r.byteLength>a).map(([a,i])=>`exceeds ${a} ${i} bytes by ${r.byteLength-i} bytes`);s.length!==0&&o.push(`  - initializer '${r.name}' ${pN(r)} (residency class ${r.seat}, allocated ${r.byteLength} bytes): ${s.join(", ")}`)}if(o.length!==0)throw new b(`${o.length} weight buffers exceed the device limits (detected before allocation):
${o.join(`
`)}
The limits are per buffer, so splitting into blocks (pieces) does not resolve it \u2014 re-export with a smaller storage dtype, or split the weight and rebuild the graph`)};var fN=32,hN=128*2**20,mN=(e,t)=>Math.max(1,Math.min(fN,Math.floor(hN/e),t)),P3=(e,t)=>{if(!Number.isSafeInteger(e)||e<0||!Number.isSafeInteger(t)||t<1)throw new b(`expert load: ${e} experts through ${t} ring slots (broken bookkeeping)`);return Array.from({length:Math.ceil(e/t)},(n,o)=>({first:o*t,count:Math.min(t,e-o*t)}))},gN=(e,t,n,o)=>{let r=`options.expertCache: expert weight '${e}'`,[s,a,i]=n,c=(u,l)=>{if(!Number.isSafeInteger(u)||!Number.isSafeInteger(l)||u%4!==0||l%4!==0)throw new b(`${r}: one expert is ${u} bytes of codes and ${l} bytes of steps \u2014 a slot needs whole u32 words`)};if(t?.seat==="raw"){let u=t.payloadBytes/s;return c(u,0),{plan:{name:e,storage:"f32",codesBytes:u,stepsBytes:0},pool:{seat:"raw",payloadBytes:o*u}}}if(t?.seat==="i4"||t?.seat==="i4f16"){let u=t.payloadBytes/s,l=a*i/t.groupSize*mi(t.seat==="i4"?"int4-sym-g":"int4-sym-g-f16");return c(u,l),{plan:{name:e,storage:t.seat,groupSize:t.groupSize,codesBytes:u,stepsBytes:l},pool:{...t,payloadBytes:o*u,scaleBytes:o*l}}}throw new b(`${r}: planned as '${t?.seat}' (f32 / i4 / i4f16 only)`)},gp=(e,t,n)=>{let o=Kg(n);if(o!==void 0)throw new b(o);let r="options.expertCache",{slots:s,hostBytes:a}=n,i=St.get(Le);if(i===void 0)throw new b(`${Le} has no weight slot (broken op table)`);let c=new Map,u=new Map;for(let _ of e.nodes){if(_.op!==Le)continue;let x=_.ins[1],A=_.ins[i],S=Object.hasOwn(e.initializers,A)?e.initializers[A]:void 0;if(S===void 0||S.shared===!0)throw new b(`${r}: expert_linear weight '${A}' is ${S===void 0?"not an initializer":"borrowed (shared)"} \u2014 the cache pools the Session's own initializers only`);let T=u.get(A);if(T!==void 0&&T!==x)throw new b(`${r}: weight '${A}' is read under two routings ('${T}' and '${x}') \u2014 one pool follows one slot table`);u.set(A,x);let N=c.get(x)??[];N.includes(A)||N.push(A),c.set(x,N)}if(c.size===0)throw new b(`${r} needs a graph with expert_linear (this graph has none)`);e.nodes.forEach((_,x)=>{_.ins.forEach((A,S)=>{if(u.has(A)&&(_.op!==Le||S!==i))throw new b(`${r}: expert weight '${A}' is also input ${S} of nodes[${x}] (${_.op}) \u2014 a pool is read at expert_linear's weight slot only`)})});for(let _ of e.outputs)if(u.has(_))throw new b(`${r}: expert weight '${_}' is a graph output`);let l=typeof s=="number"?new Array(c.size).fill(s):s;if(l.length!==c.size)throw new b(`${r}.slots has ${l.length} entries for ${c.size} routed layers (one per routed layer, in the graph order of their topk nodes)`);let d=[],p=new Map(t),f,h;for(let[_,x]of e.nodes.entries()){let A=x.outs[1],S=x.op===Cr&&A!==void 0?c.get(A):void 0;if(A===void 0||S===void 0)continue;let T=Vo(x.attrs,`nodes[${_}] (topk)`);if(h!==void 0&&T!==h)throw new b(`${r}: the routed topk nodes pick ${h} and ${T} experts \u2014 every layer needs the same k`);h=T;let N=l[d.length],L=0,M=S.map(P=>{let I=e.values[P].shape.map(Number),q=I[0];if(f!==void 0&&q!==f)throw new b(`${r}: expert weights hold ${f} and ${q} experts \u2014 every layer needs the same E`);f=q;let{plan:Y,pool:oe}=gN(P,t.get(P),I,N);p.set(P,oe);let se={...Y,entryCodesAt:L,entryStepsAt:L+Y.codesBytes};return L+=Y.codesBytes+Y.stepsBytes,se});d.push({index:A,slots:N,weights:M,entryBytes:L})}if(f===void 0||h===void 0||d.length!==c.size)throw new b(`${r}: an expert_linear index is not the index output of a topk`);for(let[_,x]of d.entries())if(x.slots<h||x.slots>f)throw new b(`${r}.slots${typeof s=="number"?"":`[${_}]`} ${x.slots} must be from the topk k ${h} to the experts E ${f}`);let m=d.map(_=>_.entryBytes),w=Math.min(...m);if(a!==void 0&&a<w)throw new b(`${r}.hostBytes ${a} holds no expert (one expert of a routed layer is ${w} bytes)`);let g=Math.max(...m),$=e.outputs,v=d.map(_=>_.index).filter(_=>!$.includes(_)),k=d.reduce((_,x)=>_+x.slots,0);return{experts:f,picks:h,hostBytes:a,layers:d,ring:{slots:mN(g,k),slotBytes:g},graph:{...e,outputs:[...$,...v]},declaredOutputs:$,residency:p,tableBytes:f*4}},wN=(e,t,n)=>{let o=`options.expertCache: weight '${e.name}'`,r=(i,c,u)=>{let l=new Map;for(let d of i){let[p,f]=d.rows;if(d.payloadBytes!==(f-p)*c)throw new b(`${o}: ${u} block '${d.id}' carries ${d.payloadBytes} bytes for rows [${p}, ${f}), not ${c} per expert`);for(let h=p;h<f;h+=1)l.set(h,{block:d.id,offset:(h-p)*c,length:c})}return Array.from({length:n},(d,p)=>{let f=l.get(p);if(f===void 0)throw new b(`${o}: no ${u} block covers expert ${p}`);return f})},s=r(t.blocks,e.codesBytes,"codes");if(e.storage==="f32")return{codes:s,steps:void 0};let a=t.scale;if(a===void 0)throw new b(`${o}: ${e.storage} but no scale`);return{codes:s,steps:r(a.pieces??[a],e.stepsBytes,"steps")}},N3=(e,t)=>{let n=t?.ranges;if(t===void 0||n===void 0)throw new b("options.expertCache: the container cannot read byte ranges of its blocks (BoundContainer.ranges) \u2014 a miss could not load one expert");return{ranges:e.layers.map(r=>r.weights.map(s=>{let a=t.supplies.get(s.name);if(a===void 0)throw new b(`options.expertCache: weight '${s.name}' has no supply`);let i=wN(s,a,e.experts);for(let c of[...i.codes,...i.steps??[]])if(n.cost(c.block)==="scan")throw new b(`options.expertCache: a range read of block '${c.block}' (weight '${s.name}') re-reads the whole block \u2014 each miss would read it again for one expert`);return i})),reader:n}},I3=(e,t,n,o)=>{if(o.length>e)throw new b(`expert load: one layer needs ${o.length} distinct experts, more than its ${e} slots (load the routing of fewer rows)`);let r=new Set;for(let l=0;l<t.length;l+=1)t[l]>=0&&r.add(t[l]);let s=Array.from({length:e},(l,d)=>d).filter(l=>!r.has(l)),a=new Set(o),i=[...n].filter(l=>!a.has(l)),c=[],u=[];for(let l of o){if(t[l]>=0)continue;let d=s.shift();if(d!==void 0){c.push({expert:l,slot:d});continue}let p=i.shift(),f=p===void 0?-1:t[p];if(p===void 0||f<0)throw new b("expert load: no slot left for a missing expert (the recency list and the table disagree \u2014 broken bookkeeping)");u.push({expert:p,slot:f}),c.push({expert:l,slot:f})}return{load:c,evict:u}},M3=e=>e.flatMap((t,n)=>{let o=new Map(t.evict.map(({expert:r,slot:s})=>[s,r]));if(o.size!==t.evict.length)throw new b("expert load: two evictions of one slot (broken bookkeeping)");return t.load.map(({expert:r,slot:s})=>({layer:n,expert:r,slot:s,victim:o.get(s)}))}),Xg=(e,t,n)=>{let{picks:o}=e,r=t*e.rows*o;return[...new Set(e.ids.subarray(r,r+n*o))]},B3=(e,t)=>{let{rows:n,picks:o,ids:r}=e,s=n;return t.forEach((a,i)=>{let c=i*n*o;for(let u=c;u<c+s*o;u+=1)if(a[r[u]]<0){s=Math.floor((u-c)/o);break}}),s},wp=(e,t,n)=>{let{layers:o,rows:r,picks:s,ids:a}=e;if(o!==t.layers||s!==t.picks||!Number.isSafeInteger(r)||r<0||!(a instanceof Int32Array)||a.length!==o*r*s)throw new b(`${n}: the routing is not [${t.layers}, rows, ${t.picks}] i32 ids of this cache`);for(let i of a)if(i<0||i>=t.experts)throw new b(`${n}: routing id ${i} is not an expert in [0, ${t.experts})`)};var G3=Object.freeze(["Fusion the options passed do not describe: the estimate plans fusion as a Session built with the same options does (the fusion knobs, the fusionRules given, the weights' storage from the residency plan) and counts every fused step it plans, built-in or external, after fusion with the temporaries its rule declares, and the producers and permutes a node step absorbs as absent; a knob omitted is planned at the runtime default, so a window a Session folds under a knob the estimate was not given is counted in its unfused form","Quantized intermediates of linear i8a8 whose weight is borrowed (SessionOptions.sharedWeights \u2014 its storage is the lender's and unknown to the estimate, so the linear is counted as a plain one; with any other weight they are counted when linearCompute 'a8' is passed; every other fusion decision of the estimate reads a borrowed weight as f32 too, so a linear \u2192 static_quantize fold or a packed int8 pairing execution makes on the lender's storage is counted unfused), and the in-node temporaries of conv3d i8a8 (convCompute 'a8' \u2014 the estimate takes no convCompute). The in-node temporaries of attention are counted \u2014 the score S of states-form attention and the row statistics stateAttentionReduce needs, and the score S, row statistics and i8a8 quantized intermediates of the fused attention op with the head-major copies it makes for absorbed permutes (counted with the runtime default f32 unless attentionCompute / attentionScoreStorage is passed; without maxStorageBufferBindingSize only the shapes whose block count is the same on every device are counted [shapes that fit in one block under the WebGPU core default, and shapes whose attentionRowBlockMaxBytes is at most the core default], and no number is returned for the others) \u2014 and so are those of group_norm and of the two-phase argmax / topk","params buffers (kernel constants \u2014 resident for the Session's lifetime, content-addressed cache)","The implementation staging of queue.writeBuffer (not released until the submit completes)","The retirement window (slot backings retired by a budget overrun / the plan LRU eviction are not destroyed before the next plan's allocation and live until the cleanup after flush, so that run holds the retired backings and the new ones at the same time)"]),D3=Object.freeze([...G3,"The expert cache's staging ring (MAP_WRITE | COPY_SRC upload buffers of up to 32 experts \u2014 host-visible upload memory like the writeBuffer staging it replaces)"]),$N=Object.freeze([...D3,"The expert cache's host tier (expertCache.hostBytes of experts in RAM \u2014 host memory, not GPU memory)"]),kp=(e,t)=>{let n=e.get(t);if(n===void 0)throw new b(`Shape of value '${t}' is unresolved`);return n},W3=2,bN=e=>{let t=new Map;for(let o of e.inputs)t.set(o.name,o.shape);for(let[o,r]of Object.entries(e.values))t.set(o,r.shape);let n=new Set;for(let o of e.nodes)if(Object.keys(o.states).length!==0)for(let r of o.ins){let s=t.get(r)?.[W3];typeof s=="string"&&n.add(s)}return[...n]},kN=e=>{let t=new Set;for(let n of e)Object.keys(n.node.states).length!==0&&t.add(n.inputShapes[0][W3]);return t},C3=(e,t,n)=>{let o=rp(e,t),r=Oc(e);for(let s of Object.keys(o)){if(r.has(s))throw new b(`Binding '${s}' is a states-only symbol \u2014 give it in options.generation.bindings`);if(n.has(s))throw new b(`Binding '${s}' is the physical chunk-row symbol M \u2014 its values are derived from options.generation.chunkLength (prefill shape) and 1 (decode shape) (the two execution shapes)`)}for(let s of e.symbols)if(!(r.has(s)||n.has(s)||Object.hasOwn(o,s)))throw new b(`Symbol '${s}' is not bound (its value must be given in options.bindings)`);return o},$p=(e,t,n,o)=>{let r=Object.assign(Object.create(null),e);for(let s of t){let a=bn(s),i=hl(a,n);if(i===void 0)throw new b(`Scenario '${o}': physical chunk row count ${n} does not have the declared form '${s}' (needs a row count divisible by ${a.coeff} and at least ${a.offset})`);if(Object.hasOwn(r,a.sym)&&r[a.sym]!==i)throw new b(`Scenario '${o}': conflicting bindings for symbol '${a.sym}' (${r[a.sym]} and ${i}) \u2014 the chunk-row declarations disagree within one graph`);r[a.sym]=i}return r},bp=(e,t)=>{if(t!==void 0&&(!Number.isSafeInteger(t)||t<1))throw new b(`options.${e} ${t} must be a positive safe integer`)},vN=(e,t,n,o)=>{if(t===void 0)return{bytes:0,shapes:void 0,bindings:void 0};let r=Object.keys(e.states);if(r.length===0)throw new b("This graph has no states declarations (no GenerationContext can be created, so do not pass options.generation)");yg(t.chunkLength),op(t.chunkBuckets,t.chunkLength);let s=rp(e,t.bindings),a=new Map,i=Kc(e),c=0;for(let u of r){let l=tp(u,e.states[u].shape,s);if(a.set(u,l),e.states[u].external)continue;let d=_g(u,l,i.has(u),o);Sg(u,l,d,n),c+=d}return{bytes:c+Fs,shapes:a,bindings:s}},_N=e=>{let t=0,n=0,o=0;for(let r of Hg(e))switch(r.seat){case"raw":n+=r.byteLength;break;case"expanded":o+=r.declaredBytes;break;case"f16":case"bf16":case"i8":case"i4":case"i4f16":case"i2":t+=r.byteLength;break;default:{let s=r.seat;throw new b(`Unhandled residency class: ${JSON.stringify(s)}`)}}return{compressed:t,uncompressed:n,expanded:o}},L3=e=>e.contract.kind==="attention"&&Object.keys(e.node.states).length>0,j3=e=>{if(e.node.op!=="argmax"&&!(e.node.op==="topk"&&Vo(e.node.attrs,"topk estimate")===1))return 0;let t=e.inputShapes[0],n=t[t.length-1],o=e.node.op==="topk"?ap(n):Ks(n);return o===0?0:ip(j(t.slice(0,-1)),o)},yN=(e,t,n,o,r,s)=>{let a=e.inputShapes[0],i=`attention (states) [${a.join(",")}]`;if(n===void 0)throw new b(`${i}: the temporaries of states-form attention need options.maxStorageBufferBindingSize (the row-block count is decided by the device's granted limit alone)`);let[c,u,l]=a,d=e.node.states.k,p=d===void 0?void 0:t?.get(d);if(p===void 0)throw new b(`${i}: the resolved capacity of state slot 'k' cannot be looked up (an estimate without a GenerationContext cannot count states-form attention)`);let f=Dt(e.node.attrs,i)??0;return Yc({batchHeads:c*u,chunkRows:l,capacity:p[2],window:f,fuseStatsPv:e.node.ins.length===3&&up(r,eo(s,xn(f)))},Hn(n,o)).blocks},xN=(e,t,n,o)=>{let r=Xr(e.rule),s=l=>{let d=o.get(l.key);if(!r){if(d!==void 0)return d.roles;let h=$l(l.wgsl());return o.set(l.key,{roles:h,wgsl:void 0}),h}let p=l.wgsl();if(d!==void 0){if(d.wgsl!==p)throw gh(l.key);return d.roles}let f=$l(p);return o.set(l.key,{roles:f,wgsl:p}),f},a={kind:"value",name:e.outputName},i;try{let l=Zd(e),d=[],p=e.dispatches.map((f,h)=>{let m=s(f),{operands:w}=l.dispatches[h];r&&(Jd(e,h,w,m),d.push(m));let g=w.map($=>{switch($.kind){case"output":return a;case"temp":return{kind:"temp",id:$.temp};case"weightScale":return;case"bind":return Object.hasOwn(t.initializers,$.name)?void 0:{kind:"value",name:$.name};case"unresolved":throw new b(`fusion rule '${e.rule}': ${$.reason}`);default:{let v=$;throw new b(`Unhandled fused operand: ${JSON.stringify(v)}`)}}});return{roles:m,refs:g}});r&&ep(e,l,d),i={layout:l,dispatches:p}}catch(l){throw r?za(e.rule,"resolving its step's dispatches",l):l}let c=z3(e,n);for(let[l,{operands:d}]of i.layout.dispatches.entries())for(let[p,f]of d.entries())f.kind==="temp"&&Tg(c.map(h=>h.name),l,e.dispatches[l].key,p+1,f.temp,i.layout.temps[f.temp]);let u=i.dispatches.map(({roles:l,refs:d},p)=>{let f=[],h=[];return d.forEach((m,w)=>{if(m===void 0)return;let g=w+1;if(l.writes.has(g))h.push(m);else if(l.reads.has(g))f.push(m);else throw new b(`dispatch '${e.dispatches[p].key}' binding ${g} has no WGSL storage declaration (the read / read-write role cannot be taken from it)`)}),{reads:f,writes:h}});return{outputs:c,temps:i.layout.temps,dispatches:u,releases:Fc(e)}},z3=(e,t)=>Qd(e,t,e.kind==="node"?e.plan.node.ins[0]:void 0).map(n=>({name:n.name,kind:n.kind,byteLength:n.kind==="alloc"?n.byteLength:0,source:n.kind==="alias"?n.source:void 0,uses:n.uses,pinned:n.pinned})),q3=e=>({attentionCompute:e.fusion.knobs.attentionCompute,attentionScoreStorage:e.fusion.knobs.attentionScoreStorage}),SN=(e,t,n,o)=>{let r=Xd(n.fusionRules);if(n.fusionRules!==void 0&&n.fusionRules.length>0&&(n.maxStorageBufferBindingSize===void 0||n.maxComputeWorkgroupsPerDimension===void 0))throw new b("options.fusionRules needs options.maxStorageBufferBindingSize and options.maxComputeWorkgroupsPerDimension (an external rule's matcher may read the device limits and decline a window)");return{rules:r,knobs:{...fp(n,r),rowBlockSplit:void 0},attentionDevice:o,linearGemv:Dl.linearGemv,residentWeights:E3(e),sharedOrPooledWeights:hp(e,t),maxComputeWorkgroupsPerDimension:n.maxComputeWorkgroupsPerDimension??Number.MAX_SAFE_INTEGER}},AN=(e,t,n,o)=>{if(t!==void 0)return eu(e,Hn(t,n));let r=Ua.maxStorageBufferBindingSize;if(n===void 0||n>r){let s=eu(e,Number.MAX_SAFE_INTEGER);if(s.length!==1||Math.max(s[0].scoreBytes,s[0].statsBytes)>r)throw new b(`${o}: the temporaries of fused attention do not fit in one block under the WebGPU core default binding limit (${r}B), so options.maxStorageBufferBindingSize is needed (the row-block count changes with the device's granted limit)`)}return eu(e,Hn(r,n))},EN=(e,t,n,o)=>{if(n!==void 0)return;let r=Ua.maxStorageBufferBindingSize;if(o!==void 0&&o<=r)return;let[s,a]=kp(t,e.binds[0]),i=kp(t,e.binds[1])[2],c=s*a*i*4;if(!(c<=r))throw new b(`Estimate: row-block attention '${e.outputName}': the score S (${c}B) does not fit in one block under the WebGPU core default binding limit (${r}B), so options.maxStorageBufferBindingSize is needed (the row-block count changes with the device's granted limit)`)},TN=(e,t,n,o,r,s)=>{let[a,i,c]=zg(e.inputShapes,s),u={batch:a[0]*a[1],rows:a[2],cols:i[2],depth:a[3]},l=`attention [${a.join(",")}] \xD7 [${i.join(",")}] \xD7 [${c.join(",")}]`,d=q3(r),p=Da(d,u.depth,u.cols,r.attentionDevice),[f,h,m,w]=t,g=Ug(l,{heads:a[1],kvHeads:i[1],depth:u.depth,cols:u.cols},{i8a8:d.attentionCompute==="a8",mask:w!==void 0,band:Ko(e.node.attrs,l)!==void 0,route:p});if(g!==void 0)throw new b(g);let $=[],v=[],k=(z,U)=>($.push({byteLength:z,allocBefore:v.length,releaseAfter:U}),{kind:"temp",id:$.length-1}),_=Dg(u,p.online===void 0?"whole":p.keyWords),x=z=>{let U={qq:k(_.qk.qq,z),qs:k(_.qk.qs,z),kq:k(_.qk.kq,z),ks:k(_.qk.ks,z)};return v.push({reads:[f],writes:[U.qq,U.qs]}),v.push({reads:[h],writes:[U.kq,U.ks]}),U},A=z=>{let U={vt:k(_.pv.vt,z),vq:k(_.pv.vq,z),vs:k(_.pv.vs,z)};return v.push({reads:[m],writes:[U.vt]}),v.push({reads:[U.vt],writes:[U.vq,U.vs]}),U};if(p.online!==void 0){let z=jg(u.rows,u),U=4+z.length-1,ie=x(U),$e=A(U);return v.push(...z.map(()=>({reads:[ie.qq,ie.kq,$e.vq,ie.qs,ie.ks,$e.vs],writes:n}))),{temps:$,dispatches:v}}let S=AN({...u,scoreBytes:Gg(d.attentionCompute,p)},o,r.attentionRowBlockMaxBytes,l),T=p.qk==="i8a8",N=p.pv==="i8a8",L=qg(s,p,e.inputShapes,l),M=[L.q,L.k,L.v],P=M.filter(z=>z!==void 0).length+(T?2:0)+(N?2:0)+S.length*3-1,[I,q,Y]=[f,h,m].map((z,U)=>{let ie=M[U];if(ie===void 0)return z;let $e=k(ie,P);return v.push({reads:[z],writes:[$e]}),$e}),oe=T?x(P):void 0,se=N?A(P):void 0;for(let z of S){let U=v.length+2,ie=k(z.scoreBytes,U),$e=k(z.statsBytes,U);v.push({reads:oe===void 0?w===void 0?[I,q]:[I,q,w]:[oe.qq,oe.kq,oe.qs,oe.ks],writes:[ie]}),v.push({reads:[ie],writes:[$e]}),v.push({reads:se===void 0?[ie,Y,$e]:[ie,se.vq,$e,se.vs],writes:n})}return{temps:$,dispatches:v}},RN=(e,t)=>{if(e.contract.kind!=="linear")return!1;let n=St.get(e.node.op),o=n===void 0?void 0:t.fusion.residentWeights.get(e.node.ins[n]),r=o===void 0||o.storage==="i4f16"?"f32":o.storage,s=Ga({plan:e,weightStorage:r,groupSize:void 0,knobs:Pc(t.fusion.knobs),linearGemv:t.fusion.linearGemv,packed:void 0,prologue:void 0});return"choice"in s&&s.choice.id==="i8a8"},ON=(e,t,n,o,r)=>{let{stateAttentionReduce:s,fullStateStorage:a,attentionRowBlockMaxBytes:i}=r,{plan:c,tokenMajor:u,aliasesInput:l}=e;if(u!==void 0&&(c.contract.kind!=="attention"||L3(c)))throw new b(`Estimate: ${c.node.op} carries absorbed permutes (perf-ledger F-3 / F-8), which only a fused attention executes`);let d=c.node.ins.map(m=>({kind:"value",name:m})),p=c.outputs.map(m=>({kind:"value",name:m.name})),f=[],h=[];if(L3(c)){let[m,w,g]=d,[$,v]=c.inputShapes,k=Wn(c.node.attrs,`nodes (${c.node.op})`),_=pp(k?`attention (readonly) [${$.join(",")}]`:`attention (states) [${$.join(",")}] \xD7 [${v.join(",")}]`,k?"readonly":"states",q3(r));if(_!==void 0)throw new b(_);let x=yN(c,n,o,i,s,a);for(let A of x){let S=h.length,T=A.statsBytes===0,N=S+(T?1:2),L={kind:"temp",id:f.length};if(f.push({byteLength:A.scoreBytes,allocBefore:S,releaseAfter:N}),h.push({reads:w===void 0?[m]:[m,w],writes:[L]}),T)h.push({reads:g===void 0?[L]:[L,g],writes:p});else{let M={kind:"temp",id:f.length};f.push({byteLength:A.statsBytes,allocBefore:S,releaseAfter:N}),h.push({reads:[L],writes:[M]}),h.push({reads:g===void 0?[L,M]:[L,M,g],writes:p})}}}else if(c.contract.kind==="attention"){let m=TN(c,d,p,o,r,u);f.push(...m.temps),h.push(...m.dispatches)}else if(c.contract.kind==="groupNorm"){let{groups:m}=Ms(c.node.attrs,`nodes (${c.node.op})`),w=ad(sd(c.outputs[0].shape,m)),g={kind:"temp",id:f.length},$={kind:"temp",id:f.length+1};f.push({byteLength:w.partials,allocBefore:0,releaseAfter:3}),f.push({byteLength:w.stats,allocBefore:0,releaseAfter:4});let[v]=d;for(let k=0;k<2;k+=1)h.push({reads:[v,$],writes:[g]}),h.push({reads:[g],writes:[$]});h.push({reads:[v,$,...d.slice(1)],writes:p})}else if(RN(c,r)){let[m,w]=c.inputShapes,g=id(j(m.slice(0,-1)),w[1]),$={kind:"temp",id:f.length},v={kind:"temp",id:f.length+1};f.push({byteLength:g.xq,allocBefore:0,releaseAfter:1}),f.push({byteLength:g.xs,allocBefore:0,releaseAfter:1}),h.push({reads:[d[0]],writes:[$,v]}),h.push({reads:[$,...d.slice(1),v],writes:p})}else if(!l&&j3(c)>0){let m={kind:"temp",id:f.length};f.push({byteLength:j3(c),allocBefore:0,releaseAfter:1}),h.push({reads:d,writes:[m]}),h.push({reads:c.node.op==="topk"?[m,...d]:[m],writes:p})}else l||h.push({reads:d,writes:p});return{outputs:z3(e,t),temps:f,dispatches:h,releases:Fc(e)}},PN=(e,t,n,o,r,s,a,i)=>{let c={useCounts:xd(e),outputNames:new Set(e.outputs)},u=r??Ua.maxStorageBufferBindingSize,{maxComputeWorkgroupsPerDimension:l,...d}=a.fusion,{steps:p}=Yd(t,mp({...d,...c,limits:{maxStorageBufferBindingSize:u,maxComputeWorkgroupsPerDimension:l}})),f=p.map(h=>h.kind==="node"?ON(h,c,o,r,a):(h.rule==="rowBlockAttention"&&EN(h,n,r,a.attentionRowBlockMaxBytes),xN(h,e,c,i)));return sp(f,{maxBufferSize:s??Math.max(Ua.maxBufferSize,u),maxStorageBufferBindingSize:u,offsetAlignment:Ua.offsetAlignment}).totalBytes},Yg=(e,t,n)=>{rd(e,wc),yd(e),bp("maxStorageBufferBindingSize",n.maxStorageBufferBindingSize),bp("maxBufferSize",n.maxBufferSize),bp("maxComputeWorkgroupsPerDimension",n.maxComputeWorkgroupsPerDimension);let o=n.planBackingBudgetBytes??Hc;if(!Number.isSafeInteger(o)||o<0)throw new b(`options.planBackingBudgetBytes ${Ae(o)} must be a non-negative safe integer`);let r=n.attentionRowBlockMaxBytes;if(r!==void 0&&(!Number.isSafeInteger(r)||r<1))throw new b(`options.attentionRowBlockMaxBytes ${Ae(r)} must be a positive safe integer`);let s=Zr({[Pn]:n[Pn],numerics:n.numerics,attentionCompute:n.attentionCompute,attentionScoreStorage:n.attentionScoreStorage,linearCompute:n.linearCompute,fullStateStorage:n.fullStateStorage,packedStaticQuantize:n.packedStaticQuantize,integerGemv:n.integerGemv});if(s!==void 0)throw new b(s);let{stateAttentionReduce:a}=Vs({[Pn]:n[Pn],numerics:n.numerics}),i=n.attentionDevice;if(i===void 0&&n.attentionScoreStorage==="none")throw new b("attentionScoreStorage 'none' needs options.attentionDevice (the online kernel's route is decided by the device's subgroups and workgroup-storage limit)");if(i!==void 0){if(typeof i.subgroups!="boolean")throw new b(`options.attentionDevice.subgroups must be a boolean (${typeof i.subgroups})`);bp("attentionDevice.maxComputeWorkgroupStorageSize",i.maxComputeWorkgroupStorageSize);let{onlineKeyWords:P}=i;if(P!==void 0&&P!=="tiled")throw new b(`options.attentionDevice.onlineKeyWords must be "tiled" or absent (${JSON.stringify(P)})`)}let c=i??Bd,u=bN(e),l=new Set(u.map(P=>bn(P).sym)),d=C3(e,n.bindings,l),p=n.fullStateStorage??"f32",f=vN(e,n.generation,n,p),h=n.expertCache===void 0?void 0:gp(e,t,n.expertCache),m=h?.graph??e,w=SN(t,h?.layers,n,c),g=_N(h?.residency??t),$=h===void 0?g:{...g,uncompressed:g.uncompressed+h.layers.length*on(h.tableBytes)},v=n.generation?.chunkLength;if(v===void 0&&u.length>0)throw new b(`The physical chunk-row symbols M [${u.join(", ")}] can only be bound by options.generation.chunkLength (a graph with states-form nodes needs a GenerationContext)`);let k=v===void 0?[["run",d]]:[["prefill",$p(d,u,v,"prefill")],["decode",$p(d,u,1,"decode")]],_=n.generation;if(_?.scenarios!==void 0){let P=new Set(["run","prefill","decode"]);for(let I of _.scenarios){if(P.has(I.name))throw new b(`Scenario name '${I.name}' already exists (the reserved names are run / prefill / decode)`);if(P.add(I.name),!Number.isSafeInteger(I.chunkLength)||I.chunkLength<1||I.chunkLength>_.chunkLength)throw new b(`Scenario '${I.name}': physical chunk row count ${I.chunkLength} is not an integer in 1..${_.chunkLength} (generation.chunkLength)`);let q=C3(e,{...n.bindings,...I.bindings},l);k.push([I.name,$p(q,u,I.chunkLength,I.name)])}}let x=(_?.chunkBuckets??[]).map(P=>{let I=`bucket ${P}`;return[I,$p(d,u,P,I)]}),A=_===void 0?void 0:xg(_.chunkLength,_.chunkBuckets??[]),S=new Map,T=([P,I])=>{f.bindings!==void 0&&Sd(f.bindings,I);let q=Ad(e,I,f.shapes);A!==void 0&&Rg(kN(q.nodes),A);let Y=0;for(let oe of e.inputs)Y+=on(j(kp(q.shapes,oe.name))*4);for(let oe of m.outputs)Y+=on(j(kp(q.shapes,oe))*4);return{name:P,ioBytes:Y,workspaceBytes:PN(m,q.nodes,q.shapes,f.shapes,n.maxStorageBufferBindingSize,n.maxBufferSize,{stateAttentionReduce:a,fullStateStorage:p,attentionRowBlockMaxBytes:r,attentionDevice:c,fusion:w},S)}},N=k.map(T),L=$.compressed+$.uncompressed+$.expanded,M=Math.max(...[...N,...x.map(T)].map(P=>P.ioBytes+P.workspaceBytes));return{resident:{weights:{compressedBytes:$.compressed,uncompressedBytes:$.uncompressed,expandedBytes:$.expanded,totalBytes:L},stateBytes:f.bytes},scenarios:N,planBackingBudgetBytes:o,peakAccountedBytes:L+f.bytes+Math.max(o,M),unaccounted:h===void 0?G3:h.hostBytes===void 0?D3:$N}};var U3=e=>`${e.block}@${e.offset}`,F3=async e=>new Uint8Array(await crypto.subtle.digest("SHA-256",e)),K3=(e,t,n,o)=>{let r=[];for(let s=t.first;s<t.first+t.count;s+=1){let a=e.ranges.codes[s],i=(s-t.first)*e.codesBytes;if(a===void 0||a.offset!==i||i+a.length>n.byteLength)throw new b(`expert cache: the codes of expert ${s} of '${e.name}' do not sit where the item's rows put them (broken bookkeeping)`);r.push({expert:s,range:a,entryAt:e.entryCodesAt,bytes:n.subarray(i,i+a.length)})}return o!==void 0&&e.ranges.steps!==void 0&&e.ranges.steps.forEach((s,a)=>{let i=a*e.stepsBytes;if(i+s.length>o.byteLength)throw new b(`expert cache: the steps of '${e.name}' are shorter than its experts (broken bookkeeping)`);r.push({expert:a,range:s,entryAt:e.entryStepsAt,bytes:o.subarray(i,i+s.length)})}),r},V3=async(e,t,n,o,r)=>{await Promise.all(K3(t,n,o,r).map(async({range:s,bytes:a})=>{e.set(U3(s),await F3(a))}))},H3=(e,t,n,o,r)=>{for(let{expert:s,entryAt:a,bytes:i}of K3(t,n,o,r))e.fill(t.layer,s,a,i)},NN=()=>({loaded:0,evicted:0,fromHost:0,fromContainer:0,bytes:0,uploadedBytes:0,readMs:0,uploadMs:0}),vp=class{slots;experts;layers;picks;#e;#t;#n;#o;#s;#i={runs:0,missedRuns:0,loads:0,loadedExperts:0,evictedExperts:0,hostExperts:0,containerExperts:0,bytesRead:0,bytesUploaded:0,loadMs:0,readMs:0,uploadMs:0};#c;constructor(t,n){this.#e=t,this.#t=n,this.#n=t.host,this.slots=Object.freeze(t.layers.map(o=>o.slots)),this.experts=t.experts,this.layers=t.layers.length,this.picks=t.picks,this.#o=t.layers.map(()=>new Int32Array(t.experts).fill(-1)),this.#s=t.layers.map(()=>new Map)}run(t,n={},o){let r;try{if(this.#r("run"),r=o===void 0?void 0:{context:o.context,queryLength:o.queryLength,commit:o.commit,chain:o.chain,bidirectionalRows:o.bidirectionalRows},r!==void 0&&r.commit!=="deferred")throw new b("expertCache.run: a generation run needs commit 'deferred' (a run that missed is run again after commit(0))")}catch(s){return Promise.reject(s)}return this.#t.run(t,n,r,{admit:()=>this.#r("run"),settle:s=>this.#a(s,r)})}load(t){let n;try{this.#r("load");let o=t.ids;n={layers:t.layers,rows:t.rows,picks:t.picks,ids:o instanceof Int32Array?o.slice():o},wp(n,this,"expertCache.load")}catch(o){return Promise.reject(o)}return this.#t.serialize(()=>this.#d(n))}touch(t,n){this.#r("touch");let o={layers:t.layers,rows:t.rows,picks:t.picks,ids:t.ids};if(wp(o,this,"expertCache.touch"),!Number.isSafeInteger(n)||n<0||n>o.rows)throw new b(`expertCache.touch: rows ${n} is not in [0, ${o.rows}]`);let r=s=>o.ids.subarray(s*o.rows*this.picks,(s*o.rows+n)*this.picks);this.#o.forEach((s,a)=>{for(let i of r(a))if(s[i]<0)throw new b(`expertCache.touch: expert ${i} of layer ${a} is not resident (touch the routing of a run with no miss, before the next load)`)}),this.#s.forEach((s,a)=>{for(let i of r(a))s.delete(i),s.set(i,!0)})}stats(){return{...this.#i,hostHeldExperts:this.#n?.heldExperts??0,hostHeldBytes:this.#n?.heldBytes??0}}release(){this.#n?.clear()}#r(t){if(this.#c!==void 0)throw new b(`expertCache.${t}: the cache is unusable \u2014 ${this.#c}`);if(this.#t.disposed())throw new b(`expertCache.${t}: the Session is disposed`)}#a(t,n){let o=this.#e.layers.map(p=>{let f=t[p.index];if(f===void 0||f.dtype!=="i32"||f.shape.length!==2||f.shape[1]!==this.picks)throw new b(`expert cache: the routing '${p.index}' did not come back as [rows, ${this.picks}] i32 (broken bookkeeping)`);return{tokens:f.shape[0],ids:f.data}}),r=o[0].tokens;if(o.some(p=>p.tokens!==r))throw new b("expert cache: the routed layers came back with different row counts");let s=n===void 0?r:n.queryLength;if(s>r)throw new b(`expert cache: ${s} real rows but the routing has ${r} (broken bookkeeping)`);let a=s*this.picks,i=new Int32Array(this.layers*a);o.forEach((p,f)=>i.set(p.ids.subarray(0,a),f*a));let c={layers:this.layers,rows:s,picks:this.picks,ids:i};wp(c,this,"expert cache");let u=0;this.#o.forEach((p,f)=>{for(let h of Xg(c,f,s))p[h]<0&&(u+=1)});let l=B3(c,this.#o);this.#i.runs+=1,u>0&&(this.#i.missedRuns+=1);let d=Object.create(null);for(let p of this.#e.declaredOutputs){let f=t[p];if(f===void 0)throw new b(`expert cache: output '${p}' did not come back`);d[p]=f}return{outputs:d,routing:c,missing:u,firstMissingRow:l}}async#d(t){this.#r("load"),Ce(this.#t.gpu,"expert load");let n=M3(this.#o.map((a,i)=>I3(this.#e.layers[i].slots,a,this.#s[i].keys(),Xg(t,i,t.rows)))),o=NN();if(n.length===0)return{...o,ms:0};let r=performance.now(),s=0;try{for(let a of P3(n.length,this.#e.ring.slots)){let i=n.slice(a.first,a.first+a.count),c=await this.#u(i),u=await this.#l(i,c.entries);o.loaded+=i.length,o.evicted+=i.filter(l=>l.victim!==void 0).length,o.fromHost+=i.length-c.read,o.fromContainer+=c.read,o.bytes+=c.bytes,o.uploadedBytes+=c.entries.reduce((l,d)=>l+d.byteLength,0),o.readMs+=c.readMs,o.uploadMs+=u}}finally{if(s=performance.now()-r,o.loaded>0){let a=this.#i;a.loads+=1,a.loadedExperts+=o.loaded,a.evictedExperts+=o.evicted,a.hostExperts+=o.fromHost,a.containerExperts+=o.fromContainer,a.bytesRead+=o.bytes,a.bytesUploaded+=o.uploadedBytes,a.loadMs+=s,a.readMs+=o.readMs,a.uploadMs+=o.uploadMs}}return{...o,ms:s}}async#u(t){let n=this.#n,o=t.map(d=>n?.get(d.layer,d.expert)),r=t.filter((d,p)=>o[p]===void 0);if(r.length===0)return{entries:o.filter(d=>d!==void 0),read:0,bytes:0,readMs:0};let s=performance.now(),a=await Promise.all(r.map(d=>this.#p(d))),i=performance.now()-s,c=0,u=0;return{entries:t.map((d,p)=>{let f=o[p];if(f!==void 0)return f;let h=a[c];return c+=1,u+=h.byteLength,n?.put(d.layer,d.expert,h),h}),read:r.length,bytes:u,readMs:i}}async#p(t){let n=this.#e.layers[t.layer],o=new Uint8Array(n.entryBytes);return await Promise.all(n.weights.flatMap(r=>[this.#f(r.ranges.codes[t.expert]).then(s=>o.set(s,r.entryCodesAt)),...r.ranges.steps===void 0?[]:[this.#f(r.ranges.steps[t.expert]).then(s=>o.set(s,r.entryStepsAt))]])),o}async#l(t,n){let o=performance.now(),r=this.#t.gpu,s=r.device,a=this.#e.ring;await a.acquire(t.length,r).catch(c=>{throw this.#h(c),c}),Ze(s);try{let c=a.stage(n),u=s.createCommandEncoder();t.forEach((d,p)=>{for(let f of this.#e.layers[d.layer].weights)u.copyBufferToBuffer(c[p],f.entryCodesAt,f.codes,d.slot*f.codesBytes,f.codesBytes),f.steps!==void 0&&u.copyBufferToBuffer(c[p],f.entryStepsAt,f.steps,d.slot*f.stepsBytes,f.stepsBytes)}),s.queue.submit([u.finish()]),a.remap(t.length);let l=new Set;for(let d of t){let p=this.#o[d.layer],f=this.#s[d.layer];d.victim!==void 0&&(p[d.victim]=-1,f.delete(d.victim)),p[d.expert]=d.slot,f.set(d.expert,!0),l.add(d.layer)}this.#o.forEach((d,p)=>{l.has(p)&&s.queue.writeBuffer(this.#e.layers[p].table,0,d)})}catch(c){throw this.#h(c),await et(s),c}let i=await Je(s,"expert load").catch(c=>{throw this.#h(c),c});if(i!==void 0)throw this.#h(i),i;return performance.now()-o}async#f(t){let n=await this.#e.reader.read(t.block,t.offset,t.length);if(n.byteLength!==t.length)throw new V(`block '${t.block}': read ${n.byteLength} bytes of a ${t.length}-byte expert range`);let o=this.#e.digests;if(o===void 0)return n;let r=o.get(U3(t));if(r===void 0)throw new b(`expert cache: no digest of block '${t.block}' at ${t.offset} was taken at construction (broken bookkeeping)`);if((await F3(n)).some((a,i)=>a!==r[i]))throw new V(`block '${t.block}': bytes [${t.offset}, ${t.offset+t.length}) differ from the bytes verified at construction (SHA-256 mismatch \u2014 the source changed under the Session)`);return n}#h(t){this.#c??=`a load failed in its staging ring or after its GPU writes were issued (${t instanceof Error?`${t.name}: ${t.message}`:String(t)}), so the slot tables can no longer be trusted \u2014 build a new Session`}};var Hs=256,yp=e=>{let t=Ui.find(o=>o===e.op);if(t===void 0)throw new y(`reduce codegen: op '${e.op}' is not in the reduce vocabulary`);let n=Ls(t);if(!n.dtypes.includes(e.dtype))throw new y(`reduce codegen: op '${t}' cannot run dtype '${e.dtype}'`);return{op:t,from:e.dtype,to:Ia(n,0,e.dtype,"reduce codegen")}},_p={f32:"f32",i32:"i32",bool:"u32"},X3="3.402823466e38",Y3={sum:{f32:"0.0",i32:"0i"},amax:{f32:`-${X3}`},amin:{f32:X3}},Q3={amax:Nt,amin:_2},Z3={sum:(e,t)=>`${e} + ${t}`,amax:(e,t)=>`nan_max(${e}, ${t})`,amin:(e,t)=>`nan_min(${e}, ${t})`},J3=(e,t)=>t==="bool"?`select(0i, 1i, ${e} != 0u)`:e,ex=e=>{let{op:t,from:n,to:o}=yp(e);return`reduce:v2:${t}:${n}>${o}:wg${Hs}`},tx=e=>{let{op:t,from:n,to:o}=yp(e),r=Z3[t],s=Y3[t][o];if(s===void 0)throw new y(`reduce codegen: op '${t}' has no identity for output dtype '${o}'`);let a=_p[o],i=n===o?n:`${n}>${o}`,c=Q3[t],u=c===void 0?[]:[Oe,c];return[`// karume row reduce ${t} (last dim, ${i}, generated)`,"struct Params {","  rows: u32,","  dim: u32,","}","@group(0) @binding(0) var<uniform> params: Params;",`@group(0) @binding(1) var<storage, read> x: array<${_p[n]}>;`,`@group(0) @binding(2) var<storage, read_write> out: array<${a}>;`,"",...u.flatMap(l=>[l,""]),`var<workgroup> scratch: array<${a}, ${Hs}>;`,"",`@compute @workgroup_size(${Hs})`,"fn main(","  @builtin(workgroup_id) wid: vec3<u32>,","  @builtin(local_invocation_id) lid3: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let lid = lid3.x;","  let dim = params.dim;","  var row = wid.x;","  while (row < params.rows) {","    let base = row * dim;",`    var acc = ${s};`,"    var i = lid;","    while (i < dim) {",`      acc = ${r("acc",J3("x[base + i]",n))};`,`      i = i + ${Hs}u;`,"    }","    scratch[lid] = acc;","    workgroupBarrier();",`    var stride = ${Hs/2}u;`,"    while (stride > 0u) {","      if (lid < stride) {",`        scratch[lid] = ${r("scratch[lid]","scratch[lid + stride]")};`,"      }","      workgroupBarrier();","      stride = stride / 2u;","    }","    if (lid == 0u) {","      out[row] = scratch[0u];","    }","    // line up the end of the scratch[0] reads before the next row overwrites scratch[lid]","    workgroupBarrier();","    row = row + nwg.x;","  }","}",""].join(`
`)},nx=(e,t)=>{R("reduce params",{rows:e,dim:t}),Ee("reduce params",{dim:t},Hs);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n},Ha=Hs,IN=e=>{let t=Math.log2(e);if(!Number.isInteger(t))throw new y(`reduce codegen: workgroup size ${e} is not a power of 2`);return t},nu=16,Qg=e=>{let t=Math.log2(e);if(!Number.isInteger(t)||t<0||e>Ha)throw new y(`reduce codegen: axis split ${e} is not a power of 2 up to ${Ha}`);return t},ox=(e=nu)=>Ha>>>Qg(e),rx=(e,t=nu)=>{let{op:n,from:o,to:r}=yp(e);return Qg(t),`reduce:v2:${n}:${o}>${r}:axis:s${t}:wg${Ha}`},sx=(e,t=nu)=>{let{op:n,from:o,to:r}=yp(e),s=Z3[n],a=Y3[n][r];if(a===void 0)throw new y(`reduce codegen: op '${n}' has no identity for output dtype '${r}'`);let i=_p[r],c=o===r?o:`${o}>${r}`,u=Q3[n],l=u===void 0?[]:[Oe,u],d=Ha,p=IN(d),f=Qg(t),h=d>>>f,m=h,w=p-f+1,g=[];for(let $=1;$<t;$*=2)g.push(`    if (s % ${2*$}u == 0u) {`,`      roots[lid.x] = ${s("roots[lid.x]",`roots[lid.x + ${$*h}u]`)};`,"    }","    workgroupBarrier();");return[`// karume axis reduce ${n} (non-last dim, ${c}, split ${t}, generated)`,"struct Params {","  out_count: u32,","  axis_len: u32,","  inner: u32,","}","@group(0) @binding(0) var<uniform> params: Params;",`@group(0) @binding(1) var<storage, read> x: array<${_p[o]}>;`,`@group(0) @binding(2) var<storage, read_write> out: array<${i}>;`,"",`var<workgroup> roots: array<${i}, ${d}>;`,"",...l.flatMap($=>[$,""]),`@compute @workgroup_size(${d})`,"fn main(","  @builtin(workgroup_id) wid: vec3<u32>,","  @builtin(local_invocation_id) lid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {",`  let o = lid.x % ${h}u;`,`  let s = lid.x / ${h}u;`,"  let inner = params.inner;","  let axis_len = params.axis_len;",`  var tb = wid.x * ${h}u;`,"  while (tb < params.out_count) {","    let t = tb + o;",`    var root = ${a};`,"    if (t < params.out_count) {","      // output index t = outer\xB7inner + i; back to the base address with only the reduced axis removed","      let base = (t / inner) * axis_len * inner + (t % inner);",`      var acc: array<${i}, ${w}>;`,`      for (var j = 0u; j < ${m}u; j = j + 1u) {`,"        // the row reduce's leaf order (bit reversal), restricted to this subtree's aligned range",`        let slot = reverseBits(s * ${m}u + j) >> ${32-p}u;`,`        var v = ${a};`,"        var c = slot;","        while (c < axis_len) {",`          v = ${s("v",J3("x[base + c * inner]",o))};`,`          c = c + ${d}u;`,"        }","        var k = 0u;","        while ((j & (1u << k)) != 0u) {",`          v = ${s("acc[k]","v")};`,"          k = k + 1u;","        }","        acc[k] = v;","      }",`      root = acc[${w-1}u];`,"    }","    roots[lid.x] = root;","    workgroupBarrier();",...g,"    if (s == 0u && t < params.out_count) {","      out[t] = roots[o];","    }",`    tb = tb + nwg.x * ${h}u;`,"  }","}",""].join(`
`)},ax=(e,t,n)=>{R("axis reduce params",{out_count:e,axis_len:t,inner:n}),Ee("axis reduce params",{axis_len:t},Ha);let o=new Uint32Array(4);return o[0]=e,o[1]=t,o[2]=n,o};var ou=256,Zg=`cumsum:v1:f32:wg${ou}`,ix=["// karume cumsum (last dim, f32, sequential per row)","struct Params {","  rows: u32,","  dim: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> x: array<f32>;","@group(0) @binding(2) var<storage, read_write> out: array<f32>;","",`@compute @workgroup_size(${ou})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {",`  let stride = nwg.x * ${ou}u;`,"  var row = gid.x;","  while (row < params.rows) {","    let base = row * params.dim;","    var acc = 0.0;","    var j = 0u;","    while (j < params.dim) {","      acc = acc + x[base + j];","      out[base + j] = acc;","      j = j + 1u;","    }","    row = row + stride;","  }","}",""].join(`
`),cx=(e,t)=>{R("cumsum params",{rows:e,dim:t});let n=new Uint32Array(4);return n[0]=e,n[1]=t,n};var ru=256,ew=`masked_fill:v1:f32:bool:r${he}:wg${ru}`,Jg=e=>1+e,ux=e=>1+he+e,lx=1+2*he,dx=[`// karume masked_fill (out = select(x, value, mask), rank ${he}, f32 / mask bool)`,"@group(0) @binding(0) var<storage, read> params: array<u32>;","@group(0) @binding(1) var<storage, read> x: array<f32>;","@group(0) @binding(2) var<storage, read> mask: array<u32>;","@group(0) @binding(3) var<storage, read_write> out: array<f32>;","",`@compute @workgroup_size(${ru})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {","  let n = params[0u];",`  let fill = bitcast<f32>(params[${lx}u]);`,`  let stride = nwg.x * ${ru}u;`,"  var i = gid.x;","  while (i < n) {","    var rem = i;",...Array.from({length:he-1},(e,t)=>{let n=he-1-t;return`    let c${n} = rem % params[${Jg(n)}u]; rem = rem / params[${Jg(n)}u];`}),"    let c0 = rem;",`    let mask_index = ${Array.from({length:he},(e,t)=>`c${t} * params[${ux(t)}u]`).join(" + ")};`,"    // bool is stored as u32 0 / 1 (ADR 0009) \u2014 only the true positions are replaced with the fill value","    out[i] = select(x[i], fill, mask[mask_index] != 0u);","    i = i + stride;","  }","}",""].join(`
`),px=(e,t,n)=>{if(e.length<1||e.length>he)throw new y(`masked_fill params: output rank ${e.length} is outside 1..${he}`);if(t.length!==e.length)throw new y(`masked_fill params: mask stride count ${t.length} differs from output rank ${e.length}`);if(!Number.isFinite(Math.fround(n)))throw new y(`masked_fill params: fill value is not finite as f32 (${n})`);let o=e.reduce((a,i)=>a*i,1);R("masked_fill params",{...Object.fromEntries(e.map((a,i)=>[`out_dims[${i}]`,a])),...Object.fromEntries(t.map((a,i)=>[`mask_strides[${i}]`,a])),n:o});let r=he-e.length,s=new Uint32Array(2+2*he);s[0]=o;for(let a=0;a<he;a+=1)s[Jg(a)]=a<r?1:e[a-r],s[ux(a)]=a<r?0:t[a-r];return new Float32Array(s.buffer)[lx]=n,s};var Xa=32,MN=4286578688,fx=8,BN=e=>fx*Xa*(e+1),CN=e=>Math.floor(e/(fx*Xa))-1;var hx=(e,t,n)=>{if(R(`${n} topk`,{k:e}),e<1)throw new y(`${n}: topk k must be a positive integer (${e})`);let o=CN(t);if(e>o)throw new y(`${n}: topk k=${e} exceeds the implementation limit ${o} (workgroup storage needs ${BN(e)} bytes but the device limit is ${t} bytes, ${Xa} lanes per row)`)},mx=e=>`topk:v2:f32+i32:lastdim:desc:minindex:k${e}:wg${Xa}`,gx=e=>{let t=Xa;return`// karume topk (last dim, f32 values + i32 indices, descending, min-index tie-break, -inf identity, k=${e})
struct Params {
  rows: u32,
  dim: u32,
  neg_inf: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<u32>;
@group(0) @binding(2) var<storage, read_write> values: array<u32>;
@group(0) @binding(3) var<storage, read_write> indices: array<i32>;

${la}

var<workgroup> cand_value: array<u32, ${e*t}>;
var<workgroup> cand_index: array<u32, ${e*t}>;
var<workgroup> head_value: array<u32, ${t}>;
var<workgroup> head_index: array<u32, ${t}>;

@compute @workgroup_size(${t})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let dim = params.dim;
  let neg_inf = f32_rank_key(params.neg_inf);
  let block = lid * ${e}u;
  var row = wid.x;
  while (row < params.rows) {
    let base = row * dim;
    // phase 1: lane-local top-k. The identity is the weakest in both value and index (sentinel
    // dim = no candidate), so a real element always wins \u2014 even an all -inf row gives k entries
    // from the smallest index
    for (var s = 0u; s < ${e}u; s = s + 1u) {
      cand_value[block + s] = neg_inf;
      cand_index[block + s] = dim;
    }
    var i = lid;
    while (i < dim) {
      let v = f32_rank_key(x[base + i]);
      // a candidate that cannot beat the tail (the weakest) is dropped here. Only a winner goes on
      // to the insertion that keeps the descending order
      if (rank_key_beats(v, i, cand_value[block + ${e-1}u], cand_index[block + ${e-1}u])) {
        var s = ${e-1}u;
        while (s > 0u && rank_key_beats(v, i, cand_value[block + s - 1u], cand_index[block + s - 1u])) {
          cand_value[block + s] = cand_value[block + s - 1u];
          cand_index[block + s] = cand_index[block + s - 1u];
          s = s - 1u;
        }
        cand_value[block + s] = v;
        cand_index[block + s] = i;
      }
      i = i + ${t}u;
    }
    // phase 2: merge. The maximum of the lanes' heads = the maximum of the remaining set (each
    // block is descending), so k rounds give values descending, ties by ascending index. The
    // cursor advances at most k-1 times, so block + cursor always stays inside the block
    var cursor = 0u;
    for (var r = 0u; r < ${e}u; r = r + 1u) {
      head_value[lid] = cand_value[block + cursor];
      head_index[lid] = cand_index[block + cursor];
      workgroupBarrier();
      var stride = ${t/2}u;
      while (stride > 0u) {
        if (lid < stride) {
          let other = head_value[lid + stride];
          let other_at = head_index[lid + stride];
          if (rank_key_beats(other, other_at, head_value[lid], head_index[lid])) {
            head_value[lid] = other;
            head_index[lid] = other_at;
          }
        }
        workgroupBarrier();
        stride = stride / 2u;
      }
      let won = head_index[0u];
      if (lid == 0u) {
        values[row * ${e}u + r] = x[base + won];
        indices[row * ${e}u + r] = i32(won);
      }
      // the scan splits work by i \u2261 lid (mod ${t}), so the winning element's owner is won % ${t}
      if (won % ${t}u == lid) {
        cursor = cursor + 1u;
      }
      // make every read of won finish before the next round overwrites head
      workgroupBarrier();
    }
    row = row + nwg.x;
  }
}
`},wx=(e,t)=>{if(R("topk params",{rows:e,dim:t}),Ee("topk params",{dim:t},Xa),t<1)throw new y(`topk params: dim must be a positive integer (${t})`);let n=new Uint32Array(4);return n[0]=e,n[1]=t,n[2]=MN,n};var xp=async(e,t,n,o,r,s)=>{let a=t.outputs[0].shape.length===0?[1]:[...t.outputs[0].shape],i=a.length,c=n.op===Tn?{op:Tn,rank:i,dtype:n.dtype,to:n.to}:{op:n.op,rank:i,dtype:n.dtype},u=ld(c),{pipeline:l,layout:d,roles:p}=await e.state.cache.get(u,dd(c)),f=e.writeParams(pd(c,a,t.inputShapes,hc(t.contract,t.node.attrs,`nodes (${t.node.op})`)),Xn),h=Q(j(a),Gs,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);s.dispatch({key:u,pipeline:l,layout:d,roles:p,params:f,bindings:[...o.map((m,w)=>({binding:w+1,source:m})),{binding:o.length+1,source:r[0]}],workgroups:[h,1,1]})},$x=async(e,t,n,o,r,s)=>{let a=t.inputShapes[0],i=uc(t.node.attrs,`nodes (${t.node.op})`),c={op:n,dtype:t.inputDtypes[0]},u=i===a.length-1,l=j(t.outputs[0].shape),d=nu,p=u?ex(c):rx(c,d),{pipeline:f,layout:h,roles:m}=await e.state.cache.get(p,u?tx(c):sx(c,d)),w=j(a.slice(i+1)),g=e.writeParams(u?nx(l,a[i]):ax(l,a[i],w),K),$=Q(l,u?1:ox(d),e.state.gpu.limits.maxComputeWorkgroupsPerDimension);s.dispatch({key:p,pipeline:f,layout:h,roles:m,params:g,bindings:[{binding:1,source:o[0]},{binding:2,source:r[0]}],workgroups:[$,1,1]})},bx=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=s[s.length-1],i=j(s.slice(0,-1)),c=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,u=Ks(a);if(i>0&&u>0){await kx(e,i,a,u,n[0],o[0],r);return}let{pipeline:l,layout:d,roles:p}=await e.state.cache.get(Ag,by),f=e.writeParams(ky(i,a),K);r.dispatch({key:Ag,pipeline:l,layout:d,roles:p,params:f,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[Q(i,1,c),1,1]})},kx=async(e,t,n,o,r,s,a,i)=>{let c=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,u=i===void 0?_y:Ey,l=await e.state.cache.get(Eg,xy),d=await e.state.cache.get(u,i===void 0?Ay:Ty()),p=e.writeParams(Ry(t,n,o),K),f=a.allocTemp(ip(t,o));a.dispatch({key:Eg,pipeline:l.pipeline,layout:l.layout,roles:l.roles,params:p,bindings:[{binding:1,source:r},{binding:2,source:f}],workgroups:[G(o,1,c,"argmax split partial"),Q(t,1,c),1]}),a.dispatch({key:u,pipeline:d.pipeline,layout:d.layout,roles:d.roles,params:p,bindings:[{binding:1,source:f},{binding:2,source:s},...i===void 0?[]:[{binding:3,source:i},{binding:4,source:r}]],workgroups:[Q(t,1,c),1,1]}),a.releaseTemp(f)},vx=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=s[s.length-1],i=j(s.slice(0,-1)),c=`nodes (${t.node.op})`,u=Vo(t.node.attrs,c);hx(u,e.state.gpu.limits.maxComputeWorkgroupStorageSize,c);let l=ap(a);if(u===1&&i>0&&l>0){await kx(e,i,a,l,n[0],o[1],r,o[0]);return}let d=mx(u),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(d,gx(u)),m=e.writeParams(wx(i,a),K),w=Q(i,1,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:d,pipeline:p,layout:f,roles:h,params:m,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]},{binding:3,source:o[1]}],workgroups:[w,1,1]})},_x=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=s[s.length-1],i=j(s.slice(0,-1)),{pipeline:c,layout:u,roles:l}=await e.state.cache.get(Zg,ix),d=e.writeParams(cx(i,a),K),p=Q(i,ou,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:Zg,pipeline:c,layout:u,roles:l,params:d,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[p,1,1]})},tw=async(e,t,n,o,r,s)=>{let a=t.outputs[0].shape,i=a[a.length-1],c=j(a.slice(0,-1)),u=n?Fd:J_,{pipeline:l,layout:d,roles:p}=await e.state.cache.get(u,n?Vd:ty),f=e.writeParams(Hd(c,i,n),K),h=Q(c,1,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);s.dispatch({key:u,pipeline:l,layout:d,roles:p,params:f,bindings:[{binding:1,source:o[0]},{binding:2,source:r[0]}],workgroups:[h,1,1]})},yx=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=td(t.inputShapes[1],s,{src:"masked_fill mask",out:"masked_fill output"}),i=fm(t.node.attrs,`nodes (${t.node.op})`),{pipeline:c,layout:u,roles:l}=await e.state.cache.get(ew,dx),d=e.writeParams(px(s,a,i),Xn),p=Q(j(s),ru,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:ew,pipeline:c,layout:u,roles:l,params:d,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:o[0]}],workgroups:[p,1,1]})};var su=256,nw=`flip:v1:f32:wg${su}`,xx=["// karume flip (static axis, f32, full-write)","struct Params {","  n: u32,","  len: u32,","  inner: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> x: array<f32>;","@group(0) @binding(2) var<storage, read_write> out: array<f32>;","",`@compute @workgroup_size(${su})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {",`  let stride = nwg.x * ${su}u;`,"  var i = gid.x;","  while (i < params.n) {","    let tail = i % params.inner;","    let rest = i / params.inner;","    let axis = rest % params.len;","    let head = rest / params.len;","    let src = (head * params.len + (params.len - 1u - axis)) * params.inner + tail;","    out[i] = x[src];","    i = i + stride;","  }","}",""].join(`
`),Sx=(e,t,n)=>{R("flip params",{outer:e,len:t,inner:n});let o=e*t*n;R("flip params",{n:o});let r=new Uint32Array(4);return r[0]=o,r[1]=t,r[2]=n,r};var au=256,LN=2143289344,ow=`gather:v1:f32:i32:lastdim:wg${au}`,Ax=`// karume gather (out[..., j] = src[..., index[..., j]], last dim fixed, f32 / index i32)
struct Dims {
  n: u32,
  cols: u32,
  src_cols: u32,
  oob: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> src: array<f32>;
@group(0) @binding(2) var<storage, read> index: array<i32>;
@group(0) @binding(3) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(${au})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${au}u;
  var i = gid.x;
  while (i < dims.n) {
    let row = i / dims.cols;
    let pick = index[i];
    // an index outside the contract contaminates with NaN instead of returning another element
    // (the ruling in the kernel doc)
    if (pick < 0 || u32(pick) >= dims.src_cols) {
      out[i] = bitcast<f32>(dims.oob);
    } else {
      out[i] = src[row * dims.src_cols + u32(pick)];
    }
    i = i + stride;
  }
}
`,Ex=(e,t,n)=>{if(R("gather params",{count:e,cols:t,srcCols:n}),t===0&&e!==0)throw new y(`gather params: column count 0 with element count ${e} is not a valid combination`);let o=new Uint32Array(4);return o[0]=e,o[1]=t,o[2]=n,o[3]=LN,o};var iu=256,rw=`pad:v1:f32:wg${iu}`,Tx=["// karume pad (last dim, constant 0, f32, full-write)","struct Params {","  n: u32,","  out_len: u32,","  in_len: u32,","  left: u32,","}","@group(0) @binding(0) var<uniform> params: Params;","@group(0) @binding(1) var<storage, read> x: array<f32>;","@group(0) @binding(2) var<storage, read_write> out: array<f32>;","",`@compute @workgroup_size(${iu})`,"fn main(","  @builtin(global_invocation_id) gid: vec3<u32>,","  @builtin(num_workgroups) nwg: vec3<u32>,",") {",`  let stride = nwg.x * ${iu}u;`,"  var i = gid.x;","  while (i < params.n) {","    let col = i % params.out_len;","    let row = i / params.out_len;","    // always write 0 out of range too (not a single element is left unwritten)","    var value = 0.0;","    if (col >= params.left && col < params.left + params.in_len) {","      value = x[row * params.in_len + (col - params.left)];","    }","    out[i] = value;","    i = i + stride;","  }","}",""].join(`
`),Rx=(e,t,n,o)=>{R("pad params",{rows:e,in_len:t,left:n,right:o});let r=n+t+o,s=e*r;R("pad params",{out_len:r,n:s});let a=new Uint32Array(4);return a[0]=s,a[1]=r,a[2]=t,a[3]=n,a};var cu=256,sw=`upsample_bilinear2d:v2:nchw:f32:align_corners:wg${cu}`,Px=`// karume upsample_bilinear2d (NCHW bilinear, align_corners=true, f32, full-write)
struct Params {
  n: u32,
  in_h: u32,
  in_w: u32,
  out_h: u32,
  out_w: u32,
  // (in - 1) / (out - 1) divided by the host in f32 (0 for an axis of output length 1)
  scale_h: f32,
  scale_w: f32,
  reserved: u32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read_write> out: array<f32>;

@compute @workgroup_size(${cu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${cu}u;
  let out_hw = params.out_h * params.out_w;
  let in_hw = params.in_h * params.in_w;
  var i = gid.x;
  while (i < params.n) {
    // N and C take no part in the interpolation, so they fold into one plane index (rank is not
    // carried in params).
    let ox = i % params.out_w;
    let oy = (i / params.out_w) % params.out_h;
    let plane = i / out_hw;

    let ry = params.scale_h * f32(oy);
    let y0 = min(u32(ry), params.in_h - 1u);
    var y1 = y0;
    if (y0 + 1u < params.in_h) {
      y1 = y0 + 1u;
    }
    let ly1 = ry - f32(y0);
    let ly0 = 1.0 - ly1;

    let rx = params.scale_w * f32(ox);
    let x0 = min(u32(rx), params.in_w - 1u);
    var x1 = x0;
    if (x0 + 1u < params.in_w) {
      x1 = x0 + 1u;
    }
    let lx1 = rx - f32(x0);
    let lx0 = 1.0 - lx1;

    let row0 = plane * in_hw + y0 * params.in_w;
    let row1 = plane * in_hw + y1 * params.in_w;
    out[i] = ly0 * (lx0 * x[row0 + x0] + lx1 * x[row0 + x1])
      + ly1 * (lx0 * x[row1 + x0] + lx1 * x[row1 + x1]);
    i = i + stride;
  }
}
`,Ox=(e,t)=>t>1?Math.fround((e-1)/(t-1)):0,Nx=(e,t,n,o,r)=>{R("upsample_bilinear2d params",{n:e,heightIn:t,widthIn:n,heightOut:o,widthOut:r});for(let[c,u]of Object.entries({heightIn:t,widthIn:n,heightOut:o,widthOut:r}))if(u===0)throw new y(`upsample_bilinear2d params: ${c} must be at least 1`);let s=o*r;if(e%s!==0)throw new y(`upsample_bilinear2d params: n ${e} is not an integer multiple of the output plane ${o}\xD7${r}`);let a=new Uint32Array([e,t,n,o,r,0,0,0]),i=new Float32Array(a.buffer);return i[5]=Ox(t,o),i[6]=Ox(n,r),a};var Sp=async(e,t,n,o,r,s)=>{let a=t.inputShapes[0],i=t.outputs[0].shape,c=`nodes (${t.node.op})`,u=n==="permute"?vc(a,Gr(t.node.attrs,c)):n==="expand"?td(a,i):n==="slice"?Y1(a):Z1(a),l=0;if(n==="slice"){let{dim:$,start:v}=Rn(t.node.attrs,c);l=Q1(a,$,v)}let d={dtype:t.outputs[0].dtype},p=bc(d),{pipeline:f,layout:h,roles:m}=await e.state.cache.get(p,kc(d)),w=e.writeParams(_c(i,u,l),Xn),g=Q(j(i),qr,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);s.dispatch({key:p,pipeline:f,layout:h,roles:m,params:w,bindings:[{binding:1,source:o[0]},{binding:2,source:r[0]}],workgroups:[g,1,1]})},Ix=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=`nodes (${t.node.op})`,i=fo(t.node.attrs,a),c=ok(s),u={dtype:t.outputs[0].dtype},l=ek(u),{pipeline:d,layout:p,roles:f}=await e.state.cache.get(l,tk(u)),h=0;for(let[m,w]of n.entries()){let g=t.inputShapes[m],$=e.writeParams(nk(g,c,rk(s,i,h)),Xn),v=Q(j(g),$c,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:l,pipeline:d,layout:p,roles:f,params:$,bindings:[{binding:1,source:w},{binding:2,source:o[0]}],workgroups:[v,1,1]}),h+=g[i]}if(h!==s[i])throw new b(`${a}: the cat writes do not cover the whole output (axis ${i}: ${h} / output ${s[i]})`)},Mx=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=t.outputs[0].shape,{left:i,right:c}=ac(t.node.attrs,`nodes (${t.node.op})`),{pipeline:u,layout:l,roles:d}=await e.state.cache.get(rw,Tx),p=e.writeParams(Rx(j(s.slice(0,-1)),s[s.length-1],i,c),K),f=Q(j(a),iu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:rw,pipeline:u,layout:l,roles:d,params:p,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[f,1,1]})},Bx=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=Ns(t.node.attrs,`nodes (${t.node.op})`),{pipeline:i,layout:c,roles:u}=await e.state.cache.get(nw,xx),l=e.writeParams(Sx(j(s.slice(0,a)),s[a],j(s.slice(a+1))),K),d=Q(j(s),su,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:nw,pipeline:i,layout:c,roles:u,params:l,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[d,1,1]})},Cx=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=t.outputs[0].shape,{pipeline:i,layout:c,roles:u}=await e.state.cache.get(sw,Px),l=e.writeParams(Nx(j(a),s[2],s[3],a[2],a[3]),K),d=Q(j(a),cu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:sw,pipeline:i,layout:c,roles:u,params:l,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[d,1,1]})},Lx=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=t.outputs[0].shape,i=j(a),{pipeline:c,layout:u,roles:l}=await e.state.cache.get(ow,Ax),d=e.writeParams(Ex(i,a[a.length-1],s[s.length-1]),K),p=Q(i,au,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:ow,pipeline:c,layout:u,roles:l,params:d,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:o[0]}],workgroups:[p,1,1]})};var uu=256,aw=4,jN=2143289344,GN=(e,t)=>e==="i4"?`
      // the group scale depends on the quantized axis (column) \u2014 one element per thread, so it is
      // read per element, not hoisted
      let ${it} = wscale[u32(pick) * (dims.hidden >> ${t}u) + (col >> ${t}u)];`:Lt(e,"u32(pick)","      "),jx=(e,t)=>(_t("embedding",e,t),`embedding:v1:f32:i32:wg${uu}${Fe(e)}${Kt(t)}`),Gx=(e,t)=>`// karume embedding (out[..., h] = weight[index[...], h], f32 / index i32${yt(e)})
struct Dims {
  n: u32,
  hidden: u32,
  vocab: u32,
  oob: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> weight: array<${an(e)}>;
@group(0) @binding(2) var<storage, read> index: array<i32>;
@group(0) @binding(3) var<storage, read_write> out: array<f32>;
${cn("weight",e,aw)}
@compute @workgroup_size(${uu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let stride = nwg.x * ${uu}u;
  var i = gid.x;
  while (i < dims.n) {
    let row = i / dims.hidden;
    let col = i % dims.hidden;
    let pick = index[row];
    // an index outside the contract contaminates with NaN instead of returning another row (the
    // ruling in the kernel doc)
    if (pick < 0 || u32(pick) >= dims.vocab) {
      out[i] = bitcast<f32>(dims.oob);
    } else {${GN(e,_t("embedding",e,t))}
      out[i] = ${pt("weight",e,"u32(pick) * dims.hidden + col",it)};
    }
    i = i + stride;
  }
}
`,Dx=(e,t,n,o)=>{if(R("embedding params",{count:e,hidden:t,vocab:n}),R("embedding params",{"vocab * hidden":n*t}),t===0&&e!==0)throw new y(`embedding params: hidden 0 with element count ${e} is not a valid combination`);if(o!==void 0&&t%o!==0)throw new y(`embedding params: hidden=${t} is not divisible by group_size ${o}`);let r=new Uint32Array(4);return r[0]=e,r[1]=t,r[2]=n,r[3]=jN,r};var Ap=32,Ep=5,iw=6,Jr=4,Tp=8,DN=[8,4,2,1],Ux=()=>DN.filter(e=>e<=Tp),WN=64,zN=2143289344,lu=e=>e==="f32"?4:32,Rp=e=>e!=="f32",Fx=(e,t)=>_t("expert_linear",Rp(e)?"i4":"f32",t),qN=e=>e==="f32"?"":e==="i4"?":wi4":":wi4h",UN=768,Kx=(e,t,n)=>t>1&&t<=UN&&n/lu(e)>=WN,Vx=(e,t,n=!1,o=!1)=>`expert_linear:v1:f32:i32:c${Ap}u${Jr}${qN(e)}${Kt(t)}${o?`:rows${Tp}`:""}${n?":pool":""}`,FN=e=>e==="i4"?`
@group(0) @binding(${Ep}) var<storage, read> wscale: array<f32>;`:e==="i4f16"?`
@group(0) @binding(${Ep}) var<storage, read> wscale: array<u32>;

// step s of an f16 scale: half s % 2 of word s / 2, widened to f32 (exact)
fn step_at(s: u32) -> f32 {
  let pair = unpack2x16float(wscale[s >> 1u]);
  return select(pair.x, pair.y, (s & 1u) == 1u);
}`:"",Wx=(e,t,n,o)=>{let r=lu(e),s=`scale_base + ((unit${t} * ${r}u) >> ${o}u)`,a=e==="i4"?`
      let ws${t} = wscale[${s}];`:e==="i4f16"?`
      let ws${t} = step_at(${s});`:"";return`      let unit${t} = ${n};
      let pw${t} = w[row_base + unit${t}];${a}
      let xq${t} = x_base + unit${t} * ${r/4}u;`},zx=(e,t)=>Ir(e==="f32"?"f32":"i4",t).split(`
`).map(n=>`  ${n}`).join(`
`),KN=e=>`
// One weight word's multiply-adds onto \`initial\`, in the one-row form's element order and spelling
fn expert_word(pwa: vec4<${e==="f32"?"f32":"u32"}>, xqa: u32${Rp(e)?", wsa: f32":""}, initial: f32) -> f32 {
  var acc = initial;
${Ir(e==="f32"?"f32":"i4","a")}
  return acc;
}`,qx=(e,t,n,o)=>{let r=lu(e),s=`scale_base + ((unit${t} * ${r}u) >> ${o}u)`,a=e==="i4"?`
              let ws${t} = wscale[${s}];`:e==="i4f16"?`
              let ws${t} = step_at(${s});`:"";return`              let unit${t} = ${n};
              let pw${t} = w[row_base + unit${t}];${a}
              let xo${t} = unit${t} * ${r/4}u;`},Hx=(e,t,n)=>`              acc${n} = expert_word(pw${t}, xr${n} + xo${t}${Rp(e)?`, ws${t}`:""}, acc${n});`,VN=(e,t,n)=>Array.from({length:n},(o,r)=>Hx(e,t,r)).join(`
`),HN=(e,t,n)=>{let o=s=>Array.from({length:n},(a,i)=>s(i)).join(`
`),r=Array.from({length:Jr},(s,a)=>`${a}`);return`          for (; count - start >= ${n}u; start = start + ${n}u) {
${o(s=>`            let m${s} = members[start + ${s}u];`)}
${o(s=>`            let xr${s} = select(m${s}, m${s} / dims.picks, dims.shared_x == 1u) * quads;`)}
${o(s=>`            var acc${s} = 0.0;`)}
            var unit = 0u;
            for (; unit + ${Jr}u <= units; unit = unit + ${Jr}u) {
${r.map(s=>qx(e,s,`unit + ${s}u`,t)).join(`
`)}
${r.map(s=>VN(e,s,n)).join(`
`)}
            }
${o(s=>`            for (var left${s} = unit; left${s} < units; left${s} = left${s} + 1u) {
${qx(e,"t",`left${s}`,t)}
${Hx(e,"t",s)}
            }`)}
${o(s=>`            out[m${s} * dims.n + col] = acc${s};`)}
          }`},XN=(e,t,n)=>`      // The rows that picked this expert share the walk of its weight row, in the thread of the
      // first of them: a row that an earlier row leads is written by that row's thread
      var leads = true;
      for (var earlier = 0u; earlier < row; earlier = earlier + 1u) {
        if (index[earlier] == pick) {
          leads = false;
          break;
        }
      }
      if (leads) {
        let row_base = wrow * units;${n.replace(`
      `,`
        `)}
        var next = row;
        while (next < dims.rows) {
          var members: array<u32, ${Tp}>;
          var count = 0u;
          while (next < dims.rows && count < ${Tp}u) {
            if (index[next] == pick) {
              members[count] = next;
              count = count + 1u;
            }
            next = next + 1u;
          }
          var start = 0u;
${Ux().map(o=>HN(e,t,o)).join(`
`)}
        }
      }`,YN=`    let pick = index[row];
    // an id outside [0, E) breaks the planner's invariant: NaN instead of another expert's row
    if (pick < 0 || u32(pick) >= dims.experts) {
      out[row * dims.n + col] = bitcast<f32>(dims.oob);
    } else {
      let wrow = u32(pick) * dims.n + col;`,QN=`    let pick = index[row];
    let known = pick >= 0 && u32(pick) < dims.experts;
    // the pick's slot in the pool, -1 when its expert is not resident (read only for an id in range)
    var slot = -1;
    if (known) {
      slot = table[u32(pick)];
    }
    // an id outside [0, E) or a slot outside [0, K) breaks an invariant: NaN instead of another row
    if (!known || slot >= i32(dims.slots)) {
      out[row * dims.n + col] = bitcast<f32>(dims.oob);
    } else if (slot < 0) {
      // not resident: contributes 0, and the host runs the row again once the expert is loaded
      out[row * dims.n + col] = 0.0;
    } else {
      let wrow = u32(slot) * dims.n + col;`,Xx=(e,t,n=!1,o=!1)=>{let r=Fx(e,t),s=lu(e),a=Array.from({length:Jr},(p,f)=>`${f}`),i=a.map(p=>Wx(e,p,`unit + ${p}u`,r)).join(`
`),c=a.map(p=>zx(e,p)).join(`
`),u=Rp(e)?`
      let scale_base = wrow * (dims.k >> ${r}u);`:"",l=e==="f32"?"":e==="i4"?", i4 weight storage":", i4 weight storage with f16 steps",d=`      let row_base = wrow * units;${u}
      let x_base = select(row, row / dims.picks, dims.shared_x == 1u) * quads;
      var acc = 0.0;
      var unit = 0u;
      // Issue the prefetched words first, then the multiply-adds; words stay in ascending order,
      // so the addition order per output does not depend on the prefetch count
      for (; unit + ${Jr}u <= units; unit = unit + ${Jr}u) {
${i}
${c}
      }
      for (; unit < units; unit = unit + 1u) {
${Wx(e,"t","unit",r)}
${zx(e,"t")}
      }
      out[row * dims.n + col] = acc;`;return`// karume expert_linear (y[t, j] = weight[index[t, j]] \xB7 x[t (, j)], f32${l}, ${Ap} cols / wg, ${Jr} words prefetched${o?`, the rows of an expert grouped ${Ux().join(" / ")} to a walk`:""})
struct Dims {
  rows: u32,
  n: u32,
  k: u32,
  picks: u32,
  shared_x: u32,
  experts: u32,
  oob: u32,
  ${n?"slots":"pad"}: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> index: array<i32>;
// Row starts are 16 B aligned because k % ${s} == 0 (guaranteed by expertLinearParams)
@group(0) @binding(3) var<storage, read> w: array<vec4<${e==="f32"?"f32":"u32"}>>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;${FN(e)}${n?`
@group(0) @binding(${iw}) var<storage, read> table: array<i32>;`:""}${o?KN(e):""}

@compute @workgroup_size(${Ap})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let col = gid.x;
  // No shared memory and no barrier, so edge workgroups may return early
  if (col >= dims.n) {
    return;
  }
  let units = dims.k / ${s}u;
  let quads = dims.k / 4u;
  var row = gid.y;
  while (row < dims.rows) {
${n?QN:YN}
${o?XN(e,r,u):d}
    }
    row = row + nwg.y;
  }
}
`},Yx=(e,t,n)=>{let{tokens:o,picks:r,n:s,k:a,experts:i,sharedX:c,slots:u}=t;if(R("expert_linear params",{tokens:o,picks:r,n:s,k:a,experts:i,slots:u??0}),u!==void 0&&(u<1||u>i))throw new y(`expert_linear params: ${u} pool slots for ${i} experts (1 to E)`);let l=u??i,d=Fx(e,n),p=lu(e);if(r<1||i<1||s<1||a<1)throw new y(`expert_linear params: picks ${r}, experts ${i}, n ${s} and k ${a} must be at least 1`);if(a%p!==0||d!==void 0&&a%(1<<d)!==0)throw new y(`expert_linear params: k ${a} is not a multiple of the word (${p})${d===void 0?"":` and of the group (${1<<d})`}`);let f=o*r,h=2**32;if([f*s,(c?o:f)*(a/4),l*s*(a/p),d===void 0?0:l*s*(a>>d)].some(g=>g>=h))throw new y(`expert_linear params: an index of the shape (tokens ${o}, picks ${r}, n ${s}, k ${a}, experts ${i}) exceeds u32`);let w=new Uint32Array(8);return w[0]=f,w[1]=s,w[2]=a,w[3]=r,w[4]=c?1:0,w[5]=i,w[6]=zN,w[7]=u??0,w},Qx=(e,t,n)=>{let o=Math.ceil(t/Ap);if(o>n)throw new y(`expert_linear dispatch: ${o} column workgroups exceed the device limit ${n}`);return[o,Math.max(1,Math.min(e,n)),1]};var Zx=(e,t,n="f32",o,r,s)=>(_t("linear",e,r),`linear:v${e==="i8"?3:2}:f32:${Lo(t,o,s,An("linear",t,n))}${Fe(e)}${Kt(r)}${ga(n)}`),Jx=(e,t,n="f32",o,r,s)=>ft({op:"linear",v4:t,weight:e,compute:n,rows:o,weightGroupShift:_t("linear",e,r),geometry:s}),e6=(e,t,n)=>{let o=Pe("linear",e,t,n);return R("linear params",{"m * k":e*n,"n * k":t*n}),o};var Op=[{binding:1,operand:"x"},{binding:2,operand:"weight"},{binding:3,operand:"bias"},{binding:4,operand:"out"},{binding:xt,operand:"weightScale"}],du={items:1,tile:1},n6=(e,t)=>{let{x:n,weight:o,m:r,n:s,k:a}=t,i=`[${n.join(",")}] \xD7 [${o.join(",")}]`;switch(e.id){case"integer-gemv":return eI(`linear gemv integer ${i}`,e.variant,r,s,a,t6(t.packedScale,e.id));case"i8a8":return rI(`linear i8a8 ${i}`,r,s,a,t.weightStorage,t.groupSize,t.prologue,t.geometryProfile,t.linearI8a8Dot);case"planes-gemv":return tI(`linear gemv planes ${i}`,e.variant,r,s,a);case"gemm-splitk":return sI(`linear split-K ${i}`,r,s,a,e.slices);case"gemm-f32":case"gemm-f16":return ZN(`linear ${i}`,r,s,a,t.weightStorage,e.v4,e.compute,e.groupSize,t.geometryProfile);default:return JN(`linear gemv ${i}`,e,r,s,a,e.id==="gemv-parallel-packed"?t6(t.packedScale,e.id):void 0)}},t6=(e,t)=>{if(e===void 0)throw new b(`linear: the strategy ${t} was chosen without a packed pairing`);return e},ZN=(e,t,n,o,r,s,a,i,c)=>{let u=Di(c,t);return{where:e,temps:[],dispatches:[{key:Zx(r,s,a,t,i,u),wgsl:()=>Jx(r,s,a,t,i,u),params:e6(t,n,o),bindings:Op,grid:{kind:"tiled",axes:[{items:n,tile:re(u)},{items:t,tile:J(u)},du]}}]}},JN=(e,t,n,o,r,s)=>{let{storage:a,groupSize:i,lanes:c,variant:u,rowsVariant:l,parallelRows:d}=t,p=t.id==="gemv-parallel-subgroup32",f=t.id==="gemv-parallel-staged";if(d!==void 0&&(!f||c===void 0))throw new b(`${e}: a row block of ${d} rows belongs to the staged parallel form, not ${t.id}`);let h=l?.rows??d??1,m=c!==void 0?p?E0(a,i,c):s!==void 0?g0(a,i,c):d!==void 0?S0(a,i,c,d):f?Xh(a,i,c):ya(a,i,c):l===void 0?o0(a,i,u):r0(a,i,l);return{where:e,temps:[],dispatches:[{key:m,wgsl:()=>c!==void 0?p?T0(a,i,c):s!==void 0?w0(a,i,c):d!==void 0?A0(a,i,c,d):f?k0(a,i,c):f0(a,i,c):l===void 0?c0(a,i,u):u0(a,i,l),params:s!==void 0?_0(a,n,o,r,s,i):c!==void 0?n0(a,n,o,r,i):va(a,n,o,r,i),bindings:Op,grid:{kind:"tiled",axes:[{items:o,tile:c===void 0?u.cols:128/c},{items:n,tile:h},du]}}]}},eI=(e,t,n,o,r,s)=>({where:e,temps:[],dispatches:[{key:gd(t,!1),wgsl:()=>bd(t,!1),params:$d(t,n,o,r,s),bindings:Op,grid:{kind:"tiled",axes:[{items:wd(o,t),tile:1},{items:n,tile:1},du]}}]}),tI=(e,t,n,o,r)=>({where:e,temps:[],dispatches:[{key:cv(t),wgsl:()=>dv(t),params:lv(n,o,r),bindings:Op,grid:{kind:"tiled",axes:[{items:uv(o,t),tile:1},{items:n,tile:1},du]}}]}),nI=(e,t)=>{if(t!==void 0)return{key:Ck(t.op,e),wgsl:()=>Lk(t.op,e),rowsPerGroup:1};let n=Ws(e);return{key:Tc(n),wgsl:()=>Rc(n),rowsPerGroup:n.rowsPerGroup}},oI=(e,t,n,o)=>{let r=U0(e,t);return n==="i4"&&o!==void 0&&o%r.tileK!==0?Gt("linear"):r},rI=(e,t,n,o,r,s,a,i,c)=>{if(s===void 0&&o>gt)throw new b(`${e}: k=${o} exceeds the i32 reduction guard ${gt} of the i8a8 path (set linearCompute to 'f32', or take this linear off i8 residency)`);let u=id(t,o),l={temp:0},d={temp:1},p=nI(o,a),f=Kr(t,o),h=gk(n),m=oI(i,t,r,s),w=c==="dp4a",g=wk(m,r,o),$=$k(h,w,m,r,s,g);return{where:e,temps:[u.xq,u.xs],dispatches:[{key:p.key,wgsl:p.wgsl,params:f,bindings:[{binding:1,operand:"x"},{binding:2,operand:l},{binding:3,operand:d}],grid:{kind:"gridStride",items:t,workgroupSize:p.rowsPerGroup}},{key:$,wgsl:()=>vk(h,w,m,r,s,g),params:_k(t,n,o,s),bindings:[{binding:1,operand:l},{binding:2,operand:"weight"},{binding:3,operand:"bias"},{binding:4,operand:"out"},{binding:xt,operand:"weightScale"},{binding:Sc,operand:d}],grid:{kind:"tiled",axes:[{items:n,tile:de(m)},{items:t,tile:me(m)},du]}}]}},sI=(e,t,n,o,r)=>{let s=Sk(t,n,o,r);return{where:e,temps:[xk(t,n,r)],dispatches:[{key:Ek(),wgsl:Tk,params:s,bindings:[{binding:1,operand:"x"},{binding:2,operand:"weight"},{binding:3,operand:{temp:0}}],grid:{kind:"tiled",axes:[{items:n,tile:Yo},{items:t,tile:Yo},{items:r,tile:1}]}},{key:Rk(),wgsl:Ok,params:s,bindings:[{binding:1,operand:{temp:0}},{binding:2,operand:"bias"},{binding:3,operand:"out"}],grid:{kind:"gridStride",items:t*n,workgroupSize:Ba}}]}};var o6=(e,t,n)=>`matmul:v2:f32:${Lo(e,t,n,An("matmul",e))}`,r6=(e,t,n)=>ft({op:"matmul",v4:e,rows:t,geometry:n}),s6=(e,t,n)=>{let o=Pe("matmul",e,t,n);return R("matmul params",{"m * k":e*n,"k * n":n*t,"m * n":e*t}),o};var a6=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,[i,c]=s,u=a[1],l=un(c,u),d=Di(e.state.geometryProfile,i),p=o6(l,i,d),{pipeline:f,layout:h,roles:m}=await e.state.cache.get(p,r6(l,i,d)),w=e.writeParams(s6(i,u,c),K),g=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,$=`matmul [${s.join(",")}] \xD7 [${a.join(",")}]`;r.dispatch({key:p,pipeline:f,layout:h,roles:m,params:w,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:o[0]}],workgroups:[G(u,re(d),g,$),G(i,J(d),g,$),1]})},i6=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,[i,c,u]=s,l=a[2],d=un(u,l),p=Di(e.state.geometryProfile,c),f=Wc(d,c,void 0,p),{pipeline:h,layout:m,roles:w}=await e.state.cache.get(f,zc(d,c,void 0,p)),g=e.writeParams(qc(c,l,u,i),K),$=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,v=`bmm [${s.join(",")}] \xD7 [${a.join(",")}]`;r.dispatch({key:f,pipeline:h,layout:m,roles:w,params:g,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:o[0]}],workgroups:[G(l,re(p),$,v),G(c,J(p),$,v),G(i,1,$,v)]})},c6=async(e,t,n,o,r,s,a)=>{let[i,c]=t.inputShapes,u=c[0],l=c[1],d=j(i.slice(0,-1)),p=e.weightStorage(t),f=p==="i4"?e.weightGroupSize(t):void 0,h=Bv({plan:t,weightStorage:p,groupSize:f,knobs:e.state,linearGemv:e.state.geometryProfile.linearGemv,packed:s,prologue:a}),m=n6(h,{x:i,weight:c,m:d,n:u,k:l,weightStorage:p,groupSize:f,packedScale:s?.scale,prologue:a,geometryProfile:e.state.geometryProfile,linearI8a8Dot:e.state.linearI8a8Dot});await aI(e,t,n,o,r,m)},aI=async(e,t,n,o,r,s)=>{let{limits:a}=e.state.gpu,i=a.maxComputeWorkgroupsPerDimension,c=s.temps.map(l=>{if(l>a.maxStorageBufferBindingSize)throw new b(`${s.where}: a temporary of ${l} bytes exceeds the device's storage binding limit ${a.maxStorageBufferBindingSize}`);return r.allocTemp(l)}),u=l=>l==="x"?n[0]:l==="weight"?n[1]:l==="bias"?n[2]:l==="out"?o[0]:c[l.temp];for(let{key:l,wgsl:d,params:p,bindings:f,grid:h}of s.dispatches){let{pipeline:m,layout:w,roles:g}=await e.state.cache.get(l,d());r.dispatch({key:l,pipeline:m,layout:w,roles:g,params:e.writeParams(p,K),bindings:f.flatMap(({binding:$,operand:v})=>v==="weightScale"?e.weightScaleBindings(t,$):[{binding:$,source:u(v)}]),workgroups:h.kind==="tiled"?[G(h.axes[0].items,h.axes[0].tile,i,s.where),G(h.axes[1].items,h.axes[1].tile,i,s.where),G(h.axes[2].items,h.axes[2].tile,i,s.where)]:[Q(h.items,h.workgroupSize,i),1,1]})}for(let l of c.toReversed())r.releaseTemp(l)},u6=async(e,t,n,o,r)=>{let s=t.inputShapes[0],a=j(t.outputs[0].shape),i=e.weightStorage(t),c=i==="i4"?e.weightGroupSize(t):void 0,u=jx(i,c),{pipeline:l,layout:d,roles:p}=await e.state.cache.get(u,Gx(i,c)),f=e.writeParams(Dx(a,s[1],s[0],c),K),h=Q(a,uu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:u,pipeline:l,layout:d,roles:p,params:f,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:o[0]},...e.weightScaleBindings(t,aw)],workgroups:[h,1,1]})},l6=async(e,t,n,o,r)=>{let[s,a,i]=t.inputShapes,[c,u]=a,[l,d,p]=i,f=e.expertLinearStorage(t),h=f==="f32"?void 0:e.weightGroupSize(t),m=e.expertTable(t),w=m!==void 0,g=Kx(f,c,p),$=Vx(f,h,w,g),{pipeline:v,layout:k,roles:_}=await e.state.cache.get($,Xx(f,h,w,g)),x=e.writeParams(Yx(f,{tokens:c,picks:u,n:d,k:p,experts:l,sharedX:s.length===2,...m===void 0?{}:{slots:m.slots}},h),K);r.dispatch({key:$,pipeline:v,layout:k,roles:_,params:x,bindings:[{binding:1,source:n[0]},{binding:2,source:n[1]},{binding:3,source:n[2]},{binding:4,source:o[0]},...e.weightScaleBindings(t,Ep),...m===void 0?[]:[{binding:iw,source:{kind:"resident",buffer:m.table}}]],workgroups:Qx(c*u,d,e.state.gpu.limits.maxComputeWorkgroupsPerDimension)})};var d6=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=s[s.length-1],i=j(s.slice(0,-1)),{eps:c}=Dr(t.node.attrs,`nodes (${t.node.op})`),{pipeline:u,layout:l,roles:d}=await e.state.cache.get(rg,o_),p=e.writeParams(Wa(i,a,c),K),f=Q(i,1,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:rg,pipeline:u,layout:l,roles:d,params:p,bindings:[...n.map((h,m)=>({binding:m+1,source:h})),{binding:4,source:o[0]}],workgroups:[f,1,1]})},p6=async(e,t,n,o,r)=>{let[s,a,i]=n,{groups:c,eps:u}=Ms(t.node.attrs,`nodes (${t.node.op})`),l=sd(t.outputs[0].shape,c),d=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,[p,f,h]=await Promise.all([e.state.cache.get(Sm,uk),e.state.cache.get(Am,lk),e.state.cache.get(Em,dk)]),m=ad(l),w=r.allocTemp(m.partials),g=r.allocTemp(m.stats),$=Q(l.rows*l.chunks,1,d),v=Q(l.rows,1,d);for(let k of[0,1])r.dispatch({key:Sm,...p,params:e.writeParams(pk(l,k),K),bindings:[{binding:1,source:s},{binding:2,source:g},{binding:3,source:w}],workgroups:[$,1,1]}),r.dispatch({key:Am,...f,params:e.writeParams(fk(l,k,u),K),bindings:[{binding:1,source:w},{binding:2,source:g}],workgroups:[v,1,1]});r.releaseTemp(w),r.dispatch({key:Em,...h,params:e.writeParams(hk(l),K),bindings:[{binding:1,source:s},{binding:2,source:g},{binding:3,source:a},{binding:4,source:i},{binding:5,source:o[0]}],workgroups:[Q(l.count,At,d),1,1]}),r.releaseTemp(g)},f6=async(e,t,n,o,r,s)=>{let a=j(t.outputs[0].shape),i=zn(t.node.attrs,`nodes (${t.node.op})`);if(s!==void 0&&s.role!=="write")throw new b(`static_quantize: the packed activation role '${s.role}' does not occur for this op`);let c=s!==void 0,u=c?Xb:Kb,{pipeline:l,layout:d,roles:p}=await e.state.cache.get(u,c?Yb:Vb),f=e.writeParams(c?Hb(a,i):Go(a,i),K);r.dispatch({key:u,pipeline:l,layout:d,roles:p,params:f,bindings:[{binding:1,source:n[0]},{binding:2,source:o[0]}],workgroups:[Q(a,ln,e.state.gpu.limits.maxComputeWorkgroupsPerDimension),1,1]})},h6=async(e,t,n,o,r)=>{let s=t.outputs[0].shape,a=s[s.length-1],i=j(s.slice(0,-1)),c=Fo(t.node.attrs,`nodes (${t.node.op})`),u=Wd(a,e.state.rmsNormReduce),l=u==="workgroup128"?O_:u==="subgroup32"?qd():dg(a),d=u==="workgroup128"?P_:u==="subgroup32"?Ud():B_(a),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(l,d),m=e.writeParams(zd(i,a,c),K),w=Q(i,1,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:l,pipeline:p,layout:f,roles:h,params:m,bindings:[...n.map((g,$)=>({binding:$+1,source:g})),{binding:3,source:o[0]}],workgroups:[w,1,1]})};var pu=256,Pp=5,m6=e=>{if(e==="i2")throw new y("convolution: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e==="i4")throw new y("conv1d direct kernel: i4 weight storage is not supported \u2014 i4 conv1d is limited to the implicit GEMM with groups == 1")},g6=e=>(m6(e),`conv1d:v2:f32:direct:wg${pu}${Fe(e)}`),w6=(e,t,n)=>e%4===0&&t%4===0&&n===1,$6=(e,t,n=Ot,o)=>{_t("conv1d igemm",e,o);let r=Vt(n);return`conv1d:v4:f32:igemm${J(r)}x${re(r)}${t?"v4":""}:wg${r.wgX}x${r.wgY}${Fe(e)}${Kt(o)}`},b6=(e,t,n=Ot,o)=>ft({op:"conv1d",v4:t,weight:e,mTile:n,weightGroupShift:_t("conv1d igemm",e,o)}),k6=e=>(m6(e),`// karume conv1d (x[B,Cin,L] * W[Cout,Cin/groups,K] + b[Cout], f32${yt(e)}, direct convolution)
struct Dims {
  n: u32,
  batch: u32,
  channels_in: u32,
  channels_out: u32,
  length_in: u32,
  length_out: u32,
  kernel: u32,
  stride: u32,
  padding: u32,
  dilation: u32,
  groups: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(e)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;
${cn("w",e,Pp)}
@compute @workgroup_size(${pu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let step = nwg.x * ${pu}u;
  // The contract check (src/ops.ts) guarantees groups divides Cin / Cout \u2014 the division is exact.
  let in_per_group = dims.channels_in / dims.groups;
  let out_per_group = dims.channels_out / dims.groups;
  var i = gid.x;
  while (i < dims.n) {
    let plane = dims.channels_out * dims.length_out;
    let b = i / plane;
    let rest = i % plane;
    let oc = rest / dims.length_out;
    let ox = rest % dims.length_out;
    // the start position on the input side is signed (it goes negative by the padding)
    let origin = i32(ox * dims.stride) - i32(dims.padding);
    // the weight's second axis is Cin/groups \u2014 indexed by the relative number within the group
    let group_index = oc / out_per_group;
    let ic_base = group_index * in_per_group;${Lt(e,"oc","    ")}
    var acc = bias[oc];
    for (var ic_rel = 0u; ic_rel < in_per_group; ic_rel = ic_rel + 1u) {
      let x_base = (b * dims.channels_in + ic_base + ic_rel) * dims.length_in;
      let w_base = (oc * in_per_group + ic_rel) * dims.kernel;
      for (var k = 0u; k < dims.kernel; k = k + 1u) {
        let ix = origin + i32(k * dims.dilation);
        // the padding region is zero-filled \u2014 skipped rather than added
        if (ix >= 0 && u32(ix) < dims.length_in) {
          acc = acc + x[x_base + u32(ix)] * ${pt("w",e,"w_base + k",it)};
        }
      }
    }
    out[i] = acc;
    i = i + step;
  }
}
`),v6=e=>{let t={batch:e.batch,channels_in:e.channelsIn,channels_out:e.channelsOut,length_in:e.lengthIn,length_out:e.lengthOut,kernel:e.kernel,stride:e.stride,padding:e.padding,dilation:e.dilation,groups:e.groups};R("conv1d params",t);let n=Object.values(t);if(e.stride<1||e.kernel<1||e.dilation<1||e.groups<1)throw new y(`conv1d params: stride / kernel / dilation / groups must be positive integers (${e.stride}, ${e.kernel}, ${e.dilation}, ${e.groups})`);let o=[["batch",e.batch],["channels_in",e.channelsIn],["channels_out",e.channelsOut],["length_in",e.lengthIn],["length_out",e.lengthOut]];for(let[r,s]of o)if(s<1)throw new y(`conv1d params: ${r} must be a positive integer (${s})`);if(Jo("conv1d params","l",e.lengthIn,e.padding),e.channelsIn%e.groups!==0||e.channelsOut%e.groups!==0)throw new y(`conv1d params: groups ${e.groups} does not divide Cin ${e.channelsIn} / Cout ${e.channelsOut}`);return mo("conv1d params",{input:e.batch*e.channelsIn*e.lengthIn,output:e.batch*e.channelsOut*e.lengthOut,weight:e.channelsOut*(e.channelsIn/e.groups)*e.kernel}),n},_6=e=>{let t=v6(e),n=e.batch*e.channelsOut*e.lengthOut;R("conv1d params",{n});let o=new Uint32Array(12);return o[0]=n,t.forEach((r,s)=>{o[s+1]=r}),o},y6=e=>{if(v6(e),e.groups!==1)throw new y(`conv1d igemm params: groups must be 1 (${e.groups})`);let t=e.channelsIn*e.kernel;R("conv1d igemm params",{k:t});let n=new Uint32Array(12);return n[0]=e.channelsOut,n[1]=e.lengthOut,n[2]=t,[e.channelsIn,e.lengthIn,e.kernel,e.stride,e.padding,e.dilation].forEach((o,r)=>{n[r+3]=o}),n};var fu=256,Np=5,x6=e=>{if(e==="i2")throw new y("convolution: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e==="i4")throw new y("conv2d direct kernel: i4 weight storage is not supported \u2014 the only i4 execution paths are linear / embedding / the implicit GEMM of conv1d(groups==1)")},S6=e=>(x6(e),`conv2d:v1:f32:direct:wg${fu}${Fe(e)}`),A6=(e,t,n)=>e%4===0&&t%4===0&&n===1,E6=(e,t,n=Ot,o)=>{let r=o??Vt(n);return`conv2d:v3:f32:igemm${J(r)}x${re(r)}${t?"v4":""}:wg${r.wgX}x${r.wgY}${Fe(e)}${An("conv2d",t)&&r.form!==void 0?`:${r.form}`:""}${ma(r,t)?":dec":""}`},T6=(e,t,n=Ot,o)=>ft({op:"conv2d",v4:t,weight:e,mTile:n,geometry:o}),Ip=e=>{let t=e%Ot;return t>=1&&t<=vs?vs:Ot},R6=e=>(x6(e),`// karume conv2d (x[B,Cin,H,W] * W[Cout,Cin/groups,Kh,Kw] + b[Cout], f32${yt(e)}, direct convolution)
struct Dims {
  n: u32,
  batch: u32,
  channels_in: u32,
  channels_out: u32,
  height_in: u32,
  width_in: u32,
  height_out: u32,
  width_out: u32,
  kernel_h: u32,
  kernel_w: u32,
  stride_h: u32,
  stride_w: u32,
  padding_h: u32,
  padding_w: u32,
  dilation_h: u32,
  dilation_w: u32,
  groups: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(e)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;
${cn("w",e,Np)}
@compute @workgroup_size(${fu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let step = nwg.x * ${fu}u;
  // The contract check (src/ops.ts) guarantees groups divides Cin / Cout \u2014 the division is exact.
  let in_per_group = dims.channels_in / dims.groups;
  let out_per_group = dims.channels_out / dims.groups;
  var i = gid.x;
  while (i < dims.n) {
    let plane = dims.height_out * dims.width_out;
    let chunk = dims.channels_out * plane;
    let b = i / chunk;
    let rest = i % chunk;
    let oc = rest / plane;
    let pixel = rest % plane;
    let oy = pixel / dims.width_out;
    let ox = pixel % dims.width_out;
    // the start position on the input side is signed (it goes negative by the padding)
    let origin_y = i32(oy * dims.stride_h) - i32(dims.padding_h);
    let origin_x = i32(ox * dims.stride_w) - i32(dims.padding_w);
    // the weight's second axis is Cin/groups \u2014 indexed by the relative number within the group
    let group_index = oc / out_per_group;
    let ic_base = group_index * in_per_group;${Lt(e,"oc","    ")}
    var acc = bias[oc];
    for (var ic_rel = 0u; ic_rel < in_per_group; ic_rel = ic_rel + 1u) {
      let x_base = (b * dims.channels_in + ic_base + ic_rel) * dims.height_in * dims.width_in;
      let w_base = (oc * in_per_group + ic_rel) * dims.kernel_h * dims.kernel_w;
      for (var kh = 0u; kh < dims.kernel_h; kh = kh + 1u) {
        let iy = origin_y + i32(kh * dims.dilation_h);
        // the padding region is zero-filled \u2014 skipped rather than added
        if (iy < 0 || u32(iy) >= dims.height_in) {
          continue;
        }
        let row_base = x_base + u32(iy) * dims.width_in;
        let w_row = w_base + kh * dims.kernel_w;
        for (var kw = 0u; kw < dims.kernel_w; kw = kw + 1u) {
          let ix = origin_x + i32(kw * dims.dilation_w);
          if (ix >= 0 && u32(ix) < dims.width_in) {
            acc = acc + x[row_base + u32(ix)] * ${pt("w",e,"w_row + kw",it)};
          }
        }
      }
    }
    out[i] = acc;
    i = i + step;
  }
}
`),O6=e=>{let t={batch:e.batch,channels_in:e.channelsIn,channels_out:e.channelsOut,height_in:e.heightIn,width_in:e.widthIn,height_out:e.heightOut,width_out:e.widthOut,kernel_h:e.kernelH,kernel_w:e.kernelW,stride_h:e.strideH,stride_w:e.strideW,padding_h:e.paddingH,padding_w:e.paddingW,dilation_h:e.dilationH,dilation_w:e.dilationW,groups:e.groups};R("conv2d params",t);let n=Object.values(t),o=[["batch",e.batch],["channels_in",e.channelsIn],["channels_out",e.channelsOut],["height_in",e.heightIn],["width_in",e.widthIn],["height_out",e.heightOut],["width_out",e.widthOut],["stride_h",e.strideH],["stride_w",e.strideW],["kernel_h",e.kernelH],["kernel_w",e.kernelW],["dilation_h",e.dilationH],["dilation_w",e.dilationW],["groups",e.groups]];for(let[r,s]of o)if(s<1)throw new y(`conv2d params: ${r} must be a positive integer (${s})`);if(Jo("conv2d params","h",e.heightIn,e.paddingH),Jo("conv2d params","w",e.widthIn,e.paddingW),e.channelsIn%e.groups!==0||e.channelsOut%e.groups!==0)throw new y(`conv2d params: groups ${e.groups} does not divide Cin ${e.channelsIn} / Cout ${e.channelsOut}`);return mo("conv2d params",{input:e.batch*e.channelsIn*e.heightIn*e.widthIn,output:e.batch*e.channelsOut*e.heightOut*e.widthOut,weight:e.channelsOut*(e.channelsIn/e.groups)*e.kernelH*e.kernelW}),n},P6=e=>{let t=O6(e),n=e.batch*e.channelsOut*e.heightOut*e.widthOut;R("conv2d params",{n});let o=new Uint32Array(20);return o[0]=n,t.forEach((r,s)=>{o[s+1]=r}),o},N6=e=>{if(O6(e),e.groups!==1)throw new y(`conv2d igemm params: groups must be 1 (${e.groups})`);let t=e.heightOut*e.widthOut,n=e.channelsIn*e.kernelH*e.kernelW;R("conv2d igemm params",{n:t,k:n});let o=new Uint32Array(16);return o[0]=e.channelsOut,o[1]=t,o[2]=n,[e.channelsIn,e.heightIn,e.widthIn,e.widthOut,e.kernelH,e.kernelW,e.strideH,e.strideW,e.paddingH,e.paddingW,e.dilationH,e.dilationW].forEach((r,s)=>{o[s+3]=r}),o};var hu=256,cw=5,I6=e=>{if(e==="i2")throw new y("convolution: i2 weight storage is not supported (the only i2 execution paths are linear / embedding)");if(e==="i4")throw new y("conv_transpose1d: i4 weight storage is not supported \u2014 the only i4 execution paths are linear / embedding / the implicit GEMM of conv1d(groups==1)")},M6=e=>(I6(e),`conv_transpose1d:v2:f32:gather:wg${hu}${Fe(e)}`),B6=e=>(I6(e),`// karume conv_transpose1d (x[B,Cin,L] * W[Cin,Cout,K] + b[Cout], f32${yt(e)}, gather form)
struct Dims {
  n: u32,
  batch: u32,
  channels_in: u32,
  channels_out: u32,
  length_in: u32,
  length_out: u32,
  kernel: u32,
  stride: u32,
  padding: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<${an(e)}>;
@group(0) @binding(3) var<storage, read> bias: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;
${cn("w",e,cw)}
@compute @workgroup_size(${hu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let step = nwg.x * ${hu}u;
  var i = gid.x;
  while (i < dims.n) {
    let plane = dims.channels_out * dims.length_out;
    let b = i / plane;
    let rest = i % plane;
    let oc = rest / dims.length_out;
    let ox = rest % dims.length_out;
    // ox = ix*stride - padding + k  =>  ix*stride = ox + padding - k
    // the valid taps are only k \u2261 shifted (mod stride) \u2014 decompose into quotient and remainder
    // once per output element
    let shifted = ox + dims.padding;
    let q = shifted / dims.stride;
    let r = shifted % dims.stride;
    // the valid taps are k = r + j*stride / ix = q - j. The range of j closes with three
    // inequalities:
    // ix <= L-1 \u2192 j >= q+1-L / ix >= 0 \u2192 j <= q / k <= K-1 \u2192 j <= (K-1-r)/stride
    let j_start = max(0, i32(q) + 1 - i32(dims.length_in));
    // r > K-1 (reachable only when stride > K) has zero valid taps. Avoids the u32 borrow of K-1-r
    // and turns it into an empty loop with j_end = -1 < j_start (j_start >= 0)
    var j_end = -1;
    if (r < dims.kernel) {
      j_end = min(i32((dims.kernel - 1u - r) / dims.stride), i32(q));
    }${Lt(e,"oc","    ")}
    var acc = bias[oc];
    for (var ic = 0u; ic < dims.channels_in; ic = ic + 1u) {
      let x_base = (b * dims.channels_in + ic) * dims.length_in;
      // the weight is [Cin, Cout, K] \u2014 the transpose of conv1d (the first axis is the input
      // channel)
      let w_base = (ic * dims.channels_out + oc) * dims.kernel;
      // MUST: ascending j = ascending k. The tap set and the ascending (ic, k) reduction order are
      // identical to the version that scans every k: the same f32 multiply-adds apply to the same
      // operands in the same order = bit-identical (reordering changes the rounding)
      for (var j = j_start; j <= j_end; j = j + 1) {
        let ix = q - u32(j);
        let k = r + u32(j) * dims.stride;
        acc = acc + x[x_base + ix] * ${pt("w",e,"w_base + k",it)};
      }
    }
    out[i] = acc;
    i = i + step;
  }
}
`),C6=e=>{let t={batch:e.batch,channels_in:e.channelsIn,channels_out:e.channelsOut,length_in:e.lengthIn,length_out:e.lengthOut,kernel:e.kernel,stride:e.stride,padding:e.padding};R("conv_transpose1d params",t);let n=Object.values(t);if(e.stride<1||e.kernel<1)throw new y(`conv_transpose1d params: stride / kernel must be positive integers (${e.stride}, ${e.kernel})`);let o=[["batch",e.batch],["channels_in",e.channelsIn],["channels_out",e.channelsOut],["length_in",e.lengthIn],["length_out",e.lengthOut]];for(let[a,i]of o)if(i<1)throw new y(`conv_transpose1d params: ${a} must be a positive integer (${i})`);Vm("conv_transpose1d params",{kernel:e.kernel,length_in:e.lengthIn,"length_out + padding":e.lengthOut+e.padding}),mo("conv_transpose1d params",{input:e.batch*e.channelsIn*e.lengthIn,output:e.batch*e.channelsOut*e.lengthOut,weight:e.channelsIn*e.channelsOut*e.kernel});let r=e.batch*e.channelsOut*e.lengthOut;R("conv_transpose1d params",{n:r});let s=new Uint32Array(12);return s[0]=r,n.forEach((a,i)=>{s[i+1]=a}),s};var mu=256,iI=2143289344,uw=`deform_conv2d:v2:nchw:f32:dcnv2:wg${mu}`,L6=`// karume deform_conv2d (DCNv2: x[B,Cin,H,W] * W[Cout,Cin,Kh,Kw] + b[Cout], f32, direct convolution)
struct Dims {
  n: u32,
  batch: u32,
  channels_in: u32,
  channels_out: u32,
  height_in: u32,
  width_in: u32,
  height_out: u32,
  width_out: u32,
  kernel_h: u32,
  kernel_w: u32,
  padding_h: u32,
  padding_w: u32,
  oob: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> w: array<f32>;
@group(0) @binding(3) var<storage, read> offsets: array<f32>;
@group(0) @binding(4) var<storage, read> modulator: array<f32>;
@group(0) @binding(5) var<storage, read> bias: array<f32>;
@group(0) @binding(6) var<storage, read_write> out: array<f32>;

// NaN test on the bit pattern (ADR 0020) \u2014 exponent all ones and mantissa non-zero. Expressed with
// comparisons, the test disappears entirely under the driver's constant folding.
${Oe}

// bilinear sample of the input plane \`plane\`. Out of range is zero padding (per corner); NaN
// propagates.
fn deform_sample(plane: u32, sy: f32, sx: f32) -> f32 {
  if (is_nan_bits(sy) || is_nan_bits(sx)) {
    return bitcast<f32>(dims.oob);
  }
  // range test in the positive form. Past it, floor(sy) is in [-1, H-1], so the i32 conversion is
  // always defined.
  let inside = sy > -1.0 && sy < f32(dims.height_in)
    && sx > -1.0 && sx < f32(dims.width_in);
  if (!inside) {
    return 0.0;
  }
  let base_y = floor(sy);
  let base_x = floor(sx);
  let y0 = i32(base_y);
  let x0 = i32(base_x);
  let ly1 = sy - base_y;
  let lx1 = sx - base_x;
  let ly0 = 1.0 - ly1;
  let lx0 = 1.0 - lx1;
  let last_y = i32(dims.height_in) - 1;
  let last_x = i32(dims.width_in) - 1;
  var v00 = 0.0;
  var v01 = 0.0;
  var v10 = 0.0;
  var v11 = 0.0;
  if (y0 >= 0) {
    let row = plane + u32(y0) * dims.width_in;
    if (x0 >= 0) {
      v00 = x[row + u32(x0)];
    }
    if (x0 + 1 <= last_x) {
      v01 = x[row + u32(x0 + 1)];
    }
  }
  if (y0 + 1 <= last_y) {
    let row = plane + u32(y0 + 1) * dims.width_in;
    if (x0 >= 0) {
      v10 = x[row + u32(x0)];
    }
    if (x0 + 1 <= last_x) {
      v11 = x[row + u32(x0 + 1)];
    }
  }
  // weights and addition order follow torchvision verbatim (w1*v1 + w2*v2 + w3*v3 + w4*v4).
  return ly0 * lx0 * v00 + ly0 * lx1 * v01 + ly1 * lx0 * v10 + ly1 * lx1 * v11;
}

@compute @workgroup_size(${mu})
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let step = nwg.x * ${mu}u;
  let taps = dims.kernel_h * dims.kernel_w;
  let plane_out = dims.height_out * dims.width_out;
  let plane_in = dims.height_in * dims.width_in;
  var i = gid.x;
  while (i < dims.n) {
    let chunk = dims.channels_out * plane_out;
    let b = i / chunk;
    let rest = i % chunk;
    let oc = rest / plane_out;
    let pixel = rest % plane_out;
    let oy = pixel / dims.width_out;
    let ox = pixel % dims.width_out;
    // the reference position on the input side is signed (it goes negative by the padding).
    // stride / dilation are fixed at 1.
    let origin_y = i32(oy) - i32(dims.padding_h);
    let origin_x = i32(ox) - i32(dims.padding_w);
    // offset / mask are indexed by B and the output pixel (offset_groups == 1, so there is no
    // group axis).
    let offset_base = b * 2u * taps * plane_out + pixel;
    let mask_base = b * taps * plane_out + pixel;
    var acc = bias[oc];
    for (var ic = 0u; ic < dims.channels_in; ic = ic + 1u) {
      let x_base = (b * dims.channels_in + ic) * plane_in;
      let w_base = (oc * dims.channels_in + ic) * taps;
      for (var kh = 0u; kh < dims.kernel_h; kh = kh + 1u) {
        for (var kw = 0u; kw < dims.kernel_w; kw = kw + 1u) {
          let tap = kh * dims.kernel_w + kw;
          // even channel = y / odd channel = x
          let sy = f32(origin_y + i32(kh)) + offsets[offset_base + 2u * tap * plane_out];
          let sx = f32(origin_x + i32(kw)) + offsets[offset_base + (2u * tap + 1u) * plane_out];
          let m = modulator[mask_base + tap * plane_out];
          acc = acc + (m * deform_sample(x_base, sy, sx)) * w[w_base + tap];
        }
      }
    }
    out[i] = acc;
    i = i + step;
  }
}
`,j6=e=>{let t={batch:e.batch,channels_in:e.channelsIn,channels_out:e.channelsOut,height_in:e.heightIn,width_in:e.widthIn,height_out:e.heightOut,width_out:e.widthOut,kernel_h:e.kernelH,kernel_w:e.kernelW,padding_h:e.paddingH,padding_w:e.paddingW};R("deform_conv2d params",t);let n=Object.values(t),o=[["batch",e.batch],["channels_in",e.channelsIn],["channels_out",e.channelsOut],["height_in",e.heightIn],["width_in",e.widthIn],["height_out",e.heightOut],["width_out",e.widthOut],["kernel_h",e.kernelH],["kernel_w",e.kernelW]];for(let[c,u]of o)if(u<1)throw new y(`deform_conv2d params: ${c} must be a positive integer (${u})`);let r=e.batch*e.channelsOut*e.heightOut*e.widthOut;R("deform_conv2d params",{n:r});let s=e.kernelH*e.kernelW,a=e.heightOut*e.widthOut;mo("deform_conv2d params",{input:e.batch*e.channelsIn*e.heightIn*e.widthIn,output:r,weight:e.channelsOut*e.channelsIn*s}),R("deform_conv2d params",{"offset element count":e.batch*2*s*a});let i=new Uint32Array(16);return i[0]=r,n.forEach((c,u)=>{i[u+1]=c}),i[n.length+1]=iI,i};var G6=256,D6=e=>{if(e==="forward"||e==="reverse")return e;throw new y(`gru_scan codegen: invalid scan direction (${e})`)},W6=e=>`gru_scan:v2:f32:${D6(e)}:wg${G6}:h${256}`,z6=e=>{let t=D6(e);return`// karume gru_scan (${t}, f32, 1 workgroup = 1 batch element / 1 lane = 1 hidden unit)
struct Dims {
  time: u32,
  batch: u32,
  hidden: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> gi: array<f32>;
@group(0) @binding(2) var<storage, read> h0: array<f32>;
@group(0) @binding(3) var<storage, read> w_hh: array<f32>;
@group(0) @binding(4) var<storage, read> b_hh: array<f32>;
@group(0) @binding(5) var<storage, read_write> out: array<f32>;

var<workgroup> h_shared: array<f32, ${256}>;
// relay for the rounding barriers (holds the f32 bit pattern as is). Each lane touches only its
// own slot.
var<workgroup> stage: array<u32, ${256}>;

${gs}

${Oe}

${Ei}

@compute @workgroup_size(${G6})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_id) lid3: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let lid = lid3.x;
  let hidden = dims.hidden;
  let gates = hidden * 3u;
  let lane_used = lid < hidden;
  // W_hh is [3H, H], row-major. The gates are laid out H rows each, in the order r / z / n.
  let row_r = lid * hidden;
  let row_z = (hidden + lid) * hidden;
  let row_n = (hidden * 2u + lid) * hidden;
  var item = wid.x;
  while (item < dims.batch) {
    if (lane_used) {
      h_shared[lid] = h0[item * hidden + lid];
    }
    workgroupBarrier();
    var step = 0u;
    while (step < dims.time) {
      let t = ${t==="reverse"?"dims.time - 1u - step":"step"};
      let gi_base = (t * dims.batch + item) * gates;
      var h_prev = 0.0;
      var gate_z = 0.0;
      if (lane_used) {
        h_prev = h_shared[lid];
        var acc_r = 0.0;
        var acc_z = 0.0;
        var acc_n = 0.0;
        for (var k = 0u; k < hidden; k = k + 1u) {
          let hk = h_shared[k];
          acc_r = acc_r + w_hh[row_r + k] * hk;
          acc_z = acc_z + w_hh[row_z + k] * hk;
          acc_n = acc_n + w_hh[row_n + k] * hk;
        }
        // bias last (the same as the GEMM epilogue). The gate sums take the hidden side as the
        // first operand.
        let gate_r = sigmoid_stable((acc_r + b_hh[lid]) + gi[gi_base + lid]);
        gate_z = sigmoid_stable((acc_z + b_hh[hidden + lid]) + gi[gi_base + hidden + lid]);
        let gh_n = acc_n + b_hh[hidden * 2u + lid];
        // rounding barrier \u2460: the decomposed path's mul is a separate dispatch, so no fma
        // contraction here
        stage[lid] = bitcast<u32>(gh_n * gate_r);
      }
      workgroupBarrier();
      var cand = 0.0;
      if (lane_used) {
        // n = tanh(i_n + h_n\xB7r) \u2014 the input side is the first operand
        cand = tanh_stable(gi[gi_base + hidden * 2u + lid] + bitcast<f32>(stage[lid]));
        // rounding barrier \u2461: between the mul and the add of h' = (h \u2212 n)\xB7z + n
        stage[lid] = bitcast<u32>((h_prev - cand) * gate_z);
      }
      workgroupBarrier();
      if (lane_used) {
        let h_next = bitcast<f32>(stage[lid]) + cand;
        h_shared[lid] = h_next;
        out[(t * dims.batch + item) * hidden + lid] = h_next;
      }
      // make this write complete before the next step's reduction reads h_shared
      workgroupBarrier();
      step = step + 1u;
    }
    item = item + nwg.x;
  }
}
`},q6=e=>{let{time:t,batch:n,hidden:o}=e;if(R("gru_scan params",{time:t,batch:n}),!Number.isSafeInteger(o)||o<1)throw new y(`gru_scan params: hidden must be a positive integer (${o})`);if(o>256)throw new y(`gru_scan params: hidden ${o} exceeds the limit ${256} (1 lane = 1 hidden unit)`);return new Uint32Array([t,n,o,0])};var Ya=8,Qa=32,Za=8,wu=128/4,Mp=wu/Ya,U6=Za*wu,F6=(Za+1)*wu,cI=Za*Qa/4,uI=U6+F6+cI,lI=2*Za,K6=Qa*Ya;var lw=`gated_delta_scan:v1:f32:s${Ya}:c${Qa}:tb${Za}:d${128}`,zt=e=>Array.from({length:e},(t,n)=>n),gu=e=>{if(e.length===1)return e[0];let t=e.length/2;return`(${gu(e.slice(0,t))} + ${gu(e.slice(t))})`},Bp=e=>`p + ${Ya*e}u`,dI=(e,t,n)=>{let o=Ya,r=Qa,s=K6,a=wu,i=[],c=u=>{i.push(n+u)};return c(`let t = t0 + ${e};`),zt(o).forEach(u=>c(`let pv${u} = part[${t} * ${s}u + ${u*r}u + jl];`)),c(`let a_all = ${gu(zt(o).map(u=>`pv${u}.x`))};`),c(`let c_prev = ${gu(zt(o).map(u=>`pv${u}.y`))};`),c("if (p == 0u && t > 0u) {"),c(`  o[((b * T + t - 1u) * dims.hv + h) * ${128}u + j] = c_prev;`),c("}"),c(`let alpha = al[${e}];`),c(`let bet = be[${e}];`),c(`let delta = (vs[${e} * ${r}u + jl] - alpha * a_all) * bet;`),c("var c_acc = vec4<f32>(0.0);"),c("a_acc = vec4<f32>(0.0);"),zt(Mp).forEach(u=>{c(`let kn${u} = ks[(${e} + 1u) * ${a}u + ${Bp(u)}];`),c(`let qv${u} = qs[${e} * ${a}u + ${Bp(u)}];`),c(`st${u} = st${u} * alpha + kc${u} * delta;`),c(`c_acc = c_acc + st${u} * qv${u};`),c(`a_acc = a_acc + st${u} * kn${u};`),c(`kc${u} = kn${u};`)}),c(`part[(1u - ${t}) * ${s}u + lid] = vec2<f32>(hsum(a_acc), hsum(c_acc));`),c("workgroupBarrier();"),i.join(`
`)},V6=()=>{let e=Ya,t=Qa,n=Za,o=128,r=wu,s=K6,a=U6,i=F6,c=uI,u=lI,l=Math.ceil(c/s),d=Math.ceil(u/s),p=zt(Mp).map(_=>`  var st${_} = vec4<f32>(0.0);`).join(`
`),f=zt(Mp).map(_=>`  var kc${_} = ks[${Bp(_)}];`).join(`
`),h=zt(Mp).map(_=>`  a_acc = a_acc + st${_} * ks[${Bp(_)}];`).join(`
`),m=zt(n).map(_=>`    if (t0 + ${_}u < T) {
${dI(`${_}u`,`${_&1}u`,"      ")}
    }`).join(`
`),w=[...zt(l).map(_=>`  var pf${_} = vec4<f32>(0.0);`),...zt(d).map(_=>`  var pfs${_} = 0.0;`)].join(`
`),g=(_,x)=>[...zt(l).map(A=>`${x}pf${A} = stage_load(lid + ${s*A}u, ${_}, b, h, kh, cb);`),...zt(d).map(A=>`${x}pfs${A} = stage_load_s(lid + ${s*A}u, ${_}, b, h);`)].join(`
`),$=_=>[...zt(l).map(x=>`${_}stage_store(lid + ${s*x}u, pf${x});`),...zt(d).map(x=>`${_}stage_store_s(lid + ${s*x}u, pfs${x});`)].join(`
`),k=`  if (T > 0u) {
    let par = T & 1u;
    let c_last = ${gu(zt(e).map(_=>`part[par * ${s}u + ${_*t}u + jl].y`))};
    if (p == 0u) {
      o[((b * T + T - 1u) * dims.hv + h) * ${o}u + j] = c_last;
    }
  }`;return`// karume gated_delta_scan (f32, key split ${e}, ${t} columns per workgroup, token block ${n}, head dim ${o}; ADR 0135 decision 3)
struct Dims {
  time: u32,
  batch: u32,
  hk: u32,
  hv: u32,
}
@group(0) @binding(0) var<uniform> dims: Dims;
@group(0) @binding(1) var<storage, read> q: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> k: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> v: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> g: array<f32>;
@group(0) @binding(5) var<storage, read> beta: array<f32>;
@group(0) @binding(6) var<storage, read_write> o: array<f32>;

const SCALE: f32 = ${o**-.5};
var<workgroup> qs: array<vec4<f32>, ${a}>;
var<workgroup> ks: array<vec4<f32>, ${i}>;
var<workgroup> vs: array<f32, ${n*t}>;
var<workgroup> al: array<f32, ${n}>;
var<workgroup> be: array<f32, ${n}>;
var<workgroup> part: array<vec2<f32>, ${2*s}>;

fn hsum(x: vec4<f32>) -> f32 {
  return (x.x + x.y) + (x.z + x.w);
}
${y2}

// Staging item e of the block starting at token t0 (vec4 items: q [tb][32], k [tb+1][32], v [tb][cols/4]).
fn stage_load(e: u32, t0: u32, b: u32, h: u32, kh: u32, cb: u32) -> vec4<f32> {
  let T = dims.time;
  if (e < ${a}u) {
    let t = t0 + e / ${r}u;
    if (t >= T) { return vec4<f32>(0.0); }
    return q[((b * T + t) * dims.hk + kh) * ${r}u + e % ${r}u] * SCALE;
  }
  if (e < ${a+i}u) {
    let f = e - ${a}u;
    let t = t0 + f / ${r}u;
    if (t >= T) { return vec4<f32>(0.0); }
    return k[((b * T + t) * dims.hk + kh) * ${r}u + f % ${r}u];
  }
  if (e < ${c}u) {
    let f = e - ${a+i}u;
    let t = t0 + f / ${t/4}u;
    if (t >= T) { return vec4<f32>(0.0); }
    return v[((b * T + t) * dims.hv + h) * ${r}u + cb * ${t/4}u + f % ${t/4}u];
  }
  return vec4<f32>(0.0);
}

fn stage_store(e: u32, x: vec4<f32>) {
  if (e < ${a}u) {
    qs[e] = x;
  } else if (e < ${a+i}u) {
    ks[e - ${a}u] = x;
  } else if (e < ${c}u) {
    let f = e - ${a+i}u;
    let base = (f / ${t/4}u) * ${t}u + (f % ${t/4}u) * 4u;
    vs[base] = x.x;
    vs[base + 1u] = x.y;
    vs[base + 2u] = x.z;
    vs[base + 3u] = x.w;
  }
}

// Scalar items: e < tb -> alpha = exp(g) of token t0 + e; tb <= e < 2 tb -> beta.
fn stage_load_s(e: u32, t0: u32, b: u32, h: u32) -> f32 {
  let T = dims.time;
  if (e < ${n}u) {
    let t = t0 + e;
    if (t >= T) { return 1.0; }
    return exp_accurate(g[(b * T + t) * dims.hv + h]);
  }
  if (e < ${u}u) {
    let t = t0 + e - ${n}u;
    if (t >= T) { return 0.0; }
    return beta[(b * T + t) * dims.hv + h];
  }
  return 0.0;
}

fn stage_store_s(e: u32, x: f32) {
  if (e < ${n}u) {
    al[e] = x;
  } else if (e < ${u}u) {
    be[e - ${n}u] = x;
  }
}

@compute @workgroup_size(${s})
fn main(
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(local_invocation_index) lid: u32,
) {
  let T = dims.time;
  let ncb = ${o/t}u;
  let cb = wid.x % ncb;
  let bh = wid.x / ncb;
  let h = bh % dims.hv;
  let b = bh / dims.hv;
  let kh = h / (dims.hv / dims.hk);
  let jl = lid % ${t}u;
  let p = lid / ${t}u;
  let j = cb * ${t}u + jl;
${p}
${w}
  // block 0, synchronously
${g("0u","  ")}
${$("  ")}
  workgroupBarrier();
${f}
  var a_acc = vec4<f32>(0.0);
${h}
  part[lid] = vec2<f32>(hsum(a_acc), 0.0);
  workgroupBarrier();
  var t0 = 0u;
  loop {
    if (t0 >= T) { break; }
    let t1 = t0 + ${n}u;
    let more = t1 < T;
    if (more) {
${g("t1","      ")}
    }
${m}
    if (more) {
      // the last token's barrier ordered every staging read of this block
${$("      ")}
      workgroupBarrier();
    }
    t0 = t1;
  }
${k}
}
`},H6=e=>{let{time:t,batch:n,keyHeads:o,valueHeads:r,keyDim:s,valueDim:a}=e;if(R("gated_delta_scan params",{time:t,batch:n,keyHeads:o,valueHeads:r}),t<1||n<1)throw new y(`gated_delta_scan params: T ${t} and B ${n} must be positive`);if(s!==128||a!==128)throw new y(`gated_delta_scan params: head dims dk ${s} / dv ${a} are outside the GPU's implemented subset (dk = dv = ${128} only)`);if(o<1||r<o||r%o!==0)throw new y(`gated_delta_scan params: Hv ${r} is not a positive multiple of Hk ${o}`);return new Uint32Array([t,n,o,r])},X6=(e,t,n)=>G(e*t*128,Qa,n,"gated_delta_scan");var Y6=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,i=t.outputs[0].shape,{padding:c}=dc(t.node.attrs,`nodes (${t.node.op})`),{pipeline:u,layout:l,roles:d}=await e.state.cache.get(uw,L6),p=e.writeParams(j6({batch:i[0],channelsIn:s[1],channelsOut:i[1],heightIn:s[2],widthIn:s[3],heightOut:i[2],widthOut:i[3],kernelH:a[2],kernelW:a[3],paddingH:c[0],paddingW:c[1]}),K),f=Q(j(i),mu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:uw,pipeline:u,layout:l,roles:d,params:p,bindings:[...n.map((h,m)=>({binding:m+1,source:h})),{binding:6,source:o[0]}],workgroups:[f,1,1]})},Q6=async(e,t,n,o,r)=>{let s=t.node.op==="gru_scan_reverse"?"reverse":"forward",a=W6(s),{pipeline:i,layout:c,roles:u}=await e.state.cache.get(a,z6(s)),[l,d,p]=t.outputs[0].shape,f=e.writeParams(q6({time:l,batch:d,hidden:p}),K);r.dispatch({key:a,pipeline:i,layout:c,roles:u,params:f,bindings:[...n.map((h,m)=>({binding:m+1,source:h})),{binding:5,source:o[0]}],workgroups:[Q(d,1,e.state.gpu.limits.maxComputeWorkgroupsPerDimension),1,1]})},Z6=async(e,t,n,o,r)=>{let[s,a,i,c]=t.inputShapes[0],[,,u,l]=t.inputShapes[2],d=e.writeParams(H6({time:a,batch:s,keyHeads:i,valueHeads:u,keyDim:c,valueDim:l}),K),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(lw,V6());r.dispatch({key:lw,pipeline:p,layout:f,roles:h,params:d,bindings:[...n.map((m,w)=>({binding:w+1,source:m})),{binding:6,source:o[0]}],workgroups:[X6(s,u,e.state.gpu.limits.maxComputeWorkgroupsPerDimension),1,1]})},J6=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,i=t.outputs[0].shape,{stride:c,padding:u,dilation:l,groups:d}=Bs(t.node.attrs,`nodes (${t.node.op})`),p={batch:i[0],channelsIn:s[1],channelsOut:i[1],lengthIn:s[2],lengthOut:i[2],kernel:a[2],stride:c,padding:u,dilation:l,groups:d},f=e.weightStorage(t);if(d===1){await pI(e,t,n,o,r,p,f);return}let h=g6(f),{pipeline:m,layout:w,roles:g}=await e.state.cache.get(h,k6(f)),$=e.writeParams(_6(p),K),v=Q(j(i),pu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:h,pipeline:m,layout:w,roles:g,params:$,bindings:[...n.map((k,_)=>({binding:_+1,source:k})),{binding:4,source:o[0]},...e.weightScaleBindings(t,Pp)],workgroups:[v,1,1]})},pI=async(e,t,n,o,r,s,a)=>{let i=s.channelsOut,c=s.channelsIn*s.kernel,u=w6(c,s.lengthOut,s.stride),l=Ip(i),d=Vt(l),p=a==="i4"?e.weightGroupSize(t):void 0,f=$6(a,u,l,p),{pipeline:h,layout:m,roles:w}=await e.state.cache.get(f,b6(a,u,l,p)),g=e.writeParams(y6(s),K),$=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,v=`conv1d [${t.inputShapes[0].join(",")}] * [${t.inputShapes[1].join(",")}]`;r.dispatch({key:f,pipeline:h,layout:m,roles:w,params:g,bindings:[...n.map((k,_)=>({binding:_+1,source:k})),{binding:4,source:o[0]},...e.weightScaleBindings(t,Pp)],workgroups:[G(s.lengthOut,re(d),$,v),G(i,J(d),$,v),G(s.batch,1,$,v)]})},e4=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,i=t.outputs[0].shape,{stride:c,padding:u,dilation:l,groups:d}=lc(t.node.attrs,`nodes (${t.node.op})`),p={batch:i[0],channelsIn:s[1],channelsOut:i[1],heightIn:s[2],widthIn:s[3],heightOut:i[2],widthOut:i[3],kernelH:a[2],kernelW:a[3],strideH:c[0],strideW:c[1],paddingH:u[0],paddingW:u[1],dilationH:l[0],dilationW:l[1],groups:d},f=e.weightStorage(t);if(d===1){await fI(e,t,n,o,r,p,f);return}let h=S6(f),{pipeline:m,layout:w,roles:g}=await e.state.cache.get(h,R6(f)),$=e.writeParams(P6(p),K),v=Q(j(i),fu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:h,pipeline:m,layout:w,roles:g,params:$,bindings:[...n.map((k,_)=>({binding:_+1,source:k})),{binding:4,source:o[0]},...e.weightScaleBindings(t,Np)],workgroups:[v,1,1]})},fI=async(e,t,n,o,r,s,a)=>{let i=s.channelsOut,c=s.heightOut*s.widthOut,u=s.channelsIn*s.kernelH*s.kernelW,l=A6(u,s.widthOut,s.strideW),d=Ip(i),p=F0(e.state.geometryProfile,d),f=E6(a,l,d,p),{pipeline:h,layout:m,roles:w}=await e.state.cache.get(f,T6(a,l,d,p)),g=e.writeParams(N6(s),K),$=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,v=`conv2d [${t.inputShapes[0].join(",")}] * [${t.inputShapes[1].join(",")}]`;r.dispatch({key:f,pipeline:h,layout:m,roles:w,params:g,bindings:[...n.map((k,_)=>({binding:_+1,source:k})),{binding:4,source:o[0]},...e.weightScaleBindings(t,Np)],workgroups:[G(c,re(p),$,v),G(i,J(p),$,v),G(s.batch,1,$,v)]})},t4=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,i=t.outputs[0].shape,{stride:c,padding:u,dilation:l,groups:d}=Wr(t.node.attrs,`nodes (${t.node.op})`),p={channelsIn:s[0],channelsOut:i[0],timeIn:s[1],heightIn:s[2],widthIn:s[3],timeOut:i[1],heightOut:i[2],widthOut:i[3],kernelT:a[2],kernelH:a[3],kernelW:a[4],strideT:c[0],strideH:c[1],strideW:c[2],paddingT:u[0],paddingH:u[1],paddingW:u[2],dilationT:l[0],dilationH:l[1],dilationW:l[2],groups:d},f=e.weightStorage(t);if(e.weightLayout(t)==="conv3d-tap-major"){if(e.state.convCompute!=="a8"||!$v(p,f))throw new b(`conv3d [${s.join(",")}] * [${a.join(",")}]: the weight was reordered for the w8a8 kernel but the node is not eligible (convCompute ${e.state.convCompute})`);await hI(e,t,n,o,r,p);return}let h=p.channelsIn*p.kernelT*p.kernelH*p.kernelW,m=fv(h,p.widthOut,p.strideW),w=Ip(p.channelsOut),g=hv(f,m,w),$=_d(p),{pipeline:v,layout:k,roles:_}=await e.state.cache.get(g,mv(f,m,w)),x=e.writeParams($,K),A=`conv3d [${t.inputShapes[0].join(",")}] * [${t.inputShapes[1].join(",")}]`,S=gv(p,w,e.state.gpu.limits.maxComputeWorkgroupsPerDimension,A);r.dispatch({key:g,pipeline:v,layout:k,roles:_,params:x,bindings:[...n.map((T,N)=>({binding:N+1,source:T})),{binding:4,source:o[0]},...e.weightScaleBindings(t,Hm)],workgroups:S})},hI=async(e,t,n,o,r,s)=>{let a=`conv3d i8a8 [${t.inputShapes[0].join(",")}] * [${t.inputShapes[1].join(",")}]`,i=e.state.gpu.limits.maxComputeWorkgroupsPerDimension,c=s.timeIn*s.heightIn*s.widthIn,u=s.channelsIn,l=vv(s),d=r.allocTemp(Math.max(4,c*(u/4)*4)),p=r.allocTemp(Math.max(4,c*4)),f=wv,h=Yk(f),m=await e.state.cache.get(h,Qk(f));r.dispatch({key:h,pipeline:m.pipeline,layout:m.layout,roles:m.roles,params:e.writeParams(Kr(c,u),K),bindings:[{binding:1,source:n[0]},{binding:2,source:d},{binding:3,source:p}],workgroups:[Zk(c,f,i),1,1]});let w=e.state.geometryProfile.i8a8.conv3d,g=e.state.linearI8a8Dot==="dp4a",{key:$,wgsl:v}=kv(s,g,w),{pipeline:k,layout:_,roles:x}=await e.state.cache.get($,v);r.dispatch({key:$,pipeline:k,layout:_,roles:x,params:e.writeParams(l,K),bindings:[{binding:1,source:d},{binding:2,source:n[1]},{binding:3,source:n[2]},{binding:4,source:o[0]},...e.weightScaleBindings(t,Hm),{binding:Ym,source:p}],workgroups:_v(s,w,i,a)}),r.releaseTemp(p),r.releaseTemp(d)},n4=async(e,t,n,o,r)=>{let[s,a]=t.inputShapes,i=t.outputs[0].shape,{stride:c,padding:u}=pc(t.node.attrs,`nodes (${t.node.op})`),l=e.weightStorage(t),d=M6(l),{pipeline:p,layout:f,roles:h}=await e.state.cache.get(d,B6(l)),m=e.writeParams(C6({batch:i[0],channelsIn:a[0],channelsOut:i[1],lengthIn:s[2],lengthOut:i[2],kernel:a[2],stride:c,padding:u}),K),w=Q(j(i),hu,e.state.gpu.limits.maxComputeWorkgroupsPerDimension);r.dispatch({key:d,pipeline:p,layout:f,roles:h,params:m,bindings:[...n.map((g,$)=>({binding:$+1,source:g})),{binding:4,source:o[0]},...e.weightScaleBindings(t,cw)],workgroups:[w,1,1]})};var mI=(e,t,n)=>{if(!(Number.isSafeInteger(n)&&n>0))throw new b(`fusion rule '${e.rule}': dispatch ${t} ('${e.dispatches[t].key}') declares the grid-stride workgroup size ${n}, which must be a positive integer`)},gI=(e,t,n,o)=>{if(!(n.length===3&&n.every(r=>Number.isSafeInteger(r)&&r>=1&&r<=o)))throw new b(`fusion rule '${e.rule}': dispatch ${t} ('${e.dispatches[t].key}') resolves to the workgroup counts [${n.join(", ")}], which must be three positive integers within the device limit ${o}`)},Cp=class{#e;#t;#n=[];#o=0;constructor(t){this.#e=t,this.#t={state:t,writeParams:(n,o)=>this.#w(n,o),weightStorage:n=>this.#p(n),expertLinearStorage:n=>this.#l(n),expertTable:n=>this.#f(n),weightLayout:n=>this.#d(n),weightScaleBindings:(n,o)=>this.#h(n,o),weightGroupSize:n=>this.#g(n)}}resetParamsStats(){this.#n=[],this.#o=0}get paramsStats(){return{allocCount:this.#n.length,reuseCount:this.#o}}get addedParams(){return[...this.#n]}forgetParams(t){for(let{key:n,buffer:o}of t)this.#e.paramsCache.get(n)===o&&this.#e.paramsCache.delete(n)}async buildRecipes(t,n,o=!1){let r=new Set(this.#e.graph.inputs.map(u=>u.name)),s={shapes:n??new Map,chunkRows:new Set,fullCapacities:new Map,bidirectional:o},a=[],i=t.map(u=>this.#i(u,r,s)),c=await Promise.allSettled(i);for(let u of c){if(u.status==="rejected")throw u.reason;a.push(u.value)}return{recipes:a,generation:{chunkRows:s.chunkRows,fullCapacities:s.fullCapacities}}}#s(t,n){let o=this.#e.weightBuffers.get(t);if(o!==void 0)return{kind:"resident",buffer:o};if(!n.has(t))throw new b(`no buffer for value '${t}'`);return{kind:"value",name:t}}async#i(t,n,o){let s=(t.kind==="node"?t.plan.node.ins:t.binds).map(l=>this.#s(l,n)),a=Qd(t,this.#e,s[0]),i=a.map(l=>({kind:"value",name:l.name}));for(let l of a)n.add(l.name);let c=new cp;t.kind==="node"?await this.#r(t.plan,t.aliasesInput,s,i,c,o,t.packedActivations,t.prologue,t.tokenMajor):await this.#c(t,s,i,c);let u={outputs:a,temps:c.temps,dispatches:c.dispatches,releases:Fc(t),writesState:t.kind==="node"&&t.plan.contract.kind==="stateAppend"};return Ny(u),u}async#c(t,n,o,r){let s=Xr(t.rule),a=this.#e.gpu.limits.maxComputeWorkgroupsPerDimension,i=[],c=u=>{if(u.kind==="output")return o[0];if(u.kind==="bind")return n[u.index];if(u.kind==="unresolved")throw new b(`fusion rule '${t.rule}': ${u.reason}`);if(u.kind==="weightScale"){let l=u.name===void 0?void 0:this.#e.residentWeights.get(u.name);if(l===void 0||l.storage==="f16"||l.storage==="bf16")throw new b(`fusion rule '${t.rule}': bind ${u.index} has no resident scale`);return{kind:"resident",buffer:l.scale}}return i[u.temp]};try{let u=Zd(t),l=[];for(let[d,p]of t.dispatches.entries()){let f=u.dispatches[d];for(let _ of f.allocate)i[_]=r.allocTemp(u.temps[_].byteLength);let{pipeline:h,layout:m,roles:w}=await this.#e.cache.get(p.key,p.wgsl()),g=this.#w(p.params,p.paramsStorage===!0?Xn:K),$=f.operands;s&&(Jd(t,d,$,w),l.push(w));let{workgroups:v}=p;s&&v.kind==="gridStride"&&mI(t,d,v.size);let k=v.kind==="tiled"?v.counts:[Q(v.items,v.size,a),1,1];s&&gI(t,d,k,a),r.dispatch({key:p.key,pipeline:h,layout:m,roles:w,params:g,bindings:$.map((_,x)=>({binding:x+1,source:c(_)})),workgroups:k});for(let _ of f.release)r.releaseTemp(i[_])}s&&ep(t,u,l)}catch(u){throw!s||u instanceof Oo||u instanceof Zn?u:za(t.rule,"resolving its step's dispatches",u)}}async#r(t,n,o,r,s,a,i,c,u){if(c!==void 0&&t.contract.kind!=="linear")throw new b(`${t.node.op}: carries a ${c.op} prologue (perf-ledger F-4), which only a linear executes`);if(u!==void 0&&(t.contract.kind!=="attention"||Object.keys(t.node.states).length>0))throw new b(`${t.node.op}: carries absorbed permutes (perf-ledger F-3 / F-8), which only a fused attention executes`);switch(t.contract.kind){case"unary":case"binary":await xp(this.#t,t,{op:t.contract.name,dtype:t.inputDtypes[0]},o,r,s);break;case"cast":await xp(this.#t,t,{op:Tn,dtype:t.inputDtypes[0],to:t.outputs[0].dtype},o,r,s);break;case"where":await xp(this.#t,t,{op:mt,dtype:t.inputDtypes[1]},o,r,s);break;case"cumsum":await _x(this.#t,t,o,r,s);break;case"matmul":await a6(this.#t,t,o,r,s);break;case"bmm":await i6(this.#t,t,o,r,s);break;case"gather":await Lx(this.#t,t,o,r,s);break;case"rowReduce":await $x(this.#t,t,t.contract.name,o,r,s);break;case"argmax":await bx(this.#t,t,o,r,s);break;case"topk":await vx(this.#t,t,o,r,s);break;case"permute":n||await Sp(this.#t,t,"permute",o,r,s);break;case"slice":case"symPrefixSlice":await Sp(this.#t,t,t.contract.kind,o,r,s);break;case"expand":n||await Sp(this.#t,t,t.contract.kind,o,r,s);break;case"cat":await Ix(this.#t,t,o,r,s);break;case"pad":await Mx(this.#t,t,o,r,s);break;case"flip":await Bx(this.#t,t,o,r,s);break;case"linear":await c6(this.#t,t,o,r,s,i,c);break;case"layerNorm":await d6(this.#t,t,o,r,s);break;case"staticQuantize":await f6(this.#t,t,o,r,s,i);break;case"rmsNorm":await h6(this.#t,t,o,r,s);break;case"softmax":await tw(this.#t,t,!1,o,r,s);break;case"safeSoftmax":await tw(this.#t,t,!0,o,r,s);break;case"attention":Object.keys(t.node.states).length===0?await p3(this.#t,t,o,r,s,u):Wn(t.node.attrs,`nodes (${t.node.op})`)?await h3(this.#t,t,o,r,s,a):await f3(this.#t,t,o,r,s,a);break;case"embedding":await u6(this.#t,t,o,r,s);break;case"maskedFill":await yx(this.#t,t,o,r,s);break;case"conv1d":await J6(this.#t,t,o,r,s);break;case"conv2d":await e4(this.#t,t,o,r,s);break;case"conv3d":await t4(this.#t,t,o,r,s);break;case"convTranspose1d":await n4(this.#t,t,o,r,s);break;case"deformConv2d":await Y6(this.#t,t,o,r,s);break;case"upsampleBilinear2d":await Cx(this.#t,t,o,r,s);break;case"groupNorm":await p6(this.#t,t,o,r,s);break;case"gruScan":await Q6(this.#t,t,o,r,s);break;case"gatedDeltaScan":await Z6(this.#t,t,o,r,s);break;case"expertLinear":await l6(this.#t,t,o,r,s);break;case"reshape":break;case"stateAppend":await m3(this.#t,t,o,s,a);break;default:{let l=t.contract;throw new b(`unhandled op kind: ${JSON.stringify(l)}`)}}}#a(t){return this.#e.residentWeights.get(this.#u(t))}#d(t){let n=this.#a(t);return n?.storage==="i8"?n.layout:void 0}#u(t){let n=St.get(t.node.op);if(n===void 0)throw new b(`op '${t.node.op}' has no weight slot definition`);return t.node.ins[n]}#p(t){let n=this.#a(t)?.storage??"f32";if(n==="i4f16")throw new b(`${t.node.op}: weight '${this.#u(t)}' has f16 steps (int4-sym-g-f16), read by expert_linear only`);return n}#l(t){let n=this.#a(t)?.storage??"f32";if(n==="f32"||n==="i4"||n==="i4f16")return n;throw new b(`${t.node.op}: weight '${this.#u(t)}' is resident as ${n}; expert_linear reads f32 / i4 / i4f16 only`)}#f(t){let n=this.#e.expertPool;if(n===void 0)return;let o=n.byIndex.get(t.node.ins[1]);if(o===void 0)throw new b(`${t.node.op}: index '${t.node.ins[1]}' has no slot table under the expert cache (broken bookkeeping)`);return{slots:o.slots,table:o.table}}#h(t,n){let o=this.#a(t);return o===void 0||o.storage==="f16"||o.storage==="bf16"?[]:[{binding:n,source:{kind:"resident",buffer:o.scale}}]}#g(t){let n=this.#a(t);if(n?.storage!=="i4"&&n?.storage!=="i4f16")throw new b(`initializer '${this.#u(t)}': i4-resident but has no group_size`);return n.groupSize}#w(t,n){let o=`u${n}:${t.join(",")}`,r=this.#e.paramsCache.get(o);if(r!==void 0)return this.#o+=1,r;let s=this.#e.weights.allocHostWritten(t.byteLength,n);return this.#e.gpu.device.queue.writeBuffer(s,0,t),this.#e.paramsCache.set(o,s),this.#n.push({key:o,buffer:s}),s}};var o4=new Float32Array(1),wI=new Uint32Array(o4.buffer),$I=e=>(wI[0]=(e&65535)<<16,o4[0]),$u=e=>{let t=e.byteLength/2,n=new DataView(e.buffer,e.byteOffset,e.byteLength),o=new Float32Array(t);for(let r=0;r<t;r+=1)o[r]=$I(n.getUint16(r*2,!0));return o};var bu=e=>{let t=e&65535,n=(t&32768)!==0?-1:1,o=t>>10&31,r=t&1023;return o===0?n*r*5960464477539063e-23:o===31?r===0?n*(1/0):Number.NaN:n*(1+r/1024)*2**(o-15)},ku=e=>{let t=e.byteLength/2,n=new DataView(e.buffer,e.byteOffset,e.byteLength),o=new Float32Array(t);for(let r=0;r<t;r+=1)o[r]=bu(n.getUint16(r*2,!0));return o},r4=e=>Math.f16round(e),s4=e=>{if(e.byteLength%4===0)return e;let t=new Uint8Array(e.byteLength+2);return t.set(e),t};var dw=e=>e.reduce((t,n)=>t*n,1),Xs=class extends Error{name="I4Error"},bI=e=>dw(e)/e[0],a4=(e,t,n,o,r)=>{if(t.length===0)throw new Xs("i4 weights have no quantization axis (rank 0)");let s=dw(t);if(s%2!==0||e.byteLength*2!==s)throw new Xs(`i4 payload of ${e.byteLength} bytes does not match shape [${t.join(",")}] (numel / 2 = ${s/2} bytes are needed)`);let a=bI(t);if(!Number.isInteger(r)||r<1||a%r!==0)throw new Xs(`group_size ${r} does not divide the quantization axis (row length) ${a}`);let i=fr(t,0,r),c=i[1];if(o.length!==i.length||o.some((p,f)=>p!==i[f]))throw new Xs(`scale [${o.join(",")}] is not the group shape of weights [${t.join(",")}], [${i.join(",")}] (group_size=${r})`);if(n.length!==dw(o))throw new Xs(`scale element count ${n.length} does not match shape [${o.join(",")}]`);let u=new Float32Array(s),l=a===0?0:s/a,d=0;for(let p=0;p<l;p+=1){let f=p*c;for(let h=0;h<c;h+=1){let m=n[f+h];for(let w=0;w<r;w+=1,d+=1){let g=e[d>>1],$=(d&1)===1?g>>4:g&15;u[d]=Math.fround(($-8)*m)}}}return u};var i4=e=>e.reduce((t,n)=>t*n,1),Ja=class extends Error{name="I8Error"},c4=e=>{let t=e.byteLength%4;if(t===0)return e;let n=new Uint8Array(e.byteLength+(4-t));return n.set(e),n},kI=(e,t)=>{if(t.length!==e.length)throw new Ja(`scale rank ${t.length} differs from weights [${e.join(",")}] (a keepdim shape is required)`);let n=new Array(e.length).fill(0),o=1;for(let r=e.length-1;r>=0;r-=1){let s=t[r];if(s!==1&&s!==e[r])throw new Ja(`scale [${t.join(",")}] axis ${r} cannot be broadcast to weights [${e.join(",")}]`);n[r]=s===1?0:o,o*=s}return n},u4=(e,t,n,o)=>{let r=i4(t);if(e.byteLength!==r)throw new Ja(`i8 payload of ${e.byteLength} bytes does not match shape [${t.join(",")}]`);if(n.length!==i4(o))throw new Ja(`scale element count ${n.length} does not match shape [${o.join(",")}]`);let s=kI(t,o),a=new DataView(e.buffer,e.byteOffset,e.byteLength),i=new Float32Array(r),c=new Array(t.length).fill(0),u=0;for(let l=0;l<r;l+=1){i[l]=Math.fround(a.getInt8(l)*n[u]);for(let d=t.length-1;d>=0&&(c[d]+=1,u+=s[d],!(c[d]<t[d]));d-=1)u-=s[d]*c[d],c[d]=0}return i};var Lp=class extends Error{name="I8a8Error"},pw=127,vI=11754943508222875e-54,_I=Math.fround(1/pw),l4=e=>{if(!Number.isFinite(e))return e;let t=Math.floor(e),n=e-t;return n>.5?t+1:n<.5||t%2===0?t:t+1},vu=(e,t,n)=>{for(let[s,a]of[["rows",t],["dim",n]])if(!Number.isSafeInteger(a)||a<0)throw new Lp(`row quantization reference: ${s}=${a} is not a non-negative integer`);if(e.length!==t*n)throw new Lp(`row quantization reference: element count ${e.length} does not match rows \xD7 dim = ${t*n}`);let o=new Int8Array(t*n),r=new Float32Array(t);for(let s=0;s<t;s+=1){let a=s*n,i=0,c=!1;for(let l=0;l<n;l+=1){let d=Math.abs(e[a+l]);Number.isNaN(d)?c=!0:d>i&&(i=d)}let u=c?Number.NaN:Math.max(Math.fround(i*_I),vI);r[s]=u;for(let l=0;l<n;l+=1){let d=l4(Math.fround(e[a+l]/u));o[a+l]=Math.max(-pw,Math.min(pw,d))}}return{q:o,scale:r}};var d4=127,yI=Math.fround(1/d4),p4=(e,t,n,o)=>{let r=new Int8Array(n*o);for(let s=0;s<n;s+=1){let a=t[s];for(let i=0;i<o;i+=1){let c=Math.fround(e[s*o+i]-a),u=Math.fround(Math.fround(Math.exp(c))*d4);r[s*o+i]=l4(u)}}return r},f4=e=>{let{qp:t,vq:n,rowInv:o,vs:r,batch:s,m:a,n:i,d:c}=e,u=new Float32Array(s*a*c);for(let l=0;l<s;l+=1)for(let d=0;d<a;d+=1){let p=Math.fround(o[l*a+d]*yI);for(let f=0;f<c;f+=1){let h=0;for(let w=0;w<i;w+=1)h+=t[(l*a+d)*i+w]*n[(l*c+f)*i+w];let m=Math.fround(p*r[l*c+f]);u[(l*a+d)*c+f]=Math.fround(Math.fround(h)*m)}}return u},h4=e=>{let{batch:t,m:n,n:o,d:r}=e,s=Math.fround(e.scale),a=vu(e.q,t*n,r),i=vu(e.k,t*o,r),c=new Float32Array(t*n*o);for(let u=0;u<t;u+=1)for(let l=0;l<n;l+=1){let d=Math.fround(a.scale[u*n+l]*s);for(let p=0;p<o;p+=1){let f=0;for(let m=0;m<r;m+=1)f+=a.q[(u*n+l)*r+m]*i.q[(u*o+p)*r+m];let h=Math.fround(i.scale[u*o+p]*s);c[(u*n+l)*o+p]=Math.fround(Math.fround(f)*Math.fround(d*h))}}return c};var or="attention i8a8 canary",v4=e=>e,_4=1e-5,y4=1e-7,x4=256,xI=e=>e%3,SI=e=>e%4,AI=e=>2+e*37%(x4-2),EI=(e,t)=>t===0?e%2===0?64:-64:t===AI(e)?e%4<2?127:-127:t===1?e*11%31*2-31:2*((e*13+t*5)%31-15),TI=(e,t)=>t===0?e%2===0?127:-127:(t*7+e*5)%67<34?64:-64,RI=(e,t)=>EI(e,t)*2**-xI(e),OI=(e,t)=>TI(e,t)*2**-SI(e),m4=[0,3,8,14,20,25,32,40,48,57,68,84,102,125,169,310],fw=2,g4=e=>(1+e%5)/8,PI=e=>e*53%251-125,NI=e=>.5+e%9*.125,II=e=>Math.fround(Math.sqrt(1/Math.sqrt(e))),w4=(e,t)=>{let n=new Float32Array(e);for(let o=0;o<e;o+=1)n[o]=t(o);return n},$4=(e,t,n)=>{let o=new Float32Array(e*t);for(let r=0;r<e;r+=1)for(let s=0;s<t;s+=1)o[r*t+s]=n(r,s);return o},MI=e=>{let t=me(e),n=de(e),o=x4,r=$4(t,o,RI),s=$4(n,o,OI),a=vu(r,t,o),i=vu(s,n,o),c=II(o);return{rows:t,cols:n,depth:o,scale:c,queryPayload:a.q,keyPayload:i.q,queryScale:a.scale,keyScale:i.scale,expected:h4({q:r,k:s,batch:1,m:t,n,d:o,scale:c})}},BI=e=>{let t=me(e),n=de(e),o=e.tileK*2,r=new Float32Array(t*o),s=new Float32Array(t*2);for(let d=0;d<t;d+=1){for(let p=0;p<o;p+=1){let f=m4[(p+d)%m4.length];r[d*o+p]=fw-f/64}s[d*2]=fw,s[d*2+1]=g4(d)}let a=new Int8Array(n*o);for(let d=0;d<a.length;d+=1)a[d]=PI(d);let i=w4(n,NI),c=new Float32Array(t).fill(fw),u=w4(t,g4),l=p4(r,c,t,o);return{rows:t,cols:o,depth:n,scores:r,stats:s,valuePayload:a,valueScale:i,expected:f4({qp:l,vq:a,rowInv:u,vs:i,batch:1,m:t,n:o,d:n})}},b4=(e,t)=>{e.setFloat32(0,t);let n=e.getUint32(0),o=n>>>16&32768,r=(n>>>23&255)-127+15,s=(n&8388607)>>>13;return o|r<<10|s},CI=e=>{let t=new Uint32Array(e.length/2),n=new DataView(new ArrayBuffer(4));for(let o=0;o<t.length;o+=1){let r=b4(n,e[o*2]),s=b4(n,e[o*2+1]);t[o]=(r|s<<16)>>>0}return t},LI=e=>{let t=new Float32Array(e.length*2);for(let n=0;n<e.length;n+=1)t[n*2]=bu(e[n]&65535),t[n*2+1]=bu(e[n]>>>16);return t},rr=H.STORAGE|H.COPY_DST,jI=H.STORAGE|H.COPY_SRC,hw=(e,t,n,o)=>{let r=!0,s=!0,a=0,i=0,c,u;for(let l=0;l<n.length;l+=1){t[l]!==n[l]&&(r=!1,c??=`${e}[${l}]: observed ${t[l]} / known answer ${n[l]}`);let d=Math.abs(t[l]-n[l]),p=Math.max(Math.abs(n[l])*_4,y4);d<=p||(s=!1,u??=`${e}[${l}]: observed ${t[l]} / known answer ${n[l]}`),a=Math.max(a,d),i=Math.max(i,d/p)}return{key:e,exact:r,withinBand:s,maxAbsError:a,maxBandRatio:i,mismatch:u??c,output:o}},k4=async(e,t,n,o=v4)=>{let r=e.device,s=t==="dp4a",{qk:a,pv:i}=n,c=MI(a),u=BI(i),l=e.limits.maxComputeWorkgroupsPerDimension,d=async($,v)=>await e[B].raceDeviceLost(Po(r,`${or} '${$}'`,()=>r.createComputePipeline({layout:"auto",compute:{module:r.createShaderModule({code:o(v)}),entryPoint:"main"}})),`${or} '${$}' pipeline creation`),p=[{v4:!0,score:"f32"},{v4:!1,score:"f32"},{v4:!0,score:"f16"}],f=[],h=[];for(let{v4:$,score:v}of p){let k=Td($,s,v,a);f.push({key:k,score:v,pipeline:await d(k,Rd($,s,v,a))});let _=Pd($,s,v,i);h.push({key:_,score:v,pipeline:await d(_,Nd($,s,v,i))})}let m=[],w=($,v)=>{let k=r.createBuffer({size:$.byteLength,usage:v});return m.push(k),r.queue.writeBuffer(k,0,$),k},g=$=>{let v=r.createBuffer({size:$,usage:jI});return m.push(v),v};try{Ze(r);let $,v;try{let S=H.UNIFORM|H.COPY_DST,T=w(Od(c.rows,c.cols,c.depth,c.scale),S),N=w(c.queryPayload,rr),L=w(c.keyPayload,rr),M=w(c.queryScale,rr),P=w(c.keyScale,rr),I=w(Id(u.rows,u.depth,u.cols),S),q=w(u.scores,rr),Y=w(CI(u.scores),rr),oe=w(u.stats,rr),se=w(u.valuePayload,rr),z=w(u.valueScale,rr),U=f.map(({key:Z,pipeline:Ie,score:Ne})=>{let fe=c.rows*c.cols*(Ne==="f16"?2:4),Xe=g(fe);return{key:Z,pipeline:Ie,params:T,bindings:[[1,N],[2,L],[3,Xe],[Nc,M],[Ic,P]],output:Xe,outputBytes:fe,workgroups:[G(c.cols,de(a),l,or),G(c.rows,me(a),l,or),1],compare:Ye=>Ne==="f16"?hw(Z,LI(new Uint32Array(Ye)),Float32Array.from(c.expected,r4),new Uint8Array(Ye)):hw(Z,new Float32Array(Ye),c.expected,new Uint8Array(Ye))}}),ie=h.map(({key:Z,pipeline:Ie,score:Ne})=>{let fe=u.rows*u.depth*4,Xe=g(fe);return{key:Z,pipeline:Ie,params:I,bindings:[[1,Ne==="f16"?Y:q],[2,se],[3,oe],[4,Xe],[Mc,z]],output:Xe,outputBytes:fe,workgroups:[G(u.depth,de(i),l,or),G(u.rows,me(i),l,or),1],compare:Ye=>hw(Z,new Float32Array(Ye),u.expected,new Uint8Array(Ye))}});$=[...U,...ie],v=r.createBuffer({size:$.reduce((Z,Ie)=>Z+Ie.outputBytes,0),usage:H.COPY_DST|H.MAP_READ}),m.push(v);let $e=r.createCommandEncoder(),We=$e.beginComputePass();for(let Z of $)We.setPipeline(Z.pipeline),We.setBindGroup(0,r.createBindGroup({layout:Z.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:Z.params}},...Z.bindings.map(([Ie,Ne])=>({binding:Ie,resource:{buffer:Ne}}))]})),We.dispatchWorkgroups(...Z.workgroups);We.end();let Bn=0;for(let Z of $)$e.copyBufferToBuffer(Z.output,0,v,Bn,Z.outputBytes),Bn+=Z.outputBytes;r.queue.submit([$e.finish()])}catch(S){throw await et(r),S}let k=await e[B].raceDeviceLost(Je(r,or),`${or} validation`);if(k!==void 0)throw k;await e[B].raceDeviceLost(v.mapAsync(Rt.READ),`${or} readback`);let _=v.getMappedRange().slice(0);v.unmap();let x=0,A=[];for(let S of $)A.push(S.compare(_.slice(x,x+S.outputBytes))),x+=S.outputBytes;return{dot:t,exact:A.every(S=>S.exact),withinBand:A.every(S=>S.withinBand),maxAbsError:A.reduce((S,T)=>Math.max(S,T.maxAbsError),0),maxBandRatio:A.reduce((S,T)=>Math.max(S,T.maxBandRatio),0),mismatch:(A.find(S=>!S.withinBand)??A.find(S=>S.mismatch!==void 0))?.mismatch,variants:A}}finally{for(let $ of m)$.destroy()}},GI={"dp4a-exact":"The dot4I8Packed variant matched the known answer exactly","emu-exact":"Only the dot4I8Packed variant missed the known answer, and the emulated variant matched exactly","band-single-arm":"No arm matched exactly, and only 1 arm fell inside the sanity band","band-both-identical":"Both arms missed an exact match but fell inside the sanity band, and the arms were bit-identical across all 6 variants","band-both-differ":"Both arms missed an exact match but fell inside the sanity band, and the arms differed, so the one closer to the known answer was taken"},S4=e=>`${GI[e.branch]}; chose '${e.dot}' (maximum absolute error against the known answer ${e.maxAbsError} / band ratio ${e.maxBandRatio})`,_u=(e,t)=>({dot:e.dot,exact:e.exact,branch:t,maxAbsError:e.maxAbsError,maxBandRatio:e.maxBandRatio}),DI=(e,t)=>e.variants.length===t.variants.length&&e.variants.every((n,o)=>{let r=t.variants[o].output;return n.output.length===r.length&&n.output.every((s,a)=>s===r[a])}),A4=(e,t,n=v4)=>e[B].withScopeLock(async()=>{let o=await k4(e,"dp4a",t,n);if(o.exact)return _u(o,"dp4a-exact");let r=await k4(e,"emu",t,n);if(r.exact)return _u(r,"emu-exact");if(o.withinBand!==r.withinBand)return _u(o.withinBand?o:r,"band-single-arm");if(o.withinBand)return DI(o,r)?_u(o,"band-both-identical"):_u(r.maxAbsError<o.maxAbsError?r:o,"band-both-differ");throw new ht(`The i8a8 kernel of fused attention missed the sanity band of the known answer (relative ${_4} / absolute floor ${y4}) in both the dot4I8Packed and the emulated variants (dp4a: ${o.mismatch} band ratio ${o.maxBandRatio} / emu: ${r.mismatch} band ratio ${r.maxBandRatio}). It misses with the rounding differences of the shared f32 epilogue (inside the band) already allowed, so this is not a problem of choosing the integer dot product variant: the integer attention of this device itself cannot be trusted \u2014 run with attentionCompute set to 'f32' or 'f16'`)});var E4="a8-without-dp4a",T4=(e,t,n,o)=>{let r=[...e==="a8"?["linearCompute"]:[],...t==="a8"?["convCompute"]:[],...n==="a8"?["attentionCompute"]:[]];if(!(r.length===0||cd(o)))return`@karume/runtime: this device lacks dp4a (WGSL language feature ${Tm}), so
  the integer dot product of int8 activations (${r.join(" / ")}: "a8") runs emulated.
The values are identical to the dp4a version, but it is not faster than the f32 path (observed slower on Apple Metal).
If you chose it for speed, pass quant explicitly with a preset of the same weights without activation quantization (one whose
Compute column is empty in the Quants table of the model card), or set linearCompute / convCompute / attentionCompute to 'f32'.`};var jp=class{#e;#t;#n;#o=new Map;#s=0;#i=new Map;constructor(t,n,o){if(!Number.isSafeInteger(t)||t<1)throw new b(`expert host tier: budget ${t} is not a positive safe integer`);this.#e=t,this.#t=n,this.#n=o}get heldExperts(){return this.#o.size}get heldBytes(){return this.#s}fill(t,n,o,r){let s=this.#i;if(s===void 0)throw new b("expert host tier: filled after construction (broken bookkeeping)");let a=this.#r(t);if(o<0||o+r.byteLength>a)throw new b(`expert host tier: a range [${o}, ${o+r.byteLength}) of expert ${n} of layer ${t} lies outside its ${a}-byte entry (broken bookkeeping)`);let i=this.#a(t,n),c=this.#o.get(i);if(c===void 0){if(this.#s+a>this.#e)return;c=new Uint8Array(a),this.#o.set(i,c),this.#s+=a}c.set(r,o),s.set(i,(s.get(i)??0)+r.byteLength)}seal(){let t=this.#i;if(t!==void 0){for(let[n,o]of this.#o)if(t.get(n)!==o.byteLength)throw new b(`expert host tier: expert ${n%this.#t} of layer ${Math.floor(n/this.#t)} was filled with ${t.get(n)??0} of its ${o.byteLength} bytes (broken bookkeeping)`);this.#i=void 0}}get(t,n){this.#c();let o=this.#a(t,n),r=this.#o.get(o);if(r!==void 0)return this.#o.delete(o),this.#o.set(o,r),r}put(t,n,o){this.#c();let r=this.#a(t,n),s=this.#r(t);if(o.byteLength!==s||this.#o.has(r))throw new b(`expert host tier: expert ${n} of layer ${t} put ${this.#o.has(r)?"while held":`as ${o.byteLength} bytes, not ${s}`} (broken bookkeeping)`);if(!(s>this.#e)){this.#o.set(r,o),this.#s+=s;for(let[a,i]of this.#o){if(this.#s<=this.#e)break;this.#o.delete(a),this.#s-=i.byteLength}}}clear(){this.#o.clear(),this.#s=0,this.#i=void 0}#c(){if(this.#i!==void 0)throw new b("expert host tier: used before construction sealed it (broken bookkeeping)")}#r(t){let n=this.#n[t];if(n===void 0)throw new b(`expert host tier: no layer ${t} (broken bookkeeping)`);return n}#a(t,n){if(!Number.isSafeInteger(n)||n<0||n>=this.#t)throw new b(`expert host tier: expert ${n} is not in [0, ${this.#t}) (broken bookkeeping)`);return t*this.#t+n}};var Gp=class{slots;slotBytes;#e;#t;constructor(t,n){if(t.length===0)throw new b("expert staging ring: no slot (broken bookkeeping)");this.slots=t.length,this.slotBytes=n,this.#e=t,this.#t=t.map(()=>Promise.resolve(void 0))}async acquire(t,n){let r=(await n[B].raceDeviceLost(Promise.all(this.#t.slice(0,this.#n(t))),"expert load: staging ring")).find(s=>s!==void 0);if(r!==void 0)throw new b(`expert staging ring: a slot cannot be written (${r.name}: ${r.message})`)}stage(t){return this.#n(t.length),t.map((n,o)=>{if(n.byteLength>this.slotBytes)throw new b(`expert staging ring: an entry of ${n.byteLength} bytes does not fit a ${this.slotBytes}-byte slot (broken bookkeeping)`);let r=this.#e[o];return this.#t[o]=Promise.resolve(new b(`slot ${o} was staged but not mapped again (a round failed between them)`)),new Uint8Array(r.getMappedRange(0,this.slotBytes),0,n.byteLength).set(n),r.unmap(),r})}remap(t){for(let n=0;n<this.#n(t);n+=1)this.#t[n]=this.#e[n].mapAsync(Rt.WRITE).then(()=>{},o=>o instanceof Error?o:new Error(String(o)))}#n(t){if(!Number.isSafeInteger(t)||t<1||t>this.slots)throw new b(`expert staging ring: a round of ${t} experts in ${this.slots} slots (broken bookkeeping)`);return t}};var mw=e=>C0(e[B].geometryProfile??q0(e.adapterInfo));var Wp=H.STORAGE|H.COPY_DST|H.COPY_SRC,Dp=(e,t)=>{let n=e.scale;if(n===void 0)throw new b(`initializer '${e.name}': storage ${t} but no scale`);return{bytes:n.bytes,values:new Float32Array(n.bytes.buffer,n.bytes.byteOffset,n.bytes.byteLength/4),shape:n.shape}},WI=(e,t,n,o)=>{if(e.shape[0]!==t)return e;let r=e.shape[1];return{values:e.values.subarray(n*r,(n+o)*r),shape:[o,r]}},zI=(e,t,n)=>e.map((o,r)=>r===n?t:1),qI=(e,t,n,o)=>{if(n[0]!==t[o]||n[1]!==1)throw new b(`initializer '${e}': scale [${n.join(",")}] is not, for weight [${t.join(",")}] on axis ${o}, the per-channel shape [${t[o]},1]`)},UI=e=>e===void 0?"weight upload":`${e} weight upload`,FI=(e,t)=>(e!==void 0&&t instanceof Error&&(t.message=`${e}: ${t.message}`),t),KI=(e,t)=>e.then(n=>n===void 0?{failed:!1}:(t(),{failed:!0,error:n}),n=>(t(),{failed:!0,error:n})),R4=async e=>{for(let t of e){let n=await t;if(n.failed)return n}return{failed:!1}},VI=async(e,t,n,o,r)=>t!==void 0?t:o?n!=="a8"?"dp4a":(await e[B].attentionI8a8Dot(async()=>{let a=await A4(e,{qk:r.i8a8.attentionQk,pv:r.i8a8.attentionPv});return a.exact||HI(a),a})).dot:"emu",HI=e=>{console.warn(`@karume/runtime: the i8a8 canary of fused attention did not match the known answer exactly.
  ${S4(e)}
a8 attention on this device is not bit-identical with other machines (the difference is inside the sanity band,
at the level of rounding differences in the shared f32 epilogue). If you need bit identity, set attentionCompute to 'f32' or
'f16'.`)},XI=e=>{if(typeof e!="object"||e===null)return e;let t=e.slots;return{slots:typeof t!="number"&&Array.isArray(t)?Array.from(t):t,hostBytes:e.hostBytes}},YI=e=>Array.isArray(e)?Array.from(e):e,QI=e=>Array.isArray(e)?Array.from(e):e,ZI=e=>({submitPolicy:e.submitPolicy===void 0?void 0:sm(e.submitPolicy),numerics:y3(e.numerics),linearCompute:e.linearCompute,convCompute:e.convCompute,attentionCompute:e.attentionCompute,attentionScoreStorage:e.attentionScoreStorage,fullStateStorage:e.fullStateStorage,packedStaticQuantize:e.packedStaticQuantize,integerGemv:e.integerGemv,linearGemvRowsThreadTarget:e.linearGemvRowsThreadTarget,planBackingBudgetBytes:e.planBackingBudgetBytes,attentionRowBlockMaxBytes:e.attentionRowBlockMaxBytes,sharedWeights:e.sharedWeights,expertCache:XI(e.expertCache),fusionRules:YI(e.fusionRules),[Fa]:e[Fa],[Vc]:e[Vc],[Pn]:A3(e[Pn]),[Ka]:e[Ka],[Va]:QI(e[Va])}),O4=async(e,t,n,o,r,s)=>{let a=ZI(r);Ce(e,"Session construction");let i=Zr(a);if(i!==void 0)throw new b(i);let c=Xd(a.fusionRules),u=fp(a,c),l=a.expertCache===void 0?void 0:gp(t,n,a.expertCache),d=l===void 0?void 0:N3(l,s),{rmsNormReduce:p,linearCompute:f,attentionCompute:h,linearGemvReduce:m}=u,{convCompute:w,stateAttentionReduce:g,fullStateStorage:$,planBackingBudgetBytes:v}=Vs(a),k=a.linearGemvRowsThreadTarget;if(p==="subgroup32"&&(!e.features.has("subgroups")||!e.features.has("subgroup-size-control")||!e.wgslLanguageFeatures.has("subgroup_id")))throw new b("the subgroup RMS reduction (REORDER_STRATEGIES.rmsNorm) requires acquireGpu({ subgroups: true })");if(m==="parallel-subgroup32"&&(!e.features.has("subgroups")||!e.features.has("subgroup-size-control")||!e.wgslLanguageFeatures.has("subgroup_id")))throw new b("the subgroup GEMV (REORDER_STRATEGIES.linearGemv) requires acquireGpu({ subgroups: true })");if((f==="f16"||h==="f16")&&!e.shaderF16Enabled)throw new b(`an f16 compute variant was requested, but the device does not enable 'shader-f16' (linearCompute: ${f} / attentionCompute: ${h}). Acquire the device again with acquireGpu({ shaderF16: true }) (a feature can only be requested when the device is created)`);let _=mw(e);O3(l?.residency??n,e.limits);let x=R3(t,n,e,a.sharedWeights),A=cd(e.wgslLanguageFeatures),S=T4(f,w,h,e.wgslLanguageFeatures);S!==void 0&&e[B].warnOnce(E4,S);let T=await VI(e,a[Fa],h,A,_),N=new Fl(e,a.submitPolicy),L=new ia(e.device,()=>N.flush()),M=new Map,P=new Map,I=w==="a8"?Tv(t):new Set,q=new Map,Y=0,oe=0,se=0,z=0,U=0,ie=0,$e=0,We=0,Bn=0,Z=ve=>{let xe=performance.now(),Me=ve();return U+=performance.now()-xe,Me},Ie=ve=>{let xe=performance.now(),Me=ve();return U+=performance.now()-xe,Me},Ne=ve=>{let xe=performance.now(),Me=L.allocHostWritten(ve,Wp);return ie+=performance.now()-xe,Me},fe=(ve,xe,Me)=>{let Tt=performance.now();e.device.queue.writeBuffer(ve,Me,xe),$e+=performance.now()-Tt,We+=xe.byteLength},Xe=d?.reader.verified===!1?new Map:void 0,Ye=(ve,xe)=>{let{experts:Me}=ve,Tt=ve.layers.map((Jt,oa)=>{let{slots:us}=Jt,nl=Ne(ve.tableBytes);fe(nl,new Uint8Array(new Int32Array(Me).fill(-1).buffer),0);let ze=Jt.weights.map((te,wn)=>{let at=Ne(Math.max(4,us*te.codesBytes));M.set(te.name,at);let _e;return te.storage!=="f32"&&(_e=Ne(Math.max(4,us*te.stepsBytes)),P.set(te.name,te.storage==="i4"?{storage:"i4",scale:_e,groupSize:te.groupSize}:{storage:"i4f16",scale:_e,groupSize:te.groupSize}),Y+=us*(te.codesBytes+te.stepsBytes)),{...te,layer:oa,codes:at,steps:_e,ranges:xe.ranges[oa][wn]}});return{index:Jt.index,slots:us,table:nl,weights:ze,entryBytes:Jt.entryBytes}}),{ring:cs}=ve,tl=Array.from({length:cs.slots},()=>{let Jt=performance.now(),oa=L.allocHostUpload(cs.slotBytes);return ie+=performance.now()-Jt,oa});return{experts:Me,picks:ve.picks,layers:Tt,byIndex:new Map(Tt.map(Jt=>[Jt.index,Jt])),declaredOutputs:ve.declaredOutputs,reader:xe.reader,digests:Xe,host:ve.hostBytes===void 0?void 0:new jp(ve.hostBytes,Me,Tt.map(Jt=>Jt.entryBytes)),ring:new Gp(tl,cs.slotBytes)}},Eo,ke=new Map,st=[];try{for(let{name:xe,shared:Me}of x){let Tt=Me[B];Tt.retain(),st.push(Me),M.set(xe,Tt.buffer),Tt.resident!==void 0&&P.set(xe,Tt.resident)}if(l!==void 0&&d!==void 0){Ze(e.device);try{Eo=Ye(l,d)}catch(Me){throw await et(e.device),Me}let xe=await Je(e.device,"expert pool allocation");if(xe!==void 0)throw xe;for(let Me of Eo.layers)for(let Tt of Me.weights)ke.set(Tt.name,Tt)}let ve=performance.now();for await(let xe of o){z+=performance.now()-ve,se+=1;let Me=UI(xe.origin),Tt=ze=>{let te=ze.name,wn=t.initializers[te],at=ze.payload,_e=n.get(te);if(_e===void 0)throw new b(`initializer '${te}': no residency class`);if(_e.seat==="shared"||wn.storage===void 0)throw new b(`initializer '${te}': declared shared but has a tensor`);let ra=wn.storage,lt=en(ra.codec),ur=t.values[te].shape.map(Number),If=ur[0],Qe=ze.piece,pi=Qe===void 0?ur:[Qe.rows,...ur.slice(1)],Mf=pi[0],P$=Qe===void 0?_e.payloadBytes:Mf*(_e.payloadBytes/If);if(at.byteLength!==P$)throw new b(`initializer '${te}': ${P$} bytes from the declaration, but the actual tensor has ${at.byteLength} bytes`);if(ke.has(te)){if(_e.seat!=="raw"&&(Qe===void 0||Qe.first)&&ze.scale===void 0)throw new b(`initializer '${te}': storage ${lt} but no scale`);return}let pE=_e.seat==="expanded"?_e.expandedBytes:_e.payloadBytes,fE=Qe===void 0?0:Qe.rowOffset*(pE/If),N$=Qe===void 0||Qe.last,I$=()=>{if(Qe===void 0)return Dp(ze,lt);if(Qe.first){let bt=Dp(ze,lt);q.set(te,{values:new Float32Array(bt.values),shape:bt.shape})}let Ut=q.get(te);if(Ut===void 0)throw new b(`initializer '${te}': the piece scale was not carried over from piece 1`);return WI(Ut,If,Qe.rowOffset,Mf)},qt=at;if((lt==="f16"||lt==="bf16")&&(_e.seat===lt?(qt=N$?s4(at):at,P.set(te,{storage:lt}),Y+=qt.byteLength):(qt=Z(()=>lt==="f16"?ku(at):$u(at)),oe+=qt.byteLength)),lt==="i8"||lt==="i2"){let Ut=ra.rowAxis??0;if(_e.seat==="i8"||_e.seat==="i2"){if(Qe===void 0||Qe.first){let lr=Dp(ze,lt);qI(te,ur,lr.shape,_e.rowAxis),Y+=lr.bytes.byteLength;let B$=Ne(Math.max(4,lr.bytes.byteLength));lr.bytes.byteLength>0&&fe(B$,lr.bytes,0),P.set(te,{storage:lt,scale:B$,...I.has(te)?{layout:"conv3d-tap-major"}:{}})}let bt=I.has(te)?Ie(()=>bv(at,Mf,ur[1],ur[2]*ur[3]*ur[4])):at;qt=N$?c4(bt):bt,Y+=qt.byteLength}else{let bt=I$(),lr=zI(pi,bt.shape[0],Ut);qt=Z(()=>lt==="i2"?K$(at,pi,bt.values,lr):u4(at,pi,bt.values,lr)),oe+=qt.byteLength}}if(lt==="i4"||lt==="i4f16")if(_e.seat==="i4"||_e.seat==="i4f16"){if(Y+=qt.byteLength,Qe===void 0||Qe.first){let Ut=Dp(ze,lt);Y+=Ut.bytes.byteLength;let bt=Ne(Math.max(4,Ut.bytes.byteLength));Ut.bytes.byteLength>0&&fe(bt,Ut.bytes,0),P.set(te,_e.seat==="i4"?{storage:"i4",scale:bt,groupSize:_e.groupSize}:{storage:"i4f16",scale:bt,groupSize:_e.groupSize})}}else{if(lt==="i4f16")throw new b(`initializer '${te}': int4-sym-g-f16 planned as '${_e.seat}' (broken bookkeeping)`);{let Ut=ra.groupSize;if(Ut===void 0)throw new b(`initializer '${te}': storage i4 but no groupSize`);let bt=I$();qt=Z(()=>a4(at,pi,bt.values,bt.shape,Ut)),oe+=qt.byteLength}}if(Qe===void 0)M.set(te,Ne(Math.max(4,qt.byteLength)));else if(Qe.first){let Ut=_e.seat==="expanded"?_e.expandedBytes:_e.payloadBytes+(4-_e.payloadBytes%4)%4;M.set(te,Ne(Math.max(4,Ut)))}let M$=M.get(te);if(M$===void 0)throw new b(`initializer '${te}': piece 1 buffer is not in the ledger`);qt.byteLength>0&&fe(M$,qt,fE),Qe?.last===!0&&q.delete(te)},cs=[],tl=!1,Jt=()=>{tl=!0};ve=performance.now();try{for await(let ze of xe.items){if(tl)break;z+=performance.now()-ve,Ze(e.device);try{Tt(ze)}catch(wn){throw await et(e.device),FI(xe.origin,wn)}cs.push(KI(Je(e.device,`${Me} for initializer '${ze.name}'`),Jt)),ve=performance.now();let te=ke.get(ze.name);if(te!==void 0){let wn=ze.piece,at=wn===void 0?{first:0,count:te.ranges.codes.length}:{first:wn.rowOffset,count:wn.rows},_e=wn===void 0||wn.first?ze.scale?.bytes:void 0;Xe!==void 0&&await V3(Xe,te,at,ze.payload,_e);let ra=Eo?.host;ra!==void 0&&H3(ra,te,at,ze.payload,_e)}}}catch(ze){let te=await R4(cs);throw te.failed?te.error:ze}z+=performance.now()-ve;let oa=performance.now(),us=await R4(cs);if(Bn+=performance.now()-oa,us.failed)throw us.error;e.device.queue.submit([]);let nl=performance.now();await e[B].raceDeviceLost(e.device.queue.onSubmittedWorkDone(),Me),Bn+=performance.now()-nl,ve=performance.now()}Eo?.host?.seal(),Ce(e,"Session construction")}catch(ve){await L.destroy().catch(()=>{});for(let xe of st)xe[B].release();throw ve}return{gpu:e,graph:l?.graph??t,cache:new wl(e[B].pipelines()),scheduler:N,transientLimits:{maxBufferSize:e.limits.maxBufferSize,maxStorageBufferBindingSize:e.limits.maxStorageBufferBindingSize,offsetAlignment:e.device.limits.minStorageBufferOffsetAlignment},weights:L,weightBuffers:M,residency:n,sharedWeights:st,paramsCache:new Map,prepared:new Map,residentWeights:P,storage:{residentCompressedBytes:Y,hostExpandedBytes:oe},buildStats:{partCount:se,supplyWaitMs:z,decodeMs:U,bufferCreateMs:ie,writeBufferIssueMs:$e,uploadedBytes:We,uploadFenceMs:Bn},convCompute:w,attentionDevice:og(e,_),stateAttentionReduce:g,fullStateStorage:$,linearGemvRowsThreadTarget:k,planBackingBudgetBytes:v,linearI8a8Dot:a[Fa]??(A?"dp4a":"emu"),linearSplitK:a[Vc]===!0,attentionI8a8Dot:T,...u,fusionRules:c,geometryProfile:_,useCounts:xd(t),dtypes:Av(t),outputNames:new Set((l?.graph??t).outputs),expertPool:Eo}};var JI={f32:Float32Array,i32:Int32Array,bool:Uint32Array},P4=(e,t,n,o)=>{switch(e){case"f32":return{dtype:e,shape:t,data:new Float32Array(n,0,o)};case"i32":return{dtype:e,shape:t,data:new Int32Array(n,0,o)};case"bool":return{dtype:e,shape:t,data:new Uint32Array(n,0,o)}}},eM=e=>[...e.pinned].reduce((t,n)=>t+e.slots[n].byteLength,0),N4=e=>{let t=new Map,n=Object.create(null),o=new Map;for(let[r,s]of Object.entries(e))t.set(r,s),s instanceof No?o.set(r,s):n[r]=[...s.shape];return{values:t,inputShapes:n,residentInputs:o}},tM=e=>e.size===0?void 0:new Set(e.keys()),gw=(e,t,n)=>{if(e.disposed)throw new b(`${n}: disposed resident tensor '${e.label}' is unusable`);if(e[B].owner!==t)throw new vt(`${n}: resident tensor '${e.label}' is owned by another GpuContext (identifiers are numbered independently per GpuContext, so passing one across contexts makes the keys of derived plans collide)`)},nM=(e,t,n)=>({slots:new Map([...e[B].slots].map(([o,r])=>[o,r.buffer])),lengths:e[B].lengths,past:t,query:n}),oM=e=>{for(let t of e)t[B].releaseBound();e.length=0},I4=(e,t)=>{let n=[];try{for(let[o,r]of e)gw(r,t,o),r[B].retainUse(),n.push(r)}catch(o){throw xu(n),o}return n},xu=e=>{for(let t=e.length-1;t>=0;t-=1)e[t][B].releaseUse();e.length=0},yu=(e,t)=>{let n=e.get(t);if(n===void 0)throw new b(`Value '${t}' has no resolved shape in the execution plan`);return n},M4=e=>Math.max(4,e*4),B4=e=>e===void 0?void 0:{start:e.start,end:e.end},C4=e=>{let t=e.bidirectionalRows;if(t===void 0)return;let n=`run: generation.bidirectionalRows [${t.start}, ${t.end})`;if(!Number.isInteger(t.start)||!Number.isInteger(t.end)||t.start<0||t.start>=t.end||t.end>e.queryLength)throw new b(`${n} is not a block of the run's ${e.queryLength} rows`);if(e.commit==="deferred"||e.chain===!0)throw new b(`${n} needs an immediate run`);let o=e.context[B];if(o.borrowing)throw new b(`${n} cannot be given for a borrowing context`);if(o.slidingSlots.size===0)throw new b(`${n} needs sliding slots`);let r=Math.min(...o.slidingSlots.values());if(t.end-t.start>r)throw new b(`${n} is longer than the sliding window ${r}`)},L4=e=>{if(e?.commit!==void 0&&e.commit!=="immediate"&&e.commit!=="deferred")throw new b(`run: generation.commit ${Ae(e.commit)} must be 'immediate' or 'deferred'`);if(e?.commit==="deferred"){if(e.context[B].borrowing)throw new b("run: generation.commit 'deferred' cannot be given for a run of a borrowing context (a borrower does not advance a logical length, so there is nothing to commit to)");let t=e.context.slidingSlack;if(t!==void 0&&e.queryLength>t)throw new b(`run: queryLength ${e.queryLength} of a deferred generation run exceeds the sliding ring's slack ${t} (rejected rows would overwrite live past KV)`)}if(e?.chain!==void 0&&e.chain!==!0&&e.chain!==!1)throw new b(`run: generation.chain ${Ae(e.chain)} must be a boolean`);if(e?.chain===!0&&e.commit!=="deferred")throw new b("run: generation.chain needs commit 'deferred' (a chained run's rows are committed by context.commit(rows) together with the range it extends)")},rM={admit:()=>{},settle:e=>e},j4=e=>`Session.${e} is refused under SessionOptions.expertCache: a pick whose expert is not resident contributes 0, so run through session.expertCache.run, which returns the routing and the miss count`,G4=(e,t)=>{let n=e.context[B];return e.chain!==!0?(n.acquireRun(t===void 0?void 0:"batch"),e):{...e,chained:n.acquireChainedRun(e.queryLength,t)}},sM=12,D4=()=>({params:[],prepared:[],backings:[]}),ww=class e{#e;#t;#n;#o;#s;#i;#c;#r=new Map;#a=0;#d=[];#u=new Set;#p=0;#l=0;#f=Promise.resolve();#h=0;#g;#w=0;#$;#b;constructor(t){this.#e=t,this.#c=new Cp(t),this.#b=t.expertPool===void 0?void 0:new vp(t.expertPool,{gpu:t.gpu,run:(n,o,r,s)=>this.#v(n,o,r,s),serialize:n=>this.#_(n),disposed:()=>this.#$!==void 0})}static async build(t,n,o,r,s,a){return new e(await O4(t,n,o,r,s,a))}get expertCache(){return this.#b}run(t,n={},o){return this.#b!==void 0?Promise.reject(new b(j4("run"))):this.#v(t,n,o,rM)}#v(t,n,o,r){if(this.#$!==void 0)return Promise.reject(new b("Cannot run on a disposed Session"));let s,a,i,c,u;try{if(s=o===void 0?void 0:{context:o.context,queryLength:o.queryLength,commit:o.commit,chain:o.chain,bidirectionalRows:B4(o.bidirectionalRows)},L4(s),s!==void 0&&C4(s),a=s?.context[B],i=N4(t),c={...n},this.#$!==void 0)throw new b("Cannot run on a disposed Session");Ce(this.#e.gpu,"run acceptance");let d=[];for(let[p,f]of i.residentInputs)d.push([`Input '${p}'`,f]);u=I4(d,this.#e.gpu)}catch(d){return Promise.reject(d)}let l;try{l=s===void 0?void 0:G4(s,void 0)}catch(d){return xu(u),Promise.reject(d)}return this.#h+=1,this.#_(async()=>{try{return r.admit(),r.settle(await this.#M(i,c,l))}finally{xu(u),a?.releaseRun(l?.chained),this.#h-=1}})}enqueue(t,n){return this.#y(t,n,void 0)}enqueueRead(t,n){let o=Promise.withResolvers();o.promise.catch(()=>{});let r=this.#y(t,n,o);return r.catch(s=>o.reject(s)),{admitted:r,outputs:o.promise}}#x(t){if(this.#$!==void 0)throw new b("Cannot run on a disposed Session");if(this.#b!==void 0)throw new b(j4("enqueue"));if(Ce(this.#e.gpu,"enqueue acceptance"),this.#g===t)throw new Be("A batch holding an enqueueRead cannot take enqueues from the same Session until it settles (a later enqueue overwriting the output slot read at settlement would give silently wrong values)");if(this.#h>0)throw new Be(`Cannot enqueue on a Session with ${this.#h} unsettled runs (the batch span waits for the enqueue to settle while holding the errorScope section lock, that enqueue waits for the earlier run, and the run waits for that lock = self-deadlock). Await the run before opening the batch, or use only enqueue inside the span`)}#y(t,n,o){let r,s;try{r=n.batch,this.#x(r),s=r[B]}catch(w){return Promise.reject(w)}let a,i,c,u;try{a=N4(t);let w=n.generation;i={batch:r,...w===void 0?{}:{generation:{context:w.context,queryLength:w.queryLength,commit:w.commit,chain:w.chain,bidirectionalRows:B4(w.bidirectionalRows)}},bindings:{...n.bindings},...n.copyOutputs===void 0?{}:{copyOutputs:{...n.copyOutputs}}},this.#x(i.batch),L4(i.generation),i.generation!==void 0&&C4(i.generation),u=i.generation?.context[B];let g=[];for(let[$,v]of a.residentInputs)g.push([`Input '${$}'`,v]);for(let[$,v]of Object.entries(i.copyOutputs??{}))g.push([`copyOutputs '${$}'`,v]);c=I4(g,this.#e.gpu)}catch(w){return Promise.reject(w)}let l=!1,d;try{d=i.generation===void 0?void 0:G4(i.generation,r),l=d!==void 0,s.enter(this.#e.gpu)}catch(w){return l&&u?.releaseRun(d?.chained),xu(c),Promise.reject(w)}let p=d===void 0?i:{...i,generation:d},f=d?.chained,h;u!==void 0&&s.onSettled({complete:()=>h?.complete(),fail:w=>h?.fail(w),release:()=>u.releaseRun(f)});let m=D4();return s.onSettled({complete:()=>{},fail:(w,g)=>this.#ee(m,g),release:()=>{}}),o!==void 0&&(this.#g=r,s.onSettled({complete:()=>{},fail:()=>{},release:()=>{this.#g===r&&(this.#g=void 0)}})),this.#_(async()=>{let w;try{h=await this.#S(a,p,o,m)}catch(g){throw w={cause:g},g}finally{xu(c),s.leave(w)}})}createGenerationContext(t){return this.#T(()=>np.create(this.#E(),t),"Cannot create a GenerationContext on a disposed Session")}#E(){return{gpu:this.#e.gpu,graph:this.#e.graph,fullStateStorage:this.#e.fullStateStorage,flush:()=>this.#e.scheduler.flush(),releaseDestroyed:()=>this.#e.scheduler.releaseDestroyed(),serialize:t=>this.#_(t),forget:t=>{this.#u.delete(t)},adopt:(t,n)=>this.#T(t,n)}}async#T(t,n){if(this.#$!==void 0)throw new b(n);let o=await t();if(this.#$!==void 0)throw await o.dispose(),new b(n);return this.#u.add(o),this.#p+=1,o}exportWeight(t){if(this.#$!==void 0)throw new b("Cannot lend weights from a disposed Session");let{graph:n,residency:o,weightBuffers:r,residentWeights:s,gpu:a}=this.#e;if(!Object.hasOwn(n.initializers,t))throw new b(`exportWeight: initializer '${t}' not in the graph`);let i=o.get(t);if(i===void 0)throw new b(`exportWeight: initializer '${t}' has no residency class`);if(i.seat==="shared")throw new b(`exportWeight: initializer '${t}' is itself borrowed by this Session (borrowed weights are not re-exported \u2014 borrow directly from the lender)`);let c=r.get(t);if(c===void 0)throw new b(`exportWeight: initializer '${t}' has no weight buffer in the ledger`);let u=n.initializers[t].storage?.codec;if(u===void 0)throw new b(`exportWeight: initializer '${t}' has no storage (broken bookkeeping)`);return new tu({initializer:t,gpu:a,buffer:c,resident:s.get(t),seat:i.seat,rowAxis:i.seat==="i8"||i.seat==="i2"?i.rowAxis:void 0,codec:u,shape:n.values[t].shape.map(Number),dtype:n.values[t].dtype,retain:()=>{if(this.#$!==void 0)throw new b("Cannot borrow weights of a disposed Session");this.#w+=1},release:()=>{if(this.#w<1)throw new b("Session: weight borrow count released too many times (broken runtime-internal bookkeeping)");this.#w-=1}})}dispose(){try{for(let t of this.#u)t[B].assertCanDispose();if(this.#g!==void 0)throw new b("dispose: this Session is waiting for the final settlement of a batch for an enqueueRead readback (dispose it after finish)")}catch(t){return Promise.reject(t)}return this.#w>0&&this.#$===void 0?Promise.reject(new b(`dispose: this Session has ${this.#w} weights lent out (the borrowing Sessions' bind groups hold them). Dispose the borrowers first`)):this.#k()}#k(){return this.#$??=this.#_(async()=>{try{await this.#e.weights.destroy()}finally{this.#b?.release(),this.#te(),this.#I();for(let t of this.#e.sharedWeights)t[B].release()}await this.#e.scheduler.releaseDestroyed()}),this.#$}diagnostics(){return{pipelineCount:this.#e.cache.usedCount,devicePipelineCount:this.#e.cache.deviceCount,submit:this.#e.scheduler.stats,weights:this.#e.weights.stats,storage:this.#e.storage,buildStats:this.#e.buildStats,geometryProfile:this.#e.geometryProfile.id,lastRun:this.#t,lastRunTiming:this.#e.scheduler.timing,lastRunFusions:this.#n,lastRunParams:this.#o,lastRunPrepared:this.#s,lastRunPipelines:this.#i===void 0?void 0:Gy(this.#i),planBacking:{residentBytes:[...this.#r.values()].reduce((t,n)=>t+n.bytes,0),inputBytes:[...this.#r.values()].reduce((t,n)=>t+n.inputBytes,0),retainedCount:this.#r.size,buildCount:this.#a},stateBacking:{residentBytes:[...this.#u].reduce((t,n)=>t+n[B].bytes,0),contextCount:this.#p,rebindCount:this.#l}}}#_(t){let n=this.#f.then(t);return this.#f=n.then(()=>{},()=>{}),n}#R(t,n,o){let r=t===void 0?void 0:new Map([...t.context[B].slots].map(([h,m])=>[h,m.shape])),s=t===void 0?0:t.context[B].pastLength(t.chained),a=t===void 0?void 0:{context:t.context,encoding:nM(t.context,s,t.queryLength)},{inputShapes:i,residentInputs:c}=n,u=Mv(this.#e.graph,i,o,tM(c));t!==void 0&&Sd(t.context[B].bindings,u);let l=`${this.#L(u,c,r)}${t?.bidirectionalRows===void 0?"":"|bidir"}`,d=this.#j(l),p=d??this.#A(u,r),f=p.shapes;return this.#n=p.fusions,this.#s=void 0,this.#i=void 0,this.#t=void 0,this.#o=void 0,this.#c.resetParamsStats(),{stateShapes:r,pastLength:s,face:a,preparedKey:l,prepared:d,derived:p,shapes:f}}async#M(t,n,o){let{gpu:r,graph:s,scheduler:a}=this.#e;if(o!==void 0&&!this.#u.has(o.context))throw new b("The run's GenerationContext is not in this Session's live set (a context created by another Session, or already disposed)");let{stateShapes:i,pastLength:c,face:u,preparedKey:l,prepared:d,derived:p,shapes:f}=this.#R(o,t,n),h=u?.encoding,m,{residentInputs:w}=t,g=r.device,$=!r.gpuTimingEnabled&&s.outputs.length>0,v=new ia(g,$?()=>(a.submitPending(),Promise.resolve()):()=>a.flush()),k=new Map,_=[],x=async()=>await r[B].withScopeLock(async()=>{a.resetTiming();let A,S,T,N=D4(),L=!1,M;try{Ze(g);let P=!1;try{let I,q;if("recipes"in p){I=p.recipes,q=p.generation;let z=s.inputs.map(ie=>this.#F(ie.name,t.values.get(ie.name),f));this.#r.has(l)||(g.queue.submit([]),await r[B].raceDeviceLost(g.queue.onSubmittedWorkDone(),"the release wait before building a slot backing"));let U=this.#q(l,I,f,w);S=U.backing,U.built&&N.backings.push({key:l,build:U.backing.build}),s.inputs.forEach((ie,$e)=>{let We=z[$e];We!==void 0&&this.#H(U.backing,ie.name,We)})}else{this.#O(t,f,v,k,_);let z=await this.#W(l,p,i,N,o?.bidirectionalRows!==void 0);I=z.recipes,q=z.generation}this.#i=I,this.#s={hit:d!==void 0,cachedPlans:this.#e.prepared.size},o!==void 0&&(Og(q,o.context[B].allowedRows,c,o.queryLength),o.context[B].writeLengths(c,o.queryLength,o.chained,o.bidirectionalRows));let Y=z=>{z.writesState&&m===void 0&&(m=a.submitCount)};if(S===void 0){let z=Pg(I,this.#e.transientLimits),U=z.regions.map(We=>v.allocRegion(We)),ie=Ly(I,{device:g,plan:z,regions:U,inputs:k},h);T=ie.values,v.recordTransients({reuseCount:z.sharedSlots,transientBytes:eM(z),peakTransientBytes:z.peakLiveBytes});let $e=Ig(I,ie.groups,a,u===void 0?void 0:{groups:ie.groups,encoding:u.encoding,onStep:Y});$e!==void 0&&await $e}else{let z=Ig(I,S.groups,a,u===void 0?void 0:{groups:this.#U(u,S,I),encoding:u.encoding,onStep:Y});z!==void 0&&await z}$?(M=this.#Q(this.#X(S,T),f,v,(z,U,ie,$e)=>a.copyBuffer(z,U,$e,0,ie)),a.submitPending()):await a.flush();let oe=Je(g,$?"run encoding and readback":"run encoding");P=!0;let se=await oe.catch(z=>{throw L=!0,z});if(se!==void 0)throw L=!0,se}catch(I){throw a.discard(),P||(L=await et(g)),I}A=M===void 0?await this.#ie(this.#X(S,T),f,v):await this.#ae(M),this.#t=v.stats,this.#o=this.#c.paramsStats}catch(P){throw await v.destroy().catch(()=>{}),this.#G(N),(L||r.destroyRequested||r.lost!==void 0)&&this.#z(N),this.#I(),P}finally{oM(_)}return await v.destroy(),this.#I(),A});try{let A=await x();if(o!==void 0){let S=o.context[B];S.borrowing||(o.commit==="deferred"?S.defer(c,o.queryLength,o.chained):S.advance(c,o.queryLength))}return A}catch(A){throw this.#m(o,m,A),A}}#m(t,n,o){t===void 0||n===void 0||this.#e.scheduler.submitCount!==n&&t.context[B].poison(`A run that submitted state-changing dispatches failed (${o instanceof Error?`${o.name}: ${o.message}`:String(o)})`)}#O(t,n,o,r,s){for(let a of this.#e.graph.inputs){let i=t.values.get(a.name);r.set(a.name,this.#oe(a.name,i,n,o,s))}}async#S(t,n,o,r){let{graph:s,scheduler:a}=this.#e;n.batch[B].join(a);let i=n.generation;if(i!==void 0&&!this.#u.has(i.context))throw new b("The enqueue's GenerationContext is not in this Session's live set");let{stateShapes:c,pastLength:u,face:l,preparedKey:d,prepared:p,derived:f,shapes:h}=this.#R(i,t,n.bindings??{}),m,{residentInputs:w}=t,g;try{let $,v;if("recipes"in f)$=f.recipes,v=f.generation;else{let S=await this.#W(d,f,c,r,i?.bidirectionalRows!==void 0);$=S.recipes,v=S.generation}let k=s.inputs.map(S=>this.#F(S.name,t.values.get(S.name),h)),_=this.#N(n.copyOutputs,h),x=this.#q(d,$,h,w);x.built&&r.backings.push({key:d,build:x.backing.build});let A=this.#P(_,x.backing);g=o===void 0?void 0:this.#re(x.backing,h,w),g!==void 0&&n.batch[B].assertReadAtFinish(g.map(S=>S.source)),s.inputs.forEach((S,T)=>{let N=k[T];N!==void 0&&this.#H(x.backing,S.name,N)}),this.#i=$,this.#s={hit:p!==void 0,cachedPlans:this.#e.prepared.size},i!==void 0&&(Og(v,i.context[B].allowedRows,u,i.queryLength),i.context[B].writeLengths(u,i.queryLength,i.chained,i.bidirectionalRows)),Dy($,x.backing.groups,a,l===void 0?void 0:{groups:this.#U(l,x.backing,$),encoding:l.encoding,onStep:S=>{S.writesState&&m===void 0&&(m=a.submitCount)}});for(let S of A)a.copyBuffer(S.source.buffer,S.source.offset??0,S.target,0,S.size);a.submitPending()}catch($){throw a.discard(),this.#m(i,m,$),this.#G(r),this.#I(),$}try{if(this.#I(),this.#o=this.#c.paramsStats,o!==void 0&&g!==void 0){let $=g;n.batch[B].readAtFinish($.map(v=>v.source)).then(v=>{try{o.resolve(this.#se($,v))}catch(k){o.reject(k)}},v=>o.reject(v))}}catch($){throw this.#m(i,m,$),$}if(i!==void 0)return{complete:()=>{let $=i.context[B];$.borrowing||(i.commit==="deferred"?$.defer(u,i.queryLength,i.chained):$.advance(u,i.queryLength))},fail:$=>this.#m(i,m,$)}}#N(t,n){return t===void 0?[]:Object.entries(t).map(([o,r])=>{if(!this.#e.outputNames.has(o))throw new b(`copyOutputs '${o}' is not a graph output ([${[...this.#e.outputNames].join(", ")}])`);gw(r,this.#e.gpu,`copyOutputs '${o}'`);let s=yu(n,o),a=M4(j(s));if(r.byteLength!==a)throw new b(`copyOutputs '${o}': resident tensor '${r.label}' has ${r.byteLength} bytes, but shape [${s.join(",")}] needs ${a} bytes`);return{name:o,target:r,size:a}})}#P(t,n){return t.map(o=>{let r=n.outputs.get(o.name);if(r===void 0)throw new b(`copyOutputs '${o.name}': not a node output (a value that is an initializer used directly as a graph output cannot be copied \u2014 it does not change between executions)`);let s=o.target[B].buffer;if(r.buffer===s)throw new b(`copyOutputs '${o.name}': source and destination are the same buffer (resident tensor '${o.target.label}') \u2014 the graph output is an alias of that resident input (reshape / identity expand), so the copy would be a self-copy (a configuration that computes nothing)`);return{source:r,target:s,size:o.size}})}#A(t,n){let o=Ad(this.#e.graph,t,n),{maxStorageBufferBindingSize:r,maxComputeWorkgroupsPerDimension:s}=this.#e.gpu.limits,a=Yd(o.nodes,mp({rules:this.#e.fusionRules,knobs:this.#e,useCounts:this.#e.useCounts,outputNames:this.#e.outputNames,limits:{maxStorageBufferBindingSize:r,maxComputeWorkgroupsPerDimension:s},attentionDevice:this.#e.attentionDevice,linearGemv:this.#e.geometryProfile.linearGemv,residentWeights:this.#e.residentWeights,sharedOrPooledWeights:hp(this.#e.residency,this.#e.expertPool?.layers)}));return{shapes:o.shapes,fusions:a.counts,steps:a.steps}}#L(t,n,o){let r=this.#e.graph,s=Oc(r),a=r.symbols.filter(u=>!s.has(u)).map(u=>t[u]).join(","),i=n.size===0?"":`|${r.inputs.map(u=>{let l=n.get(u.name);return l===void 0?"t":`r${l[B].id}`}).join(",")}`;if(o===void 0)return`${a}${i}`;let c=Object.keys(r.states).map(u=>(o.get(u)??[]).join("x")).join(";");return`${a}${i}#${c}`}#j(t){let n=this.#e.prepared.get(t);if(n!==void 0)return this.#e.prepared.delete(t),this.#e.prepared.set(t,n),n}#C(t,n){if(this.#e.prepared.set(t,n),this.#e.prepared.size>sM){let o=this.#e.prepared.keys().next().value;o!==void 0&&(this.#e.prepared.delete(o),this.#B(o))}}async#W(t,n,o,r,s){let a;try{a=await this.#c.buildRecipes(n.steps,o,s)}finally{r.params.push(...this.#c.addedParams)}let i={shapes:n.shapes,recipes:a.recipes,fusions:n.fusions,generation:a.generation};return this.#C(t,i),r.prepared.push({key:t,plan:i}),i}#G(t){for(let{key:n,build:o}of t.backings)this.#r.get(n)?.build===o&&this.#B(n)}#z(t){this.#c.forgetParams(t.params);for(let{key:n,plan:o}of t.prepared)this.#e.prepared.get(n)===o&&(this.#e.prepared.delete(n),this.#B(n))}#ee(t,n){n==="gpu"&&(this.#G(t),this.#z(t),this.#d.length!==0&&this.#_(()=>(this.#I(),Promise.resolve())))}#q(t,n,o,r){let s=this.#r.get(t);if(s!==void 0)return this.#r.delete(t),this.#r.set(t,s),{backing:s,built:!1};let a=this.#e.graph,i=this.#e.gpu.device,c=Pg(n,this.#e.transientLimits),u=new Map(a.inputs.filter(h=>!r.has(h.name)).map(h=>[h.name,Math.max(4,j(yu(o,h.name))*4)])),l=[...u.values()].reduce((h,m)=>h+m,0);this.#ne(c.totalBytes+l);let d=[],p=[],f=[];try{for(let k of c.regions)d.push(i.createBuffer({size:k,usage:$r}));let h=new Map(a.inputs.map(k=>{let _=r.get(k.name);if(_!==void 0)return[k.name,_[B].buffer];let x=u.get(k.name);if(x===void 0)throw new b(`No size in the table for input '${k.name}' (broken bookkeeping)`);let A=i.createBuffer({size:x,usage:Wp});return p.push(A),[k.name,A]})),m=Cy(n,{device:i,plan:c,regions:d,inputs:h}),w=new Map;for(let k of a.outputs){let _=m.values.get(k);_!==void 0&&w.set(k,_)}let g=[...r.values()];for(let k of g)k[B].retainBaked(),f.push(k);let $=this.#a+1,v={key:t,build:$,bytes:c.totalBytes,inputBytes:l,inputs:h,residents:g,groups:m.groups,plan:c,regions:d,outputs:w,owned:new Set([...d,...p])};return this.#r.set(t,v),this.#a=$,{backing:v,built:!0}}catch(h){for(let m of d)this.#d.push(m);for(let m of p)this.#d.push(m);for(let m of f)m[B].releaseBaked();throw h}}#U(t,n,o){let r=t.context[B],s=r.bakedGroups(n.build);if(s!==void 0)return s;let a=jy(o,{device:this.#e.gpu.device,plan:n.plan,regions:n.regions,inputs:n.inputs,generation:t.encoding});return r.setBakedGroups(n.build,a),this.#l+=1,a}#B(t){let n=this.#r.get(t);if(n!==void 0){this.#r.delete(t);for(let o of n.owned)this.#d.push(o);for(let o of n.residents)o[B].releaseBaked();for(let o of this.#u)o[B].dropBakedGroups(n.build)}}#te(){for(let t of[...this.#r.keys()])this.#B(t)}#ne(t){let n=this.#e.planBackingBudgetBytes,o=[...this.#r.values()].reduce((r,s)=>r+s.bytes+s.inputBytes,0);for(let[r,s]of[...this.#r]){if(o+t<=n)break;this.#B(r),o-=s.bytes+s.inputBytes}}#I(){for(let t of this.#d)t.destroy();this.#d.length=0}#D(t){let n=this.#e.dtypes.get(t);if(n===void 0)throw new b(`Value '${t}' has no declared dtype`);return n}#F(t,n,o){if(n instanceof No){this.#V(t,n,o);return}return this.#K(t,n,o)}#K(t,n,o){if(n===void 0)throw new b(`Input '${t}' was not passed`);let r=this.#D(t),s=JI[r];if(n.dtype!==r||!(n.data instanceof s))throw new b(`Input '${t}': declared dtype '${r}' (${s.name}), but got '${n.dtype}' / ${n.data.constructor.name}`);let a=yu(o,t),i=j(a);if(n.data.length!==i)throw new b(`Input '${t}': element count ${n.data.length} does not match shape [${a.join(",")}] (${i})`);return n.data}#V(t,n,o){gw(n,this.#e.gpu,`Input '${t}'`);let r=yu(o,t),s=Math.max(4,j(r)*4);if(n.byteLength!==s)throw new b(`Input '${t}': resident tensor '${n.label}' has ${n.byteLength} bytes, but shape [${r.join(",")}] needs ${s} bytes`)}#oe(t,n,o,r,s){if(n instanceof No)return this.#V(t,n,o),n[B].retainBound(),s.push(n),n[B].buffer;let a=this.#K(t,n,o),i=r.allocHostWritten(Math.max(4,a.length*4),Wp);return a.length>0&&this.#e.gpu.device.queue.writeBuffer(i,0,a),i}#H(t,n,o){let r=t.inputs.get(n);if(r===void 0)throw new b(`Input '${n}' has no resident buffer`);o.length>0&&this.#e.gpu.device.queue.writeBuffer(r,0,o)}#X(t,n){let o=t?.outputs??n;if(o===void 0)throw new b("The run's bindings have not been built");return o}#Y(t,n,o){let r=this.#e.weightBuffers.get(o),s=t.get(o)??(r===void 0?void 0:{buffer:r,readable:!0});if(s===void 0)throw new b(`Graph output '${o}' has no buffer`);if(!s.readable)throw new b(`Graph output '${o}' is not pinned and cannot be read back`);let a=yu(n,o),i=j(a);return{shape:a,count:i,buffer:s.buffer,offset:s.offset??0,size:M4(i)}}#re(t,n,o){return this.#e.graph.outputs.map(r=>{let{shape:s,count:a,buffer:i,offset:c,size:u}=this.#Y(t.outputs,n,r);for(let[l,d]of o)if(d[B].buffer===i)throw new b(`enqueueRead: output '${r}' is an alias of the resident input '${l}' (reshape / identity expand) \u2014 the readback runs at settlement, so writes before settlement would leak into the readback`);return{name:r,shape:s,count:a,source:{buffer:i,offset:c,size:u}}})}#se(t,n){let o=Object.create(null);return t.forEach((r,s)=>{o[r.name]=P4(this.#D(r.name),r.shape,n[s],r.count)}),o}#Q(t,n,o,r){let s=[];for(let a of this.#e.graph.outputs){let{shape:i,count:c,buffer:u,offset:l,size:d}=this.#Y(t,n,a),p=o.allocHostRead(d);s.push({name:a,shape:i,count:c,staging:p}),r(u,l,d,p)}return s}async#Z(t){await this.#e.gpu[B].raceDeviceLost(Promise.all(t.map(n=>n.staging.mapAsync(Rt.READ))),"readback")}#J(t){let n=Object.create(null);for(let o of t){let r=o.staging.getMappedRange().slice(0);o.staging.unmap(),n[o.name]=P4(this.#D(o.name),o.shape,r,o.count)}return n}async#ae(t){return await this.#Z(t),this.#e.scheduler.closeMeasurementWindowAfterFence(),this.#J(t)}async#ie(t,n,o){let r=this.#e.gpu.device;Ze(r);let s=!1;try{let a=r.createCommandEncoder(),i=this.#Q(t,n,o,(l,d,p,f)=>a.copyBufferToBuffer(l,d,f,0,p));r.queue.submit([a.finish()]);let c=Je(r,"output readback");s=!0;let u=await c;if(u!==void 0)throw u;return await this.#Z(i),this.#J(i)}finally{s||await et(r)}}},$w=class e{#e;#t;#n;constructor(t,n){rd(n,wc),yd(n),this.#e=t,this.#t=n,this.#n=Vg(n)}static fromContainer(t,n){let o=t.graphs[n];if(o===void 0)throw new b(`The container has no graph '${n}' (it has ${Object.keys(t.graphs).join(" / ")})`);return new e({opened:t,graphName:n},X$(o,n))}get graph(){return this.#t}estimate(t={}){return Yg(this.#t,this.#n,t)}async createContainerSession(t,n={}){let o=this.#e;return await ww.build(t,this.#t,this.#n,cM(o.opened,o.graphName),n,{supplies:o.opened.graphs[o.graphName].supplies,ranges:o.opened.ranges})}},aM=2,iM=(e,t)=>{let n=new Map,o=0,r=0,s=!1,a=i=>{for(;!s&&o<=i&&o<t.length;){let c;try{c=e(t[o])}catch(u){c=Promise.reject(u)}c.catch(()=>{}),n.set(o,c),o+=1}};return{take:i=>{if(s)throw new b(`block '${i}' was taken after the supply was closed`);if(t[r]!==i)throw new b(`supply order broken: read ${r} is block '${t[r]}', but '${i}' was taken`);let c=r;r+=1,a(c+aM);let u=n.get(c);if(n.delete(c),u===void 0)throw new b(`block '${i}' was never read`);return u},close:async()=>{s=!0;let i=[...n.values()];n.clear(),await Promise.allSettled(i)}}},cM=async function*(e,t){let n=e.graphs[t];if(n===void 0)throw new b(`The container has no graph '${t}'`);let o=new Map;for(let[c,u]of n.supplies)u.blocks.forEach((l,d)=>{let p=o.get(l.part)??[];p.push({name:c,supply:u,index:d}),o.set(l.part,p)});let r=[...o.keys()].sort((c,u)=>c-u),s=[];for(let c of r)for(let{supply:u,index:l}of o.get(c)??[])s.push(u.blocks[l].id),l===0&&u.scale!==void 0&&s.push(u.scale.id);let a=iM(c=>e.readBlock(c),s),i=async function*(c){for(let{name:u,supply:l,index:d}of o.get(c)??[]){let p=l.blocks[d],f=`graph '${t}' initializer '${u}'`,h=(await a.take(p.id)).subarray(0,p.payloadBytes);l.encoding.codec==="ternary"&&Y$(h,f);let m;if(d===0&&l.scale!==void 0){let g=n.declaration.values[u].shape.map(Number);m={bytes:(await a.take(l.scale.id)).subarray(0,l.scale.payloadBytes),shape:fr(g,l.encoding.rowAxis??0,l.encoding.groupSize??1)}}let w=l.blocks.length===1?void 0:{rowOffset:p.rows[0],rows:p.rows[1]-p.rows[0],first:d===0,last:d===l.blocks.length-1};yield{name:u,payload:h,...m===void 0?{}:{scale:m},...w===void 0?{}:{piece:w}}}};try{for(let c of r)yield{origin:`part ${c}`,items:i(c)}}finally{await a.close()}},Su=(e,t)=>$w.fromContainer(e,t);var zp={models:[],quants:[],dtypes:{}},wt=class extends Error{available;constructor(t,n={}){super(t,{cause:n.cause}),this.name="HubError",this.available=n.available??zp}},Qt=class extends wt{constructor(t,n={}){super(t,n),this.name="ManifestFormatError"}},fn=class extends wt{constructor(t,n={}){super(t,n),this.name="ManifestReferenceError"}},Au=class extends wt{path;constructor(t,n){super(t,n),this.name="ManifestPathError",this.path=n.path}},Eu=class extends wt{repo;revisionSha;path;expected;actual;source;constructor(t,n){super(t,n),this.name="IntegrityError",n.repo!==void 0&&(this.repo=n.repo),n.revisionSha!==void 0&&(this.revisionSha=n.revisionSha),this.path=n.path,this.expected=n.expected,this.actual=n.actual,this.source=n.source}},Ys=class extends wt{repo;revisionSha;path;constructor(t,n){super(t,n),this.name="HubFetchError",n.repo!==void 0&&(this.repo=n.repo),n.revisionSha!==void 0&&(this.revisionSha=n.revisionSha),n.path!==void 0&&(this.path=n.path)}};var In="karume.json",ti=1024*1024,Z4=32,J4=32,uM=32,eS=32,W4=256*1024,z4=64,q4=16*2**30,U4=1024,F4=1024*2**20,K4=32*2**20,V4=24,H4="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",ei=6,lM=64,dM=200,tS=/^[0-9a-f]{64}$/,pM=/^[A-Za-z0-9._-]+$/,fM=/^karume\/([1-9][0-9]*)$/,hM=/^([A-Za-z0-9_-]+)\/([1-9][0-9]*)$/,mM=/^[0-9a-f]{40}$/,gM=/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/,wM=["__proto__","constructor","prototype"],$M=["format","generator","defaultModel","models","nameMap"],bM=["path","size","sha256"],kM=["pipeline","weights","assets","quants","defaultQuant","pipelineConfig"],vM=["container"],_M=["descriptor","parts"],yM=["graph","model"],xM=["length","sha256"],SM=["path","size","sha256","repo","revision"],AM=["weights","session","gpuFeatures","label","description","requiredLimits"],EM=["shaderF16"],TM=["f32","a8","f16"],RM=["f32","a8"],OM=["f32","f16","a8"],PM=["f32","f16","none"],NM=["exact","reorder"],IM={linear:!0,attention:!0,rms_norm:!0},MM={numerics:!0,linearCompute:!0,convCompute:!0,attentionCompute:!0,attentionScoreStorage:!0,packedStaticQuantize:!0,integerGemv:!0},BM=["maxBufferSize","maxStorageBufferBindingSize","maxUniformBufferBindingSize","maxStorageBuffersPerShaderStage","maxUniformBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxComputeInvocationsPerWorkgroup","maxComputeWorkgroupSizeX","maxComputeWorkgroupSizeY","maxComputeWorkgroupSizeZ","maxComputeWorkgroupsPerDimension"],es=e=>e.repo===void 0||e.revision===void 0?void 0:{repo:e.repo,revision:e.revision},$t=e=>{let t=es(e);return t===void 0?e.path:`${t.repo}@${t.revision}/${e.path}`},Re=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),nS=({available:e,truncated:t})=>{let n=t?" (available labels <available>: tables above their size limit were cut off at the limit count)":"";return{format:(o,r)=>new Qt(o+n,{available:e,cause:r}),reference:o=>new fn(o+n,{available:e}),path:(o,r)=>new Au(o+n,{available:e,path:r})}},kw=(e,t,n)=>{if(n>z4)throw new Qt(`${t}: nesting exceeds the limit of ${z4} levels`);if(Array.isArray(e)){e.forEach((o,r)=>kw(o,`${t}[${r}]`,n+1));return}if(Re(e))for(let o of Object.keys(e)){if(wM.includes(o))throw new Qt(`${t}: forbidden key '${o}' found`);kw(e[o],`${t}.${o}`,n+1)}},oS=(e,t)=>{let n=e.models;if(!Re(n))return{available:zp,truncated:!1};let o=bw(n,Z4),r=t===void 0?void 0:n[t];if(!Re(r))return{available:{models:o.keys,quants:[],dtypes:{}},truncated:o.truncated};let s=r.quants,a=bw(Re(s)?s:{},eS),i=r.weights,c=Re(i)?i:{},u=bw(c,J4),l=Object.fromEntries(u.keys.flatMap(d=>{let p=c[d];return Re(p)?[[d,Object.keys(p)]]:[]}));return{available:{models:o.keys,quants:a.keys,dtypes:l},truncated:o.truncated||a.truncated||u.truncated}},bw=(e,t)=>{let n=Object.keys(e);return{keys:n.slice(0,t),truncated:n.length>t}},Zt=(e,t,n,o)=>{for(let r of Object.keys(t))if(!n.includes(r))throw e.reference(`${o}: unknown key '${r}' (allowed: ${n.join(" / ")})`)},CM=(e,t,n)=>{for(let o of t.split("/")){if(o==="")throw e.path(`${n}: path '${t}' has an empty segment (leading / trailing / consecutive slash)`,t);if(o.startsWith("."))throw e.path(`${n}: path '${t}' has a segment with a leading dot '${o}'`,t);if(!pM.test(o))throw e.path(`${n}: path '${t}' segment '${o}' does not match the allowed characters [A-Za-z0-9._-]`,t)}},vw=e=>{let t=e.split("/");return t.length===2&&t.every(n=>gM.test(n))},LM=(e,t,n)=>{if(!vw(t))throw e.format(`${n}.repo: not the 2 segments of 'owner/name' / does not match the allowed characters [A-Za-z0-9._-] (no leading dot): '${t}'`)},jM=(e,t,n,o)=>{let r=Object.hasOwn(t,"repo"),s=Object.hasOwn(t,"revision");if(!r&&!s)return;if(r!==s)throw e.format(`${n}: a cross-repo reference writes both 'repo' and 'revision' together (expected both / actual ${r?"only 'repo'":"only 'revision'"})`);let a=t.repo,i=t.revision;if(typeof a!="string")throw e.format(`${n}.repo: not a string`);if(typeof i!="string")throw e.format(`${n}.revision: not a string`);if(LM(e,a,n),!mM.test(i))throw e.format(`${n}.revision: must be a 40-digit lowercase hex commit SHA (no branches, tags or short forms): '${i}'`);if(a===o)throw e.format(`${n}.repo: the cross-repo reference points at '${a}', the repo the manifest was loaded from (files of the own repo are referenced without 'repo' / 'revision')`);return{repo:a,revision:i}},_w=(e,t,n,o,{allowEmpty:r=!1}={})=>{if(!Re(t))throw e.format(`${n}: file reference is not an object`);Zt(e,t,SM,n);let s=t.path,a=t.size,i=t.sha256;if(typeof s!="string")throw e.format(`${n}: 'path' missing / not a string`);if(typeof a!="number")throw e.format(`${n}: 'size' missing / not a number`);if(typeof i!="string")throw e.format(`${n}: 'sha256' missing / not a string`);if(!tS.test(i))throw e.format(`${n}: 'sha256' must be 64 lowercase hex digits: '${i}'`);let c=r?0:1;if(!Number.isSafeInteger(a)||a<c||a>q4)throw e.format(`${n}: 'size' must be a safe integer with ${c} <= size <= ${q4}: ${a}`);if(a===0&&i!==H4)throw e.format(`${n}: the 'sha256' of a reference with 'size' 0 must be the empty-string value ${H4}: '${i}'`);CM(e,s,n);let u=jM(e,t,n,o.ownRepo),l={path:s,size:a,sha256:i,...u},d=$t(l),p=o.seen.get(d);if(p!==void 0){if(p.size!==a||p.sha256!==i)throw e.reference(`${n}: the {size, sha256} of duplicate reference '${d}' disagree ({${p.size}, ${p.sha256}} and {${a}, ${i}})`);return p}return o.seen.set(d,l),l},X4=(e,t,n)=>{if(!Re(t))throw e.format(`${n}: missing / not an object`);Zt(e,t,xM,n);let o=t.length,r=t.sha256;if(typeof o!="number")throw e.format(`${n}: 'length' missing / not a number`);if(!Number.isSafeInteger(o)||o<=0||o>K4)throw e.format(`${n}: 'length' must be a safe integer with 0 < length <= ${K4}: ${o}`);if(typeof r!="string")throw e.format(`${n}: 'sha256' missing / not a string`);if(!tS.test(r))throw e.format(`${n}: 'sha256' must be 64 lowercase hex digits: '${r}'`);return{length:o,sha256:r}},GM=(e,t,n,o)=>{if(!Array.isArray(t))throw e.format(`${n}: missing / not an array`);if(t.length<2)throw e.format(`${n}: ${t.length} entries (at least 2 are required: part 0 <descriptor> + part 1 <const> \u2014 container-v1 \xA78)`);if(t.length>U4)throw e.format(`${n}: ${t.length} entries exceed the limit of ${U4}`);return t.map((r,s)=>{let a=_w(e,r,`${n}[${s}]`,o,{allowEmpty:s>0});if(a.size>F4)throw e.format(`${n}[${s}]: part '${a.path}' is ${a.size} bytes and exceeds the limit of ${F4} (the part length ceiling \u2014 container-v1 \xA710)`);return a})},DM=(e,t,n,o)=>{if(!Re(t))throw e.format(`${n}: missing / not an object`);Zt(e,t,_M,n);let r=t.descriptor;if(!Re(r))throw e.format(`${n}.descriptor: missing / not an object`);Zt(e,r,yM,`${n}.descriptor`);let s=X4(e,r.graph,`${n}.descriptor.graph`),a=X4(e,r.model,`${n}.descriptor.model`),i=GM(e,t.parts,`${n}.parts`,o),c=V4+s.length+a.length;if(i[0].size!==c)throw e.format(`${n}.parts[0]: the size ${i[0].size} of part 0 differs from header ${V4} + graph descriptor ${s.length} + model descriptor ${a.length} = ${c} (container-v1 \xA78)`);let u=es(i[0]);for(let[l,d]of i.entries()){let p=es(d);if(!(u===void 0?p===void 0:p!==void 0&&p.repo===u.repo&&p.revision===u.revision))throw e.format(`${n}.parts[${l}]: cross-repo references are per container (part 0 is ${u===void 0?"own repo":`${u.repo}@${u.revision}`} / this part is ${p===void 0?"own repo":`${p.repo}@${p.revision}`})`)}return{descriptor:{graph:s,model:a},parts:i}},WM=(e,t,n,o)=>{if(!Re(t))throw e.format(`${n}: dtype entry is not an object`);return Zt(e,t,vM,n),{container:DM(e,t.container,`${n}.container`,o)}},zM=(e,t,n,o)=>{if(!Re(t))throw e.format(`${n}: weights entry is not an object`);let r=Object.keys(t);if(r.length===0)throw e.format(`${n}: empty (at least one dtype label is required \u2014 dtype keys are mandatory)`);return Object.fromEntries(r.map(s=>[s,WM(e,t[s],`${n}.${s}`,o)]))},Tu=(e,t,n,o,r)=>{if(!Object.hasOwn(t,n))return;let s=t[n];if(typeof s!="string")throw e.format(`${r}.${n}: not a string`);let a=o.find(i=>i===s);if(a===void 0)throw e.reference(`${r}.${n}: unknown value '${s}' (allowed: ${o.join(" / ")})`);return a},Y4=(e,t,n,o)=>{if(!Object.hasOwn(t,n))return;let r=t[n];if(typeof r!="boolean")throw e.format(`${o}.${n}: not a boolean`);return r},qp=(e,t,n,o)=>Tu(e,t,n,NM,o),qM=(e,t,n)=>{if(t===void 0)return;let o=`${n}.numerics`;if(!Re(t))throw e.format(`${o}: not an object`);Zt(e,t,["level","ops"],o);let r=qp(e,t,"level",o),s=t.ops;if(s===void 0)return r===void 0?{}:{level:r};if(!Re(s))throw e.format(`${o}.ops: not an object`);Zt(e,s,Object.keys(IM),`${o}.ops`);let a=qp(e,s,"linear",`${o}.ops`),i=qp(e,s,"attention",`${o}.ops`),c=qp(e,s,"rms_norm",`${o}.ops`);return{...r===void 0?{}:{level:r},ops:{...a===void 0?{}:{linear:a},...i===void 0?{}:{attention:i},...c===void 0?{}:{rms_norm:c}}}},UM=(e,t,n)=>{if(t===void 0)return{};if(!Re(t))throw e.format(`${n}.session: not an object`);Zt(e,t,Object.keys(MM),`${n}.session`);let o=`${n}.session`,r=Tu(e,t,"linearCompute",TM,o),s=Tu(e,t,"convCompute",RM,o),a=Tu(e,t,"attentionCompute",OM,o),i=Tu(e,t,"attentionScoreStorage",PM,o),c=qM(e,t.numerics,o),u=Y4(e,t,"packedStaticQuantize",o),l=Y4(e,t,"integerGemv",o);return{...c===void 0?{}:{numerics:c},...r===void 0?{}:{linearCompute:r},...s===void 0?{}:{convCompute:s},...a===void 0?{}:{attentionCompute:a},...i===void 0?{}:{attentionScoreStorage:i},...u===void 0?{}:{packedStaticQuantize:u},...l===void 0?{}:{integerGemv:l}}},FM=(e,t,n)=>{if(t===void 0)return;if(!Re(t))throw e.format(`${n}.gpuFeatures: not an object`);if(Zt(e,t,EM,`${n}.gpuFeatures`),!Object.hasOwn(t,"shaderF16"))return{};let o=t.shaderF16;if(typeof o!="boolean")throw e.format(`${n}.gpuFeatures.shaderF16: not a boolean`);return{shaderF16:o}},KM=(e,t,n,o)=>{if(!Re(t))throw e.format(`${n}.weights: missing / not an object`);let r={};for(let s of Object.keys(t)){if(!Object.hasOwn(o,s))throw e.reference(`${n}.weights: unknown weights '${s}' (available: ${Object.keys(o).join(" / ")})`);let a=t[s];if(typeof a!="string")throw e.format(`${n}.weights.${s}: dtype label is not a string`);let i=o[s];if(!Object.hasOwn(i,a))throw e.reference(`${n}.weights: '${s}' has no dtype '${a}' (available: ${Object.keys(i).join(" / ")})`);r={...r,[s]:a}}for(let s of Object.keys(o))if(!Object.hasOwn(r,s))throw e.reference(`${n}.weights: '${s}' has no dtype assigned (a complete mapping is required)`);return r},Q4=(e,t,n,o,r)=>{if(t===void 0)return;if(typeof t!="string")throw e.format(`${r}.${n}: expected string / actual ${typeof t}`);let s=Array.from(t).length;if(s>o)throw e.format(`${r}.${n}: expected at most ${o} characters / actual ${s} characters`);return t},VM=(e,t,n)=>{if(t===void 0)return;let o=`${n}.requiredLimits`;if(!Re(t))throw e.format(`${o}: not an object`);Zt(e,t,BM,o);let r={};for(let s of Object.keys(t)){let a=t[s];if(typeof a!="number"||!Number.isSafeInteger(a)||a<=0)throw e.format(`${o}.${s}: expected positive safe integer / actual ${JSON.stringify(a)??typeof a}`);r={...r,[s]:a}}return r},HM=(e,t,n,o)=>{if(!Re(t))throw e.format(`${n}: quant is not an object`);Zt(e,t,AM,n);let r=KM(e,t.weights,n,o),s=UM(e,t.session,n),a=FM(e,t.gpuFeatures,n),i=Q4(e,t.label,"label",lM,n),c=Q4(e,t.description,"description",dM,n),u=VM(e,t.requiredLimits,n);return{weights:r,session:s,...a===void 0?{}:{gpuFeatures:a},...i===void 0?{}:{label:i},...c===void 0?{}:{description:c},...u===void 0?{}:{requiredLimits:u}}},XM=(e,t,n)=>{if(typeof t!="string")throw e.format(`${n}.pipeline: missing / not a string`);let o=hM.exec(t);if(o===null)throw e.format(`${n}.pipeline: not of the form '<name>/<major>': '${t}'`);let r=Number(o[2]);if(!Number.isSafeInteger(r))throw e.format(`${n}.pipeline: major is outside the safe integer range (at most ${Number.MAX_SAFE_INTEGER}): '${t}'`);return{name:o[1],major:r}},YM=(e,t)=>{if(typeof t!="string")throw e.format("format: missing / not a string");let n=fM.exec(t);if(n===null)throw e.format(`format: not 'karume/<major>' (mixed-up file): '${t}'`);let o=Number(n[1]);if(o<ei){let r=o===ei-1?"the exporter's upgrade command (`karume upgrade <repository directory>`) writes in place of this one":"the exporter writes when it builds the distribution again";throw e.format(`format: unsupported major '${t}' \u2014 this version reads only karume/${ei} (there is no parser for older versions): the repository needs a karume/${ei} manifest, which ${r}, or use a version of @karume/hub that can read that manifest`)}if(o!==ei)throw e.format(`format: unsupported major '${t}' \u2014 this version reads only karume/${ei} (the manifest is newer): use a version of @karume/hub that can read that manifest`);return t},QM=(e,t,n)=>{if(t!==void 0)return Re(t)&&Zt(e,t,bM,"nameMap"),_w(e,t,"nameMap",n)},ZM=(e,t,n)=>{if(!Re(t))throw e.format(`${n}.pipelineConfig: missing / not an object (write {} explicitly even when empty)`);let o=new TextEncoder().encode(JSON.stringify(t)).length;if(o>W4)throw e.format(`${n}.pipelineConfig: ${o} bytes exceed the limit of ${W4}`);return t},Up=(e,t,n,o,r,s=!1)=>{if(!Re(t))throw e.format(`${n}: missing / not an object`);let a=Object.keys(t);if(a.length===0&&!s)throw e.format(`${n}: empty (at least one is required)`);if(a.length>o)throw e.format(`${n}: ${a.length} entries exceed the limit of ${o}`);let i={};for(let c of a)i={...i,[c]:r(c,t[c])};return i},JM=(e,t,n,o)=>{let r=oS(e,t),{available:s}=r,a=nS(r),i=`models.${t}`;if(!Re(n))throw a.format(`${i}: model entry is not an object`);Zt(a,n,kM,i);let c=XM(a,n.pipeline,i),u=Up(a,n.weights,`${i}.weights`,J4,(f,h)=>zM(a,h,`${i}.weights.${f}`,o)),l=Up(a,n.assets,`${i}.assets`,uM,(f,h)=>_w(a,h,`${i}.assets.${f}`,o),!0),d=Up(a,n.quants,`${i}.quants`,eS,(f,h)=>HM(a,h,`${i}.quants.${f}`,u)),p=n.defaultQuant;if(typeof p!="string")throw a.format(`${i}.defaultQuant: missing / not a string`);if(!Object.hasOwn(d,p))throw a.reference(`${i}.defaultQuant: '${p}' is not in quants (available: ${Object.keys(d).join(" / ")})`);return{pipeline:c,weights:u,assets:l,quants:d,defaultQuant:p,pipelineConfig:ZM(a,n.pipelineConfig,i),available:s}};var rS=(e,t)=>{let n=new TextEncoder().encode(e).length;if(n>ti)throw new Qt(`manifest: ${n} bytes exceed the limit of ${ti}`,{available:zp});let o;try{o=JSON.parse(e)}catch(f){throw new Qt("manifest: cannot be read as JSON",{cause:f})}if(!Re(o))throw new Qt("manifest: the top level is not an object");kw(o,"manifest",0);let r=oS(o),{available:s}=r,a=nS(r),i=YM(a,o.format);Zt(a,o,$M,"manifest");let c=o.generator;if(typeof c!="string"||c==="")throw a.format("generator: missing / not a non-empty string");let u={seen:new Map,ownRepo:t},l=Up(a,o.models,"models",Z4,(f,h)=>JM(o,f,h,u)),d=o.defaultModel;if(typeof d!="string")throw a.format("defaultModel: missing / not a string");if(!Object.hasOwn(l,d))throw a.reference(`defaultModel: '${d}' is not in models (available: ${Object.keys(l).join(" / ")})`);let p=QM(a,o.nameMap,u);return{format:i,generator:c,defaultModel:d,models:l,...p===void 0?{}:{nameMap:p},available:s}};var eB=(e,t)=>{let n=Object.keys(e.weights);if(t===void 0)return n;let o=new Set;for(let r of t){if(!Object.hasOwn(e.weights,r))throw new fn(`weights '${r}' is not in the manifest (available: ${n.join(" / ")})`,{available:e.available});if(o.has(r))throw new fn(`weights '${r}' was given twice (list the subset of weights to fetch without duplicates)`,{available:e.available});o.add(r)}return n.filter(r=>o.has(r))},tB=(e,t)=>{let n=t??e.defaultModel;if(!Object.hasOwn(e.models,n))throw new fn(`model '${n}' is not in the manifest (available: ${e.available.models.join(" / ")})`,{available:e.available});return{name:n,entry:e.models[n]}},ni=(e,t={})=>{let{name:n,entry:o}=tB(e,t.model),r=t.quant??o.defaultQuant;if(!Object.hasOwn(o.quants,r))throw new fn(`quant '${r}' is not in the manifest (available: ${o.available.quants.join(" / ")})`,{available:o.available});let s=o.quants[r].weights,a={};for(let i of eB(o,t.weights))a={...a,[i]:o.weights[i][s[i]].container};return{model:n,quant:r,containers:a,assets:{...o.assets}}};var Fp=e=>({...e.repo===void 0?{}:{repo:e.repo},...e.revisionSha===void 0?{}:{revisionSha:e.revisionSha}}),nB=(e,t)=>({label:`repo ${e} @ ${t}`,repo:e,revisionSha:t}),Ru=(e,t)=>{let n=e.manifest.available,o=r=>{let s=es(r);return s===void 0?t:nB(s.repo,s.revision)};return{session:t.label,available:n,originOf:o,sizeViolation:r=>(s,a)=>{let i=o(r);return new Eu(`${r.path}: byte count does not match the manifest's size (expected ${r.size} / actual ${s} \u2014 ${i.label})`,{...Fp(i),path:r.path,expected:String(r.size),actual:String(s),source:a,available:n})},fetchFailure:(r,s,a)=>{let i=o(r);return new Ys(`${r.path}: ${s} failed (${i.label})`,{...Fp(i),path:r.path,available:n,cause:a})}}},sS=(e,t)=>new Ys(`failed to resolve the revision (${e.label}). A mutable ref cannot start offline \u2014 passing a commit SHA as revision avoids the resolve request altogether`,{...Fp(e),cause:t}),aS=e=>t=>new Qt(`manifest: ${In} exceeds the limit of ${ti} bytes (${t} bytes \u2014 ${e.label})`),iS=(e,t)=>new Ys(`${In}: fetch failed (${e.label})`,{...Fp(e),path:In,cause:t});var cS=e=>{let t=0,n;return{admit:async o=>{for(;t>0&&t+o>e;)await new Promise(r=>{n=r});t+=o},release:o=>{t-=o;let r=n;n=void 0,r?.()}}};var oB=(e,t)=>{let n=e.get(t);if(n===void 0)throw new Error(`hub: the size of ${t} is not in the table of fetch targets (progress aggregation invariant violated)`);return n.size},yw=(e,t,n)=>{let o=0;for(let a of e.values())o+=a.size;let r=new Map,s=(a,i)=>{if(n===void 0)return;let c=$t(i),u=oB(e,c),l=a==="downloading"?r.get(c)??0:u,d=l;for(let[h,m]of r)h!==c&&(d+=m);let p=t(i),f={phase:a,path:i.path,...p.repo===void 0?{}:{repo:p.repo},...p.revisionSha===void 0?{}:{revision:p.revisionSha},loaded:d,total:o,fileLoaded:l,fileTotal:u};try{n(f)}catch(h){console.warn(`@karume/hub: the onProgress listener threw (${a} ${i.path} \u2014 dropping only this notification; the fetch continues)`,h)}};return{downloading:(a,i)=>{r.set($t(a),i),s("downloading",a)},complete:a=>{r.set($t(a),a.size),s("complete",a)}}};var uS=new WeakMap,Kp=class{repo;revisionSha;manifest;constructor(t,n,o){this.manifest=t,uS.set(this,n),o.repo!==void 0&&(this.repo=o.repo),o.revisionSha!==void 0&&(this.revisionSha=o.revisionSha)}},oi=(e,t)=>{let n=uS.get(e);if(n===void 0)throw new Error("hub: no source is bound to the LoadedManifest (a value rebuilt from what loadManifest returned cannot be passed)");return n.driver.pin(n.generation,t)};var Ou=(e,t,n,o)=>{if(!Number.isInteger(n)||!Number.isInteger(o)||n<0||o<0||n+o>t)throw new Error(`hub: ${e} range [${n}, ${n+o}) is invalid (declared size ${t} \u2014 only ranges of non-negative integers within size can be read)`)},lS=new WeakMap,Qs=class{constructor(t){lS.set(this,t)}},Vp=e=>{let t=lS.get(e);if(t===void 0)throw new Error("hub: no implementation is bound to the source handle (not a value created by a hub factory)");return t},Pu=e=>e instanceof Qs,ri=(e,t)=>{let n=es(t);return n===void 0?e:e.originFor(n.repo,n.revision)};var rB=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),sB=new Uint32Array([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]),Zs=64,$o=(e,t)=>e>>>t|e<<32-t,xw=(e,t,n,o)=>{for(let p=0;p<16;p++){let f=o+p*4;t[p]=n[f]<<24|n[f+1]<<16|n[f+2]<<8|n[f+3]}for(let p=16;p<64;p++){let f=t[p-15],h=t[p-2],m=$o(f,7)^$o(f,18)^f>>>3,w=$o(h,17)^$o(h,19)^h>>>10;t[p]=t[p-16]+m+t[p-7]+w>>>0}let r=e[0],s=e[1],a=e[2],i=e[3],c=e[4],u=e[5],l=e[6],d=e[7];for(let p=0;p<64;p++){let f=$o(c,6)^$o(c,11)^$o(c,25),h=c&u^~c&l,m=d+f+h+rB[p]+t[p]>>>0,w=$o(r,2)^$o(r,13)^$o(r,22),g=r&s^r&a^s&a,$=w+g>>>0;d=l,l=u,u=c,c=i+m>>>0,i=a,a=s,s=r,r=m+$>>>0}e[0]=e[0]+r>>>0,e[1]=e[1]+s>>>0,e[2]=e[2]+a>>>0,e[3]=e[3]+i>>>0,e[4]=e[4]+c>>>0,e[5]=e[5]+u>>>0,e[6]=e[6]+l>>>0,e[7]=e[7]+d>>>0},dS=()=>{let e=sB.slice(),t=new Uint32Array(64),n=new Uint8Array(Zs),o=0,r=0;return{update:i=>{r+=i.length;let c=0;if(o>0){let u=Math.min(Zs-o,i.length);if(n.set(i.subarray(0,u),o),o+=u,c=u,o<Zs)return;xw(e,t,n,0),o=0}for(;c+Zs<=i.length;)xw(e,t,i,c),c+=Zs;c<i.length&&(n.set(i.subarray(c),0),o=i.length-c)},hex:()=>{let i=new Uint8Array(o<Zs-8?64:128);i.set(n.subarray(0,o)),i[o]=128;let c=new DataView(i.buffer);c.setUint32(i.length-8,Math.floor(r/536870912)),c.setUint32(i.length-4,r*8>>>0);let u=e.slice();for(let d=0;d<i.length;d+=Zs)xw(u,t,i,d);let l="";for(let d of u)l+=d.toString(16).padStart(8,"0");return l}}};var aB=[429,503],iB=5,cB=1e3,uB=2**31-1,lB=e=>e==="GET"||e==="HEAD",dB=e=>{if(e===void 0)return;let t=e.trim();if(/^\d+$/.test(t))return Number(t)*1e3;if(!/^[A-Za-z]/.test(t))return;let n=Date.parse(t);if(!Number.isNaN(n))return Math.max(0,n-Date.now())},pB=(e,t)=>{let{statuses:n,maxRetries:o,baseDelayMs:r,maxDelayMs:s}=e;if(o!==void 0&&(!Number.isSafeInteger(o)||o<0))throw new Error(`fetch-cache: retry.maxRetries \u306F 0 \u4EE5\u4E0A\u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${o} (${t})`);for(let[a,i]of[["baseDelayMs",r],["maxDelayMs",s]])if(i!==void 0&&!(Number.isFinite(i)&&i>=0))throw new Error(`fetch-cache: retry.${a} \u306F 0 \u4EE5\u4E0A\u306E\u6709\u9650\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${i} (${t})`);for(let a of n??[])if(!Number.isSafeInteger(a)||a<400||a>599)throw new Error(`fetch-cache: retry.statuses \u306F 400\u301C599 \u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${a} (${t})`)},fB=(e,t)=>new Promise((n,o)=>{if(t===void 0){setTimeout(n,e);return}if(t.aborted){o(t.reason);return}let r,s=()=>{clearTimeout(r),o(t.reason)};r=setTimeout(()=>{t.removeEventListener("abort",s),n()},e),t.addEventListener("abort",s,{once:!0})}),hB=(e,t)=>{if(e!==void 0)try{e(t)}catch(n){console.warn(`fetch-cache: onRetry \u30EA\u30B9\u30CA\u30FC\u304C throw \u3057\u307E\u3057\u305F\uFF08\u901A\u77E5\u306E\u307F\u4E2D\u65AD\u30FB\u518D\u8A66\u884C\u306F\u7D9A\u884C\uFF09 (${t.url})`,n)}},Nu=e=>e===0?"":`\uFF08\u518D\u8A66\u884C ${e} \u56DE\u306E\u5F8C\uFF09`,Iu=async(e,t,n,o,r)=>{if(o!==void 0&&o!==!1&&pB(o,t),o===!1||!lB((n?.method??"GET").toUpperCase()))return{response:await e(t,n),retries:0};let s=o?.statuses??aB,a=o?.maxRetries??iB,i=o?.baseDelayMs??cB,c=o?.maxDelayMs,u=0;for(;;){let l=await e(t,n);if(!s.includes(l.status)||u>=a)return{response:l,retries:u};let d=l.headers.get("retry-after")??void 0,p=Math.min(dB(d)??i*2**u,c??1/0);if(p>uB)return{response:l,retries:u};u+=1,await l.body?.cancel().catch(()=>{}),hB(r,{url:t,status:l.status,attempt:u,delayMs:p,retryAfter:d}),await fB(p,n?.signal??void 0)}};var Js="fetch-cache",Ew="https://fetch-cache.invalid",si=`${Ew}/v1/`,gS=(e,t)=>{let n=typeof e;if(n!=="string"&&n!=="number"&&n!=="boolean")throw new Error(`fetch-cache: key \u306E\u8981\u7D20\u306F string | number | boolean \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\uFF08${n} \u306F\u4E0D\u53EF\uFF09: ${JSON.stringify(t)}`);if(n==="number"&&!Number.isFinite(e))throw new Error(`fetch-cache: key \u306E\u6570\u5024\u8981\u7D20\u306F\u6709\u9650\u5024\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\uFF08NaN / Infinity \u306F JSON \u76F4\u5217\u5316\u3067\u885D\u7A81\u3057\u307E\u3059\uFF09: ${JSON.stringify(t)}`)},Mu=e=>{if(e.length===0)throw new Error("fetch-cache: key \u306F 1 \u8981\u7D20\u4EE5\u4E0A\u306E\u914D\u5217\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044");for(let t of e)gS(t,e);return si+e.map(t=>encodeURIComponent(JSON.stringify(t))).join("/")},mB=e=>{if(!e.startsWith(si))return;let t=[];for(let n of e.slice(si.length).split("/")){let o;try{o=JSON.parse(decodeURIComponent(n))}catch{return}if(typeof o=="string"||typeof o=="boolean")t.push(o);else if(typeof o=="number"&&Number.isFinite(o))t.push(o);else return}return Mu(t)===e?t:void 0},Rw=e=>{let t;try{let n=globalThis.document?.baseURI??globalThis.location?.href;t=new URL(e,n)}catch(n){throw new Error(`fetch-cache: URL \u3092\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093 (${e})`,{cause:n})}if(t.origin===Ew)throw new Error(`fetch-cache: ${Ew} \u306F\u30AD\u30FC\u76F4\u5217\u5316\u306E\u4E88\u7D04 origin \u3067\u3059\uFF08URL \u306B\u306F\u4F7F\u3048\u307E\u305B\u3093\uFF09 (${t.href})`);return t.hash="",t.href};var Bu=()=>typeof caches<"u"?caches:void 0,gB=e=>{console.warn(`fetch-cache: \u30AD\u30E3\u30C3\u30B7\u30E5 ${e.op} \u306B\u5931\u6557\u3057\u305F\u305F\u3081 network \u3078\u7E2E\u9000\u3057\u307E\u3059 (${e.url})`,e.error)},wB=e=>{console.warn(`fetch-cache: \u30AD\u30E3\u30C3\u30B7\u30E5 ${e.op} \u306B\u5931\u6557\u3057\u305F\u305F\u3081\u30A8\u30F3\u30C8\u30EA\u7121\u3057\u3068\u3057\u3066\u6271\u3044\u307E\u3059 (${e.url})`,e.error)},wS=e=>{let t=e.headers.get("content-length");if(t===null)return;let n=Number(t);return Number.isFinite(n)&&n>=0?n:void 0},$B=e=>{if(!(!Number.isSafeInteger(e)||e<=0))try{return new Uint8Array(e)}catch{return}},sr=class extends Error{constructor(t,n,o){super(`fetch-cache: into \u306E\u5BB9\u91CF ${n} \u30D0\u30A4\u30C8\u306B\u53CE\u307E\u308A\u307E\u305B\u3093\uFF08${o}\uFF09 (${t})`),this.name="IntoCapacityError"}},Yp=(e,t,n,o)=>new Error(`fetch-cache: \u53D7\u4FE1\u304C\u7533\u544A ${t} \u30D0\u30A4\u30C8\u3092\u8D85\u3048\u305F\uFF08${n} \u30D0\u30A4\u30C8${o?"\u4EE5\u4E0A":""}\uFF09 (${e})`),pS=async(e,t,n,o,r,s="network",a)=>{let i=wS(e),c=(w,g)=>s==="cache"?`\u30AD\u30E3\u30C3\u30B7\u30E5\u30A8\u30F3\u30C8\u30EA ${w} \u30D0\u30A4\u30C8${g?"\u4EE5\u4E0A":""} \u2014 \u30A8\u30F3\u30C8\u30EA\u306F\u6B8B\u3063\u3066\u3044\u307E\u3059\uFF08evictUrl / evict \u3067\u6D88\u3059\u304B\u3001into \u7121\u3057\u3067\u8AAD\u307F\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\uFF09`:`\u53D7\u4FE1 ${w} \u30D0\u30A4\u30C8${g?"\u4EE5\u4E0A":""}`,u;if(r!==void 0)u=r;else if(o!==void 0){if(Number.isSafeInteger(o)&&o>0)try{u=new Uint8Array(o)}catch(w){throw await e.body?.cancel().catch(()=>{}),new Error(`fetch-cache: expectedBytes ${o} \u306E\u53D7\u4FE1\u30D0\u30C3\u30D5\u30A1\u3092\u78BA\u4FDD\u3067\u304D\u307E\u305B\u3093\uFF08\u5B9F\u884C\u74B0\u5883\u306E\u5358\u4E00 ArrayBuffer \u4E0A\u9650\u3092\u8D85\u3048\u3066\u3044\u308B\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF09 (${t})`,{cause:w})}}else i!==void 0&&(u=$B(i));let l=e.body;if(l===null){let w=new Uint8Array(await e.arrayBuffer());if(a!==void 0&&w.length>a)throw Yp(t,a,w.length,!1);if(n?.({loaded:w.length,total:i}),r===void 0)return w;if(w.length>r.length)throw new sr(t,r.length,c(w.length,!1));return r.set(w),r.subarray(0,w.length)}let d=[],p=0,f=l.getReader();for(;;){let{done:w,value:g}=await f.read();if(w)break;if(a!==void 0&&p+g.length>a)throw await f.cancel().catch(()=>{}),Yp(t,a,p+g.length,!0);if(u!==void 0)if(p+g.length>u.length){if(r!==void 0)throw await f.cancel().catch(()=>{}),new sr(t,r.length,c(p+g.length,!0));d.push(u.subarray(0,p)),u=void 0}else u.set(g,p);u===void 0&&d.push(g),p+=g.length,n?.({loaded:p,total:i})}if(r!==void 0)return r.subarray(0,p);if(u!==void 0)return p===u.length?u:u.slice(0,p);let h=new Uint8Array(p),m=0;for(let w of d)h.set(w,m),m+=w.length;return h},ai="x-fetch-cache-sha256",fS=(e,t)=>{let n=new ReadableStream({start(o){o.enqueue(e),o.close()}});return t===void 0?new Response(n):new Response(n,{headers:{[ai]:t}})},bB=e=>e.buffer instanceof ArrayBuffer,kB=async e=>{let t=await crypto.subtle.digest("SHA-256",bB(e)?e:new Uint8Array(e));return Array.from(new Uint8Array(t),n=>n.toString(16).padStart(2,"0")).join("")},Ow=/^[0-9a-f]{64}$/,Tw=async(e,t,n=!1)=>{if(t.sha256!==void 0&&!n){let o=await kB(e);if(o!==t.sha256)throw new Error(`fetch-cache: SHA-256 \u4E0D\u4E00\u81F4: ${o} != ${t.sha256}`)}return await t.validate?.(e),t.decode===void 0?e:await t.decode(e)},Sw=new Map,Aw=new Set,Hp=(e,t)=>n=>{try{e(n)}catch(o){console.warn(`fetch-cache: onProgress \u30EA\u30B9\u30CA\u30FC\u304C throw \u3057\u307E\u3057\u305F\uFF08\u901A\u77E5\u306E\u307F\u4E2D\u65AD\u30FB\u53D6\u5F97\u306F\u7D9A\u884C\uFF09 (${t})`,o)}},hS=async(e,t,n,o)=>{let r=n.fetch??globalThis.fetch,s=n.onCacheError??gB,a=n.cache??!0?n.caches??Bu():void 0,i;if(a!==void 0)try{i=await a.open(Js)}catch(p){s({op:"open",url:e,error:p})}if(i!==void 0){let p,f=null,h=!1;try{let m=await i.match(t);m!==void 0&&(f=m.headers.get(ai),n.sha256!==void 0&&f!==null&&f!==n.sha256?(h=!0,await m.body?.cancel().catch(()=>{})):p=n.into===void 0?new Uint8Array(await m.arrayBuffer()):await pS(m,e,void 0,void 0,n.into,"cache"))}catch(m){if(m instanceof sr)throw m;s({op:"match",url:e,error:m})}if(h)try{await i.delete(t)}catch(m){s({op:"delete",url:e,error:m})}else if(p!==void 0)try{let m=n.sha256!==void 0&&f===n.sha256&&n.recheck!==!0,w=await Tw(p,n,m);if(n.sha256!==void 0&&f===null)try{await i.put(t,fS(p,n.sha256))}catch(g){s({op:"put",url:e,error:g})}return{raw:p,decoded:w}}catch{try{await i.delete(t)}catch(m){s({op:"delete",url:e,error:m})}}}let{response:c,retries:u}=await Iu(r,e,n.init,n.retry,n.onRetry);if(!c.ok)throw await c.body?.cancel().catch(()=>{}),new Error(`fetch-cache: HTTP ${c.status} ${c.statusText} (${e})${Nu(u)}`);let l=await pS(c,e,o,n.expectedBytes,n.into,"network",n.maxBytes),d=await Tw(l,n);if(i!==void 0){let p=fS(l,n.sha256);try{await i.put(t,p)}catch(f){s({op:"put",url:e,error:f})}}return{raw:l,decoded:d}};var mS=async(e,t,n)=>{if(n.cache===!1){let{decoded:u}=await hS(e,t,n,n.onProgress===void 0?void 0:Hp(n.onProgress,e));return u}let o=Sw.get(t);if(o!==void 0){if(o.followers+=1,n.onProgress!==void 0){let l=Hp(n.onProgress,e);o.listeners.add(l),o.state.last!==void 0&&l(o.state.last)}let u=await o.promise;if(n.into!==void 0){if(u.length>n.into.length)throw new sr(e,n.into.length,`\u4FDD\u5B58\u5F62 ${u.length} \u30D0\u30A4\u30C8`);n.into.set(u),u=n.into.subarray(0,u.length)}return await Tw(u,n)}let r=new Set;n.onProgress!==void 0&&r.add(Hp(n.onProgress,e));let s={},a=u=>{s.last=u;for(let l of[...r])l(u)},i=Promise.withResolvers();i.promise.catch(()=>{});let c={promise:i.promise,listeners:r,state:s,followers:0};Sw.set(t,c);try{let{raw:u,decoded:l}=await hS(e,t,n,a);return i.resolve(n.into!==void 0&&c.followers>0?u.slice():u),l}catch(u){throw i.reject(u),u}finally{Sw.delete(t)}},$S=async(e,t,n={})=>{let o=Rw(e),r=(n.init?.method??"GET").toUpperCase();if((n.cache??!0)&&r!=="GET")throw new Error(`fetch-cache: GET \u4EE5\u5916\uFF08${r}\uFF09\u306F\u30AD\u30E3\u30C3\u30B7\u30E5\u3067\u304D\u307E\u305B\u3093\uFF08Cache API \u306E\u5236\u7D04\uFF09\u3002cache: false \u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044 (${o})`);let s=o;if(t!==void 0){if(n.cache===!1)throw new Error(`fetch-cache: cache: false \u3068 key \u306F\u4F75\u7528\u3067\u304D\u307E\u305B\u3093\uFF08\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u89E6\u3089\u306A\u3044\u547C\u3073\u51FA\u3057\u306B\u30AD\u30FC\u306F\u7121\u610F\u5473\u3067\u3059\uFF09 (${o})`);s=Mu(t)}if(n.sha256!==void 0){if(!Ow.test(n.sha256))throw new Error(`fetch-cache: sha256 \u306F 64 \u6841\u306E\u5C0F\u6587\u5B57 hex \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${n.sha256} (${o})`);if(typeof crypto>"u"||crypto.subtle===void 0)throw new Error(`fetch-cache: crypto.subtle \u304C\u5229\u7528\u3067\u304D\u306A\u3044\u305F\u3081 sha256 \u691C\u8A3C\u304C\u3067\u304D\u307E\u305B\u3093 (${o})`)}else if(n.recheck!==void 0)throw new Error(`fetch-cache: recheck \u306F sha256 \u3068\u30BB\u30C3\u30C8\u3067\u306E\u307F\u6307\u5B9A\u3067\u304D\u307E\u3059 (${o})`);if(n.into!==void 0&&n.expectedBytes!==void 0&&n.expectedBytes>n.into.length)throw new sr(o,n.into.length,`expectedBytes ${n.expectedBytes} \u30D0\u30A4\u30C8`);if(n.into===void 0)return await mS(o,s,n);let a=n.into.buffer;if(!(a instanceof ArrayBuffer))throw new Error(`fetch-cache: into \u306F ArrayBuffer \u80CC\u9762\u306E Uint8Array \u3092\u6E21\u3057\u3066\u304F\u3060\u3055\u3044\uFF08SharedArrayBuffer \u4E0D\u53EF\uFF09 (${o})`);if(Aw.has(a))throw new Error(`fetch-cache: into \u306E\u30D0\u30C3\u30D5\u30A1\u306F\u5225\u306E\u53D6\u5F97\u3067\u4F7F\u7528\u4E2D\u3067\u3059\u3002\u540C\u3058\u30D0\u30C3\u30D5\u30A1\u306F\u9010\u6B21\u306B\u6E21\u3057\u56DE\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u4E26\u884C\u306B\u6E21\u3059\u3068\u53D7\u4FE1\u304C\u4EA4\u4E92\u306B\u66F8\u304B\u308C\u3001\u8A18\u9332\u30CF\u30C3\u30B7\u30E5\u4ED8\u304D\u306E\u4E0D\u6B63\u30A8\u30F3\u30C8\u30EA\u304C\u6B8B\u308A\u3048\u307E\u3059\uFF09 (${o})`);Aw.add(a);try{return await mS(o,s,n)}finally{Aw.delete(a)}};var bS=async(e,t,n={})=>{let o=Rw(e),r=(n.init?.method??"GET").toUpperCase();if(r!=="GET")throw new Error(`fetch-cache: prefetchUrl \u306F GET \u5C02\u7528\u3067\u3059\uFF08${r} \u306F Cache API \u306B\u683C\u7D0D\u3067\u304D\u307E\u305B\u3093\uFF09 (${o})`);let s=t===void 0?o:Mu(t),a=n.sha256;if(a!==void 0&&!Ow.test(a))throw new Error(`fetch-cache: sha256 \u306F 64 \u6841\u306E\u5C0F\u6587\u5B57 hex \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${a} (${o})`);let i=n.caches??Bu();if(i===void 0)throw new Error(`fetch-cache: \u3053\u306E\u30E9\u30F3\u30BF\u30A4\u30E0\u306B\u306F caches \u304C\u7121\u3044\u305F\u3081 prefetch \u3067\u304D\u307E\u305B\u3093\uFF08fetchBytes \u3092\u4F7F\u3063\u3066\u304F\u3060\u3055\u3044\uFF09 (${o})`);let c=await i.open(Js),u=await c.match(s);if(u!==void 0&&(await u.body?.cancel().catch(()=>{}),a===void 0||u.headers.get(ai)===a))return!1;let l=n.fetch??globalThis.fetch,{response:d,retries:p}=await Iu(l,o,n.init,n.retry,n.onRetry);if(!d.ok)throw await d.body?.cancel().catch(()=>{}),new Error(`fetch-cache: HTTP ${d.status} ${d.statusText} (${o})${Nu(p)}`);let f=wS(d),h=n.onProgress===void 0?void 0:Hp(n.onProgress,o),m=n.maxBytes,w=a===void 0?void 0:dS(),g=x=>new Error(`fetch-cache: prefetch \u306E SHA-256 \u4E0D\u4E00\u81F4: ${x} != ${a} (${o})`),$,v=a===void 0?void 0:{headers:{[ai]:a}},k=d.body,_;if(k===null){let x=new Uint8Array(await d.arrayBuffer());if(m!==void 0&&x.length>m)throw Yp(o,m,x.length,!1);if(h?.({loaded:x.length,total:f}),w!==void 0){w.update(x);let A=w.hex();if(A!==a)throw g(A)}_=new Response(x,v)}else{let x=0,A=k.pipeThrough(new TransformStream({transform(S,T){if(x+=S.byteLength,m!==void 0&&x>m){$={error:Yp(o,m,x,!0),label:"\u53D7\u4FE1\u30D0\u30A4\u30C8\u4E0A\u9650\u306E\u8D85\u904E"},T.error($.error);return}let N=w===void 0?S:S.slice();w?.update(N),h?.({loaded:x,total:f}),T.enqueue(N)},flush(S){if(w===void 0)return;let T=w.hex();T!==a&&($={error:g(T),label:" SHA-256 \u4E0D\u4E00\u81F4"},S.error($.error))}}));_=new Response(A,v)}try{await c.put(s,_)}catch(x){throw $!==void 0?$.error:new Error(`fetch-cache: prefetch \u306E\u30AD\u30E3\u30C3\u30B7\u30E5\u66F8\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF08\u30D0\u30A4\u30C8\u5217\u306F\u624B\u5143\u306B\u6B8B\u3089\u306A\u3044\u305F\u3081 fetchBytes \u3078\u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u3057\u3066\u304F\u3060\u3055\u3044\uFF09 (${o})`,{cause:x})}if($!==void 0){try{await c.delete(s)}catch(x){throw new AggregateError([$.error,x],`fetch-cache: prefetch \u306E${$.label}\u306B\u52A0\u3048\u3001\u4E0D\u6B63\u30A8\u30F3\u30C8\u30EA\u306E\u524A\u9664\u306B\u3082\u5931\u6557\u3057\u307E\u3057\u305F\uFF08\u30A8\u30F3\u30C8\u30EA\u304C\u6B8B\u3063\u3066\u3044\u308C\u3070\u8A18\u9332\u304C\u4FE1\u983C\u3055\u308C\u7D9A\u3051\u307E\u3059 \u2014 evict \u3057\u3066\u304F\u3060\u3055\u3044\uFF09 (${o})`)}throw $.error}return!0},vB=()=>globalThis.Deno===void 0?"blob":"stream",kS=(e,t,n)=>{if(!Number.isSafeInteger(e)||e<0||!Number.isSafeInteger(t)||t<0)throw new Error(`fetch-cache: \u533A\u9593\u306F 0 \u4EE5\u4E0A\u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: offset ${e} / length ${t} (${n})`)},Xp=(e,t,n,o,r)=>new Error(`fetch-cache: \u533A\u9593 [${e}, ${e+t}) \u306F\u30A8\u30F3\u30C8\u30EA\u306E\u7BC4\u56F2\u5916\u3067\u3059\uFF08${n===void 0?`${t} \u30D0\u30A4\u30C8\u306E\u30D0\u30C3\u30D5\u30A1\u3092\u78BA\u4FDD\u3067\u304D\u307E\u305B\u3093`:`\u672C\u6587 ${n} \u30D0\u30A4\u30C8`}\uFF09 (${o})`,r===void 0?void 0:{cause:r}),_B=async(e,t,n,o,r)=>{if(kS(t,n,r),o?.throwIfAborted(),t+n>e.size)throw Xp(t,n,e.size,r);let s=new Uint8Array(await e.slice(t,t+n).arrayBuffer());if(s.length!==n)throw new Error(`fetch-cache: \u533A\u9593\u8AAD\u307F\u304C ${s.length} \u30D0\u30A4\u30C8\u3057\u304B\u8FD4\u3057\u307E\u305B\u3093\u3067\u3057\u305F\uFF08\u8981\u6C42 ${n} \u30D0\u30A4\u30C8\uFF09 (${r})`);return s},yB=async(e,t,n,o,r,s,a)=>{kS(o,r,a),s?.throwIfAborted();let i;try{i=new Uint8Array(r)}catch(f){throw Xp(o,r,void 0,a,f)}let c=await e.match(t);if(c===void 0)throw new Error(`fetch-cache: \u958B\u3044\u305F\u5F8C\u306B\u30A8\u30F3\u30C8\u30EA\u304C\u6D88\u3048\u307E\u3057\u305F\uFF08evict / clearCache / self-heal \u3068\u7AF6\u5408\u3057\u305F\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF09 (${a})`);if(n!==void 0&&c.headers.get(ai)!==n)throw await c.body?.cancel().catch(()=>{}),new Error(`fetch-cache: \u958B\u3044\u305F\u5F8C\u306B\u30A8\u30F3\u30C8\u30EA\u304C\u5DEE\u3057\u66FF\u308F\u308A\u307E\u3057\u305F\uFF08\u8A18\u9332\u30CF\u30C3\u30B7\u30E5\u304C\u958B\u3044\u305F\u6642\u70B9\u3068\u4E00\u81F4\u3057\u307E\u305B\u3093 \u2014 \u4E26\u884C\u3059\u308B fetchBytes / prefetchUrl \u3068\u7AF6\u5408\u3057\u305F\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\uFF09 (${a})`);let u=c.body;if(u===null){if(o+r>0)throw Xp(o,r,0,a);return new Uint8Array(0)}let l=u.getReader(),d=0,p=0;try{for(;d<o||p<r;){s?.throwIfAborted();let{done:f,value:h}=await l.read();if(f)throw Xp(o,r,d+p,a);let m=h;if(d<o){let g=Math.min(o-d,m.length);d+=g,m=m.subarray(g)}let w=Math.min(r-p,m.length);i.set(m.subarray(0,w),p),p+=w}}finally{await l.cancel().catch(()=>{})}return i};var vS=async(e,t,n={})=>{let o=Rw(e),r=t===void 0?o:Mu(t),s=n.onCacheError??wB;if(n.sha256!==void 0&&!Ow.test(n.sha256))throw new Error(`fetch-cache: sha256 \u306F 64 \u6841\u306E\u5C0F\u6587\u5B57 hex \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${n.sha256} (${o})`);if(n.strategy!==void 0&&n.strategy!=="blob"&&n.strategy!=="stream")throw new Error(`fetch-cache: strategy \u306F "blob" / "stream" \u306E\u3069\u3061\u3089\u304B\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${String(n.strategy)} (${o})`);let a=n.caches??Bu();if(a===void 0)return;let i;try{i=await a.open(Js)}catch(d){s({op:"open",url:o,error:d});return}let c;try{c=await i.match(r)}catch(d){s({op:"match",url:o,error:d});return}if(c===void 0)return;let u=c.headers.get(ai);if(n.sha256!==void 0&&u!==n.sha256){if(await c.body?.cancel().catch(()=>{}),u!==null)try{await i.delete(r)}catch(d){s({op:"delete",url:o,error:d})}return}let l=n.strategy??vB();if(l==="blob"){let d;try{d=await c.blob()}catch(p){s({op:"match",url:o,error:p});return}return{strategy:l,read:(p,f,h)=>_B(d,p,f,h?.signal,o)}}return await c.body?.cancel().catch(()=>{}),{strategy:l,read:(d,p,f)=>yB(i,r,n.sha256,d,p,f?.signal,o)}};var xB=e=>typeof e.keys=="function",_S=e=>{if(!xB(e))throw new Error("fetch-cache: \u3053\u306E\u30E9\u30F3\u30BF\u30A4\u30E0\u306E Cache API \u306F keys() \u3092\u5B9F\u88C5\u3057\u3066\u3044\u306A\u3044\u305F\u3081\u5217\u6319\u3067\u304D\u307E\u305B\u3093\uFF08Deno 2.8 \u4EE5\u524D\u306A\u3069\uFF09");return e},yS=e=>{for(let t of e)gS(t,e);return e.length===0?si:Mu(e)},xS=(e,t)=>t===si?e.startsWith(si):e===t||e.startsWith(`${t}/`),Pw=async(e,t={})=>{let n=yS(e),o=t.caches??Bu();if(o===void 0||!await o.has(Js))return 0;let r=_S(await o.open(Js)),s=0;for(let a of await r.keys())xS(a.url,n)&&await r.delete(a)&&s++;return s},Nw=async(e=[],t={})=>{let n=yS(e),o=t.caches??Bu();if(o===void 0)return[];if(!await o.has(Js))return[];let r=_S(await o.open(Js)),s=[];for(let a of await r.keys()){if(!xS(a.url,n))continue;let i=mB(a.url);if(i===void 0)throw new Error(`fetch-cache: \u4E88\u7D04 origin \u914D\u4E0B\u306B\u5FA9\u5143\u3067\u304D\u306A\u3044\u30A8\u30F3\u30C8\u30EA\u304C\u3042\u308A\u307E\u3059: ${a.url}`);s.push(i)}return s};var AB="https://huggingface.co",SS=e=>(e??AB).replace(/\/+$/,""),EB={model:"",dataset:"datasets/",space:"spaces/"},TB={model:"models",dataset:"datasets",space:"spaces"},Qp=e=>/^[0-9a-f]{40}$/.test(e),RB=e=>e.split("/").map(encodeURIComponent).join("/"),Iw=e=>{let t=SS(e.hubUrl),n=e.kind??"model",o=e.revision??"main";return`${t}/${EB[n]}${e.repo}/resolve/${encodeURIComponent(o)}/${RB(e.path)}`},Zp=async(e,t={})=>{let n=e.revision??"main";if(Qp(n))return n;let o=SS(e.hubUrl),r=e.kind??"model",s=`${o}/api/${TB[r]}/${e.repo}/revision/${encodeURIComponent(n)}`,a=t.fetch??globalThis.fetch,{response:i,retries:c}=await Iu(a,s,t.init,t.retry,t.onRetry);if(!i.ok)throw await i.body?.cancel().catch(()=>{}),new Error(`fetch-cache: HTTP ${i.status} ${i.statusText} (${s})${Nu(c)}`);let u=await i.json();if(typeof u.sha!="string"||u.sha==="")throw new Error(`fetch-cache: revision \u89E3\u6C7A\u5FDC\u7B54\u306B sha \u304C\u7121\u3044 (${s})`);return u.sha},OB=e=>{if(!(e.expectedBytes===void 0&&e.validate===void 0))return async t=>{if(e.expectedBytes!==void 0&&t.length!==e.expectedBytes)throw new Error(`fetch-cache: ${e.path} \u306E\u30D0\u30A4\u30C8\u6570\u4E0D\u4E00\u81F4: ${t.length} != ${e.expectedBytes}`);await e.validate?.(t)}},Mw=(e,t)=>{if(t.sha256!==void 0)return["hf",e.kind??"model",e.repo,t.path,t.sha256]},PB=(e,t,n,o)=>{let r=Iw({...e,revision:t,path:n.path}),s=o.onProgress;return $S(r,Mw(e,n),{cache:!0,sha256:n.sha256,recheck:n.sha256===void 0?void 0:o.recheck,validate:OB(n),decode:n.decode,expectedBytes:n.expectedBytes,maxBytes:n.expectedBytes,into:n.into,onProgress:s===void 0?void 0:a=>s({...a,path:n.path}),onCacheError:o.onCacheError,init:o.init,retry:o.retry,onRetry:o.onRetry,fetch:o.fetch,caches:o.caches})},Bw=e=>{let t=typeof e=="string"?{path:e}:e;if(t.sha256!==void 0&&!/^[0-9a-f]{64}$/.test(t.sha256))throw new Error(`fetch-cache: sha256 \u306F 64 \u6841\u306E\u5C0F\u6587\u5B57 hex \u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${t.sha256} (${t.path})`);if(t.expectedBytes!==void 0&&(!Number.isSafeInteger(t.expectedBytes)||t.expectedBytes<0))throw new Error(`fetch-cache: expectedBytes \u306F 0 \u4EE5\u4E0A\u306E\u6574\u6570\u3067\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044: ${t.expectedBytes} (${t.path})`);if(t.into!==void 0&&t.expectedBytes!==void 0&&t.expectedBytes>t.into.length)throw new sr(t.path,t.into.length,`expectedBytes ${t.expectedBytes} \u30D0\u30A4\u30C8`);return t},Cw=async(e,t,n={})=>{let o=Bw(t),r=await Zp(e,{fetch:n.fetch,init:n.init,retry:n.retry,onRetry:n.onRetry});return await PB(e,r,o,n)},AS=async(e,t,n={})=>{let o=Bw(t),r=await Zp(e,{fetch:n.fetch,init:n.init,retry:n.retry,onRetry:n.onRetry}),s=Iw({...e,revision:r,path:o.path}),a=n.onProgress;return{fetched:await bS(s,Mw(e,o),{sha256:o.sha256,maxBytes:o.expectedBytes,onProgress:a===void 0?void 0:c=>a({...c,path:o.path}),init:n.init,retry:n.retry,onRetry:n.onRetry,fetch:n.fetch,caches:n.caches}),revision:r,url:s}};var Lw=async(e,t,n={})=>{let o=Bw(t);if(o.sha256===void 0)throw new Error(`fetch-cache: openHfFile \u306B\u306F sha256 \u306E\u5BA3\u8A00\u304C\u5FC5\u8981\u3067\u3059\uFF08\u7121\u5BA3\u8A00\u30D5\u30A1\u30A4\u30EB\u306E\u30AD\u30FC\u306F revision \u5165\u308A\u306E resolve URL \u3067\u3001\u89E3\u6C7A\u306B network \u304C\u8981\u308A\u307E\u3059 \u2014 \u3053\u306E API \u306F network \u306B\u51FA\u307E\u305B\u3093\uFF09 (${o.path})`);let r=Iw({...e,path:o.path});return await vS(r,Mw(e,o),{sha256:o.sha256,strategy:n.strategy,onCacheError:n.onCacheError,caches:n.caches})};var TS=(e,t,n)=>({repo:e,revision:t,...n===void 0?{}:{hubUrl:n}}),Jp=(e,t)=>({...e===void 0?{}:{headers:e},...t===void 0?{}:{signal:t}}),NB=(e,t)=>{console.warn(`@karume/hub: resolved 'main' because no revision was given (repo ${e} \u2192 ${t}).
main can be moved, so the same code may read different weights on the next start. Pin it in one of these ways:
  \u2460 pass revision: "${t}" (copying this one line completes the pin)
  \u2461 use the SOURCES table of the family's @karume/models subpath (e.g. SOURCES["sbv2-jvnv"] from @karume/models/sbv2), or KARUME_SOURCES (the tables of published distribution repos \u2014 pins verified by the package)`)},IB=(e,t)=>["hf","model",e,t.path,t.sha256],ES=(e,t)=>`${e} ${t}`,MB=()=>{let e=globalThis;return e.Deno!==void 0||typeof e.process?.versions?.node=="string"?"stream":void 0},RS=(e,t,n,o)=>{let r=TS(e,t,n),s=o.fetch??globalThis.fetch,a={...o.caches===void 0?{}:{caches:o.caches}},i={label:`repo ${e} @ ${t}`,integrity:"network",repo:e,revisionSha:t},c=async(u,{signal:l,onProgress:d})=>{await AS(r,{path:u.path,sha256:u.sha256,expectedBytes:u.size},{init:Jp(o.headers,l),fetch:s,...d===void 0?{}:{onProgress:p=>d(p.loaded)},...a,...o.onRetry===void 0?{}:{onRetry:o.onRetry}})};return{origin:i,readManifest:async({parse:u,signal:l})=>{await Cw(r,{path:In,validate:u},{init:Jp(o.headers,l),fetch:s,...a,...o.onCacheError===void 0?{}:{onCacheError:o.onCacheError},...o.onRetry===void 0?{}:{onRetry:o.onRetry}})},readFile:async(u,{signal:l,onProgress:d})=>await Cw(r,{path:u.path,sha256:u.sha256,expectedBytes:u.size},{init:Jp(o.headers,l),fetch:s,onProgress:p=>d(p.loaded),...a,...o.onCacheError===void 0?{}:{onCacheError:o.onCacheError},...o.onRetry===void 0?{}:{onRetry:o.onRetry}}),prefetchFile:async(u,{signal:l,onProgress:d})=>{await c(u,{...l===void 0?{}:{signal:l},onProgress:d})},openFile:async(u,{signal:l})=>{let d={path:u.path,sha256:u.sha256,expectedBytes:u.size},p=MB(),f={...a,...p===void 0?{}:{strategy:p},...o.onCacheError===void 0?{}:{onCacheError:o.onCacheError}},h=await Lw(r,d,f);if(h===void 0&&(await c(u,{...l===void 0?{}:{signal:l}}),h=await Lw(r,d,f)),h===void 0)throw new Error(`@karume/hub: the range reader for ${u.path} does not open even right after re-warming (possible causes: a cache that does not keep the recorded hash / CacheStorage is unavailable / the inventory was deleted between warming and reopening <a race with evictCachedAssets or clearHubCache>)`);let m=h;return{cost:m.strategy==="blob"?"seek":"scan",read:async(w,g,$)=>{let v=await m.read(w,g,$),{buffer:k}=v;if(!(k instanceof ArrayBuffer))throw new Error(`@karume/hub: the range read of ${u.path} returned a buffer that is not an ArrayBuffer`);return new Uint8Array(k,v.byteOffset,v.byteLength)}}},originFor:(u,l)=>RS(u,l,n,o),inventory:async u=>{let l=await Nw(["hf","model",e],a),d=new Set(l.filter(p=>p.length===5).map(p=>ES(`${p[3]}`,`${p[4]}`)));return new Set(u.filter(p=>d.has(ES(p.path,p.sha256))).map($t))},evict:async u=>{let l=[];for(let d of u)await Pw(IB(e,d),a)>0&&l.push(d);return l}}},OS=e=>{let{repo:t,hubUrl:n,revision:o}=e,r=o??"main",s={origin:{label:`repo ${t} @ ${r}`,integrity:"network",repo:t},resolveGeneration:async a=>{if(Qp(r))return r;let i=await Zp(TS(t,r,n),{...a.fetch===void 0?{}:{fetch:a.fetch},init:Jp(a.headers,a.signal),...a.onRetry===void 0?{}:{onRetry:a.onRetry}});if(!Qp(i))throw new Error(`@karume/hub: the resolve response for revision '${r}' is not a 40-digit lowercase hex commit SHA (response '${i}' \u2014 suspect a non-conforming mirror or a replaced fetch)`);return o===void 0&&NB(t,i),i},pin:(a,i)=>RS(t,a,n,i)};return new Qs(s)};var BB=4,CB=1.5*1024*1024*1024,ef=(e,t)=>e instanceof DOMException&&e.name==="AbortError"||t?.aborted===!0&&e===t.reason,LB=e=>e.buffer instanceof ArrayBuffer&&e.byteOffset===0&&e.byteLength===e.buffer.byteLength,tf=(e,t)=>{if(!LB(e))throw new Error(`hub: the bytes of ${t} do not span the whole buffer (byteOffset ${e.byteOffset} / byteLength ${e.byteLength} / buffer ${e.buffer.byteLength})`);return e},jB=(e,t)=>{let n;try{n=new TextDecoder("utf-8",{fatal:!0}).decode(e)}catch(o){throw new Qt(`manifest: ${In} cannot be read as UTF-8`,{cause:o})}return rS(n,t)},Cu=async(e,t={})=>{let n=Pu(e);if(!n&&(typeof e.repo!="string"||!vw(e.repo)))throw new wt(`loadManifest: repo '${e.repo}' is not an HF 'owner/name' (exactly 2 segments, allowed characters [A-Za-z0-9._-], no leading dot)`);let o=Vp(n?e:OS(e)),r;try{r=await o.resolveGeneration(t)}catch(i){throw ef(i,t.signal)?i:sS(o.origin,i)}t.signal?.throwIfAborted();let s=o.pin(r,t),a;try{await s.readManifest({parse:i=>{a=jB(i,s.origin.repo)},...t.signal===void 0?{}:{signal:t.signal},sizeViolation:aS(s.origin)})}catch(i){throw i instanceof wt||ef(i,t.signal)?i:iS(s.origin,i)}if(t.signal?.throwIfAborted(),a===void 0)throw new Error(`hub: the verification hook for ${In} did not run (fetch layer invariant violated)`);return new Kp(a,{driver:o,generation:r},s.origin)},jw=(e,t,n={})=>GB(e,t,n,CB),GB=async(e,t,n,o)=>{let r=oi(e,n),s=Ru(e,r.origin),a=Object.keys(t),i=new Map;for(let g of a){let $=t[g],v=$t($);i.has(v)||i.set(v,$)}let c=[...i.values()],u=yw(i,s.originOf,n.onProgress),l=new AbortController,d=n.signal===void 0?l.signal:AbortSignal.any([l.signal,n.signal]),p=new Map,f=async g=>{d.throwIfAborted();let $;try{$=await ri(r,g).readFile(g,{signal:d,onProgress:v=>u.downloading(g,v),sizeViolation:s.sizeViolation(g)})}catch(v){throw v instanceof wt||ef(v,d)?v:s.fetchFailure(g,"fetch",v)}d.throwIfAborted(),p.set($t(g),tf($,g.path)),u.complete(g)},h=cS(o),m=[],w=async g=>{try{await f(g)}catch($){l.abort($)}finally{h.release(g.size)}};for(let g of c){if(d.aborted)break;await h.admit(g.size),m.push(w(g))}if(await Promise.all(m),l.signal.aborted)throw l.signal.reason;return d.throwIfAborted(),Object.fromEntries(a.map(g=>{let $=p.get($t(t[g]));if($===void 0)throw new Error(`hub: the bytes of ${t[g].path} are missing (fetch layer invariant violated)`);return[g,$]}))},DB=(e,t,n)=>{let o=e.available;if(t.length===0)throw new fn(`prefetchAssets: there is nothing to fetch (${e.session})`,{available:o});let r=new Map;for(let s of t){let a=$t(s);if(r.has(a))throw new fn(`prefetchAssets: reference '${a}' is duplicated (this surface takes the given list as is \u2014 passing the same reference twice is a caller error; the whole-file surface fetchAssets deduplicates)`,{available:o});r.set(a,s)}return yw(r,e.originOf,n.onProgress)},WB=async(e,t,n,o,r)=>{let s=new AbortController,a=o.signal===void 0?s.signal:AbortSignal.any([s.signal,o.signal]),i=async l=>{a.throwIfAborted();let d;try{d=ri(e,l)}catch(f){throw f instanceof wt?f:t.fetchFailure(l,"prefetch",f)}let p=d.prefetchFile;if(p===void 0){if(e.prefetchFile!==void 0)throw new Error(`hub: the source of the cross-repo target has no phase 1 (${$t(l)} \u2014 source contract invariant violated)`);r.complete(l);return}try{await p(l,{signal:a,onProgress:f=>r.downloading(l,f),sizeViolation:t.sizeViolation(l)})}catch(f){throw f instanceof wt||ef(f,a)?f:a.aborted?a.reason:t.fetchFailure(l,"prefetch",f)}a.throwIfAborted(),r.complete(l)},c=0,u=async()=>{try{for(;c<n.length;)await i(n[c++])}catch(l){throw s.abort(l),l}};if(await Promise.allSettled(Array.from({length:Math.min(BB,n.length)},()=>u())),s.signal.aborted)throw s.signal.reason},Gw=async(e,t,n={})=>{let o=oi(e,n),r=Ru(e,o.origin),s=DB(r,t,n);await WB(o,r,t,n,s),n.signal?.throwIfAborted()};var Dw=(e,t,n={})=>{n.signal?.throwIfAborted();let o=oi(e,n),r=Ru(e,o.origin),{parts:s}=t,a=f=>{if(!Number.isInteger(f)||f<0||f>=s.length)throw new Error(`hub: part ${f} is not in this container (${s.length} declared \u2014 the index is the part's id)`);return s[f]},i;try{i=ri(o,s[0])}catch(f){throw f instanceof wt?f:r.fetchFailure(s[0],"fetch",f)}let c=i.origin.integrity==="network",u=new Map,l=f=>{let h=u.get(f);if(h!==void 0)return h;let{openFile:m}=i,g=(m===void 0?Promise.resolve({kind:"scan"}):m(a(f),{}).then($=>$.cost==="seek"?{kind:"seek",reader:$}:{kind:"scan"})).catch($=>{throw u.delete(f),$});return u.set(f,g),g},d,p=(f,h)=>{let m=d;if(m!==void 0&&m.part===f)return m.bytes;let w=i.readFile(h,{onProgress:()=>{},sizeViolation:r.sizeViolation(h)}).then($=>tf($,h.path)),g={part:f,bytes:w.catch($=>{throw d===g&&(d=void 0),$})};return d=g,g.bytes};return{partCount:s.length,verified:c,partLength:f=>a(f).size,read:async(f,h,m)=>{let w=a(f);if(w.size===0)throw new Error(`hub: part ${f} (${w.path}) cannot be read because it is a zero-length part (a reader does not read once partLength returns 0)`);Ou(`part ${f} (${w.path})`,w.size,h,m);let g=await l(f);return g.kind==="seek"?tf(await g.reader.read(h,m),w.path):(await p(f,w)).subarray(h,h+m)}}};var zB=(e,t,n)=>Vp(e).pin(t,n),qB=(e,t,n)=>new Error(`@karume/hub: the local source (directory ${e}) has no cross-repo target for repo '${t}'. Pass { "${t}": <source> } in the crossRepo of localDirectory (declared revision ${n} \u2014 an adjacent directory of the same name is never guessed and read)`),UB=(e,t)=>({cost:"seek",read:async(n,o,r={})=>{Ou(t.path,t.size,n,o);let{signal:s}=r,a=await e(t.path,n,o,{...s===void 0?{}:{signal:s}});if(a.byteLength!==o){let i=a.byteLength<o?`the file is shorter than the declared size ${t.size}`:"the adapter returned more than requested (`readFileRange` contract violated)";throw new Error(`hub: the range read of ${t.path} at offset ${n} for ${o} bytes returned ${a.byteLength} bytes (${i})`)}return a}}),FB=(e,t,n)=>{let o=e.readFileRange,r={label:`directory ${t.label}`,integrity:"local"};return{origin:r,readManifest:async({parse:s,signal:a,sizeViolation:i})=>{let c=await e.readFile(In,{...a===void 0?{}:{signal:a}});if(c.byteLength>ti)throw i(c.byteLength,r.integrity);s(c)},readFile:async(s,{signal:a,sizeViolation:i})=>{let c=a===void 0?{}:{signal:a},u=await e.readFile(s.path,c);if(u.byteLength!==s.size)throw i(u.byteLength,r.integrity);return u},...o===void 0?{}:{openFile:s=>Promise.resolve(UB(o,s))},originFor:(s,a)=>{let i=t.crossRepo;if(i===void 0||!Object.hasOwn(i,s))throw qB(t.label,s,a);return zB(i[s],a,n)},inventory:s=>Promise.resolve(new Set(s.map($t)))}},PS=(e,t={})=>{let n={...t,label:t.label??"(local)"},o={origin:{label:`directory ${n.label}`,integrity:"local"},resolveGeneration:()=>Promise.resolve(""),pin:(r,s)=>FB(e,n,s)};return new Qs(o)};var He=async e=>{e!==void 0&&(await new Promise(t=>setTimeout(t,0)),e.throwIfAborted())};var ee=class extends Error{constructor(t,n){super(t,n),this.name="ModelInputError"}};var VB={numerics:({numerics:e})=>e===void 0?{}:{numerics:e},linearCompute:({linearCompute:e})=>e===void 0?{}:{linearCompute:e},convCompute:({convCompute:e})=>e===void 0?{}:{convCompute:e},attentionCompute:({attentionCompute:e})=>e===void 0?{}:{attentionCompute:e},attentionScoreStorage:({attentionScoreStorage:e})=>e===void 0?{}:{attentionScoreStorage:e},packedStaticQuantize:({packedStaticQuantize:e})=>e===void 0?{}:{packedStaticQuantize:e},integerGemv:({integerGemv:e})=>e===void 0?{}:{integerGemv:e}},Ww=e=>{let t={};for(let n of Object.values(VB))t={...t,...n(e)};return t};var nf=(e,t)=>typeof t=="string"&&Object.hasOwn(e,t),HB={f32:!0,a8:!0,f16:!0},XB={f32:!0,a8:!0},YB={f32:!0,f16:!0,a8:!0},QB={f32:!0,f16:!0,none:!0},ZB={numerics:()=>{},linearCompute:({linearCompute:e})=>e===void 0||nf(HB,e)?void 0:"linearCompute is invalid",convCompute:({convCompute:e})=>e===void 0||nf(XB,e)?void 0:"convCompute is invalid",attentionCompute:({attentionCompute:e})=>e===void 0||nf(YB,e)?void 0:"attentionCompute is invalid",attentionScoreStorage:({attentionScoreStorage:e})=>e===void 0||nf(QB,e)?void 0:"attentionScoreStorage is invalid",packedStaticQuantize:({packedStaticQuantize:e})=>e===void 0||typeof e=="boolean"?void 0:"packedStaticQuantize must be a boolean",integerGemv:({integerGemv:e})=>e===void 0||typeof e=="boolean"?void 0:"integerGemv must be a boolean"},NS=e=>{for(let t of Object.values(ZB)){let n=t(e);if(n!==void 0)return n}return Zr(e)},JB=(e,t)=>{if(e===void 0||t===void 0)return{};if(Zr({numerics:t})!==void 0)return{};let n=t.level??e.level,o={...e.ops,...t.ops};return{numerics:{...n===void 0?{}:{level:n},...Object.keys(o).length===0?{}:{ops:o}}}},IS=(e,t)=>{let n=e;return Object.hasOwn(n,t)&&n[t]===!0},MS=(e,t,n,o)=>{for(let i of Object.keys(t))if(!IS(e,i))throw new Error(`${o}: session.${i} is not supported`);let r=Ww(n);for(let i of Object.keys(r))if(!IS(e,i))throw new ee(`${o}: ${i} cannot be specified for this family`);let s={...Ww(t),...r,...JB(t.numerics,r.numerics)},a=NS(s);if(a!==void 0){let i=`${o}: ${a}`;throw a===NS(Ww(t))?new Error(i):new ee(i)}return s};var zw={shaderF16:{wanted:e=>e.shaderF16===!0,acquire:{shaderF16:!0},enabled:e=>e.shaderF16Enabled,label:"shader-f16",reacquire:"acquireGpu({ shaderF16: true })",requiredBy:e=>e.linearCompute==="f16"||e.attentionCompute==="f16",declare:{shaderF16:!0}}},BS=(e,t)=>{let n=e;for(let o of Object.values(zw))!(n!==void 0&&o.wanted(n))&&o.requiredBy(t)&&(n={...n,...o.declare});return n},CS=(e,t)=>{let n=t?.attentionScoreStorage==="none"?{subgroups:"available"}:{};if(e===void 0)return n;for(let o of Object.values(zw))o.wanted(e)&&(n={...n,...o.acquire});return n},qw=(e,t,n)=>{if(e!==void 0){for(let o of Object.values(zw))if(o.wanted(e)&&!o.enabled(t))throw new Error(`${n} requires ${o.label}, but it is not enabled on the passed GpuContext (re-acquire with ${o.reacquire})`)}},of=(e,t,n)=>{if(e===void 0)return;let o=e,r=t,s=[];for(let a of Object.keys(o)){let i=o[a];if(i===void 0)continue;let c=r[a];if(c===void 0)throw new Error(`${n}: the required limit '${a}' is not in the runtime's limits (vocabulary drift between hub and runtime \u2014 tests/limit_vocabulary_test.ts)`);c<i&&s.push(`${a}: required ${i} / this GPU has ${c}`)}if(s.length>0)throw new Error(`${n}: this GPU does not meet the required device limits: ${s.join(", ")} (choose another quant)`)},LS=(e,t,n,o)=>{qw(e,n,o),of(t,n.limits,o)},jS=async(e,t,n)=>{let o=t===void 0?await Ul():t.limits;of(e,o,n)};var Lu=(e,t,n,o)=>{if(!Object.hasOwn(n,o))throw new Error(`${e}: asset '${o}' is missing (the manifest's ${t} needs ${o}) (keys present: ${Object.keys(n).join(" / ")})`);let r=n[o];if(r.byteOffset!==0||r.byteLength!==r.buffer.byteLength)throw new Error(`${e}: the bytes of asset '${o}' do not cover the whole buffer (byteOffset ${r.byteOffset} / byteLength ${r.byteLength} / buffer ${r.buffer.byteLength})`);return r.buffer},eC=async(e,t,n)=>{let o=await e.read(t,n);return o.byteOffset===0&&o.byteLength===o.buffer.byteLength?o.buffer:o.slice().buffer},GS=e=>eC(e,0,e.length),DS=(e,t,n,o)=>{let r=Lu(e,t,n,o),s;try{s=new TextDecoder("utf-8",{fatal:!0}).decode(r)}catch(a){throw new Error(`${e}: asset '${o}' cannot be read as UTF-8`,{cause:a})}try{return JSON.parse(s)}catch(a){throw new Error(`${e}: asset '${o}' cannot be read as JSON`,{cause:a})}};var Te=class extends Error{constructor(t){super(t),this.name="ConvertError"}};var ju=127,WS=2**-126,rf=Object.freeze(["int8-sym","f16","bf16","f32"]),Gu=e=>new Uint8Array(e.buffer,e.byteOffset,e.byteLength),tC=e=>{let t=Math.round(e);return t-e===.5&&(t&1)!==0?t-1:t},nC=(e,t,n,o)=>{let r=t[n],s=n===0?1:t[0],a=e.length/(s*r),i=new Float64Array(r);for(let l=0,d=0;l<s;l+=1)for(let p=0;p<r;p+=1){let f=i[p];for(let h=0;h<a;h+=1,d+=1){let m=e[d];if(!Number.isFinite(m))throw new Te(`${o}: element ${d} is ${m}; int8-sym quantizes finite values only`);let w=Math.abs(m);w>f&&(f=w)}i[p]=f}let c=new Float32Array(r);for(let l=0;l<r;l+=1){let d=Math.fround(i[l]/ju);c[l]=d<WS?WS:d}let u=new Int8Array(e.length);for(let l=0,d=0;l<s;l+=1)for(let p=0;p<r;p+=1){let f=c[p];for(let h=0;h<a;h+=1,d+=1){let m=tC(Math.fround(e[d]/f));u[d]=m>ju?ju:m<-ju?-ju:m}}return{data:Gu(u),scale:Gu(c)}},oC=(e,t)=>{let n=new Uint32Array(e.buffer,e.byteOffset,e.length),o=new Uint16Array(e.length);for(let r=0;r<n.length;r+=1){let s=n[r];if((s&2147483647)>2139095040)throw new Te(`${t}: element ${r} is NaN, which bf16 storage does not take`);if((s&65535)!==0)throw new Te(`${t}: element ${r} (${e[r]}) is not a bf16 value (bf16 storage takes values as they are and does not round them)`);o[r]=s>>>16}return Gu(o)},rC=(e,t)=>{let n=new Float16Array(e.length);for(let o=0;o<e.length;o+=1){let r=e[o];if(Number.isNaN(r))throw new Te(`${t}: element ${o} is NaN, which f16 storage does not take`);if(Math.f16round(r)!==r)throw new Te(`${t}: element ${o} (${r}) is not an f16 value (f16 storage takes values as they are and does not round them)`);n[o]=r}return Gu(n)},zS=(e,t,n,o,r)=>{switch(e){case"int8-sym":return nC(t,n,o,r);case"f16":return{data:rC(t,r)};case"bf16":return{data:oC(t,r)};case"f32":return{data:Gu(t)};default:throw new Te(`${r}: codec '${e}' is not one this package encodes`)}};var qS=["f16","bf16"],sC=(e,t)=>e.byteLength===t.byteLength&&e.every((n,o)=>n===t[o]),US=async(e,t)=>{let n={partCount:e.partCount,verified:e.verified,partLength:o=>o===0?t.byteLength:e.partLength(o),read:(o,r,s)=>o===0?Promise.resolve(t.subarray(r,r+s)):Promise.reject(new Te(`the plan reads part 0 only, not part ${o}`))};return await wr({kind:"source",source:n})},FS=e=>{let t=[];for(let[n,o]of Object.entries(e.graphs))for(let[r,s]of o.supplies)s.origin==="model"&&t.push({graph:n,initializer:r,shape:o.declaration.values[r].shape.map(Number),supply:s});return t},aC=(e,t)=>{let n=!1,o=a=>{let i=a.encoding.codec;return i===t||!qS.includes(i)?a:(n=!0,{...a,encoding:{...a.encoding,codec:t}})},r=Object.fromEntries(Object.entries(e.binding).map(([a,i])=>[a,Object.fromEntries(Object.entries(i).map(([c,u])=>[c,o(u)]))]));if(!n)return;let s=[...new Set(e.codecs.map(a=>qS.includes(a)?t:a))];return{...e,codecs:s,binding:r}},iC=(e,t,n)=>{let o=fs(n),r=e.byteLength-t.header.modelDescriptorLength,s=new Uint8Array(new ArrayBuffer(r+o.byteLength));s.set(e.subarray(0,r),0),s.set(o,r);let a=r-t.header.graphDescriptorLength;return new DataView(s.buffer).setBigUint64(a-8,BigInt(o.byteLength),!0),s},Uw=async(e,t={})=>{let n=e.partLength(0),o=await e.read(0,0,n);if(o.byteLength!==n)throw new Te(`the target's part 0 read gave ${o.byteLength} bytes, not its length ${n}`);let r=await US(e,o),s=r.model;if(s===void 0)throw new Te("the target is a graph container (krg); a plan needs a krm");let a=o.subarray(n-r.header.modelDescriptorLength);if(!sC(fs(s),a))throw new Te("the target's model descriptor is not in canonical form, so its hashes cannot be replaced in place");let i=t.float16Codec===void 0?void 0:aC(s,t.float16Codec);if(i===void 0)return{part0:o,opened:r,model:s,initializers:FS(r)};let c=iC(o,r,i),u=await US(e,c);return{part0:c,opened:u,model:i,initializers:FS(u)}},Fw=async(e,t={})=>(await Uw(e,t)).initializers.map(({graph:n,initializer:o,supply:r})=>({graph:n,initializer:o,codec:r.encoding.codec}));var cC={F32:4,F16:2,BF16:2},KS=(e,t)=>t*cC[e],VS=(e,t)=>{switch(e){case"F32":return t.byteOffset%4===0?new Float32Array(t.buffer,t.byteOffset,t.byteLength/4):new Float32Array(t.slice().buffer);case"F16":return ku(t);case"BF16":return $u(t)}};var XS="0".repeat(64),Kw=e=>e.reduce((t,n)=>t*n,1),uC=(e,t)=>e.length===t.length&&e.every((n,o)=>n===t[o]),HS=e=>rf.includes(e),Vw=async e=>{let{target:t,tensors:n}=e,o=await Uw(t,e.float16Codec===void 0?{}:{float16Codec:e.float16Codec}),r=[],s=new Set,a=[];for(let x of o.initializers){let{graph:A,initializer:S,shape:T,supply:N}=x,L=e.tensorName===void 0?S:e.tensorName(S),M=`graph '${A}' initializer '${S}'`,P=N.encoding.codec;HS(P)||r.push(`${M}: codec '${P}' is not one this package encodes (${rf.join(" / ")})`);let I=n.get(L);if(I===void 0){r.push(`${M}: the tensor list has no tensor '${L}'`);continue}if(s.add(L),!uC(I.shape,T)){r.push(`${M}: tensor '${L}' has shape [${I.shape.join(", ")}] (${Kw(I.shape)} elements), the plan declares [${T.join(", ")}] (${Kw(T)} elements)`);continue}HS(P)&&a.push({planned:x,tensor:L,where:`${M} (tensor '${L}')`})}let i=new Map,c=new Set,u=(x,A)=>{c.add(x.id);let S=i.get(x.part)??[];S.push({offset:x.offset,length:x.length,...A}),i.set(x.part,S)};for(let x of a){let{supply:A}=x.planned,S=0;for(let T of A.blocks)u(T,{conversion:x,of:"data",payloadOffset:S,payloadBytes:T.payloadBytes}),S+=T.payloadBytes;if(A.scale!==void 0){S=0;for(let T of A.scale.pieces??[A.scale])u(T,{conversion:x,of:"scale",payloadOffset:S,payloadBytes:T.payloadBytes}),S+=T.payloadBytes}}for(let x of i.values())x.sort((A,S)=>A.offset-S.offset);let l=new Map([[1,[...o.opened.graph.const.blocks]]]);for(let x of o.model.blocks){if(x.role!=="asset")continue;i.has(x.part)&&r.push(`part ${x.part} holds asset block '${x.id}' beside converted blocks (the exporter writes assets in parts of their own)`);let A=l.get(x.part)??[];A.push(x),l.set(x.part,A)}if(r.length>0)throw new Te(`the tensor list cannot be converted to the target's plan:
- ${r.join(`
- `)}`);let d=mr(XS,"the invalid sha256"),p={...o.model,parts:o.model.parts.map(x=>i.has(x.index)?{...x,sha256:d}:x),blocks:o.model.blocks.map(x=>c.has(x.id)?{...x,sha256:d}:x)},f=o.part0.slice();f.set(fs(p),f.byteLength-o.opened.header.modelDescriptorLength);let h=e.retainEncoded===!0,m=new Map,w=async({planned:x,tensor:A,where:S})=>{let T=n.get(A);if(T===void 0)throw new Te(`${S}: the tensor list has no tensor`);let N=await T.read(),L=KS(T.dtype,Kw(x.shape));if(N.byteLength!==L)throw new Te(`${S}: reading the tensor gave ${N.byteLength} bytes, ${T.dtype} [${T.shape.join(", ")}] is ${L}`);let{supply:M}=x,P=zS(M.encoding.codec,VS(T.dtype,N),x.shape,M.encoding.rowAxis??0,S),I=M.blocks.reduce((q,Y)=>q+Y.payloadBytes,0);if(P.data.byteLength!==I||P.scale?.byteLength!==M.scale?.payloadBytes)throw new Error(`${S}: the encoded payload (${P.data.byteLength} / scale ${String(P.scale?.byteLength)} bytes) differs from the plan's (${I} / scale ${String(M.scale?.payloadBytes)})`);return P},g=x=>{let A=m.get(x);if(A!==void 0)return A;let S=w(x);return h||m.clear(),m.set(x,S),S.catch(()=>{m.get(x)===S&&m.delete(x)}),S},$=async(x,A,S)=>{let T=new Uint8Array(new ArrayBuffer(S)),N=A+S;for(let L of x){if(L.offset>=N)break;let M=Math.max(A,L.offset),P=Math.min(N,L.offset+L.payloadBytes);if(M>=P)continue;let I=await g(L.conversion),q=L.of==="data"?I.data:I.scale;if(q===void 0)throw new Error(`${L.conversion.where}: no scale was encoded`);let Y=L.payloadOffset+(M-L.offset);T.set(q.subarray(Y,Y+(P-M)),M-A)}return T},v=async(x,A,S)=>{if(t.verified)return t.read(x,A,S);let T=A+S,N=(l.get(x)??[]).filter(I=>I.offset<T&&I.offset+I.length>A);if(N.length===0)return t.read(x,A,S);let L=Math.min(A,...N.map(I=>I.offset)),M=Math.max(T,...N.map(I=>I.offset+I.length)),P=await t.read(x,L,M-L);if(P.byteLength!==M-L)throw new Te(`part ${x}: the target read gave ${P.byteLength} bytes, not ${M-L}`);for(let I of N){let q=await gr(P.subarray(I.offset-L,I.offset-L+I.length));if(q!==I.sha256)throw new Te(`part ${x}: the target's block at ${I.offset} has sha256 ${q}, its descriptor declares ${I.sha256}`)}return P.subarray(A-L,T-L)},k=x=>x===0?f.byteLength:t.partLength(x);return{source:{partCount:t.partCount,verified:!0,partLength:k,read:async(x,A,S)=>{if(!Number.isSafeInteger(x)||x<0||x>=t.partCount)throw new Te(`part ${x} does not exist (${t.partCount} parts)`);if(!Number.isSafeInteger(A)||!Number.isSafeInteger(S)||A<0||S<0||A+S>k(x))throw new Te(`part ${x}: range (offset ${A}, length ${S}) is not inside its ${k(x)} bytes`);if(S===0)return new Uint8Array(new ArrayBuffer(0));if(x===0)return f.subarray(A,A+S);let T=i.get(x);return T!==void 0?$(T,A,S):v(x,A,S)}},unusedTensors:[...n.keys()].filter(x=>!s.has(x)),convertedParts:[...i.keys()].sort((x,A)=>x-A)}};var lC=/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/,dC=(e,t)=>{let n=e.split("/");if(n.length!==2||!n.every(o=>lC.test(o)))throw new Error(`${t}: repo '${e}' is not an HF 'owner/name' (exactly 2 segments, allowed characters [A-Za-z0-9._-], no leading dot)`)},pC=(e,t,n)=>{let o=typeof e=="string"?e:e?.repo;if(e===void 0||typeof o!="string"||o.length===0)throw new Error(`${t}: repo is required (there is no default source) \u2014 pass { repo: "owner/name", revision: "<40-digit commit SHA>" }, or `+(n===void 0?"pass a repo name string (= tracks main)":`pass ${n}, which this package version verified`));return dC(o,t),typeof e=="string"?{repo:o}:e},sf=(e,t,n)=>Pu(e)?e:pC(e,t,n);var fC=e=>{let t=0;for(let n=1;n<e.source.partCount;n+=1)t=Math.max(t,e.source.partLength(n));return t},Xw=(e,t)=>({graph:t.graph,createSession:(n,o={})=>t.createContainerSession(n,o),assets:Object.fromEntries(Object.entries(e.model?.assets??{}).map(([n,o])=>[n,o.role])),asset:n=>e.asset(n),estimate:n=>t.estimate(n),maxPartBytes:fC(e)}),QS=(e,t)=>n=>{let o=t.get(n);if(o===void 0)throw new Error(`${e}: component '${n}' is not open (open components: ${[...t.keys()].join(" / ")})`);return o},hC=/^\d+$/,mC=(e,t)=>{let n=`${t}[`,o=0;for(let r of e)!r.startsWith(n)||!r.endsWith("]")||hC.test(r.slice(n.length,-1))&&(o+=1);return o},gC=(e,t,n)=>{let o=i=>t.includes(i),r=[];for(let i=0;o(`${n}[${i}]`);i+=1)r.push(`${n}[${i}]`);let s=mC(t,n),a=` (keys present: ${t.join(" / ")})`;if(o(n)){if(s>0)throw new Error(`${e}: component '${n}' arrived under both the single-form key and split-form keys ('${n}[0]' etc.) (exactly one of the two MUST be used \u2014 ${s} indexed keys)${a}`);return{kind:"bytes",key:n}}if(s===0)throw new Error(`${e}: component '${n}' has no container (single form: '${n}'; split form: '${n}[0]' onwards in index order)${a}`);if(r.length===0)throw new Error(`${e}: the part indexes of component '${n}' do not start at [0] ('${n}[0]' is missing / ${s} indexed keys)${a}`);if(s!==r.length)throw new Error(`${e}: the part indexes of component '${n}' are not contiguous from [0] (${r.length} contiguous / ${s} indexed keys)${a}`);return{kind:"parts",keys:r}},ZS=async(e,t,n,o)=>{let r=Object.keys(t),s=new Map;for(let a of o){let i=gC(e,r,a),c=i.kind==="bytes"?{kind:"bytes",bytes:new Uint8Array(n(i.key))}:{kind:"parts",parts:i.keys.map(l=>new Uint8Array(n(l)))},u=await wr(c);s.set(a,Xw(u,Su(u,a)))}return QS(e,s)},wC=(e,t)=>{let n=new Map,o=(s,a)=>{for(let i of a)n.set(JS(s,i),i.size)};for(let{loaded:s,refs:a}of e)o(s,a);if(t===void 0)return{count:o,onProgress:void 0};let r=new Map;return{count:o,onProgress:s=>{r.set(Yw(s.repo,s.revision,s.path),s.fileLoaded);let a=0;for(let c of r.values())a+=c;let i=0;for(let c of n.values())i+=c;t({...s,loaded:a,total:i})}}},Yw=(e,t,n)=>JSON.stringify([e??"",t??"",n]),JS=(e,t)=>t.repo!==void 0&&t.revision!==void 0?Yw(t.repo,t.revision,t.path):Yw(e.repo,e.revisionSha,t.path),Hw=e=>e.filter(t=>t.size>0),YS=async(e,t,n)=>{let o=new Map;for(let r of e){let s=o.get(r.loaded)??new Map;for(let a of t(r)){let i=JS(r.loaded,a);s.has(i)||s.set(i,a)}o.set(r.loaded,s)}for(let[r,s]of o)s.size>0&&await Gw(r,[...s.values()],n)},eA=async(e,t,n,o,r,s={})=>{let{components:a={},converted:i={},...c}=s;for(let k of Object.keys(a))if(!o.includes(k))throw new Error(`${e}: '${k}' in components is not a component of this family (replaceable roles: ${o.join(" / ")})`);for(let k of Object.keys(i))if(!o.includes(k)||Object.hasOwn(a,k))throw new Error(`${e}: component '${k}' cannot be converted from a tensor list (${Object.hasOwn(a,k)?"it is replaced by components":"not a component of this family"})`);let u=[];for(let k of o){let _=Object.hasOwn(n.containers,k)?n.containers[k]:void 0;if(_===void 0)throw new Error(`${e}: the container of component '${k}' is not in the manifest (components of selection ${n.model} / ${n.quant}: ${Object.keys(n.containers).join(" / ")})`);let x=Object.hasOwn(i,k)?i[k]:void 0;if(x!==void 0){u.push({key:k,loaded:t,container:x.container,converted:x});continue}let A=Object.hasOwn(a,k)?a[k]:void 0;if(A===void 0){u.push({key:k,loaded:t,container:_});continue}let S=`${e} components['${k}']`,{onProgress:T,...N}=c,L=await Cu(sf(A.source,S),N),{containers:M}=ni(L.manifest,{...A.model===void 0?{}:{model:A.model},...A.quant===void 0?{}:{quant:A.quant},weights:[k]}),P=Object.hasOwn(M,k)?M[k]:void 0;if(P===void 0)throw new Error(`${S}: the referenced manifest has no container for component '${k}'`);if(P.descriptor.graph.sha256!==_.descriptor.graph.sha256)throw new Error(`${S}: the graph descriptor does not match the manifest's declaration (only a component whose graph descriptor sha256 is identical can be replaced \u2014 declared ${_.descriptor.graph.sha256} / replacement ${P.descriptor.graph.sha256})`);u.push({key:k,loaded:L,container:P})}let l=wC([...u.map(k=>({loaded:k.loaded,refs:Hw(k.converted===void 0?k.container.parts:k.container.parts.slice(0,1))})),{loaded:t,refs:Object.values(n.assets)}],c.onProgress),d={...c,...l.onProgress===void 0?{}:{onProgress:l.onProgress}},{onProgress:p,signal:f,...h}=d;await YS(u,k=>[k.container.parts[0]],d);let m=new Map,w=new Map;for(let k of u){d.signal?.throwIfAborted();let _=Dw(k.loaded,k.container,h),x=await wr({kind:"source",source:_},k.container.descriptor);if(k.converted===void 0){m.set(k.key,Xw(x,Su(x,k.key))),w.set(k,Hw(k.container.parts.slice(1)));continue}let{float16Codec:A}=k.converted,S=A===void 0?{}:{float16Codec:A};await k.converted.checkPlan(await Fw(_,S));let T=await Vw({target:_,tensors:k.converted.tensors,...S,...k.converted.retainEncoded===!0?{retainEncoded:!0}:{}}),N=await wr({kind:"source",source:T.source});m.set(k.key,Xw(N,Su(N,k.key)));let L=new Set(T.convertedParts),M=Hw(k.container.parts.filter((P,I)=>I>0&&!L.has(I)));l.count(k.loaded,M),w.set(k,M)}let g=QS(e,m),$=await r(g);await YS(u,k=>w.get(k)??[],d);let v=Object.keys(n.assets).length===0?{}:await jw(t,n.assets,d);return{open:g,assets:v,admitted:$}};var tA=e=>({...e.signal===void 0?{}:{signal:e.signal},...e.headers===void 0?{}:{headers:e.headers},...e.onCacheError===void 0?{}:{onCacheError:e.onCacheError},...e.onRetry===void 0?{}:{onRetry:e.onRetry},...e.fetch===void 0?{}:{fetch:e.fetch},...e.caches===void 0?{}:{caches:e.caches}});var $C=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),nA=(e,t)=>{if(!$C(e))throw new Error(`${t}: missing / not an object`);return e};var Qw=(e,t,n)=>{for(let o of Object.keys(e))if(!t.includes(o))throw new Error(`${n}: unknown key '${o}' (allowed: ${t.join(" / ")})`)},af=(e,t,n,o,r)=>{if(!Object.hasOwn(e,t))throw new Error(`${n}.${t}: missing`);let s=e[t];if(typeof s!="number"||!o(s))throw new Error(`${n}.${t}: ${r} (${String(s)})`);return s};var W=Math.fround,oA=1e-6,rA=.5,ar={numTrainTimesteps:1e3,solverOrder:2,solverType:"bh2"},bC=(e,t,n)=>{let s=(1/n-1)/e,a=[];for(let i=0;i<e;i+=1){let c=i*s+1;a.push(t*c/(1+(t-1)*c))}return a},uf=(e,t,n)=>{if(!Number.isInteger(e)||e<1||e>n)throw new RangeError(`steps ${e} is not an integer in 1..${n} (the upper limit is num_train_timesteps \u2014 beyond it, integer timesteps always repeat)`);if(!Number.isFinite(t)||t<=0)throw new RangeError(`shift ${t} is not a positive finite number`);let o=bC(e,t,n);Math.abs(o[0]-1)<oA&&(o[0]-=oA);let r=o.map(a=>Math.trunc(a*n)),s=Float32Array.from([...o,0]);for(let a=0;a<e;a+=1){let i=s[a];if(!(i>s[a+1])||!(i<=1))throw new RangeError(`The \u03C3 sequence is not strictly decreasing in (0, 1] (steps ${e}, shift ${t}, \u03C3[${a}] = ${i}, \u03C3[${a+1}] = ${s[a+1]})`)}return{sigmas:s,timesteps:r}},Zw=e=>W(W(Math.log(W(1-e)))-W(Math.log(e))),kC=(e,t)=>{let[[n,o],[r,s]]=e,[a,i]=t;Math.abs(r)>Math.abs(n)&&([n,o,r,s]=[r,s,n,o],[a,i]=[i,a]);let c=W(r*W(1/n)),u=W(s-W(c*o)),l=W(i-W(a*c)),d=W(l/u);return[W(W(a-W(d*o))/n),d]},cf=class{#e;#t;#n;#o=0;#s=0;#i=0;#c;#r=[];constructor(t,n){if(t.sigmas.length<2)throw new RangeError(`\u03C3 sequence length ${t.sigmas.length} is less than 2 (steps \u2265 1 is required)`);this.#e=t.sigmas,this.#t=t.sigmas.length-1,this.#n=n}get index(){return this.#o}step(t,n){let o=this.#o;if(o>=this.#t)throw new RangeError(`Step ${o+1} is outside the \u03C3 sequence (${this.#t} steps)`);if(t.length!==n.length)throw new RangeError(`Model output ${t.length} elements and latent ${n.length} elements do not match`);let{solverOrder:r}=this.#n,s=this.#e[o],a=new Float32Array(n.length);for(let d=0;d<n.length;d+=1)a[d]=W(n[d]-W(s*t[d]));let i=this.#c,c=o>0&&i!==void 0?this.#p(a,i,this.#i):n;this.#r.push(a),this.#r.length>r&&this.#r.shift();let u=Math.min(r,this.#t-o,this.#s+1);this.#i=u,this.#c=c;let l=this.#u(c,u);return this.#s<r&&(this.#s+=1),this.#o+=1,l}#a(t,n){let o=this.#e[t],r=this.#e[n],s=W(1-o),a=Zw(r),i=W(Zw(o)-a),c=-i,u=W(Math.expm1(c)),l=this.#n.solverType==="bh2"?W(Math.expm1(c)):c;return{h:i,lambdaS0:a,ratio:W(o/r),x0Weight:W(s*u),correctionWeight:W(s*l),hh:c,hPhi1:u,bH:l}}#d(t,n){return W(W(Zw(this.#e[t])-n.lambdaS0)/n.h)}#u(t,n){let o=this.#o,r=this.#a(o+1,o),s=this.#r[this.#r.length-1],a=new Float32Array(t.length);if(n===2){let c=this.#r[this.#r.length-2],u=this.#d(o-1,r);for(let l=0;l<t.length;l+=1){let d=W(W(c[l]-s[l])/u),p=W(rA*d),f=W(W(r.ratio*t[l])-W(r.x0Weight*s[l]));a[l]=W(f-W(r.correctionWeight*p))}return a}let i=W(r.correctionWeight*0);for(let c=0;c<t.length;c+=1){let u=W(W(r.ratio*t[c])-W(r.x0Weight*s[c]));a[c]=W(u-i)}return a}#p(t,n,o){let r=this.#o,s=this.#a(r,r-1),a=this.#r[this.#r.length-1],i=W(W(s.hPhi1/s.hh)-1),c=1,u=[];for(let m=1;m<=o;m+=1)u.push(W(W(i*c)/s.bH)),c*=m+1,i=W(W(i/s.hh)-W(1/c));let l=new Float32Array(n.length);if(o===1){for(let m=0;m<l.length;m+=1){let w=W(W(s.ratio*n[m])-W(s.x0Weight*a[m])),g=W(t[m]-a[m]),$=W(0+W(rA*g));l[m]=W(w-W(s.correctionWeight*$))}return l}let d=this.#r[this.#r.length-2],p=this.#d(r-2,s),[f,h]=kC([[1,1],[p,1]],[u[0],u[1]]);for(let m=0;m<l.length;m+=1){let w=W(W(s.ratio*n[m])-W(s.x0Weight*a[m])),g=W(W(d[m]-a[m])/p),$=W(f*g),v=W(t[m]-a[m]),k=W($+W(h*v));l[m]=W(w-W(s.correctionWeight*k))}return l}},sA=(e,t,n)=>{if(e.length!==t.length)throw new RangeError(`CFG: cond ${e.length} elements and uncond ${t.length} elements do not match`);let o=W(n),r=new Float32Array(e.length);for(let s=0;s<e.length;s+=1)r[s]=W(t[s]+W(o*W(e[s]-t[s])));return r};var iA="wan-ti2v",cA=1;var vC=["scheduler","defaults"],_C=["shift"],yC=["steps","guidance"],aA=(e,t,n)=>{let o=`pipelineConfig.${t}`,r=nA(Object.hasOwn(e,t)?e[t]:void 0,o);return Qw(r,n,o),r},uA=e=>{Qw(e,vC,"pipelineConfig");let t=aA(e,"scheduler",_C),n=aA(e,"defaults",yC),o=af(t,"shift","pipelineConfig.scheduler",a=>Number.isFinite(a)&&a>0,"not a positive finite number"),r=af(n,"steps","pipelineConfig.defaults",a=>Number.isInteger(a)&&a>=1&&a<=ar.numTrainTimesteps,`not an integer in 1..${ar.numTrainTimesteps}`),s=af(n,"guidance","pipelineConfig.defaults",a=>Number.isFinite(Math.fround(a))&&a>=1,"not a finite number \u2265 1 that fits in f32");try{uf(r,o,ar.numTrainTimesteps)}catch(a){let i=a instanceof Error?a.message:String(a);throw new Error(`pipelineConfig: the default pair of defaults.steps ${r} and scheduler.shift ${o} cannot build a UniPC \u03C3 sequence (${i})`,{cause:a})}return{scheduler:{shift:o},defaults:{steps:r,guidance:s}}};var Jw=["t","h","w"],xC="F32",lA=(e,t)=>{let n=e.tensors.get(t);if(n===void 0)throw new Error(`The rope base table has no '${t}'`);if(n.dtype!==xC)throw new Error(`Rope base table '${t}': storage dtype is ${n.dtype} (F32 is required)`);if(n.shape.length!==2)throw new Error(`Rope base table '${t}': rank is not 2`);let o=[n.shape[0],n.shape[1]];return{data:new Float32Array(e.buffer,n.byteOffset,o[0]*o[1]),shape:o}},dA=e=>{let t=bi(e),n=new Set(Jw.flatMap(c=>[`cos_${c}`,`sin_${c}`]));for(let c of t.tensors.keys())if(!n.has(c))throw new Error(`The rope base table has an unexpected tensor '${c}'`);let o=Jw.map(c=>{let u=lA(t,`cos_${c}`),l=lA(t,`sin_${c}`);if(u.shape[0]!==l.shape[0]||u.shape[1]!==l.shape[1])throw new Error(`Rope base table ${c}: cos and sin shapes differ`);return{axis:c,cos:u,sin:l}}),r=o[0].cos.shape[0];for(let{axis:c,cos:u}of o)if(u.shape[0]!==r)throw new Error(`Rope base table ${c} row count ${u.shape[0]} differs from the other axes' ${r}`);let[s,a,i]=o;return{rows:r,widths:[s.cos.shape[1],a.cos.shape[1],i.cos.shape[1]],cos:[s.cos.data,a.cos.data,i.cos.data],sin:[s.sin.data,a.sin.data,i.sin.data]}},lf=e=>2*(e.widths[0]+e.widths[1]+e.widths[2]),pA=(e,t)=>{if([t.frames,t.rows,t.cols].some(a=>a>e.rows))throw new Error(`The rope base table's ${e.rows} rows cannot build F'=${t.frames} / H'=${t.rows} / W'=${t.cols} (beyond the ceiling of the upstream position table)`);let o=lf(e),r=new Float32Array(t.count*o),s=new Float32Array(t.count*o);for(let a=0;a<t.frames;a+=1)for(let i=0;i<t.rows;i+=1)for(let c=0;c<t.cols;c+=1){let u=(a*t.rows+i)*t.cols+c,l=[a,i,c],d=u*o;for(let p=0;p<Jw.length;p+=1){let f=e.widths[p],h=l[p]*f;for(let m=0;m<f;m+=1){let w=e.cos[p][h+m],g=e.sin[p][h+m];r[d]=w,r[d+1]=w,s[d]=g,s[d+1]=g,d+=2}}}return{cos:r,sin:s}};var ts=Math.fround,fA=[-.2289000004529953,-.005200000014156103,-.13230000436306,-.23389999568462372,-.2799000144004822,.017400000244379044,.18379999697208405,.15569999814033508,-.13819999992847443,.05420000106096268,.28130000829696655,.08910000324249268,.15700000524520874,-.009800000116229057,.03750000149011612,-.18250000476837158,-.22460000216960907,-.12070000171661377,-.0697999969124794,.5109000205993652,.26649999618530273,-.21080000698566437,-.21580000221729279,.2502000033855438,-.20550000667572021,-.03220000118017197,.11089999973773956,.156700000166893,-.07289999723434448,.08990000188350677,-.2799000144004822,-.12300000339746475,-.031300000846385956,-.164900004863739,.011699999682605267,.0723000019788742,-.2838999927043915,-.20829999446868896,-.052000001072883606,.3747999966144562,.015200000256299973,.195700004696846,.14329999685287476,-.29440000653266907,.3573000133037567,-.05480000004172325,-.1680999994277954,-.06669999659061432],hA=[.476500004529953,1.0363999605178833,.4514000117778778,1.1677000522613525,.5313000082969666,.49900001287460327,.48179998993873596,.5012999773025513,.8158000111579895,1.0343999862670898,.5893999934196472,1.0901000499725342,.6884999871253967,.6165000200271606,.8453999757766724,.49779999256134033,.5759000182151794,.3522999882698059,.7135000228881836,.680400013923645,.583299994468689,1.4146000146865845,.8985999822616577,.5659000277519226,.7069000005722046,.5338000059127808,.48890000581741333,.4916999936103821,.40689998865127563,.4999000132083893,.6866000294685364,.4092999994754791,.570900022983551,.6065000295639038,.6414999961853027,.4943999946117401,.5726000070571899,1.204200029373169,.545799970626831,1.6886999607086182,.3971000015735626,1.059999942779541,.39430001378059387,.5536999702453613,.5443999767303467,.4088999927043915,.7468000054359436,.774399995803833],mA=e=>ts(1/ts(e)),gA=(e,t,n)=>{if(t.mean.length!==t.std.length)throw new Error(`${n}: mean count ${t.mean.length} and std count ${t.std.length} differ`);let o=t.mean.length,r=e.length/o;if(!Number.isInteger(r)||r<1)throw new Error(`${n}: element count ${e.length} is not divisible by ${o} channels`);return r},wA=(e,t)=>{let n=gA(e,t,"Denormalization"),o=t.mean.length,r=new Float32Array(e.length);for(let s=0;s<o;s+=1){let a=mA(t.std[s]),i=ts(t.mean[s]),c=s*n;for(let u=c;u<c+n;u+=1)r[u]=ts(ts(e[u]/a)+i)}return r},$A=(e,t)=>{let n=gA(e,t,"Normalization"),o=t.mean.length,r=new Float32Array(e.length);for(let s=0;s<o;s+=1){let a=mA(t.std[s]),i=ts(t.mean[s]),c=s*n;for(let u=c;u<c+n;u+=1)r[u]=ts(ts(e[u]-i)*a)}return r};var bA={latents:{mean:fA,std:hA},acceptedSizes:[{width:1280,height:704},{width:704,height:1280}],minFrames:5,maxFrames:121,defaults:{frames:33,width:1280,height:704},fps:24,vaePatchSize:2,ditInputForm:"ti2v"};var ns=async e=>{let t=[];for(let n of e)try{await n()}catch(o){t.push(o)}if(t.length===1)throw t[0];if(t.length>1)throw new AggregateError(t,`dispose: ${t.length} clean-up steps failed`)};var ii=(e,t)=>t===void 0?e:{...e,fusionRules:t};var df=e=>e.channels*e.patchFrames*e.patchHeight*e.patchWidth,e$=(e,t,n)=>{if(e.length!==4)throw new Error(`${n}: the latent must be [C,F,H,W] ([${e}])`);let[o,r,s,a]=e;if(o!==t.channels)throw new Error(`${n}: latent channel count ${o} does not match the patch geometry's ${t.channels}`);if(!(r>0&&s>0&&a>0)||r%t.patchFrames!==0||s%t.patchHeight!==0||a%t.patchWidth!==0)throw new Error(`${n}: latent ${r}\xD7${s}\xD7${a} is not divisible by patch ${t.patchFrames}\xD7${t.patchHeight}\xD7${t.patchWidth}`);return[r,s,a]},pf=(e,t)=>{let[n,o,r]=e$(e,t,"token grid"),s={frames:n/t.patchFrames,rows:o/t.patchHeight,cols:r/t.patchWidth};return{...s,count:s.frames*s.rows*s.cols}},kA=(e,t,n)=>{let[o,r,s]=e$(t,n,"patchify"),{channels:a,patchFrames:i,patchHeight:c,patchWidth:u}=n;if(e.length!==a*o*r*s)throw new Error(`patchify: element count ${e.length} does not match [${t}]`);let l=pf(t,n),d=i*c*u,p=a*d,f=new Float32Array(l.count*p);for(let h=0;h<a;h+=1)for(let m=0;m<l.frames;m+=1)for(let w=0;w<l.rows;w+=1)for(let g=0;g<l.cols;g+=1){let v=((m*l.rows+w)*l.cols+g)*p+h*d;for(let k=0;k<i;k+=1)for(let _=0;_<c;_+=1){let x=((h*o+m*i+k)*r+w*c+_)*s+g*u,A=v+(k*c+_)*u;for(let S=0;S<u;S+=1)f[A+S]=e[x+S]}}return f},vA=(e,t,n)=>{let[o,r,s]=e$(t,n,"unpatchify"),{channels:a,patchFrames:i,patchHeight:c,patchWidth:u}=n,l=pf(t,n),d=df(n);if(e.length!==l.count*d)throw new Error(`unpatchify: element count ${e.length} does not match [1,${l.count},${d}]`);let p=new Float32Array(a*o*r*s);for(let f=0;f<l.frames;f+=1)for(let h=0;h<l.rows;h+=1)for(let m=0;m<l.cols;m+=1){let w=((f*l.rows+h)*l.cols+m)*d;for(let g=0;g<i;g+=1)for(let $=0;$<c;$+=1)for(let v=0;v<u;v+=1){let k=w+((g*c+$)*u+v)*a,_=((f*i+g)*r+h*c+$)*s+m*u+v;for(let x=0;x<a;x+=1)p[x*o*r*s+_]=e[k+x]}}return p};var os=Math.fround,SC=1e4,t$=(e,t)=>{if(!Number.isInteger(t)||t<=0||t%2!==0)throw new RangeError(`timesteps_proj width ${t} is not a positive even number`);if(!Number.isInteger(e)||e<0)throw new RangeError(`timestep ${e} is not a non-negative integer (upstream's timestep is int64)`);let n=t/2,o=os(e),r=os(-Math.log(SC)),s=new Float32Array(t);for(let a=0;a<n;a+=1){let i=os(os(r*a)/n),c=os(o*os(Math.exp(i)));s[a]=os(Math.cos(c)),s[n+a]=os(Math.sin(c))}return s};var n$=(e,t,n)=>{if(!Object.hasOwn(t.graph.values,n))throw new Error(`${e}: graph value '${n}' is not declared`);return t.graph.values[n]},_A=(e,t,n)=>n$(e,t,n).shape,hn=(e,t,n,o)=>{if(t.length!==n.length||t.some((r,s)=>r!==n[s])){let r=t.join(", "),s=n.join(", ");throw new Error(`${e}: ${o} shape [${r}] differs from the host's [${s}]`)}},yA=(e,t)=>{if(e.dtype!=="f32")throw new Error(`${t}: not f32 (${e.dtype})`);return e.data},rs=e=>e.findIndex(t=>!Number.isFinite(t));var ff=e=>{if(!Number.isInteger(e)||e<0||e>Number.MAX_SAFE_INTEGER)throw new ee(`seed ${e} is not a non-negative safe integer`)};var AC=0x9e3779b97f4a7c15n,EC=0xbf58476d1ce4e5b9n,TC=0x94d049bb133111ebn,Du=(1n<<64n)-1n,RC=1n<<53n,OC=e=>{let t=e+AC&Du,n=t;return n=(n^n>>30n)*EC&Du,n=(n^n>>27n)*TC&Du,{state:t,value:(n^n>>31n)&Du}},hf=class{#e;constructor(t){ff(t),this.#e=BigInt(t)&Du}#t(){let{state:t,value:n}=OC(this.#e);return this.#e=t,Number(n>>11n)/Number(RC)}normals(t){if(!Number.isInteger(t)||t<0)throw new RangeError(`Element count ${t} is not a non-negative integer`);let n=new Float32Array(t);for(let o=0;o<t;o+=2){let r=this.#t()||5551115123125783e-32,s=this.#t(),a=Math.sqrt(-2*Math.log(r));n[o]=a*Math.cos(2*Math.PI*s),o+1<t&&(n[o+1]=a*Math.sin(2*Math.PI*s))}return n}};var gf="transformer",AA="rope_base",Wu="tokens",zu="timesteps_proj",ss="encoder_hidden_states",r$="rope_cos",s$="rope_sin",a$="timesteps_proj_condition",i$="condition_mask",c$=(e,t)=>new Error(`${t}: unknown DiT input form '${String(e)}' ("ti2v")`),PC=(e,t)=>{if(e==="ti2v")return[Wu,zu,ss,r$,s$,a$,i$];throw c$(e,t)},EA=e=>({channels:e,patchFrames:1,patchHeight:2,patchWidth:2}),TA=(e,t,n)=>{let o=t.graph.inputs.find(r=>r.name===n);if(o===void 0)throw new Error(`${e}: transformer graph input '${n}' is missing`);return o},mf=(e,t,n)=>TA(e,t,n).shape,xA=(e,t,n,o,r)=>{let s=TA(e,t,n);if(s.dtype!==o)throw new Error(`${e}: transformer graph input '${n}' has dtype ${s.dtype}, not ${o}`);hn(e,s.shape,r,`'${n}'`)},o$=(e,t,n,o)=>{let r=t.at(n);if(typeof r!="number")throw new Error(`${e}: ${o} axis ${n} is not static`);return r},RA=(e,t,n,o,r)=>{let s=PC(o,r),a=df(n),i=mf(r,e,Wu),c=i.at(1);if(typeof c!="string")throw new Error(`${r}: '${Wu}' axis 1 is not a symbolic dimension (${String(c)}) \u2014 the host passes a different S for each size and frame count`);hn(r,i,[1,c,a],`'${Wu}'`);let[u]=e.graph.outputs;if(e.graph.outputs.length!==1)throw new Error(`${r}: transformer has ${e.graph.outputs.length} outputs (expected one S-shaped output)`);hn(r,_A(r,e,u),[1,c,a],`transformer output '${u}'`);let l=lf(t);for(let v of[r$,s$])hn(r,mf(r,e,v),[1,c,1,l],`'${v}'`);let d=mf(r,e,zu),p=o$(r,d,1,zu);hn(r,d,[1,p],`'${zu}'`);let f=mf(r,e,ss),h=o$(r,f,1,ss),m=o$(r,f,2,ss);hn(r,f,[1,h,m],`'${ss}'`);let w=e.graph.inputs.map(v=>v.name),g=[...w].sort(),$=[...s].sort();if(g.length!==$.length||g.some((v,k)=>v!==$[k]))throw new Error(`${r}: transformer graph inputs are [${w.join(", ")}] (expected: [${s.join(", ")}] \u2014 input form '${o}')`);if(o==="ti2v")xA(r,e,a$,"f32",[1,p]),xA(r,e,i$,"bool",[1,c,1]);else throw c$(o,r);return{output:u,projWidth:p,contextRows:h,contextWidth:m,patch:n,form:o}},NC=e=>({[Wu]:{dtype:"f32",shape:e.tokenShape,data:e.tokens},[zu]:{dtype:"f32",shape:e.projShape,data:e.proj},[ss]:{dtype:"f32",shape:e.contextShape,data:e.context},[r$]:{dtype:"f32",shape:e.ropeShape,data:e.rope.cos},[s$]:{dtype:"f32",shape:e.ropeShape,data:e.rope.sin},[a$]:{dtype:"f32",shape:e.projShape,data:e.condition.proj},[i$]:{dtype:"bool",shape:e.condition.maskShape,data:e.condition.mask}}),IC=(e,t,n,o,r)=>{switch(e){case"ti2v":{let s=new Uint32Array(t.count);if(o){if(n.patchFrames!==1)throw new Error(`${r}: with temporal patch ${n.patchFrames} the first latent frame does not align with the token frames (the I2V condition mask assumes temporal patch 1)`);s.fill(1,0,t.rows*t.cols)}return s}default:throw c$(e,r)}},SA=(e,t,n)=>{let[o,r,s,a]=n,i=s*a;if(e.length!==o*r*i||t.length!==o*i)throw new Error(`Condition replacement: latent ${e.length} elements, condition ${t.length} elements do not match the latent shape [${n.join(", ")}] (the condition is 1 frame)`);let c=new Float32Array(e.length);for(let u=0;u<o;u+=1){let l=u*i;for(let d=0;d<r;d+=1){let p=d===0?0:1,f=(u*r+d)*i;for(let h=0;h<i;h+=1)c[f+h]=(1-p)*t[l+h]+p*e[f+h]}}return c},OA=async(e,t,n,o,r,s,a)=>{let{dit:i}=e,{patch:c}=i,{latentShape:u,schedule:l}=t,d=pf(u,c),p=pA(e.ropeBase,d),f=[1,d.count,df(c)],h=[1,d.count,1,lf(e.ropeBase)],m=[1,i.contextRows,i.contextWidth],w=[1,i.projWidth],g=IC(i.form,d,c,o!==void 0,a),$=[1,d.count,1],v=o===void 0?void 0:t$(0,i.projWidth),{positive:k,negative:_}=n,x=u.reduce((M,P)=>M*P,1),A=t.initial.kind==="latents"?t.initial.data:new hf(t.initial.seed).normals(x),S=e.onRunDiagnostics;await r({kind:"stage",component:"transformer",at:"start"});let T=await e.transformer.createSession(e.gpu,ii(e.sessionOptions,e.fusionRules)),N;try{let M=async(I,q,Y)=>{let oe={proj:v??q,mask:g,maskShape:$},se=await T.run(NC({tokens:I,tokenShape:f,proj:q,projShape:w,context:Y,contextShape:m,rope:p,ropeShape:h,condition:oe}));return S?.("transformer",T.diagnostics()),vA(yA(se[i.output],"DiT output"),u,c)},P=new cf(l,ar);for(let I=0;I<t.steps;I+=1){await He(s);let q=l.timesteps[I],Y=t$(q,i.projWidth),oe=o===void 0?A:SA(A,o,u),se=kA(oe,u,c),z=_===void 0?void 0:await M(se,Y,_),U=await M(se,Y,k),ie=z===void 0?U:sA(U,z,t.guidance);A=P.step(ie,A);let $e=rs(A);if($e!==-1)throw new Error(`${a}: after the update of step ${I+1}/${t.steps}, latent element ${$e} is non-finite (${A[$e]}) \u2014 the DiT output, the CFG combination or the UniPC update overflowed (not passed to the VAE stage)`);let We=A;await r({kind:"denoise-step",step:I+1,steps:t.steps,timestep:q,copyLatents:()=>({data:Float32Array.from(We),shape:[...u]})})}}catch(M){throw N={error:M},M}finally{await ns([()=>{if(N!==void 0)throw N.error},()=>T.dispose()])}let L=o===void 0?A:SA(A,o,u);return await r({kind:"stage",component:"transformer",at:"end"}),L};var MC=3;var qu=e=>{let{data:t,width:n,height:o}=e;if(!Number.isInteger(n)||!Number.isInteger(o)||n<=0||o<=0)throw new ee(`Image size ${n}\xD7${o} is not a positive integer`);if(t.length!==n*o*MC)throw new ee(`RGB8 length ${t.length} does not match 3\xD7${n}\xD7${o}`)};var PA=e=>{if(e===0)return 1;let t=e*Math.PI;return Math.sin(t)/t},BC=e=>-3<=e&&e<3?PA(e)*PA(e/3):0,MA={name:"LANCZOS",support:3,weight:BC},u$=22,NA=1<<u$,BA=1<<u$-1,IA=(e,t,n,o)=>{let r=e/t,s=r<1?1:r,a=n.support*s,i=1/s,c=[];for(let u=o.offset;u<o.offset+o.length;u+=1){let l=(u+.5)*r,d=Math.max(0,Math.trunc(l-a+.5)),p=Math.min(e,Math.trunc(l+a+.5))-d,f=new Float64Array(p),h=0;for(let w=0;w<p;w+=1){let g=n.weight((w+d-l+.5)*i);f[w]=g,h+=g}let m=new Int32Array(p);for(let w=0;w<p;w+=1){let g=h!==0?f[w]/h:f[w];m[w]=g<0?Math.trunc(-.5+g*NA):Math.trunc(.5+g*NA)}c.push({start:d,coefficients:m})}return c},CA=e=>{let t=e>>u$;return t<0?0:t>255?255:t},CC=(e,t,n)=>{let{channels:o}=e,r=t.length,s=e.width*o,a=r*o,i=new Uint8Array(n.length*a);for(let c=0;c<n.length;c+=1){let u=(n.offset+c)*s,l=c*a;for(let d=0;d<r;d+=1){let{start:p,coefficients:f}=t[d];for(let h=0;h<o;h+=1){let m=BA;for(let w=0;w<f.length;w+=1)m+=e.data[u+(p+w)*o+h]*f[w];i[l+d*o+h]=CA(m)}}}return{data:i,width:r,height:n.length,channels:o}},LC=(e,t,n)=>{let o=e.width*e.channels,r=new Uint8Array(t.length*o);for(let s=0;s<t.length;s+=1){let{start:a,coefficients:i}=t[s],c=a-n,u=s*o;for(let l=0;l<o;l+=1){let d=BA;for(let p=0;p<i.length;p+=1)d+=e.data[(c+p)*o+l]*i[p];r[u+l]=CA(d)}}return{data:r,width:e.width,height:t.length,channels:e.channels}},jC=(e,t,n)=>{let{channels:o}=e,r=t.length*o,s=new Uint8Array(n.length*r);for(let a=0;a<n.length;a+=1){let i=((n.offset+a)*e.width+t.offset)*o;s.set(e.data.subarray(i,i+r),a*r)}return{data:s,width:t.length,height:n.length,channels:o}},GC=e=>{let t=e[0],n=e[e.length-1];return{offset:t.start,length:n.start+n.coefficients.length-t.start}},ea=e=>Number.isInteger(e)&&e>0,LA=(e,t,n,o,r)=>{let{channels:s}=e;if(!ea(e.width)||!ea(e.height)||!ea(s)||e.data.length!==e.width*e.height*s)throw new RangeError(`${r.name}: input ${e.width}\xD7${e.height}\xD7${s} and length ${e.data.length} do not match`);if(!ea(t)||!ea(n))throw new RangeError(`${r.name}: output size ${t}\xD7${n} is not a positive integer`);let{left:a,top:i}=o;if(!Number.isInteger(a)||!Number.isInteger(i)||a<0||i<0||!ea(o.width)||!ea(o.height)||a+o.width>t||i+o.height>n)throw new RangeError(`${r.name}: window (${a}, ${i}) ${o.width}\xD7${o.height} and output ${t}\xD7${n}: the window is not inside the output`);let c={offset:a,length:o.width},u=n===e.height?void 0:IA(e.height,n,r,{offset:i,length:o.height}),l=u===void 0?{offset:i,length:o.height}:GC(u),d=t===e.width?jC(e,c,l):CC(e,IA(e.width,t,r,c),l);return u===void 0?d:LC(d,u,l.offset)};var DC=3,l$=(e,t,n,o)=>{qu(e);let r=LA({data:e.data,width:e.width,height:e.height,channels:DC},t,n,o,MA);return{data:r.data,width:r.width,height:r.height}},jA=(e,t,n)=>l$(e,t,n,{left:0,top:0,width:t,height:n});var zA=e=>e==="crop"||e==="stretch",WC="crop",Uu=3,GA=(e,t)=>{let n=e.width*t.height,o=e.height*t.width;return Math.max(n,o)/Math.min(n,o)},DA=({width:e,height:t})=>e>=t,zC=e=>e.width!==void 0&&e.height!==void 0?`${e.width}\xD7${e.height}`:e.width!==void 0?`width ${e.width}`:`height ${e.height}`,qC=(e,t,n)=>{qu(e);let o=n.acceptedSizes.filter(a=>(t.width===void 0||a.width===t.width)&&(t.height===void 0||a.height===t.height));if(o.length===0)throw new ee(`${zC(t)} is not in the accepted set (${n.acceptedSizes.map(a=>`${a.width}\xD7${a.height}`).join(" / ")})`);let r=o[0],s=GA(e,r);for(let a of o.slice(1)){let i=GA(e,a);(i<s||i===s&&DA(a)&&!DA(r))&&(r=a,s=i)}return{width:r.width,height:r.height}},WA=e=>{let t=Math.floor(e),n=e-t;return n<.5?t:n>.5?t+1:t%2===0?t:t+1},UC=(e,t)=>{let n=Math.max(t.width/e.width,t.height/e.height);return{width:WA(e.width*n),height:WA(e.height*n)}},FC=(e,t,n)=>{if(n==="stretch")return jA(e,t.width,t.height);if(n!=="crop")throw new Error(`I2V fit ${JSON.stringify(n)} is not supported (expected 'crop' / 'stretch')`);let o=UC(e,t);if(o.width<t.width||o.height<t.height)throw new Error(`I2V crop: the scaled ${o.width}\xD7${o.height} does not cover the output ${t.width}\xD7${t.height}`);return l$(e,o.width,o.height,{left:Math.floor((o.width-t.width)/2),top:Math.floor((o.height-t.height)/2),width:t.width,height:t.height})},KC=e=>{qu(e);let t=e.width*e.height,n=new Float32Array(Uu*t);for(let o=0;o<Uu;o+=1)for(let r=0;r<t;r+=1){let s=Math.fround(e.data[r*Uu+o]/255);n[o*t+r]=Math.fround(2*s-1)}return n},VC=(e,t,n)=>{if(!Number.isInteger(n)||n<1)throw new Error(`patchify patch size ${n} is not a positive integer`);if(t.some(l=>!Number.isInteger(l)||l<1))throw new Error(`patchify input shape [${t.join(", ")}] has a dimension that is not a positive integer`);let[o,r,s]=t;if(r%n!==0||s%n!==0)throw new Error(`patchify input ${s}\xD7${r} is not divisible by patch size ${n}`);if(e.length!==o*r*s)throw new Error(`patchify input element count ${e.length} does not match [${t.join(", ")}] (${o*r*s})`);let a=r/n,i=s/n,c=new Float32Array(e.length),u=0;for(let l=0;l<o;l+=1){let d=l*r*s;for(let p=0;p<n;p+=1)for(let f=0;f<n;f+=1)for(let h=0;h<a;h+=1){let m=d+(h*n+f)*s+p;for(let w=0;w<i;w+=1)c[u]=e[m+w*n],u+=1}}return c},qA=(e,t,n)=>{let o=qC(e,t,n),r=FC(e,o,t.fit??WC),s=n.vaePatchSize,a=VC(KC(r),[Uu,o.height,o.width],s);return{width:o.width,height:o.height,pixels:a,shape:[Uu*s*s,1,o.height/s,o.width/s]}};var UA="models/vae_rms_silu",Hu=256,Vu=8,Ku=Hu/Vu,d$=256,ir=32,HC=4294967295,XC=e=>`ext:models:vae_rms_silu:v1:g${Vu}:${e}:f32:wg${Hu}:xor`,Fu=e=>`bitcast<f32>(bitcast<u32>(${e}) ^ m)`,YC=e=>{let t=ir/Vu,n=ho("mul",["xv","xv"]),o=ho("sqrt",["s[0]"]),r=ho("clamp_min",["r"],["floor"]),s=ho("div",["xv","n"]),a=ho("mul",["dv","sc"]),i=ho("mul",["m1","gamma[c]"]),c=ho("sigmoid",["m2"]),u=ho("mul",["m2","sg"]),l=e==="silu"?[n,o,r,s,a,i,c,u]:[n,o,r,s,a,i],d=[...new Set(l.flatMap(f=>f.helpers))].sort(),p=e==="silu"?[`        let m2 = ${Fu(i.value)};`,`        let sg = ${Fu(c.value)};`,`        out[c * P + t] = ${u.value};`]:[`        out[c * P + t] = ${i.value};`];return`// karume rule models/vae_rms_silu: channel RMS norm${e==="silu"?" + SiLU":""}, ${Vu} channel groups x ${Ku} pixels per workgroup
struct Params { pixels: u32, channels: u32, floor_bits: u32, mask: u32 }
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> x: array<f32>;
@group(0) @binding(2) var<storage, read> scale: array<f32>;
@group(0) @binding(3) var<storage, read> gamma: array<f32>;
@group(0) @binding(4) var<storage, read_write> out: array<f32>;

${d.join(`

`)}

const PIX: u32 = ${Ku}u;
// One row of ${ir} stride-32 nodes per pixel, padded to ${ir+1} words.
var<workgroup> nodes: array<f32, ${Ku*(ir+1)}>;
var<workgroup> norms: array<f32, ${Ku}>;

// Leaf \`slot\` of pixel \`t\`: the squares of channels slot, slot + ${d$}, \u2026 folded from 0.0.
fn leaf(slot: u32, t: u32, valid: bool, C: u32, P: u32, m: u32) -> f32 {
  var v = 0.0;
  var c = slot;
  while (c < C) {
    if (valid) {
      let xv = x[c * P + t];
      v = v + ${Fu(n.value)};
    }
    c = c + ${d$}u;
  }
  return v;
}

@compute @workgroup_size(${Hu})
fn main(
  @builtin(local_invocation_index) lid: u32,
  @builtin(workgroup_id) wid: vec3<u32>,
  @builtin(num_workgroups) nwg: vec3<u32>,
) {
  let P = params.pixels;
  let C = params.channels;
  let m = params.mask;
  let floor = bitcast<f32>(params.floor_bits);
  let lane = lid % PIX;
  let g = lid / PIX;
  let tiles = P / PIX + select(0u, 1u, P % PIX != 0u);
  var tile = wid.x;
  while (tile < tiles) {
    let t = tile * PIX + lane;
    let valid = t < P;
    for (var q = 0u; q < ${t}u; q = q + 1u) {
      let l = g * ${t}u + q;
      // The stride-32 node l of the ${d$}-leaf tree: levels 128, 64, 32
      let a = leaf(l, t, valid, C, P, m) + leaf(l + 128u, t, valid, C, P, m);
      let b = leaf(l + 64u, t, valid, C, P, m) + leaf(l + 192u, t, valid, C, P, m);
      let c2 = leaf(l + 32u, t, valid, C, P, m) + leaf(l + 160u, t, valid, C, P, m);
      let d = leaf(l + 96u, t, valid, C, P, m) + leaf(l + 224u, t, valid, C, P, m);
      nodes[lane * ${ir+1}u + l] = (a + b) + (c2 + d);
    }
    workgroupBarrier();
    if (g == 0u) {
      var s: array<f32, ${ir}>;
      for (var l = 0u; l < ${ir}u; l = l + 1u) { s[l] = nodes[lane * ${ir+1}u + l]; }
      for (var st = ${ir/2}u; st > 0u; st = st / 2u) {
        for (var l = 0u; l < st; l = l + 1u) { s[l] = s[l] + s[l + st]; }
      }
      let r = ${o.value};
      norms[lane] = ${r.value};
    }
    workgroupBarrier();
    let n = norms[lane];
    let sc = scale[0u];
    if (valid) {
      for (var c = g; c < C; c = c + ${Vu}u) {
        let xv = x[c * P + t];
        let dv = ${Fu(s.value)};
        let m1 = ${Fu(a.value)};
${p.join(`
`)}
      }
    }
    workgroupBarrier();
    tile = tile + nwg.x;
  }
}
`},wf=e=>e.reduce((t,n)=>t*n,1),bo=(e,t,n)=>e!==void 0&&e.node.op===t&&e.node.ins.length===n&&e.outputs.length===1,QC=(e,t)=>{let[n,o,r,s,a,i,c,u,l,d]=e.slice(t,t+10);if(!bo(n,"mul",2)||!bo(o,"sum",1)||!bo(r,"sqrt",1)||!bo(s,"clamp_min",1)||!bo(a,"reshape",1)||!bo(i,"div",2)||!bo(c,"mul",2)||!bo(u,"mul",2))return;let p=oe=>oe.outputs[0].name,f=n.node.ins[0],[h,m]=c.node.ins,[w,g]=u.node.ins;if(n.node.ins[1]!==f||o.node.ins[0]!==p(n)||r.node.ins[0]!==p(o)||s.node.ins[0]!==p(r)||a.node.ins[0]!==p(s)||i.node.ins[0]!==f||i.node.ins[1]!==p(a)||h!==p(i)||w!==p(c))return;let $=[n,o,r,s,a,i,c,u],v=new Set($.map(p));if(new Set([f,m,g]).size!==3||[f,m,g].some(oe=>v.has(oe)))return;let k=n.inputShapes[0],_=o.node.attrs?.dim;if(typeof _!="number"||!Number.isInteger(_)||_<0||_>=k.length)return;let x=k[_],A=wf(k.slice(_+1)),S=wf(k);if(wf(k.slice(0,_))!==1||S<1||S>HC)return;let T=k.filter((oe,se)=>se!==_),N=k.map((oe,se)=>se===_?1:oe),L=u.inputShapes[1],M=[...Array(Math.max(0,k.length-L.length)).fill(1),...L],P=s.node.attrs?.min;if(typeof P!="number"||!Number.isFinite(Math.fround(P))||!O(n.outputs[0].shape,k)||!O(o.outputs[0].shape,T)||!O(r.outputs[0].shape,T)||!O(s.outputs[0].shape,T)||!O(a.outputs[0].shape,N)||!O(i.outputs[0].shape,k)||!O(c.outputs[0].shape,k)||!O(u.outputs[0].shape,k)||wf(c.inputShapes[1])!==1||!O(M,k.map((oe,se)=>se===_?oe:1)))return;let I={x:f,scale:m,gamma:g,channels:x,pixels:A,floor:P},q=bo(l,"sigmoid",1)&&bo(d,"mul",2)&&l.node.ins[0]===p(u)&&d.node.ins[0]===p(u)&&d.node.ins[1]===p(l)&&O(l.outputs[0].shape,k)&&O(d.outputs[0].shape,k),Y=q?[...$,l,d]:$;if(we(Y))return{window:Y,chain:Y,...I,tail:q?"silu":"none"}},p$=Gd({name:UA,heads:["mul"],contract:"E",internals:"stayInChain",match:QC,build:e=>{let t=e.chain[e.chain.length-1].outputs[0],n=new Uint32Array(new Float32Array([e.floor]).buffer)[0];return{binds:[e.x,e.scale,e.gamma],outputName:t.name,outputShape:t.shape,temps:[],dispatches:[{key:XC(e.tail),wgsl:()=>YC(e.tail),params:new Uint32Array([e.pixels,e.channels,n,0]),workgroups:{kind:"gridStride",items:Math.ceil(e.pixels/Ku)*Hu,size:Hu}}]}}});var FA=e=>[p$,...e??[]];var Xu="latent",ZC=/^cache_\d{2}$/;var De=class extends Error{name="WanVaeChunkError"},Yu=(e,t)=>e.map((n,o)=>{if(typeof n!="number")throw new De(`${t} axis ${o} is not a static dimension (${String(n)})`);return n}),bf=(e,t)=>e.length===t.length&&e.every((n,o)=>n===t[o]),KA=e=>e.reduce((t,n)=>t*n,1),VA=(e,t,n)=>{if(!Object.hasOwn(e.graph.values,t))throw new De(`${n}: value '${t}' is not declared`);return Yu(e.graph.values[t].shape,`${n}'s '${t}'`)},$f=(e,t,n)=>{if(e!=="f32")throw new De(`${t}: ${n} has dtype ${e}, not f32`)},HA=(e,t,n)=>{let{inputs:o,outputs:r}=e.graph,[s,...a]=o;if(s?.name!==Xu)throw new De(`${t}: the first input is not '${Xu}'`);$f(s.dtype,t,`latent input '${Xu}'`);let i=Yu(s.shape,`${t}'s '${Xu}'`),[c,u,l,d]=i;if(i.length!==4||u!==1||l!==d||c<1)throw new De(`${t}: the latent must be [C,1,t,t] (${i.join(",")})`);if(r.length!==o.length)throw new De(`${t}: output count ${r.length} differs from input count ${o.length} (frame + cache)`);if(a.length===0)throw new De(`${t}: no cache inputs (by convention, cache_NN chains the chunks)`);let[p,...f]=r,h=VA(e,p,`${t} frame output`);$f(e.graph.values[p].dtype,t,`frame output '${p}'`);let[m,,w]=h;if(!bf(h,[m,n,w,w])||m<1||w%l!==0)throw new De(`${t}: frame shape [${h.join(",")}] is not [C,${n},8t,8t]`);return a.forEach((g,$)=>{if(!ZC.test(g.name))throw new De(`${t}: input '${g.name}' is not spelled cache_NN`);$f(g.dtype,t,`cache input '${g.name}'`);let v=Yu(g.shape,`${t}'s '${g.name}'`);if(v.length!==4||v[1]!==2)throw new De(`${t}: '${g.name}' must be [Cin,2,h,w] (${v.join(",")})`);let k=f[$],_=VA(e,k,`${t} output`);if($f(e.graph.values[k].dtype,t,`updated cache output '${k}'`),!bf(v,_))throw new De(`${t}: output ${$+1} ('${k}') shape differs from '${g.name}' (by convention, outputs follow the input order)`)}),{graph:{caches:a.map(g=>g.name),frameOutput:p,cacheOutputs:f,frameShape:h},latent:i}},vf=(e,t)=>{let n=HA(e,"vae_decoder_first",1),o=HA(t,"vae_decoder_next",4);if(!bf(n.latent,o.latent))throw new De(`The latent shapes of the 2 graphs differ (first [${n.latent.join(",")}], next [${o.latent.join(",")}])`);let[r,,s]=o.graph.frameShape;if(n.graph.frameShape[2]!==s)throw new De("The frame side differs between first and next");if(n.graph.frameShape[0]!==r)throw new De(`The frame channel count differs between first and next (first ${n.graph.frameShape[0]}, next ${r})`);let a=new Map(t.graph.inputs.slice(1).map(l=>[l.name,Yu(l.shape,l.name)])),i=0;for(let l of n.graph.caches){let d=a.get(l),p=Yu(e.graph.inputs.find(h=>h.name===l)?.shape??[],l);if(d===void 0||!bf(d,p))throw new De(`'${l}' of first is not in next with the same shape`);let f=o.graph.caches.indexOf(l);if(f<i)throw new De(`The cache order of first differs from next ('${l}')`);i=f+1}let[c,,u]=o.latent;return{latentChannels:c,tile:u,sampleTile:s,sampleChannels:r,cacheShapes:a,first:n.graph,next:o.graph}},JC=e=>1+4*(e-1),kf=class e{layout;#e;#t;#n=[];constructor(t,n,o){this.#e=t,this.layout=n,this.#t=o}static async create(t,n){let o=new Map;try{for(let[r,s]of n.cacheShapes)o.set(r,await t.createResident(KA(s)*4,r))}catch(r){for(let s of o.values())s.dispose();throw r}return new e(t,n,o)}get cacheBytes(){return[...this.#t.values()].reduce((t,n)=>t+n.byteLength,0)}get frameBytes(){return this.#n.reduce((t,n)=>t+n.byteLength,0)}zero(){for(let t of this.#t.values())t.clear()}inputs(t){return Object.fromEntries(t.caches.map(n=>[n,this.#o(n)]))}copyOutputs(t,n){let o={[t.frameOutput]:n};return t.caches.forEach((r,s)=>{o[t.cacheOutputs[s]]=this.#o(r)}),o}async frames(t){for(;this.#n.length<t;){let n=this.#n.length,o=n===0?this.layout.first.frameShape:this.layout.next.frameShape;this.#n.push(await this.#e.createResident(KA(o)*4,`frame ${n}`))}return this.#n.slice(0,t)}dispose(){for(let t of[...this.#t.values(),...this.#n])t.dispose()}#o(t){let n=this.#t.get(t);if(n===void 0)throw new De(`Cache '${t}' is not resident`);return n}},XA=(e,t)=>{let n=e.latentChannels*e.tile*e.tile,o=t.length/n;if(!Number.isInteger(o)||o<1)throw new De(`Latent element count ${t.length} does not match [${e.latentChannels},F,${e.tile},${e.tile}]`);return o},eL=(e,t,n)=>{let o=XA(e,t);if(!Number.isInteger(n)||n<0||n>=o)throw new RangeError(`chunk ${n} is outside [0, ${o})`);let r=e.tile*e.tile,s=new Float32Array(e.latentChannels*r);for(let a=0;a<e.latentChannels;a+=1){let i=(a*o+n)*r;s.set(t.subarray(i,i+r),a*r)}return{dtype:"f32",shape:[e.latentChannels,1,e.tile,e.tile],data:s}},tL=(e,t,n,o,r,s)=>t.enqueue({[Xu]:r,...o.inputs(n)},{batch:e,copyOutputs:o.copyOutputs(n,s)}),nL=(e,t)=>{let{sampleChannels:n}=e,o=e.sampleTile*e.sampleTile,r=JC(t.length),s=new Float32Array(n*r*o),a=0;return t.forEach((i,c)=>{let u=c===0?1:4,l=new Float32Array(i);if(l.length!==n*u*o)throw new De(`chunk ${c} frame element count ${l.length} does not match`);for(let d=0;d<n;d+=1){let p=d*u*o;s.set(l.subarray(p,p+u*o),(d*r+a)*o)}a+=u}),s},YA=async(e,t,n,o)=>{let{layout:r}=n,s=XA(r,o),a=await n.frames(s);n.zero();let i=await e.beginBatch();try{for(let l=0;l<s;l+=1){let d=l===0;await tL(i,d?t.first:t.next,d?r.first:r.next,n,eL(r,o,l),a[l])}}catch(l){throw await i.finish().catch(()=>{}),l}let c=a.map((l,d)=>`frame${d}`),u=await i.finishAndRead(Object.fromEntries(a.map((l,d)=>[c[d],l])));return nL(r,c.map(l=>u[l]))};var ko=Math.fround,f$=64,h$=(e,t)=>{if(!Number.isInteger(e)||e<1||!Number.isInteger(t)||t<1)throw new Error(`Spatial compression factors are not positive integers (graph ratio ${e}, unpatchify ${t})`);return e*t},e8=(e,t)=>{let n=h$(e,t);if(f$%n!==0)throw new Error(`Overlap ${f$} px is not divisible by the spatial compression ${n} (graph ratio ${e} \xD7 unpatchify ${t})`);return f$/n},QA=(e,t,n)=>{if(!Number.isInteger(e)||!Number.isInteger(t)||!Number.isInteger(n))throw new Error(`Tile placement must use integers (extent=${e} tile=${t} overlap=${n})`);if(t<1)throw new Error(`Tile width ${t} is less than 1`);if(e<t)throw new Error(`Latent extent ${e} is smaller than tile width ${t} (cannot be fed to the fixed-shape chunk graph)`);if(n<0||n>=t)throw new Error(`Minimum overlap ${n} is outside [0, ${t}) (the overlap must be less than the tile width)`);let o=e-t;if(o===0)return{extent:e,tile:t,starts:[0]};let r=Math.ceil(o/(t-n))+1,s=[];for(let a=0;a<r;a+=1)s.push(Math.round(a*o/(r-1)));for(let a=1;a<r;a+=1){let i=t-(s[a]-s[a-1]);if(i<n)throw new Error(`Tiles ${a-1}/${a} overlap by ${i}, below the minimum ${n} (latent ${e} / tile ${t} / start positions ${s})`)}return{extent:e,tile:t,starts:s}},ZA=(e,t,n)=>{if(!Number.isInteger(n)||n<1||n>=e.starts.length)throw new RangeError(`Blend pair ${n} is out of range (${e.starts.length} start positions = ${e.starts.length-1} pairs)`);return(e.tile-(e.starts[n]-e.starts[n-1]))*t},JA=(e,t)=>(t+1<e.starts.length?e.starts[t+1]:e.extent)-e.starts[t],t8=(e,t,n,o)=>{let r=e.sampleTile/e.tile;if(!Number.isInteger(r)||r<1)throw new Error(`Tile scale ${e.sampleTile} / ${e.tile} is not a positive integer`);return{latentChannels:e.latentChannels,sampleChannels:e.sampleChannels,scale:r,rows:QA(t,e.tile,o),cols:QA(n,e.tile,o)}},n8=e=>e.rows.starts.length*e.cols.starts.length,o8=(e,t)=>{let n=e.latentChannels*e.rows.extent*e.cols.extent,o=t.length/n;if(!Number.isInteger(o)||o<1)throw new Error(`Latent element count ${t.length} does not match [${e.latentChannels},F,${e.rows.extent},${e.cols.extent}]`);return o},oL=(e,t,n,o)=>{let{rows:r,cols:s}=e;if(!Number.isInteger(n)||!Number.isInteger(o)||n<0||n>=r.starts.length||o<0||o>=s.starts.length)throw new RangeError(`Tile (${n}, ${o}) is out of range (${r.starts.length}\xD7${s.starts.length})`);let a=e.latentChannels*o8(e,t),i=r.extent*s.extent,c=r.tile*s.tile,u=r.starts[n],l=s.starts[o],d=new Float32Array(a*c);for(let p=0;p<a;p+=1)for(let f=0;f<r.tile;f+=1){let h=p*i+(u+f)*s.extent+l;d.set(t.subarray(h,h+s.tile),p*c+f*s.tile)}return d},rL=(e,t,n,o,r,s)=>{for(let a=0;a<s;a+=1){let i=ko(1-a/s),c=ko(a/s);for(let u=0;u<n;u+=1){let l=u*o*r,d=l+(o-s+a)*r,p=l+a*r;for(let f=0;f<r;f+=1)t[p+f]=ko(ko(e[d+f]*i)+ko(t[p+f]*c))}}},sL=(e,t,n,o,r,s)=>{for(let a=0;a<s;a+=1){let i=ko(1-a/s),c=ko(a/s);for(let u=0;u<n;u+=1){let l=u*o*r;for(let d=0;d<o;d+=1){let p=l+d*r+(r-s+a),f=l+d*r+a;t[f]=ko(ko(e[p]*i)+ko(t[f]*c))}}}},aL=(e,t)=>{let{rows:n,cols:o,scale:r}=t,s=n.starts.length,a=o.starts.length;if(e.length!==s*a)throw new Error(`${e.length} tiles do not match the plan's ${s}\xD7${a}`);let i=n.tile*r,c=o.tile*r,u=i*c,l=e[0].length/u;if(!Number.isInteger(l)||l<1||l%t.sampleChannels!==0)throw new Error(`Tile element count ${e[0].length} does not match [${t.sampleChannels},F,${i},${c}]`);for(let[h,m]of e.entries())if(m.length!==l*u)throw new Error(`Tile ${h} element count ${m.length} differs from the first tile's ${l*u}`);for(let h=0;h<s;h+=1)for(let m=0;m<a;m+=1){let w=e[h*a+m];h>0&&rL(e[(h-1)*a+m],w,l,i,c,ZA(n,r,h)),m>0&&sL(e[h*a+m-1],w,l,i,c,ZA(o,r,m))}let d=n.extent*r,p=o.extent*r,f=new Float32Array(l*d*p);for(let h=0;h<s;h+=1){let m=n.starts[h]*r,w=JA(n,h)*r;for(let g=0;g<a;g+=1){let $=o.starts[g]*r,v=JA(o,g)*r,k=e[h*a+g];for(let _=0;_<l;_+=1)for(let x=0;x<w;x+=1){let A=_*u+x*c;f.set(k.subarray(A,A+v),_*d*p+(m+x)*p+$)}}}return f};var iL=async(e,t,n,o,r,s)=>{let{layout:a}=n;if(o.latentChannels!==a.latentChannels||o.rows.tile!==a.tile||o.cols.tile!==a.tile||o.scale*a.tile!==a.sampleTile||o.sampleChannels!==a.sampleChannels)throw new Error(`Tile plan (C ${o.latentChannels}, tile ${o.rows.tile}\xD7${o.cols.tile}, scale ${o.scale}, output ${o.sampleChannels} channels) differs from the asset (C ${a.latentChannels}, tile ${a.tile}, sample ${a.sampleTile}, output ${a.sampleChannels} channels)`);o8(o,r);let i=[];for(let c=0;c<o.rows.starts.length;c+=1)for(let u=0;u<o.cols.starts.length;u+=1)i.push(await YA(e,t,n,oL(o,r,c,u))),await s?.(i.length);return i},r8=async(e,t,n,o,r,s)=>aL(await iL(e,t,n,o,r,s),o),s8=(e,t,n)=>{if(!Number.isInteger(n)||n<1)throw new Error(`unpatchify patch size ${n} is not a positive integer`);if(t.some(f=>!Number.isInteger(f)||f<1))throw new Error(`unpatchify input shape [${t.join(", ")}] has a dimension that is not a positive integer`);let[o,r,s,a]=t,i=n*n;if(o%i!==0)throw new Error(`unpatchify input channel count ${o} is not divisible by patch size ${n}\xB2 = ${i}`);let c=o*r*s*a;if(e.length!==c)throw new Error(`unpatchify input element count ${e.length} does not match [${t.join(", ")}] (${c})`);if(n===1)return e;let u=o/i,l=s*a,d=new Float32Array(c),p=0;for(let f=0;f<u;f+=1)for(let h=0;h<r;h+=1)for(let m=0;m<s;m+=1)for(let w=0;w<n;w+=1)for(let g=0;g<a;g+=1)for(let $=0;$<n;$+=1){let v=f*i+$*n+w;d[p]=e[(v*r+h)*l+m*a+g],p+=1}return d},a8=e=>{for(let t=0;t<e.length;t+=1){let n=e[t];n>1?e[t]=1:n<-1&&(e[t]=-1)}};var ci="vae_decoder_first",ui="vae_decoder_next",vo="vae_decoder_first_32",_o="vae_decoder_next_32",i8=32,m$=3,l8=e=>e.sampleTile/e.tile,Qu=(e,t)=>h$(l8(e),t.vaePatchSize),g$=(e,t,n,o)=>t8(e,t,n,e8(l8(e),o.vaePatchSize)),w$=(e,t,n)=>{let{mean:o,std:r}=t.latents;if(o.length!==e.latentChannels||r.length!==e.latentChannels)throw new Error(`${n}: the denormalization statistics (mean ${o.length}, std ${r.length}) do not match the VAE latent's ${e.latentChannels} channels`);let s=m$*t.vaePatchSize**2;if(e.sampleChannels!==s)throw new Error(`${n}: VAE output ${e.sampleChannels} channels differ from RGB ${m$} \xD7 unpatchify ${t.vaePatchSize}\xB2 = ${s}`)},$$=(e,t,n)=>{let o=Qu(e,t);for(let{width:r,height:s}of t.acceptedSizes){let a=s/o,i=r/o;if(!Number.isInteger(a)||!Number.isInteger(i))throw new Error(`${n}: with spatial compression ${o} (VAE scale ${e.sampleTile} / ${e.tile} \xD7 unpatchify ${t.vaePatchSize}), the latent of ${r}\xD7${s} is not integral`);try{g$(e,a,i,t)}catch(c){let u=c instanceof Error?c.message:String(c);throw new Error(`${n}: the VAE tile (latent ${e.tile}) cannot tile-decode ${r}\xD7${s} (latent ${a}\xD7${i}) \u2014 ${u}`,{cause:c})}}},c8=(e,t,n)=>{let o=Object.keys(e.graph.initializers),r=o.filter(a=>e.graph.initializers[a].shared!==!0);if(r.length>0)throw new Error(`${n}: ${r.length} initializers are not shared (${r.slice(0,3).join(", ")}\u2026) \u2014 the tile-32 decoder pair borrows every weight from the tile-16 pair`);let s=o.filter(a=>!Object.hasOwn(t.graph.initializers,a)||t.graph.initializers[a].shared===!0);if(s.length>0)throw new Error(`${n}: ${s.length} shared initializers have no weight of the same name in the lender (${s.slice(0,3).join(", ")}\u2026)`);return o},d8=(e,t,n,o,r)=>{let s=`${r}: the tile-32 VAE decoder (${vo} / ${_o})`,a;try{a=vf(e.first,e.next)}catch(c){let u=c instanceof Error?c.message:String(c);throw new Error(`${s}: ${u}`,{cause:c})}if(a.tile!==i8)throw new Error(`${s}: the latent tile is ${a.tile}, not ${i8}`);let i=c=>c.sampleTile/c.tile;if(i(a)!==i(n)||a.latentChannels!==n.latentChannels||a.sampleChannels!==n.sampleChannels)throw new Error(`${s}: scale ${a.sampleTile} / ${a.tile}, ${a.latentChannels} \u2192 ${a.sampleChannels} channels differ from the tile-16 pair's ${n.sampleTile} / ${n.tile}, ${n.latentChannels} \u2192 ${n.sampleChannels}`);return w$(a,o,s),$$(a,o,s),{layout:a,borrowed:{first:c8(e.first,t.first,`${r}: ${vo}`),next:c8(e.next,t.next,`${r}: ${_o}`)}}},cL=(e,t,n,o)=>{let{tiles:r}=t,s=n.vaePatchSize,a=r.sampleChannels,i=r.rows.extent*r.scale,c=r.cols.extent*r.scale,u=a*i*c;if(e.length===0)throw new Error(`${o}: the VAE output has 0 elements (no frames at all)`);let l=e.length/u;if(!Number.isInteger(l))throw new Error(`${o}: the VAE output's ${e.length} elements do not form [${a}, F, ${i}, ${c}] (not divisible by ${u} elements per frame)`);let d=s**2;if(a%d!==0)throw new Error(`${o}: VAE output ${a} channels are not divisible by the unpatchify patch size ${s}\xB2 = ${d}`);let p=[a,l,i,c],f=[a/d,l,i*s,c*s],h=[m$,t.frames,t.height,t.width];if(f.some((g,$)=>g!==h[$]))throw new Error(`${o}: VAE output shape [${p.join(", ")}] (unpatchify ${s} gives [${f.join(", ")}]) differs from [${h.join(", ")}]`);let m=s8(e,p,s),w=rs(m);if(w!==-1){let g=t.height*t.width,$=w%g,v=Math.floor(w/g);throw new Error(`${o}: VAE output (before clamping) channel ${Math.floor(v/t.frames)}, frame ${v%t.frames}, pixel (x=${$%t.width}, y=${Math.floor($/t.width)}) is non-finite (${m[w]})`)}return a8(m),m},uL=e=>e.convCompute===void 0?{}:{convCompute:e.convCompute},u8=(e,t)=>Object.fromEntries(t.map(n=>[n,e.exportWeight(n)])),p8=async(e,t,n,o,r,s,a)=>{let i=t.vaeTile===32?e.vaeTile32:void 0;if(t.vaeTile===32&&i===void 0)throw new Error(`${a}: the plan asks for vaeTile 32 but the tile-32 decoder is not built`);let c=i?.layout??e.layout,u=t.tiles,l=n8(u),d=wA(n,o.latents),p=e.onRunDiagnostics;await r({kind:"stage",component:"vae_decoder",at:"start"});let f,h,m,w,g,$,v;try{let _=ii(uL(e.sessionOptions),FA(e.fusionRules));i===void 0?(m=await e.vaeFirst.createSession(e.gpu,_),w=await e.vaeNext.createSession(e.gpu,_)):(f=await e.vaeFirst.createSession(e.gpu,_),h=await e.vaeNext.createSession(e.gpu,_),m=await i.first.createSession(e.gpu,{..._,sharedWeights:u8(f,i.borrowed.first)}),w=await i.next.createSession(e.gpu,{..._,sharedWeights:u8(h,i.borrowed.next)})),g=await kf.create(e.gpu,c),await He(s);let x={first:m,next:w},[A,S]=i===void 0?[ci,ui]:[vo,_o];$=await r8(e.gpu,x,g,u,d,async T=>{p?.(A,x.first.diagnostics()),p?.(S,x.next.diagnostics()),await r({kind:"vae-tile",tile:T,tiles:l}),await He(s)})}catch(_){throw v={error:_},_}finally{let _={first:m,next:w,lenderFirst:f,lenderNext:h,caches:g};await ns([()=>{if(v!==void 0)throw v.error},()=>_.first?.dispose(),()=>_.next?.dispose(),()=>_.lenderFirst?.dispose(),()=>_.lenderNext?.dispose(),()=>_.caches?.dispose()])}let k=cL($,t,o,a);return await r({kind:"stage",component:"vae_decoder",at:"end"}),k};var f8=4,lL=0,dL=e=>{if(typeof e=="object"&&e!==null&&"data"in e&&e.data instanceof Uint8Array)return;let t=e===null?"null":typeof e!="object"?typeof e:"data"in e?`data is ${Object.prototype.toString.call(e.data).slice(8,-1)}`:"no data";throw new ee(`image is not an RGB8 image (an object with a Uint8Array data, width and height) (actual: ${t})`)},b$=(e,t,n,o,r,s)=>{let a=(S,T)=>{if(typeof S!="string")throw new ee(`${T} is not a string`);return t.resolve(S,T)},i=a(e.prompt,"prompt"),c=e.steps??o.defaults.steps,u=ar.numTrainTimesteps;if(!Number.isInteger(c)||c<1||c>u)throw new ee(`steps ${c} is not an integer in 1..${u} (the upper limit is num_train_timesteps \u2014 beyond it, integer timesteps always repeat)`);let l=e.guidance??o.defaults.guidance;if(!Number.isFinite(Math.fround(l))||l<1)throw new ee(`guidance ${l} is not a finite number \u2265 1 that fits in f32 (upstream does not run CFG at 1 or below, so a value below 1 has no effect; CFG multiplies in f32)`);let d=e.shift??o.scheduler.shift;if(!Number.isFinite(d)||d<=0)throw new ee(`shift ${d} is not a positive finite number`);let p;try{p=uf(c,d,ar.numTrainTimesteps)}catch(S){throw S instanceof RangeError?new ee(`the pair of steps ${c} and shift ${d} cannot build a UniPC \u03C3 sequence (${S.message})`,{cause:S}):S}let f;if(l>1)f=e.negativePrompt!==void 0?a(e.negativePrompt,"negativePrompt"):t.defaultNegative();else if(e.negativePrompt!==void 0)throw new ee("guidance 1 does not run the uncond side, so negativePrompt has no effect (to use it, set guidance above 1)");let h=e.frames??r.defaults.frames;if(!Number.isInteger(h)||h<r.minFrames||h>r.maxFrames||(h-1)%f8!==0)throw new ee(`frames ${h} is not in the accepted set (4n+1 in ${r.minFrames}..${r.maxFrames})`);if(e.fit!==void 0&&!zA(e.fit))throw new Error(`fit '${String(e.fit)}' is neither 'crop' nor 'stretch'`);if(e.image===void 0&&e.fit!==void 0)throw new ee("fit takes effect only when image is passed (how the condition image is fitted to the size \u2014 do not pass it without image)");let m,w,g;if(e.image===void 0){if(m=e.width??r.defaults.width,w=e.height??r.defaults.height,!r.acceptedSizes.some(S=>S.width===m&&S.height===w))throw new ee(`${m}\xD7${w} is not in the accepted set (${r.acceptedSizes.map(S=>`${S.width}\xD7${S.height}`).join(" / ")})`)}else dL(e.image),g=qA(e.image,{width:e.width,height:e.height,fit:e.fit},r),m=g.width,w=g.height;let $=Qu(n,r),v=[n.latentChannels,(h-1)/f8+1,w/$,m/$];if(!v.every(Number.isInteger))throw new Error(`Latent shape [${v}] is not integral (spatial compression ${$})`);if(e.seed!==void 0&&e.latents!==void 0)throw new ee("seed and latents are mutually exclusive (the initial noise comes from exactly one of them)");let k;if(e.latents!==void 0){let{latents:S}=e,T=v.reduce((N,L)=>N*L,1);if(!(S instanceof Float32Array)||S.length!==T)throw new ee(`latents is not a Float32Array [${v.join(", ")}] (${T} elements)`);if(!S.every(Number.isFinite))throw new ee("latents contains a non-finite value");k={kind:"latents",data:S}}else{let S=e.seed??lL;ff(S),k={kind:"seed",seed:S}}let _=e.vaeTile??16;if(_!==16&&_!==32)throw new ee(`vaeTile ${String(_)} is neither 16 nor 32`);let x=n;if(_===32){if(s?.layout===void 0){let S=s===void 0?"this preset":`quant '${s.quant}'`;throw new ee(`vaeTile 32 is not available for ${S}: the manifest has no tile-32 VAE decoder (no vae_decoder_first_32 / vae_decoder_next_32 weights \u2014 use vaeTile 16)`)}x=s.layout}let A=g$(x,v[2],v[3],r);return{positive:i,negative:f,steps:c,guidance:l,shift:d,frames:h,width:m,height:w,latentShape:v,initial:k,schedule:p,vaeTile:_,tiles:A,conditionImage:g}};var pL={numBuckets:32,maxDistance:128},cr=2,yo=512,fL=e=>{let{numBuckets:t,maxDistance:n}=pL,o=t/2,r=e>0?o:0,s=Math.abs(e),a=o/2;if(s<a)return r+s;let i=a+Math.trunc(Math.log(s/a)/Math.log(n/a)*(o-a));return r+Math.min(i,o-1)},h8=e=>{if(!Number.isInteger(e)||e<cr||e>yo)throw new RangeError(`umT5 valid length ${e} is not an integer in ${cr}..${yo}`);let t=new Int32Array(2*e-1);for(let o=1-e;o<e;o+=1)t[o+e-1]=fL(o);let n=new Int32Array(e*e);for(let o=0;o<e;o+=1){let r=e-1-o;n.set(t.subarray(r,r+e),o*e)}return{dtype:"i32",shape:[e,e],data:n}};var Zu="input_ids",_f="relative_position_buckets",m8=(e,t)=>{let n=e.length;if(n<cr||n>yo)throw new Error(`umT5 id sequence length ${n} is outside ${cr}..${yo}`);let[o,r]=t.shape;if(t.shape.length!==2||o!==n||r!==n){let s=t.shape.join(",");throw new Error(`umT5 bucket table [${s}] is not a square of the id sequence length ${n}`)}if(t.data.length!==n*n)throw new Error(`umT5 bucket table element count ${t.data.length} does not match [${n},${n}]`);return{[Zu]:{dtype:"i32",shape:[1,n],data:e},[_f]:t}},hL=(e,t,n)=>{if(e.dtype!=="f32")throw new Error(`umT5 output dtype ${e.dtype} is not f32`);let[o,r,s]=e.shape;if(e.shape.length!==3||o!==1||r!==t||s!==n)throw new Error(`umT5 output [${e.shape.join(",")}] is not [1,${t},${n}]`);if(e.data.length!==t*n)throw new Error(`umT5 output element count ${e.data.length} does not match [1,${t},${n}]`);return e.data},g8=(e,t,n,o)=>{let r=hL(e,t,o);if(t>n)throw new Error(`umT5 output row count ${t} exceeds the DiT context row count ${n}`);let s=new Float32Array(n*o);return s.set(r),s};var w8=(e,t,n)=>{let o=t.graph.inputs.find(r=>r.name===n);if(o===void 0){let r=t.graph.inputs.map(s=>s.name).join(" / ");throw new Error(`${e}: text_encoder graph input '${n}' is missing (declared: ${r})`)}return o},$8=(e,t,n,o)=>{if(t.length!==n.length||t.some((r,s)=>r!==n[s])){let r=t.join(", "),s=n.join(", ");throw new Error(`${e}: ${o} shape [${r}] differs from the host's [${s}]`)}},b8=(e,t,n)=>{let{graph:o}=e,r=w8(t,e,Zu),s=w8(t,e,_f);if(o.inputs.length!==2)throw new Error(`${t}: text_encoder has ${o.inputs.length} graph inputs (the host builds only the 2 inputs '${Zu}' and '${_f}')`);let a=r.shape.at(1);if(typeof a!="string")throw new Error(`${t}: text_encoder's '${Zu}' axis 1 is not a symbolic dimension (${String(a)}) \u2014 the host passes a different shape for each valid length L`);for(let[p,f]of[[r,[1,a]],[s,[a,a]]]){if(p.dtype!=="i32")throw new Error(`${t}: text_encoder's '${p.name}' has dtype ${p.dtype}, not i32`);$8(t,p.shape,f,`text_encoder's '${p.name}'`)}if(o.outputs.length!==1)throw new Error(`${t}: text_encoder has ${o.outputs.length} outputs (expected one [1, L, W])`);let[i]=o.outputs;if(!Object.hasOwn(o.values,i))throw new Error(`${t}: graph value '${i}' is not declared`);let c=o.values[i];if(c.dtype!=="f32")throw new Error(`${t}: text_encoder output '${i}' has dtype ${c.dtype}, not f32`);let u=c.shape.at(2),l=n??u;if(typeof l!="number"||!Number.isInteger(l)||l<=0)throw new Error(`${t}: text_encoder output '${i}' has shape [${c.shape.join(", ")}], whose axis 2 is not a static positive integer (the host reads W of [1, L, W] from the declaration)`);$8(t,c.shape,[1,a,l],`text_encoder output '${i}'`);let d=0;for(let[p,f]of Object.entries(o.initializers)){if(f.storage===void 0)throw new Error(`${t}: text_encoder initializer '${p}' is a shared declaration (umT5 borrows no weights)`);let h=en(f.storage.codec);if(h==="i8")d+=1;else if(h!=="f32")throw new Error(`${t}: text_encoder initializer '${p}' has storage ${f.storage.codec}, which is not accepted (only i8 per-channel weights and f32 tables are accepted)`)}if(d===0)throw new Error(`${t}: text_encoder has no i8 weights at all (only i8 per-channel weights and f32 tables are accepted)`);return{output:i,hiddenSize:l}};var k$="karume.wan.text_embeds",ut=class extends Error{name="WanTextEmbedsError"},k8=e=>typeof e=="object"&&e!==null&&!Array.isArray(e),yf=(e,t,n)=>{let o=e[t];if(typeof o!="string")throw new ut(`${n}: '${t}' is not a string`);return o},v8=e=>{let t=bi(e),n=[...t.metadata.keys()];if(n.length!==1||n[0]!==k$)throw new ut(`Metadata keys [${n.join(", ")}] are not the single key '${k$}'`);let o;try{o=JSON.parse(t.metadata.get(k$))}catch(u){throw new ut("Metadata cannot be read as JSON",{cause:u})}if(!k8(o)||!Array.isArray(o.prompts)||o.prompts.length===0)throw new ut("Metadata has no 'prompts' array (with at least 1 row)");let r=new Set,s=new Map,a,i=o.prompts.map((u,l)=>{let d=`prompts[${l}]`;if(!k8(u))throw new ut(`${d} is not an object`);let p=yf(u,"name",d),f=yf(u,"role",d);if(f!=="positive"&&f!=="negative")throw new ut(`${d}: role '${f}' is neither positive nor negative`);let h=yf(u,"prompt",d),m=yf(u,"normalized",d),w=u.tokens;if(typeof w!="number"||!Number.isInteger(w)||w<1)throw new ut(`${d}: 'tokens' is not a positive integer (${String(w)})`);if(r.has(p))throw new ut(`${d}: duplicate name '${p}'`);r.add(p);for(let v of new Set([h,m])){let k=s.get(v);if(k!==void 0)throw new ut(`${d}: the text of '${p}' is the same as '${k}' (the row is ambiguous)`);s.set(v,p)}let g=t.tensors.get(p);if(g===void 0)throw new ut(`${d}: tensor '${p}' is missing`);if(g.dtype!=="F32"||g.shape.length!==2||g.shape[0]!==w)throw new ut(`Tensor '${p}' is not F32 [${w}, width] (${g.dtype} [${g.shape.join(",")}])`);if(a??=g.shape[1],g.shape[1]!==a||a<1)throw new ut(`Tensor '${p}' width ${g.shape[1]} differs from the other rows' ${a}`);let $=new Float32Array(t.buffer,g.byteOffset,w*a);for(let v=0;v<$.length;v+=1)if(!Number.isFinite($[v]))throw new ut(`Tensor '${p}' row ${Math.floor(v/a)}, column ${v%a} is non-finite (${$[v]})`);return{name:p,role:f,prompt:h,normalized:m,tokens:w,data:$}}),c=[...t.tensors.keys()].filter(u=>!r.has(u));if(c.length>0)throw new ut(`Tensors [${c.join(", ")}] are not in the metadata`);return{width:a,entries:i}},_8=(e,t)=>e.entries.find(n=>n.prompt===t||n.normalized===t),v$=(e,t,n)=>{if(e.data.length!==e.tokens*n)throw new ut(`'${e.name}' width differs from the DiT context width ${n}`);if(e.tokens>t)throw new ut(`'${e.name}' valid length ${e.tokens} exceeds the context row count ${t}`);let o=new Float32Array(t*n);return o.set(e.data),o};var ta=(e,t)=>{if(typeof e!="object"||e===null)throw new Error(`${t}: not an object`);return e},as=(e,t)=>{if(typeof e!="string")throw new Error(`${t}: not a string`);return e},mL=(e,t)=>{if(typeof e!="number")throw new Error(`${t}: not a number`);return e};var Ju=(e,t)=>{if(!Number.isInteger(e)||e<0||e>1114111)throw new Error(`${t}: code point is not an integer in 0..1114111 (${e})`)};var y8=(e,t)=>{let n=mL(e,t);if(!Number.isInteger(n)||n<0||n>2147483647)throw new Error(`${t}: token id is not an integer in 0..2147483647 (${n})`);return n},_$=(e,t,n)=>{let o=y8(e,t);if(o>=n)throw new Error(`${t}: token id ${o} is not below the vocabulary row count ${n}`);return o},x8=(e,t)=>{if(typeof e!="number"||!Number.isSafeInteger(e)||e<=0)throw new Error(`${t}: not a positive safe integer (${String(e)})`);return e},S8=(e,t)=>{if(typeof e!="number"||!Number.isFinite(e))throw new Error(`${t}: not a finite number (${String(e)})`);return e},A8=(e,t)=>{let n=new Map;for(let[o,r]of e.entries()){let s=n.get(r);if(s!==void 0)throw new Error(`${t}: line ${o} has the same token as line ${s}: ${JSON.stringify(r)} (line number = id, so a duplicate is a corrupt distribution)`);n.set(r,o)}},y$=(e,t,n,o)=>{if(e.has(t))throw new Error(`${o}: duplicate key ${JSON.stringify(t)} (the later entry would silently overwrite the earlier one)`);e.set(t,n)},gL=(e,t)=>{if(!Array.isArray(e))throw new Error(`${t}: not an array`);let n=new Map;for(let o of e){if(!Array.isArray(o)||o.length!==2)throw new Error(`${t}: not [string, id]`);y$(n,as(o[0],t),y8(o[1],t),t)}return n},E8=(e,t,n)=>{let o=gL(e,t);for(let[r,s]of o){if(s>=n.size)throw new Error(`${t}: ${JSON.stringify(r)} has id ${s}, which is >= the vocabulary row count ${n.size}`);let a=n.get(r)?.id;if(a!==void 0&&a!==s)throw new Error(`${t}: ${JSON.stringify(r)} has id ${s}, which disagrees with vocabulary row ${a}`)}return o};var xf=e=>{let t={next:new Map,terminal:!1};for(let o of e){if(o==="")throw new Error("The added vocabulary has an empty string \u2014 the cut-out scan would not advance");let r=t;for(let s=0;s<o.length;s+=1){let a=r.next.get(o[s]);a===void 0&&(a={next:new Map,terminal:!1},r.next.set(o[s],a)),r=a}r.terminal=!0}let n=(o,r)=>{let s=t,a=0;for(let i=r;i<o.length;i+=1){let c=s.next.get(o[i]);if(c===void 0)break;s=c,s.terminal&&(a=i-r+1)}return a};return{split(o){let r=[],s=0,a=0;for(;a<o.length;){let i=n(o,a);if(i===0){a+=1;continue}s<a&&r.push({text:o.slice(s,a),added:!1}),r.push({text:o.slice(a,a+i),added:!0}),a+=i,s=a}return s<o.length&&r.push({text:o.slice(s),added:!1}),r}}};var is=e=>{let t=[];for(let n of e){let o=n.codePointAt(0);if(o>=55296&&o<=57343)throw new Error(`The input has an unpaired surrogate U+${o.toString(16).toUpperCase()}`);t.push(o)}return t},Sf=(e,t)=>{try{is(e)}catch(n){throw new ee(`${t}: ${n instanceof Error?n.message:String(n)}`,{cause:n})}};var mn=(e,t)=>{let n=0,o=e.length-1;for(;n<=o;){let r=n+o>>1,[s,a]=e[r];if(t<s)o=r-1;else if(t>a)n=r+1;else return!0}return!1},xo=(e,t)=>{if(!Array.isArray(e))throw new Error(`${t}: the range table is not an array`);let n=[];for(let[o,r]of e.entries()){if(!Array.isArray(r)||r.length!==2||typeof r[0]!="number"||typeof r[1]!="number")throw new Error(`${t}[${o}]: the range is not a [start, end] number pair`);if(Ju(r[0],`${t}[${o}]`),Ju(r[1],`${t}[${o}]`),r[0]>r[1])throw new Error(`${t}[${o}]: range [${r[0]}, ${r[1]}] has a start greater than its end`);let s=n[o-1];if(s!==void 0&&s[1]>=r[0])throw new Error(`${t}[${o}]: range [${r[0]}, ${r[1]}] overlaps the previous range [${s[0]}, ${s[1]}] / is not in ascending order`);n.push([r[0],r[1]])}return n};var x$=(e,t)=>{let n=[],o="";for(let r of $L(e,t)){let s="";for(let i=r.start;i<r.start+r.length;i++)s+=String.fromCodePoint(t[i]);let a=e.vocab.get(s);if(a===void 0){o+=s;continue}o!==""&&(n.push({text:o}),o=""),n.push({text:s,entry:a})}return o!==""&&n.push({text:o}),n},T8=(e,t)=>{let n=[];for(let o of x$(e,t))if(o.entry===void 0)for(let r of wL(e,o.text))n.push(r);else n.push(o.entry.id);return n},wL=(e,t)=>{let n=e.byteBaseId;if(n===void 0)return[e.unkId];let o=new TextEncoder().encode(t);return Array.from(o,r=>n+r)},$L=(e,t)=>{let n=t.length,o=e.minScore-10,r=[],s=[];for(let f=0;f<n;f++){let h=[],m=[],w="",g=Math.min(e.maxTokenLength,n-f);for(let $=1;$<=g;$++){w+=String.fromCodePoint(t[f+$-1]);let v=e.vocab.get(w);v!==void 0&&(h.push($),m.push(v.score))}h[0]!==1&&(h.unshift(1),m.unshift(o)),r.push(h),s.push(m)}let a=Array.from({length:n+1},()=>[]);for(let f=0;f<n;f++)for(let[h,m]of r[f].entries())a[f+m].push({pos:f,slot:h});let i=r.map(f=>Array.from(f,()=>0)),c=r.map(f=>Array.from(f,()=>{})),u=f=>{if(f===0)return{score:0,node:void 0};let h;for(let m of a[f]){let w=i[m.pos][m.slot];(h===void 0||w>h.score)&&(h={score:w,node:m})}return h};for(let f=0;f<n;f++){let h=u(f);if(h===void 0)return[];for(let m=0;m<r[f].length;m++)i[f][m]=h.score+s[f][m],c[f][m]=h.node}let l=u(n);if(l===void 0)return[];let d=[],p=l.node;for(;p!==void 0;)d.push({start:p.pos,length:r[p.pos][p.slot]}),p=c[p.pos][p.slot];return d.reverse()};var na="\u2581",bL=(e,t)=>{let n=[];for(let o of kL(e,t)){let r=o.replaceAll(" ",na);r.startsWith(na)||(r=na+r);let s=0;for(let a=1;a<r.length;a++)r[a]===na&&(n.push(r.slice(s,a)),s=a);n.push(r.slice(s))}return n.filter(o=>o!=="")},kL=(e,t)=>{let n=[],o="";for(let r of e)mn(t,r.codePointAt(0))?o!==""&&(n.push(o),o=""):o+=r;return o!==""&&n.push(o),n},vL=e=>`${JSON.stringify(e)} (${is(e).map(t=>`U+${t.toString(16).toUpperCase().padStart(4,"0")}`).join(" ")})`,Af=class{#e;#t;#n;constructor(t,n){this.#e=t,this.#t=n,this.#n=xf([...t.addedTokens.keys()])}#o(t,n){let o=this.#e,r=is(t);if(this.#t.unknown==="unk")return T8(o,r);let s=[];for(let a of x$(o,r)){if(a.entry===void 0)throw new ee(`${n}: contains text ${vL(a.text)} that is not in the vocabulary \u2014 it is not silently collapsed into the unknown token. Remove the characters or rephrase`);s.push(a.entry.id)}return s}encode(t,n="input"){let o=this.#e.maxLength-1,r=this.#t.overflow==="reject",s=[],a=()=>new ee(`${n}: the token count exceeds the upper bound ${this.#e.maxLength} (including the trailing </s>) \u2014 it is not silently truncated. Shorten the prompt`),i=()=>{if(s.length<o)return!0;if(r)throw a();return!1};for(let c of this.#n.split(t)){if(c.added){if(!i())break;s.push(this.#e.addedTokens.get(c.text));continue}if(!r&&s.length>=o)break;let u=this.#t.normalize?.(c.text)??c.text;for(let l of bL(u,this.#e.space)){if(!i())break;for(let d of this.#o(l,n))s.push(d)}}if(r&&s.length>o)throw a();return[...s.slice(0,o),this.#e.eosId]}},S$=(e,t)=>{let n=ta(e,t),o=as(n.vocabText,`${t}.vocabText`).split(`
`),r=n.scores;if(!Array.isArray(r)||r.length!==o.length)throw new Error(`${t}: the length of scores does not match the vocabulary size ${o.length}`);A8(o,`${t}.vocabText`);let s=new Map,a=Number.POSITIVE_INFINITY,i=0;for(let[c,u]of o.entries()){let l=S8(r[c],`${t}.scores[${c}]`);s.set(u,{id:c,score:l}),a=Math.min(a,l),i=Math.max(i,Array.from(u).length)}return{vocab:s,minScore:a,maxTokenLength:i,unkId:_$(n.unkId,`${t}.unkId`,o.length),eosId:_$(n.eosId,`${t}.eosId`,o.length),addedTokens:E8(n.addedTokens,`${t}.addedTokens`,s),space:xo(n.space,`${t}.space`),maxLength:x8(n.maxLength,`${t}.maxLength`)}};var A$=" ",_L=A$+na,yL=e=>`U+${e.toString(16).toUpperCase().padStart(4,"0")}`,Ef=class{#e;#t;#n;#o;constructor(t){this.#e=new Af(t,{unknown:"reject",overflow:"reject"}),this.#t=xf([...t.addedTokens.keys()]),this.#n=t.space,this.#o=t.maxLength}get maxLength(){return this.#o}tokenize(t,n="text"){Sf(t,n);for(let r of this.#t.split(t))if(r.added)throw new ee(`${n}: contains special token ${JSON.stringify(r.text)} \u2014 special tokens in the text are not accepted because the id sequence differs between upstream versions (remove that spelling)`);if(t.includes(_L))throw new ee(`${n}: ${na} (U+2581) right after whitespace \u2014 it is SentencePiece's whitespace marker, not accepted because the segmentation differs between upstream versions (remove the whitespace or the \u2581)`);this.#s(t,n);let o=this.#e.encode(t,n);if(o.length<cr)throw new ee(`${n}: the id sequence has ${o.length} tokens (minimum ${cr}) \u2014 an empty or whitespace-only prompt is not accepted. Enter at least one word`);return Int32Array.from(o)}#s(t,n){for(let o of t){let r=o.codePointAt(0);if(o!==A$&&mn(this.#n,r)){let s=yL(r);throw new ee(`${n}: contains whitespace ${s} other than U+0020 \u2014 with a tokenizer that does no preprocessing, it is not accepted because the id sequence differs between upstream versions (replace it with U+0020)`)}}if(t.endsWith(A$))throw new ee(`${n}: ends in whitespace (U+0020) \u2014 with a tokenizer that does no preprocessing, it is not accepted because the id sequence differs between upstream versions (remove the trailing whitespace)`)}};var xL=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298],SL=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],E$=64,So=(e,t)=>e>>>t|e<<32-t,R8=e=>{let t=Math.ceil((e.length+9)/E$),n=new Uint8Array(t*E$);n.set(e),n[e.length]=128;let o=new DataView(n.buffer),r=e.length*8;o.setUint32(n.length-8,Math.floor(r/2**32)),o.setUint32(n.length-4,r>>>0);let s=[...SL],a=new Uint32Array(64);for(let i=0;i<n.length;i+=E$){for(let w=0;w<16;w+=1)a[w]=o.getUint32(i+4*w);for(let w=16;w<64;w+=1){let g=a[w-15],$=a[w-2],v=So(g,7)^So(g,18)^g>>>3,k=So($,17)^So($,19)^$>>>10;a[w]=a[w-16]+v+a[w-7]+k}let[c,u,l,d,p,f,h,m]=s;for(let w=0;w<64;w+=1){let g=So(p,6)^So(p,11)^So(p,25),$=p&f^~p&h,v=m+g+$+xL[w]+a[w]>>>0,k=So(c,2)^So(c,13)^So(c,22),_=c&u^c&l^u&l,x=k+_>>>0;m=h,h=f,f=p,p=d+v>>>0,d=l,l=u,u=c,c=v+x>>>0}[c,u,l,d,p,f,h,m].forEach((w,g)=>{s[g]=s[g]+w>>>0})}return s.map(i=>i.toString(16).padStart(8,"0")).join("")};var li=class extends ee{reason;constructor(t,n){super(n),this.name="PromptCleanError",this.reason=t}},O8="7da149647fdaad8c293f44706c67b5649a6f76593cbcf9f23d9613680466312e",AL=1e6,P8=8,EL=128,TL=159,RL=/&#?[0-9A-Za-z]{1,24};/,OL=/&(?:#[0-9]|#[xX][0-9a-fA-F]|[^\t\n\f <&#;])/u,PL=27,NL=91,IL=59,N8=e=>`U+${e.toString(16).toUpperCase().padStart(4,"0")}`,ML=e=>{for(let t=0;t<e.length;t++)if(e.charCodeAt(t)>127)return!1;return!0},BL=e=>e>=65&&e<=90||e>=97&&e<=122,CL=e=>{let t=[],n=0,o=0,r=0;for(;r<e.length;){let s=e.codePointAt(r);r+=s>65535?2:1,o+=1,(s===10||o===AL)&&(t.push(e.slice(n,r)),n=r,o=0)}return n<e.length&&t.push(e.slice(n)),t},I8=(e,t)=>{let n="";for(let o of e)n+=t.get(o.codePointAt(0))??o;return n},LL=(e,t)=>{let n="";for(let o of t){let r=o.codePointAt(0);n+=mn(e.doubleQuotes,r)?'"':mn(e.singleQuotes,r)?"'":o}return n},jL=e=>e.replaceAll(`\r
`,`
`).replaceAll("\r",`
`).replaceAll("\u2028",`
`).replaceAll("\u2029",`
`).replaceAll("\x85",`
`),GL=(e,t)=>{if(!t.includes("\x1B"))return t;let n=is(t),o="",r=0;for(;r<n.length;){if(n[r]===PL&&n[r+1]===NL){let s=r+2;for(;s<n.length&&(n[s]===IL||mn(e.ansiDigits,n[s]));)s+=1;if(s<n.length&&BL(n[s])){r=s+1;continue}}o+=String.fromCodePoint(n[r]),r+=1}return o},DL=(e,t)=>{let n="";for(let o of t)mn(e.controlChars,o.codePointAt(0))||(n+=o);return n},M8=(e,t)=>{let n=is(t),o=0,r=n.length;for(;o<r&&mn(e.stripSpace,n[o]);)o+=1;for(;r>o&&mn(e.stripSpace,n[r-1]);)r-=1;let s="";for(let a=o;a<r;a++)s+=String.fromCodePoint(n[a]);return s},WL=(e,t)=>{let n="",o=!1;for(let r of t)mn(e.collapseSpace,r.codePointAt(0))?(o||(n+=" "),o=!0):(n+=r,o=!1);return n},C8=(e,t)=>new li("entity",`${e}: contains a sequence ${JSON.stringify(t)} that can be an HTML character reference \u2014 upstream (ftfy / html.unescape) decodes character references, but this port has no decoding table, so it is not accepted. Put a space right after \`&\` (e.g. \`R&D\` \u2192 \`R & D\`) or replace the reference with the original character before passing it`),zL=(e,t,n)=>{let o=t;for(let r=0;r<P8;r++){let s=o,a=RL.exec(o);if(a!==null)throw C8(n,a[0]);if(!ML(o)){let i=e.badness.exec(o);if(i!==null)throw new li("mojibake",`${n}: contains a sequence ${JSON.stringify(i[0])} that looks like mojibake \u2014 upstream (ftfy) repairs it by guessing, but that guessing is not ported, so it is not accepted. Replace it with the original characters before passing it`)}if(o=I8(o,e.ligatures),o=I8(o,e.width),o=LL(e,o),o=jL(o),o=GL(e,o),o=DL(e,o),o=o.normalize("NFC"),o===s)return o}throw new Error(`Preprocessing does not reach a fixed point in ${P8} rounds \u2014 the preprocessing tables (the asset's promptClean) are broken`)},L8=(e,t,n="prompt")=>{Sf(t,n);for(let s of t){let a=s.codePointAt(0);if(!mn(e.assigned,a))throw new li("unassigned",`${n}: contains code point ${N8(a)}, unassigned in Unicode 16.0.0 \u2014 it is not accepted because the result of normalization (NFC) can differ with the runtime's Unicode version. Remove that character before passing it`);if(a>=EL&&a<=TL)throw new li("c1",`${n}: contains C1 control character ${N8(a)} \u2014 upstream (ftfy) takes it as a mojibake clue and reinterprets it as another character, but that guessing is not ported, so it is not accepted. Remove that character before passing it`)}let o="";for(let s of CL(t))o+=zL(e,s,n);let r=OL.exec(o);if(r!==null)throw C8(n,r[0]);return M8(e,WL(e,M8(e,o)))},B8=(e,t)=>{if(!Array.isArray(e))throw new Error(`${t}: not an array`);let n=new Map;for(let o of e){if(!Array.isArray(o)||o.length!==2||typeof o[0]!="number"||typeof o[1]!="string")throw new Error(`${t}: not a [cp, string] pair`);Ju(o[0],t),is(o[1]),y$(n,o[0],o[1],t)}return n},j8=(e,t)=>{let n=ta(e,t),o=as(n.badness,`${t}.badness`),r=R8(new TextEncoder().encode(o));if(r!==O8)throw new Error(`${t}.badness: the regular expression differs from the fixed translation of ftfy 6.3.1's BADNESS_RE (sha256 ${r}, expected ${O8}) \u2014 arbitrary expressions from the asset are not executed`);let s;try{s=new RegExp(o,"u")}catch(a){throw new Error(`${t}.badness: cannot be read as a regular expression`,{cause:a})}return{ligatures:B8(n.ligatures,`${t}.ligatures`),width:B8(n.width,`${t}.width`),singleQuotes:xo(n.singleQuotes,`${t}.singleQuotes`),doubleQuotes:xo(n.doubleQuotes,`${t}.doubleQuotes`),controlChars:xo(n.controlChars,`${t}.controlChars`),ansiDigits:xo(n.ansiDigits,`${t}.ansiDigits`),assigned:xo(n.assigned,`${t}.assigned`),stripSpace:xo(n.stripSpace,`${t}.stripSpace`),collapseSpace:xo(n.collapseSpace,`${t}.collapseSpace`),badness:s}};var G8="karume-wan-umt5-tokenizer/1";var Tf=class{#e;#t;constructor(t){this.#e=t.promptClean,this.#t=new Ef(t.t5)}get maxLength(){return this.#t.maxLength}clean(t,n="prompt"){return L8(this.#e,t,n)}encode(t,n="prompt"){return this.#t.tokenize(this.clean(t,n),n)}},D8=(e,t="tokenizer")=>{let n=ta(e,t),o=as(n.format,`${t}.format`);if(o!==G8)throw new Error(`${t}: cannot read format ${o} (only ${G8} is read)`);return{t5:S$(n,t),promptClean:j8(n.promptClean,`${t}.promptClean`)}};var di="text_encoder",qL="gpu",Of=(e,t)=>{let n=e.textEncoder??qL;if(n!=="gpu"&&n!=="precomputed")throw new Error(`${t}: textEncoder '${String(n)}' is neither 'gpu' nor 'precomputed'`);return n},T$=(e,t,n,o)=>{if(n!=="gpu")return;let r=t.model??e.defaultModel;if(Object.hasOwn(e.models,r)&&!Object.hasOwn(e.models[r].weights,di))throw new Error(`${o}: the weights of model '${r}' have no umT5 component '${di}' (the default textEncoder "gpu" takes it. To run a distribution without umT5 on precomputed embeddings, use textEncoder: "precomputed")`)},UL="text_embeds",Rf="umt5_tokenizer",W8="\u8272\u8C03\u8273\u4E3D\uFF0C\u8FC7\u66DD\uFF0C\u9759\u6001\uFF0C\u7EC6\u8282\u6A21\u7CCA\u4E0D\u6E05\uFF0C\u5B57\u5E55\uFF0C\u98CE\u683C\uFF0C\u4F5C\u54C1\uFF0C\u753B\u4F5C\uFF0C\u753B\u9762\uFF0C\u9759\u6B62\uFF0C\u6574\u4F53\u53D1\u7070\uFF0C\u6700\u5DEE\u8D28\u91CF\uFF0C\u4F4E\u8D28\u91CF\uFF0CJPEG\u538B\u7F29\u6B8B\u7559\uFF0C\u4E11\u964B\u7684\uFF0C\u6B8B\u7F3A\u7684\uFF0C\u591A\u4F59\u7684\u624B\u6307\uFF0C\u753B\u5F97\u4E0D\u597D\u7684\u624B\u90E8\uFF0C\u753B\u5F97\u4E0D\u597D\u7684\u8138\u90E8\uFF0C\u7578\u5F62\u7684\uFF0C\u6BC1\u5BB9\u7684\uFF0C\u5F62\u6001\u7578\u5F62\u7684\u80A2\u4F53\uFF0C\u624B\u6307\u878D\u5408\uFF0C\u9759\u6B62\u4E0D\u52A8\u7684\u753B\u9762\uFF0C\u6742\u4E71\u7684\u80CC\u666F\uFF0C\u4E09\u6761\u817F\uFF0C\u80CC\u666F\u4EBA\u5F88\u591A\uFF0C\u5012\u7740\u8D70",FL=(e,t,n)=>{let{output:o}=b8(e,n,t.contextWidth);if(yo>t.contextRows)throw new Error(`${n}: umT5's valid-length upper limit ${yo} exceeds the DiT context row count ${t.contextRows}`);return{output:o}},z8=(e,t,n)=>{if(t==="gpu"&&!Object.hasOwn(e.assets,Rf))throw new Error(`${n}: the manifest assets have no umT5 tokenizer asset '${Rf}' (the textEncoder: "gpu" path reads it. To run on precomputed embeddings only, use textEncoder: "precomputed")`)},q8=(e,t,n,o)=>e==="gpu"?{route:e,contract:FL(t(di),n,o)}:{route:e},KL=(e,t,n)=>{if(e.contextWidth!==t.width)throw new Error(`${n}: '${ss}' width ${e.contextWidth} differs from the embedding asset width ${t.width}`);let o=Math.max(...t.entries.map(r=>r.tokens));if(o>e.contextRows)throw new Error(`${n}: embedding valid length ${o} exceeds the context row count ${e.contextRows}`)},U8=async(e,t,n,o,r,s)=>{let a=v8(Lu(s,"weights / assets",t,UL));KL(o,a,s);let i={kind:"precomputed"};if(e.route==="gpu"){await He(r);let c=new Tf(D8(DS(s,"weights / assets",t,Rf),Rf));if(c.maxLength!==yo)throw new Error(`${s}: the tokenizer asset's maxLength ${c.maxLength} differs from umT5's valid-length upper limit ${yo}`);try{c.encode(W8,"default negative")}catch(u){throw new Error(`${s}: the default negative (the official sample_neg_prompt) does not pass the tokenizer asset's check`,{cause:u})}i={kind:"gpu",encoder:c,component:n(di),contract:e.contract}}return{textEmbeds:a,text:i}},F8=(e,t)=>({resolve:(n,o)=>{let r=_8(e,n);if(r===void 0)throw new ee(`${o} is not in the text embedding asset's set (the precomputed path [textEncoder: "precomputed"] accepts only these ${e.entries.length} entries: ${e.entries.map(s=>s.name).join(" / ")} \u2014 match the original or the normalized text exactly. ${t}.prompts lists them)`);return r},defaultNegative:()=>{let n=e.entries.filter(o=>o.role==="negative");if(n.length!==1)throw new ee(`negativePrompt was omitted, but the asset has ${n.length} negative rows (only a single one becomes the default)`);return n[0]}}),K8=e=>({resolve:(t,n)=>e.encode(t,n),defaultNegative:()=>e.encode(W8,"negativePrompt (default)")}),V8=(e,t)=>({positive:v$(e.positive,t.contextRows,t.contextWidth),negative:e.negative===void 0?void 0:v$(e.negative,t.contextRows,t.contextWidth)}),H8=async(e,t,n,o,r,s)=>{let{dit:a}=e,i=e.onRunDiagnostics,c=[{ids:n.positive,label:"prompt"},...n.negative===void 0?[]:[{ids:n.negative,label:"negativePrompt"}]];await o({kind:"stage",component:"text_encoder",at:"start"});let u=await t.component.createSession(e.gpu,{}),l=[],d;try{for(let{ids:p,label:f}of c){await He(r);let h=await u.run(m8(p,h8(p.length)));if(i?.("text_encoder",u.diagnostics()),!Object.hasOwn(h,t.contract.output))throw new Error(`${s}: umT5 output '${t.contract.output}' is missing`);let m=g8(h[t.contract.output],p.length,a.contextRows,a.contextWidth),w=rs(m);if(w!==-1)throw new Error(`${s}: umT5 output (${f}, ${p.length} tokens) row ${Math.floor(w/a.contextWidth)}, column ${w%a.contextWidth} is non-finite (${m[w]}) \u2014 not passed to the DiT stage`);l.push(m)}}catch(p){throw d={error:p},p}finally{await ns([()=>{if(d!==void 0)throw d.error},()=>u.dispose()])}return await o({kind:"stage",component:"text_encoder",at:"end"}),{positive:l[0],negative:l.at(1)}};var X8=async e=>{let t=()=>{},n=new Promise(o=>{t=e.onLost(()=>o())});try{e.device.queue.submit([]),await Promise.race([e.device.queue.onSubmittedWorkDone(),n])}finally{t()}};var gn="vae_encoder_pre",Ao="vae_encoder_attn",Mn="vae_encoder_post",Q8=[gn,Ao,Mn],VL=3,HL=4,Y8=(e,t)=>e===1?t:`${e}${t}`,R$=(e,t,n)=>{let{inputs:o,outputs:r}=n.graph;if(o.length!==1||r.length!==1)throw new Error(`${e}: ${t} has ${o.length} inputs \u2192 ${r.length} outputs (only 1 \u2192 1 is built)`);let[s]=o,[a]=r,i=n$(e,n,a),c=[[`input '${s.name}'`,s.dtype],[`output '${a}'`,i.dtype]];for(let[u,l]of c)if(l!=="f32")throw new Error(`${e}: ${t} ${u} has dtype ${l}, not f32`);return{input:s.name,inputShape:s.shape,output:a,outputShape:i.shape}},el=(e,t,n,o,r,s)=>{let a=o.at(r);if(typeof a!="string"||!n.graph.symbols.includes(a))throw new Error(`${e}: ${t} ${s} axis ${r} is not a bare symbol (${String(a)})`);return a},XL=(e,t,n,o,r)=>{let s=n.at(o);if(typeof s!="number")throw new Error(`${e}: ${t} ${r} axis ${o} is not static (${String(s)})`);return s},O$=(e,t,n,o)=>{let r=[...n.graph.symbols].sort(),s=[...o].sort();if(r.length!==s.length||r.some((a,i)=>a!==s[i]))throw new Error(`${e}: ${t} symbols are [${n.graph.symbols.join(", ")}] (expected: [${o.join(", ")}])`)},Z8=(e,t,n)=>{let o=t.height/e.compression,r=t.width/e.compression;if(!Number.isInteger(o)||!Number.isInteger(r)||o<1||r<1)throw new Error(`${n}: ${t.width}\xD7${t.height} with the VAE encoder's spatial compression ${e.compression} does not give a latent of positive integers`);return{height:o,width:r,inputShape:[e.patchChannels,1,e.inputScale*o,e.inputScale*r]}},J8=(e,t,n,o)=>{let r=n.vaePatchSize,s=Qu(t,n),a=s/r;if(!Number.isInteger(a)||a<1)throw new Error(`${o}: spatial compression ${s} is not divisible by the patchify patch size ${r} (the scale of the VAE encoder input)`);let i=VL*r*r,c=R$(o,gn,e.pre),u=`output '${c.output}'`,l=XL(o,gn,c.outputShape,0,u),d=el(o,gn,e.pre,c.outputShape,2,u),p=el(o,gn,e.pre,c.outputShape,3,u);O$(o,gn,e.pre,[d,p]),hn(o,c.outputShape,[l,1,d,p],`${gn} ${u}`),hn(o,c.inputShape,[i,1,Y8(a,d),Y8(a,p)],`${gn} input '${c.input}'`);let f=R$(o,Ao,e.attn),h=el(o,Ao,e.attn,f.inputShape,1,`input '${f.input}'`);O$(o,Ao,e.attn,[h]);for(let[k,_]of[[`input '${f.input}'`,f.inputShape],[`output '${f.output}'`,f.outputShape]])hn(o,_,[l,h],`${Ao} ${k}`);let m=R$(o,Mn,e.post),w=`input '${m.input}'`,g=el(o,Mn,e.post,m.inputShape,2,w),$=el(o,Mn,e.post,m.inputShape,3,w);O$(o,Mn,e.post,[g,$]),hn(o,m.inputShape,[l,1,g,$],`${Mn} ${w}`),hn(o,m.outputShape,[t.latentChannels,1,g,$],`${Mn} output '${m.output}'`);let v={pre:{input:c.input,output:c.output},attn:{input:f.input,output:f.output,sequence:h},post:{input:m.input,output:m.output,height:g,width:$},hiddenChannels:l,latentChannels:t.latentChannels,patchChannels:i,inputScale:a,compression:s};for(let k of n.acceptedSizes)Z8(v,k,o);return v},YL=async(e,t,n,o,r,s)=>{let a=await e.beginBatch();try{await t.pre.enqueue({[o.pre.input]:{dtype:"f32",shape:r.inputShape,data:s}},{batch:a,copyOutputs:{[o.pre.output]:n.pre}}),await t.attn.enqueue({[o.attn.input]:n.pre},{batch:a,bindings:{[o.attn.sequence]:r.height*r.width},copyOutputs:{[o.attn.output]:n.attn}}),await t.post.enqueue({[o.post.input]:n.attn},{batch:a,bindings:{[o.post.height]:r.height,[o.post.width]:r.width},copyOutputs:{[o.post.output]:n.mu}})}catch(c){throw await a.finish().catch(()=>{}),c}return(await a.finishAndRead({mu:n.mu})).mu},eE=async(e,t,n,o,r,s)=>{let{contract:a}=e.vaeEncoder,i=Z8(a,t,s);if(t.shape.length!==i.inputShape.length||t.shape.some((w,g)=>w!==i.inputShape[g]))throw new Error(`${s}: the preprocessed condition image shape [${t.shape.join(", ")}] differs from the VAE encoder input [${i.inputShape.join(", ")}]`);let c=i.height*i.width,u=e.onRunDiagnostics;await o({kind:"stage",component:"vae_encoder",at:"start"});let l=[],d=[],p=async w=>{let g=await w.createSession(e.gpu,ii({},e.fusionRules));return l.push(g),g},f=async(w,g)=>{let $=await e.gpu.createResident(w*c*HL,g);return d.push($),$},h,m;try{let w={pre:await p(e.vaeEncoder.pre),attn:await p(e.vaeEncoder.attn),post:await p(e.vaeEncoder.post)},g={pre:await f(a.hiddenChannels,`wan ${gn}`),attn:await f(a.hiddenChannels,`wan ${Ao}`),mu:await f(a.latentChannels,`wan ${Mn}`)};await He(r);let $=await YL(e.gpu,w,g,a,i,t.pixels);u?.(gn,w.pre.diagnostics()),u?.(Ao,w.attn.diagnostics()),u?.(Mn,w.post.diagnostics());let v=new Float32Array($);h=$A(v,n.latents);let k=rs(h);if(k!==-1){let _=k%c;throw new Error(`${s}: condition image latent (after normalizing the VAE encoder's mu) channel ${Math.floor(k/c)}, position (x=${_%i.width}, y=${Math.floor(_/i.width)}) is non-finite (${h[k]}) \u2014 not passed to the DiT stage`)}}catch(w){throw m={error:w},w}finally{await ns([()=>{if(m!==void 0)throw m.error},...l.map(w=>()=>w.dispose()),...d.map(w=>()=>w.dispose()),()=>X8(e.gpu)])}return await o({kind:"stage",component:"vae_encoder",at:"end"}),h};var tE=(e,t)=>[gf,ci,ui,...t?[vo,_o]:[],...Q8,...e==="gpu"?[di]:[]],nE=(e,t)=>{let n=Object.hasOwn(e,vo),o=Object.hasOwn(e,_o);if(n!==o){let[r,s]=n?[vo,_o]:[_o,vo];throw new Error(`${t}: the weights carry '${r}' without '${s}' (the tile-32 VAE decoder is a pair \u2014 both roles or neither)`)}return n},oE=(e,t,n)=>{let o=t.model??e.defaultModel;if(!Object.hasOwn(e.models,o))return!1;let r=e.models[o],s=t.quant??r.defaultQuant;return Object.hasOwn(r.quants,s)?nE(r.quants[s].weights,`${n}: quant '${s}'`):!1},Pf={owner:"wan.Ti2vPipeline",pipeline:{name:iA,major:cA},generation:bA,sourcesExample:'SOURCES["wan2.2"] (@karume/models/wan)'},QL=(e,t,n,o,r,s,a)=>b$(e,F8(t,s),n,o,r,a),ZL=(e,t,n,o,r,s)=>b$(e,K8(t),n,o,r,s),JL={numerics:!1,linearCompute:!0,convCompute:!0,attentionCompute:!0,attentionScoreStorage:!0,packedStaticQuantize:!1,integerGemv:!1},rE=async(e,t,n)=>{let o=Of(n,e.owner),r=sf(t,`${e.owner}.fromPretrained`,e.sourcesExample),s=tA(n),a=await Cu(r,s);T$(a.manifest,n,o,e.owner);let i={...n.model===void 0?{}:{model:n.model},...n.quant===void 0?{}:{quant:n.quant}},c=ni(a.manifest,i),u=oE(a.manifest,i,e.owner),l={...n.gpu===void 0?{}:{gpu:n.gpu},...i,textEncoder:o,...n.onRunDiagnostics===void 0?{}:{onRunDiagnostics:n.onRunDiagnostics},...n.signal===void 0?{}:{signal:n.signal},...n.fusionRules===void 0?{}:{fusionRules:n.fusionRules}},{admitted:d,assets:p,open:f}=await eA(`${e.owner}.fromPretrained`,a,c,tE(o,u),async h=>{let m=await aE(e,a.manifest,h,l);return await jS(m.quant.requiredLimits,l.gpu,`${e.owner}: quant '${m.quantName}'`),m},{...s,...n.onProgress===void 0?{}:{onProgress:n.onProgress},...n.components===void 0?{}:{components:n.components}});return await iE(e,d,p,f,l)},sE=async(e,t,n)=>{let o=Of(n,e.owner);await He(n.signal),T$(t.manifest,n,o,e.owner);let r=i=>Lu(e.owner,"weights / assets",t.assets,i),s=await ZS(e.owner,t.assets,r,tE(o,oE(t.manifest,n,e.owner))),a=await aE(e,t.manifest,s,n);return await iE(e,a,t.assets,s,n)},aE=async(e,t,n,o)=>{await He(o.signal);let r=Of(o,e.owner),s=o.model??t.defaultModel;if(!Object.hasOwn(t.models,s))throw new Error(`${e.owner}: model '${s}' is not in the manifest (available: ${t.available.models.join(" / ")})`);let a=t.models[s],{name:i,major:c}=a.pipeline;if(i!==e.pipeline.name)throw new Error(`${e.owner}: the manifest's pipeline is '${i}/${c}' ('${e.pipeline.name}/${e.pipeline.major}' is required)`);if(c!==e.pipeline.major)throw new Error(`${e.owner}: pipeline '${i}/${c}' has an unsupported major (this implementation reads ${e.pipeline.name}/${e.pipeline.major})`);let u=uA(a.pipelineConfig),l=o.quant??a.defaultQuant;if(!Object.hasOwn(a.quants,l))throw new Error(`${e.owner}: quant '${l}' is not in the manifest (available: ${a.available.quants.join(" / ")})`);let d=a.quants[l];z8(a,r,e.owner);let p=MS(JL,d.session,{},`${e.owner}: quant '${l}'`),f=BS(d.gpuFeatures,p);o.gpu!==void 0&&(qw(f,o.gpu,`${e.owner}: quant '${l}'`),of(d.requiredLimits,o.gpu.limits,`${e.owner}: quant '${l}'`));let h=n(gf),m=vf(n(ci),n(ui));w$(m,e.generation,e.owner),$$(m,e.generation,e.owner);let w=nE(d.weights,`${e.owner}: quant '${l}'`)?d8({first:n(vo),next:n(_o)},{first:n(ci),next:n(ui)},m,e.generation,e.owner):void 0,g=dA(await GS(h.asset(AA))),$=RA(h,g,EA(m.latentChannels),e.generation.ditInputForm,e.owner),v=q8(r,n,$,e.owner),k=J8({pre:n(gn),attn:n(Ao),post:n(Mn)},m,e.generation,e.owner);return{config:u,quantName:l,quant:d,sessionOptions:p,gpuFeatures:f,layout:m,vaeTile32:w,ropeBase:g,dit:$,textEncoder:v,vaeEncoder:k}},iE=async(e,t,n,o,r)=>{let{config:s,quantName:a,sessionOptions:i,gpuFeatures:c,layout:u,ropeBase:l,dit:d}=t;await He(r.signal);let{textEmbeds:p,text:f}=await U8(t.textEncoder,n,o,d,r.signal,e.owner);await He(r.signal);let h=r.gpu??await ql(CS(c,i)),m=r.gpu===void 0;try{return await He(r.signal),LS(c,t.quant.requiredLimits,h,`${e.owner}: quant '${a}'`),{gpu:h,ownsGpu:m,config:s,quantName:a,sessionOptions:i,transformer:o(gf),vaeFirst:o(ci),vaeNext:o(ui),vaeEncoder:{pre:o(gn),attn:o(Ao),post:o(Mn),contract:t.vaeEncoder},layout:u,vaeTile32:t.vaeTile32===void 0?void 0:{...t.vaeTile32,first:o(vo),next:o(_o)},ropeBase:l,dit:d,textEmbeds:p,text:f,...r.fusionRules===void 0?{}:{fusionRules:r.fusionRules},...r.onRunDiagnostics===void 0?{}:{onRunDiagnostics:r.onRunDiagnostics}}}catch(w){throw m&&h.destroy(),w}},cE=e=>e.latents instanceof Float32Array?{...e,latents:Float32Array.from(e.latents)}:e,uE=async(e,t,n)=>{let{dit:o}=t,{onEvent:r,signal:s}=n,a=r===void 0?()=>Promise.resolve():async h=>{await r(h)},i,c,u={...t.vaeTile32===void 0?{}:{layout:t.vaeTile32.layout},quant:t.quantName};if(t.text.kind==="gpu"){let h=t.text,m=ZL(n,h.encoder,t.layout,t.config,e.generation,u);i=m,c=async()=>(await He(s),await H8(t,h,m,a,s,e.owner))}else{let h=QL(n,t.textEmbeds,t.layout,t.config,e.generation,e.owner,u);i=h,c=()=>Promise.resolve(V8(h,o))}let l;i.conditionImage!==void 0&&(await He(s),l=await eE(t,i.conditionImage,e.generation,a,s,e.owner));let d=await c();await He(s);let p=await OA(t,i,d,l,a,s,e.owner);await He(s);let f=await p8(t,i,p,e.generation,a,s,e.owner);return{frames:i.frames,width:i.width,height:i.height,fps:e.generation.fps,data:f}};var lE;lE=Symbol.asyncDispose;var Nf=class e{#e;#t=C$();#n;constructor(t){this.#e=t}static async fromPretrained(t,n={}){return new e(await rE(Pf,t,n))}static async fromAssets(t,n={}){return new e(await sE(Pf,t,n))}get prompts(){return this.#e.textEmbeds.entries.map(({name:t,role:n,prompt:o,normalized:r})=>({name:t,role:n,prompt:o,normalized:r}))}async generate(t){if(this.#n!==void 0)throw new Error("wan.Ti2vPipeline: cannot generate after dispose");let n=cE(t);return await this.#t(()=>uE(Pf,this.#e,n))}dispose(){return this.#n??=this.#t(()=>{this.#e.ownsGpu&&this.#e.gpu.destroy()}),this.#n}[lE](){return this.dispose()}};var dE=(e,t)=>{let{frames:n,width:o,height:r,data:s}=e;if(![n,o,r].every(c=>Number.isInteger(c)&&c>0))throw new RangeError(`Video size ${n} frames \xD7 ${o}\xD7${r} is not a positive integer`);if(!Number.isInteger(t)||t<0||t>=n)throw new RangeError(`Frame ${t} is outside [0, ${n})`);let a=o*r;if(s.length!==3*n*a)throw new Error(`Video element count ${s.length} does not match [3, ${n}, ${r}, ${o}]`);let i=new Uint8ClampedArray(a*4);for(let c=0;c<3;c+=1){let u=(c*n+t)*a;for(let l=0;l<a;l+=1){let d=s[u+l];if(!Number.isFinite(d))throw new Error(`Frame ${t}, pixel (x=${l%o}, y=${Math.floor(l/o)}): channel ${c} is non-finite`);i[l*4+c]=Math.round(Math.min(1,Math.max(0,d/2+.5))*255)}}for(let c=0;c<a;c+=1)i[c*4+3]=255;return i};export{Nf as Ti2vPipeline,dE as frameToRgba,PS as localDirectory};
