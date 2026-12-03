'use strict';
import { skillsCatalog, skillsRepository, skillsRef, resolveSkill, installPrompt } from './skill-catalog.js';
import { windowsShortcuts } from './windows-shortcuts.js';
const $=s=>document.querySelector(s),KEY='command-pocket.v2',LEGACY_KEY='command-pocket.v1',types={skill:['✦','スキル'],shortcut:['⌘','ショートカット'],shell:['>_','シェルコマンド']};
const seed=[
['レビュー提出・マージ（pullなし）','skill','ChatGPT / Codex','レビュー提出からマージ、ブランチ削除まで。','gh-review-mergeスキルを使って、直前のレビューを記録・commit・pushし、正式なSubmit reviewを行ってください。条件を満たす場合はマージと作業ブランチの安全な削除まで進めてください。ローカルmainのpull・更新は行わないでください。\n対象PR：{{PR_URL}}',['GitHub','pullなし'],true],
['レビュー記録・提出だけ','skill','ChatGPT / Codex','作成済みのレビューをPRに記録して提出する。','gh-commit-submit-reviewスキルを使って、直前のレビューを文書としてcommit・pushし、正式なSubmit reviewを行ってください。提出までで終了してください。\n対象PR：{{PR_URL}}',['GitHub','レビュー'],true],
['レビュー提出からmain更新まで','skill','ChatGPT / Codex','提出・マージ・後片付け・ローカルmain更新。','gh-review-merge-syncスキルを使って、直前のレビューを記録・commit・pushし、正式なSubmit reviewを行ってください。条件を満たす場合はマージ・作業ブランチ削除・指定ローカルmainのfast-forward更新まで進めてください。\n対象PR：{{PR_URL}}\nローカルリポジトリ：{{REPO_PATH}}',['GitHub','main更新'],false],
['ローカルmainを更新','skill','ChatGPT / Codex','pull-mainの手順でローカルmainを安全に更新。','pull-mainスキルを使って、対象リポジトリのローカルmainを安全に更新してください。\n対象：{{REPO_PATH}}',['Git','同期'],false],
['作業ツリーを確認','shell','Git','変更・ステージ状態・現在ブランチを短く表示。','git status --short --branch',['確認','Git'],true],
['最近のコミットを見る','shell','Git','直近10件の履歴をコンパクトに表示する。','git log --oneline -10',['履歴','Git'],false],
['変更内容を確認','shell','Git','まだステージしていない変更の差分を見る。','git diff',['差分','確認'],false],
['現在のフォルダを確認','shell','PowerShell','いま操作している場所のパスを表示する。','Get-Location',['フォルダ','確認'],false],
['ファイル一覧を表示','shell','PowerShell','現在のフォルダのファイルとサブフォルダを表示。','Get-ChildItem',['フォルダ','一覧'],false],
['クリップボード履歴','shortcut','Windows','以前コピーしたテキストを選んで貼り付ける。','Win + V',['コピー','時短'],true],
['コマンドパレット','shortcut','VS Code','コマンドを名前で探して実行する。','Ctrl + Shift + P',['エディタ','検索'],false],
['ファイルをすばやく開く','shortcut','VS Code','ファイル名を入力して目的のファイルへ移動。','Ctrl + P',['エディタ','移動'],false],
['破綻探索・収束判断レビュー','skill','ChatGPT / Codex','破綻条件を独立に探索し、証拠と残余リスクからレビューを収束。','failure-convergence-reviewスキルを使って、対象PRの破綻条件を独立に調べ、重大度・証拠・残余リスクに基づきマージ推奨と終了条件を示してください。レビューのみ行い、コード変更・投稿・マージはしないでください。\n対象PR：{{PR_URL}}',['GitHub','レビュー','収束'],false],
['根本原因・制約再評価レビュー','skill','ChatGPT / Codex','難航する問題の根本原因を調べ、過去の実装制約を見直す。','root-cause-reviewスキルを使って、現在の問題の根本原因を深掘りし、過去の実装制約が足枷になっていないか再評価してください。安全上の不変条件は維持し、推奨解決策と受入条件を提案してください。レビューのみ行い、コード変更・投稿・マージはしないでください。\n対象PR：{{PR_URL}}',['GitHub','根本原因','設計'],false]
].map((a,i)=>({id:'seed-'+i,title:a[0],type:a[1],env:a[2],description:a[3],content:a[4],tags:a[5],favorite:a[6]}));
let items=[...seed,...windowsShortcuts],active='all',editing=null,copyItem=null,toastTimer;
function valid(x){return x&&typeof x.id==='string'&&x.id.length<=150&&typeof x.title==='string'&&x.title.trim()&&x.title.length<=100&&Object.hasOwn(types,x.type)&&typeof x.env==='string'&&x.env.length<=80&&typeof x.description==='string'&&x.description.length<=250&&typeof x.content==='string'&&x.content.trim()&&x.content.length<=20000&&Array.isArray(x.tags)&&x.tags.length<=30&&x.tags.every(t=>typeof t==='string'&&t.length<=200)&&typeof x.favorite==='boolean'}
function readItems(raw){
  const data=JSON.parse(raw);
  if(!Array.isArray(data)||!data.every(valid)||new Set(data.map(x=>x.id)).size!==data.length)throw Error();
  return data;
}
function shortcutKey(content){
  return content.replace(/[−－]/g,'-').replace(/\s+/g,'').toLocaleLowerCase();
}
try{
  const saved=localStorage.getItem(KEY);
  const legacy=saved===null?localStorage.getItem(LEGACY_KEY):null;
  if(saved!==null){
    items=readItems(saved);
  }else if(legacy!==null){
    const existing=readItems(legacy);
    const knownIds=new Set(existing.map(item=>item.id));
    const knownKeys=new Set(existing
      .filter(item=>item.type==='shortcut'&&/^windows(?: 11)?$/i.test(item.env.trim()))
      .map(item=>shortcutKey(item.content)));
    const extraSkills=seed.slice(12,14).filter(item=>!knownIds.has(item.id));
    const extraShortcuts=windowsShortcuts.filter(item=>!knownIds.has(item.id)&&!knownKeys.has(shortcutKey(item.content)));
    items=[...existing,...extraSkills,...extraShortcuts];
  }
}catch{
  setTimeout(()=>toast('保存データを読み込めなかったため、初期サンプルを表示しています。'),100);
}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4000)}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));items=next;render();return true}catch{toast('保存できませんでした。ブラウザの保存設定・空き容量を確認してください。');return false}}
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function render(){const nav=$('#nav');nav.replaceChildren();for(const [id,icon,label]of [['all','▦','すべてのアイテム'],['favorite','☆','お気に入り'],['skill','✦','スキル'],['shortcut','⌘','ショートカット'],['shell','>_','シェルコマンド']]){let b=el('button',id===active?'active':'');b.type='button';b.append(el('span','',icon),el('span','',label),el('span','nav-count',String(items.filter(x=>id==='all'||id==='favorite'?id==='all'||x.favorite:x.type===id).length)));b.setAttribute('aria-pressed',String(active===id));b.onclick=()=>{active=id;render()};nav.append(b)}
let env=$('#env'),before=env.value;env.replaceChildren(new Option('すべての環境',''));for(let v of [...new Set(items.map(x=>x.env))].sort())env.add(new Option(v,v));env.value=before;
let q=$('#search').value.trim().toLocaleLowerCase();let list=items.filter(x=>(active==='all'||(active==='favorite'?x.favorite:x.type===active))&&(!env.value||x.env===env.value)&&[x.title,x.description,x.content,x.env,...x.tags].join(' ').toLocaleLowerCase().includes(q));
list.sort((a,b)=>Number(b.favorite)-Number(a.favorite));
$('#collection-title').replaceChildren(document.createTextNode({all:'すべてのアイテム',favorite:'お気に入り',skill:'スキル',shortcut:'ショートカット',shell:'シェルコマンド'}[active]+' '),el('span','',String(list.length)));$('#empty').hidden=!!list.length;$('#cards').replaceChildren();for(let item of list){let card=el('article','card'),top=el('div','card-top'),pin=el('label','favorite'),fav=el('input');
fav.type='checkbox';
fav.checked=item.favorite;
fav.dataset.itemId=item.id;
fav.setAttribute('aria-label',item.title+'を上部に固定');
pin.append(fav,el('span','','上部に固定'));
fav.onchange=()=>{
  const next=items.map(x=>x.id===item.id?{...x,favorite:fav.checked}:x);
  if(!persist(next)){fav.checked=item.favorite;return}
  const moved=$('#cards input[data-item-id="'+CSS.escape(item.id)+'"]');
  (moved??$('#nav button.active'))?.focus();
};
top.append(el('span','type-icon '+item.type,types[item.type][0]),el('span','type-name',types[item.type][1]),pin);let tags=el('div','tags');for(let tag of item.tags)tags.append(el('span','tag',tag));let matchedSkill=resolveSkill(item);let bottom=el('div','card-bottom'),edit=el('button','edit','編集'),copy=el('button','copy',item.type==='skill'?'▣ 呼び出し文':'▣ コピー');edit.setAttribute('aria-label',item.title+'を編集');copy.setAttribute('aria-label',item.title+'をコピー');edit.onclick=()=>openEditor(item);copy.onclick=()=>startCopy(item);bottom.append(el('span','environment',item.env),edit,copy);card.append(top,el('h3','',item.title),el('p','description',item.description),el('pre','snippet',item.content),tags);if(matchedSkill){let source=el('div','skill-source'),link=el('a','','正本 ↗'),install=el('button','install-item','導入・更新確認');link.href=skillsRepository+'/tree/'+skillsRef+'/skills/'+matchedSkill.name;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',matchedSkill.name+'の正本を開く');install.setAttribute('aria-label',matchedSkill.name+'の導入・更新確認');install.onclick=()=>openInstall(matchedSkill.name);source.append(link,install);card.append(source)}card.append(bottom);$('#cards').append(card)}}
function openEditor(item){editing=item?.id??null;$('#form').reset();$('#editor-title').textContent=item?'アイテムを編集':'アイテムを登録';$('#delete').hidden=!item;if(item){for(let k of ['title','type','env','description','content'])$('#form').elements[k].value=item[k];$('#form').elements.tags.value=item.tags.join(', ')}else $('#form').elements.env.value='ChatGPT / Codex';$('#editor').showModal()}
for(const skill of skillsCatalog)$('#install-target').add(new Option(skill.label+' / '+skill.name,skill.name));
$('#skills-repo-link').href=skillsRepository;
$('#skills-version-link').href=skillsRepository+'/tree/'+skillsRef;
function openInstall(target='all'){$('#install-target').value=target;$('#install-preview').value=installPrompt(target);$('#install-dialog').showModal()}
$('#install-all').onclick=()=>openInstall();
$('#install-target').onchange=e=>{$('#install-preview').value=installPrompt(e.target.value)};
$('#install-copy').onclick=async()=>{if(!await copyText($('#install-preview').value)){$('#install-preview').focus();$('#install-preview').select()}};
$('#add').onclick=()=>openEditor();document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());$('#form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),old=items.find(x=>x.id===editing),item={id:editing||crypto.randomUUID(),title:f.get('title').trim(),type:f.get('type'),env:f.get('env').trim(),description:f.get('description').trim(),content:f.get('content').trim(),tags:[...new Set(f.get('tags').split(/[,、]/).map(x=>x.trim()).filter(Boolean))],favorite:old?.favorite??false};if(!valid(item)){toast('名前・環境・内容とタグの長さを確認してください。');return}if(persist(editing?items.map(x=>x.id===editing?item:x):[item,...items])){$('#editor').close();toast('保存しました')}};
$('#delete').onclick=()=>{if(confirm('このアイテムを削除しますか？')&&persist(items.filter(x=>x.id!==editing))){$('#editor').close();toast('削除しました')}};
function variables(content){return [...new Set([...content.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)].map(x=>x[1]))]}
function startCopy(item){copyItem=item;let vars=variables(item.content);if(!vars.length){copyText(item.content).then(ok=>{if(!ok)openCopy(item)});return}openCopy(item)}
function openCopy(item){$('#copy-title').textContent=item.title;$('#variables').replaceChildren();for(let name of variables(item.content)){let label=el('label','',name),input=el('input');input.dataset.variable=name;input.placeholder=name==='PR_URL'?'https://github.com/owner/repo/pull/123':name;input.oninput=updatePreview;label.append(input);$('#variables').append(label)}updatePreview();$('#copy-dialog').showModal()}
function updatePreview(){let values=new Map([...$('#variables').querySelectorAll('input')].map(x=>[x.dataset.variable,x.value]));$('#copy-preview').value=copyItem.content.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g,(m,k)=>values.get(k)||m)}
async function copyText(text){try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(text);toast('コピーしました。貼り付けて使えます。');return true}catch{toast('自動コピーできません。表示された本文を選択してコピーしてください。');return false}}
$('#copy-final').onclick=async()=>{let missing=[...$('#variables').querySelectorAll('input')].find(x=>!x.value.trim());if(missing){missing.focus();toast('差し替える値を入力してください。');return}let ok=await copyText($('#copy-preview').value);if(ok)$('#copy-dialog').close();else{$('#copy-preview').focus();$('#copy-preview').select()}};
$('#search').oninput=render;$('#env').onchange=render;document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('#search').focus()}});
$('#export').onclick=()=>{let blob=new Blob([JSON.stringify({schema:'command-pocket/v1',exportedAt:new Date().toISOString(),items},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='command-pocket-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('バックアップを書き出しました')};
$('#import').onclick=()=>$('#file').click();$('#file').onchange=async e=>{let file=e.target.files[0];try{if(!file)return;if(file.size>5000000)throw Error('サイズが大きすぎます（上限5MB）。');let data=JSON.parse(await file.text());if(data.schema!=='command-pocket/v1'||!Array.isArray(data.items)||data.items.length>2000||!data.items.every(valid)||new Set(data.items.map(x=>x.id)).size!==data.items.length)throw Error('バックアップの形式が正しくありません。');if(confirm('現在の'+items.length+'件を、バックアップの'+data.items.length+'件で置き換えます。続けますか？')&&persist(data.items)){active='all';$('#search').value='';$('#env').value='';render();toast('バックアップを読み込みました')}}catch(err){toast(err instanceof SyntaxError?'JSONを読み取れませんでした。':err.message)}finally{e.target.value=''}};
render();
