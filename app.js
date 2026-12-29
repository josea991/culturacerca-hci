/* CulturaCerca · lógica del prototipo (datos de ejemplo, sin servidor) */
const EVENTOS = [
  {id:1,titulo:'Noche de jazz en el Auditorio',cat:'Concierto',fecha:'2027-01-02',txt:'Sáb 2 ene · 21:00',largo:'Sábado 2 de enero · 21:00',km:1.2,precio:12,lugar:'Auditorio Municipal',desc:'Una velada de jazz en directo.'},
  {id:2,titulo:'La casa de Bernarda Alba',cat:'Teatro',fecha:'2027-01-03',txt:'Dom 3 ene · 19:00',largo:'Domingo 3 de enero · 19:00',km:2.4,precio:10,lugar:'Teatro Ciudad',desc:'Obra de teatro clásica.'},
  {id:3,titulo:'Mirada contemporánea',cat:'Exposición',fecha:'2027-01-31',txt:'Hasta 31 ene',largo:'Hasta el 31 de enero',km:3.0,precio:0,lugar:'Sala de Exposiciones',desc:'Exposición de arte contemporáneo.'},
  {id:4,titulo:'Danza en el Puerto',cat:'Danza',fecha:'2027-01-08',txt:'Vie 8 ene · 20:00',largo:'Viernes 8 de enero · 20:00',km:4.1,precio:8,lugar:'Puerto Deportivo',desc:'Espectáculo de danza al aire libre.'},
  {id:5,titulo:'Ciclo de cine de verano',cat:'Cine',fecha:'2027-01-12',txt:'Mar 12 ene · 22:00',largo:'Martes 12 de enero · 22:00',km:2.0,precio:0,lugar:'Cine al aire libre',desc:'Ciclo de cine gratuito.'},
  {id:6,titulo:'Ruta de arte urbano',cat:'Exposición',fecha:'2027-01-10',txt:'Dom 10 ene · 11:00',largo:'Domingo 10 de enero · 11:00',km:0.8,precio:0,lugar:'Casco antiguo',desc:'Recorrido guiado por murales.'}
];
const CATEGORIAS = ['Concierto','Teatro','Exposición','Cine','Danza'];
const TITULOS = {inicio:'Inicio',buscar:'Buscar','mi-lista':'Mi lista',perfil:'Perfil'};

const estado = {guardados:new Set([1,2,3]), cats:new Set(), precio:'todos', gratis:false, finde:false,
  texto:'', desde:'2027-01-02', hasta:'2027-01-03', radio:5, anterior:'inicio', actual:null};
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];

function filtrar(){
  return EVENTOS.filter(e=>{
    if(estado.texto && !(e.titulo+e.cat).toLowerCase().includes(estado.texto.toLowerCase())) return false;
    if(estado.cats.size && !estado.cats.has(e.cat)) return false;
    if((estado.gratis||estado.precio==='gratis') && e.precio!==0) return false;
    if(estado.precio==='pago' && e.precio===0) return false;
    if(estado.finde && !['2027-01-02','2027-01-03'].includes(e.fecha)) return false;
    return e.km<=estado.radio;
  });
}

function tarjeta(e,modo){
  const li=document.createElement('li'); li.className='tarjeta';
  const img=document.createElement('div'); img.className='imagen'; img.setAttribute('role','img');
  img.setAttribute('aria-label','Cartel de '+e.titulo);
  const cuerpo=document.createElement('div');
  const meta = modo==='lista'? e.txt : `${e.txt} · ${e.km.toString().replace('.',',')} km`;
  cuerpo.innerHTML=`<h2><a href="#detalle-${e.id}">${e.titulo}</a></h2>
    <p class="meta">${meta}</p><div class="pie-tarjeta"><span class="etiqueta">${e.cat}</span></div>`;
  const b=document.createElement('button'); b.type='button'; b.className='boton-guardar';
  if(modo==='lista'){ b.textContent='Quitar'; b.setAttribute('aria-label','Quitar '+e.titulo+' de mi lista');
    b.onclick=()=>{estado.guardados.delete(e.id); pintarLista(); anunciar('Evento quitado de Mi lista');}; }
  else { const g=estado.guardados.has(e.id); b.textContent=g?'Guardado':'Guardar';
    b.setAttribute('aria-pressed',g); b.setAttribute('aria-label',(g?'Quitar de mi lista: ':'Guardar: ')+e.titulo);
    b.onclick=()=>{alternar(e.id); pintarInicio();}; }
  $('.pie-tarjeta',cuerpo).append(b); li.append(img,cuerpo); return li;
}
function alternar(id){ estado.guardados.has(id)?estado.guardados.delete(id):estado.guardados.add(id); }
function anunciar(t){ const c=$('#contador'); if(c) c.textContent=t; }

