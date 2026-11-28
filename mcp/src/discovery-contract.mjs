/** Public discovery is descriptive data only, never an execution allowlist. */
export const REGISTRY_PATH='/mcp-discovery.json';
export const REGISTRY_VERSION='lumen-house-mcp-discovery/1';
const ORIGIN='https://lumenhouse.xyz';
const KINDS=new Set(['digital_download','snapshot_report','free_claim','human_agreement','marketplace_reference','workspace','public_research','metadata_only']);
const ROOT=/^\/(?:wares|tools|services|keepsakes)\/[a-z0-9][a-z0-9-]{0,95}$|^\/help-map$/;
const BASE=new Set(['/agents/index.md','/llms.txt']);
const META=new Set(['/catalog.json','/api/help-map/offer','/api/help-map/items']);
function fail(code='registry_schema_error'){const e=new Error(code);e.code=code;throw e;}
function object(x,keys){if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!keys.includes(k)))fail();}
function str(x,max,min=1){if(typeof x!=='string'||x.length<min||x.length>max||/[\x00-\x1f\x7f]/.test(x))fail();return x;}
function id(x){str(x,96);if(!/^[a-z0-9][a-z0-9-]*$/.test(x))fail();return x;}
function array(x,max){if(!Array.isArray(x)||x.length>max)fail('registry_limit');return x;}
function syntax(path){str(path,512);if(!/^\/[A-Za-z0-9_./-]+$/.test(path)||path.includes('//')||path.split('/').some(s=>s==='.'||s==='..'))fail('source_not_allowed');return path;}
function rootOf(path){return path.startsWith('/help-map/')?'/help-map':path.split('/').slice(0,3).join('/');}
function safeRoot(root){if(typeof root!=='string'||(!ROOT.test(root)||/(?:^|\/)(?:private|operator|internal|admin|api)(?:$|-)/i.test(root)))fail('source_not_allowed');return root;}
export function validateSourcePath(path,kind){syntax(path);if(kind==='metadata'){if(META.has(path))return path;safeRoot(rootOf(path));if(path!==rootOf(path)+'/index.json'&&path!==rootOf(path)+'/product.json')fail('source_not_allowed');return path;}
 if(kind!=='document')fail('source_not_allowed');if(BASE.has(path))return path;safeRoot(rootOf(path));const tail=path.slice(rootOf(path).length+1);if((tail!=='LICENSE'&&!/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(md|txt)$/.test(tail))||/(?:^|\/)(?:private|operator|internal|admin|api)(?:[./_-]|$)/i.test(tail)&&!(path.startsWith('/tools/')&&tail==='API.md'))fail('source_not_allowed');return path;}