function pintarInicio(){
  const r=filtrar(), ul=$('#lista-eventos'); ul.replaceChildren(...r.map(e=>tarjeta(e,'inicio')));
  $('#contador').textContent=`${r.length} eventos encontrados`;
  $('#ver-resultados').textContent=`Ver ${r.length} resultados`;
}
function pintarLista(){
  const lista=EVENTOS.filter(e=>estado.guardados.has(e.id)), ul=$('#lista-guardados');
  ul.replaceChildren(...lista.map(e=>tarjeta(e,'lista')));
  $('#n-prox').textContent=lista.length; $('#vacio').hidden=lista.length>0;
}
function pintarDetalle(id){
  const e=EVENTOS.find(x=>x.id===id); if(!e) return; estado.actual=e;
  $('#det-imagen').setAttribute('aria-label','Cartel de '+e.titulo);
  $('#det-cat').textContent=e.cat; $('#t-detalle').textContent=e.titulo;
  $('#det-fecha').textContent=e.largo;
  $('#det-lugar').textContent=`${e.lugar} · a ${e.km.toString().replace('.',',')} km`;
  $('#det-desc').textContent=e.desc;
  $('#det-precio').textContent=e.precio? `Entrada desde ${e.precio} €`:'Entrada gratuita';
  actualizarBotonDetalle(); $('#det-aviso').textContent='';
}
function actualizarBotonDetalle(){
  const g=estado.guardados.has(estado.actual.id), b=$('#det-guardar');
  b.textContent=g?'Quitar de mi lista':'Añadir a mi lista'; b.setAttribute('aria-pressed',g);
}

function mostrar(){
  const h=location.hash.slice(1)||'inicio';
  const detalle=h.startsWith('detalle-'), vista=detalle?'detalle':(h==='filtros'?'filtros':h);
  if(detalle) pintarDetalle(+h.split('-')[1]); else estado.anterior=h;
  $$('.vista').forEach(s=>s.hidden = s.id!=='vista-'+vista);
  if(vista==='inicio') pintarInicio(); if(vista==='mi-lista') pintarLista();
  const nav=['inicio','buscar','mi-lista','perfil'].includes(vista)?vista:'inicio';
  $$('[data-nav]').forEach(a=>a.dataset.nav===nav? a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const m=$('#migas'), nombre=detalle&&estado.actual?estado.actual.titulo:TITULOS[vista]||'Filtros';
  m.innerHTML = vista==='inicio'? 'Inicio › Eventos cerca de ti'
    : detalle? `<a href="#inicio">Inicio</a> › <a href="#inicio">${estado.actual.cat}</a> › ${nombre}`
    : `<a href="#inicio">Inicio</a> › ${nombre}`;
  document.title=`${nombre} · CulturaCerca`; $('#contenido').focus({preventScroll:true}); scrollTo(0,0);
}

function iniciar(){
  $('#buscador').addEventListener('input',e=>{estado.texto=e.target.value; pintarInicio();});
  $('#abrir-filtros').onclick=()=>location.hash='#filtros';
  $$('[data-rapido]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.rapido; estado[k==='gratis'?'gratis':'finde']=!estado[k==='gratis'?'gratis':'finde'];
    b.setAttribute('aria-pressed',estado[k==='gratis'?'gratis':'finde']); pintarInicio();});
  const cc=$('#chips-categoria');
  CATEGORIAS.forEach(c=>{const b=document.createElement('button'); b.type='button'; b.className='chip';
    b.textContent=c==='Concierto'?'Conciertos':c==='Exposición'?'Exposiciones':c; b.setAttribute('aria-pressed','false');
    b.onclick=()=>{estado.cats.has(c)?estado.cats.delete(c):estado.cats.add(c); b.setAttribute('aria-pressed',estado.cats.has(c)); pintarInicio();};
    cc.append(b);});
  $$('[data-precio]').forEach(b=>b.onclick=()=>{estado.precio=b.dataset.precio;
    $$('[data-precio]').forEach(x=>x.setAttribute('aria-pressed',x===b)); pintarInicio();});
  $('#radio').addEventListener('input',e=>{estado.radio=+e.target.value; $('#radio-val').textContent=e.target.value; pintarInicio();});
  $('#form-filtros').addEventListener('submit',e=>{e.preventDefault(); location.hash='#inicio';});
  $('#volver').onclick=()=>{location.hash='#'+estado.anterior;};
  $('#det-guardar').onclick=()=>{alternar(estado.actual.id); actualizarBotonDetalle();
    $('#det-aviso').textContent=estado.guardados.has(estado.actual.id)?'Evento añadido a Mi lista':'Evento quitado de Mi lista';};
  $('#det-reservar').onclick=()=>{$('#det-aviso').textContent='Reserva simulada: función opcional no implementada.';};
  $$('[data-lista]').forEach(b=>b.onclick=()=>{
    $$('[data-lista]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    if(b.dataset.lista==='pasados'){$('#lista-guardados').replaceChildren(); $('#vacio').textContent='No hay eventos pasados.'; $('#vacio').hidden=false;}
    else {$('#vacio').textContent='Todavía no has guardado ningún evento.'; pintarLista();}});
  addEventListener('hashchange',mostrar); mostrar();
}
document.addEventListener('DOMContentLoaded',iniciar);