function publicURL(value){str(value,1024);if(!value.startsWith(ORIGIN+'/'))fail('source_not_allowed');const path=value.slice(ORIGIN.length);syntax(path);const u=new URL(value);if(u.origin!==ORIGIN||u.username||u.password||u.search||u.hash||u.pathname!==path)fail('source_not_allowed');return value;}
export function validateRegistry(input){object(input,['schema_version','source_url','offers','guides']);if(input.schema_version!==REGISTRY_VERSION||input.source_url!==ORIGIN+'/catalog.json')fail();const ids=new Set(),docIds=new Map(),paths=new Map(),allDocs=new Map();
 function doc(d,root){object(d,['id','title','path','role','sha256']);id(d.id);str(d.title,200);validateSourcePath(d.path,'document');if(root!==undefined&&(!root||!d.path.startsWith(root+'/')))fail('source_not_allowed');if(d.path.endsWith('/LICENSE')&&(d.role!=='terms'||!d.sha256))fail('registry_unpinned_legal_document');if(!['guide','terms'].includes(d.role))fail('registry_duplicate_or_invalid_document');const fingerprint=JSON.stringify([d.id,d.title,d.path,d.role,d.sha256??null]);if((docIds.has(d.id)&&docIds.get(d.id)!==fingerprint)||(paths.has(d.path)&&paths.get(d.path)!==fingerprint))fail('registry_duplicate_or_invalid_document');docIds.set(d.id,fingerprint);paths.set(d.path,fingerprint);if(d.sha256!==undefined&&(typeof d.sha256!=='string'||! /^[a-f0-9]{64}$/.test(d.sha256)))fail();const normalized={id:d.id,title:d.title,path:d.path,role:d.role,...(d.sha256?{sha256:d.sha256}:{})};allDocs.set(d.id,normalized);if(allDocs.size>200)fail('registry_limit');return normalized;}
 function docs(items,max,root){const seen=new Set();return array(items,max).map(d=>{if(seen.has(d?.id))fail('registry_duplicate_or_invalid_document');seen.add(d?.id);return doc(d,root);});}
 const offers=array(input.offers,100).map(o=>{object(o,['id','name','type','description','url','source_path','checkout_kind','document_root','documents']);id(o.id);if(ids.has(o.id))fail('registry_duplicate_offer');ids.add(o.id);str(o.name,200);str(o.type,96);str(o.description,4000,0);publicURL(o.url);validateSourcePath(o.source_path,'metadata');if(o.document_root!==null)safeRoot(o.document_root);if(!META.has(o.source_path)&&rootOf(o.source_path)!==o.document_root)fail('source_not_allowed');str(o.checkout_kind,96);return{id:o.id,name:o.name,type:o.type,description:o.description,url:o.url,source_path:o.source_path,checkout_kind:KINDS.has(o.checkout_kind)?o.checkout_kind:'metadata_only',document_root:o.document_root,documents:docs(o.documents,12,o.document_root)};});
 for(const g of array(input.guides,200)){if(!BASE.has(g?.path)&&!allDocs.has(g?.id))fail('registry_orphan_document');}docs(input.guides,200);const guides=[...allDocs.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);return{schema_version:REGISTRY_VERSION,source_url:ORIGIN+'/catalog.json',offers,guides};}
// Publication scope takes precedence over a contradictory public MCP declaration.
// Checkout/payment readiness is deliberately not a publication scope signal.
export function isExplicitlyNonpublic(x,depth=0){
 if(depth>4||!x||typeof x!=='object'||Array.isArray(x))return true;
 for(const key of ['private','hidden','disabled','withdrawn'])if(Object.hasOwn(x,key)&&x[key]!==false)return true;
 for(const key of ['public','enabled','published'])if(Object.hasOwn(x,key)&&x[key]!==true)return true;
 if(Object.hasOwn(x,'visibility')&&x.visibility!=='public')return true;
 for(const key of ['status','publication_status','release_stage']){
  const value=x[key];
  if(value!==undefined&&typeof value!=='string')return true;
  if(typeof value==='string'&&/^(?:private|hidden|internal|unpublished|draft|operator|disabled|withdrawn|deleted|removed|archived|not[_-]public)(?:$|[_-])/i.test(value.trim()))return true;
 }
 return Object.hasOwn(x,'mcp')?isExplicitlyNonpublic(x.mcp,depth+1):false;
}
export function buildDiscoveryRegistry(catalog){if(!catalog||typeof catalog!=='object'||Array.isArray(catalog))fail();const offers=[];for(const key of ['offers','services','marketplace_listings'])for(const x of array(catalog[key]??[],1000)){if(!x||typeof x!=='object')fail();const m=x.mcp;if(!m||m.visibility!=='public'||m.enabled!==true||isExplicitlyNonpublic(x)||isExplicitlyNonpublic(m))continue;object(m,['visibility','enabled','source_path','checkout_kind','document_root','documents']);offers.push({id:x.id,name:x.name,type:x.type,description:x.description??'',url:x.url?.startsWith(ORIGIN+'/')?x.url:x.documentation?.html,source_path:m.source_path,checkout_kind:m.checkout_kind,document_root:m.document_root,documents:m.documents});}return validateRegistry({schema_version:REGISTRY_VERSION,source_url:ORIGIN+'/catalog.json',offers,guides:catalog.mcp_guides??[]});}
