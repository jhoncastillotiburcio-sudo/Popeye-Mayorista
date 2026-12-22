// Funciona sin servidor, tanto con doble clic como en un subdirectorio de GitHub.
"use strict"
const $ = id => document.getElementById(id)
const datos = window.POPEYE || { ofertas: [] }
const ofertas = datos.ofertas
const titulos = {
  promociones: "Promociones", productos: "Productos",
  comparar: "Comparar ofertas", flyers: "Flyers", guardados: "Guardados"
}
const trazos = {
  etiqueta:'M3 4h9l9 9-8 8-10-10z M8 8h.1',
  caja:'M12 2 2 7.5v9L12 22l10-5.5v-9z M2 7.5l10 5.6 10-5.6 M12 13v9 M7 5l10 5.5',
  balanza:'M12 3v17M7 21h10M3 6h18 M5 6l-4 9q4 4 8 0z M19 6l-4 9q4 4 8 0z',
  foto:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2z M21 15l-5-5L5 21 M8 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  corazon:'M12 21 3.7 12.6C-2 6.4 6 .3 12 6.6 18 .3 26 6.4 20.3 12.6Z',
  buscar:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  abajo:'M6 9l6 6 6-6', cerrar:'M6 6l12 12 M18 6 6 18',
  descargar:'M12 3v12 M7 10l5 5 5-5 M3 15v5h18v-5',
  ancla:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 1 0 0 5 M12 7v15 M8 10h8 M2 14q2 7 10 8 8-1 10-8 M2 17v-3l3 1 M22 17v-3l-3 1',
  copiar:'M9 9h12v12H9Z M15 6V3H3v12h3'
}
function icono(tipo) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+trazos[tipo]+'"/></svg>'
}
document.querySelectorAll("[data-icon]").forEach(i => i.innerHTML = icono(i.dataset.icon))
function nodo(tag, clase, texto) {
  const el = document.createElement(tag)
  if (clase) el.className = clase
  if (texto !== undefined) el.textContent = texto
  return el
}
function boton(nombre, clase, accion, simbolo) {
  const b = nodo("button", clase, nombre)
  if (simbolo) {
    b.title = nombre
    b.setAttribute("aria-label", nombre)
    b.innerHTML = icono(simbolo)
  }
  b.onclick = accion
  return b
}
const pesos = n => "$" + n.toLocaleString("es-AR", {maximumFractionDigits:2})
const limpiar = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
const porUnidad = o => o.precio / o.unidades
function descripcion(o) {
  const paquete = o.presentacion === "Unidad" ? "Unidad" : o.presentacion+" x "+o.unidades+" u."
  return [o.contenido,paquete,o.temporada].filter(Boolean).join(" · ")
}
function condicion(o){
  const plurales = {Pack:"packs",Caja:"cajas",Bulto:"bultos",Palet:"palets",Unidad:"unidades"}
  return o.minimo>1 ? "Desde "+o.minimo+" "+plurales[o.presentacion] : ""
}
function foto(o) {
  const img = new Image()
  img.alt = o.nombre
  img.onerror = () => { img.onerror=null; img.src="img/ancla.svg" }
  img.src = o.foto || "img/ancla.svg"
  return img
}
// Accesos del visitante. No cambian los datos del catálogo.
const clave = "popeye-favoritos-"+location.pathname
let favoritos = new Set()
try { favoritos = new Set(JSON.parse(localStorage.getItem(clave)||"[]")) } catch {}
const comparados = new Set()
function alternar(grupo,id) {
  if (grupo.has(id)) grupo.delete(id)
  else grupo.add(id)
  try { localStorage.setItem(clave,JSON.stringify([...favoritos])) } catch {}
  pintar()
}
let pagina, categoria = ""
const categorias = [...new Set(ofertas.map(o => o.categoria))]
for (const cat of ["",...categorias]) {
  const b = boton(cat || "Todas","",()=>{ categoria=cat; pintar() })
  b.dataset.cat = cat
  $("categorias").append(b)
}
// Primeros cuatro productos con foto del encabezado, en orden de composición.
const conFoto = ofertas.filter(o=>o.foto)
for (const i of [0,1,3,2]) if (conFoto[i]) $("bodegon").append(foto(conFoto[i]))
$("aviso").textContent = datos.ejemplo ? "Catálogo de muestra · Fotos y precios ilustrativos" : "Precios en pesos argentinos · Sujetos a disponibilidad"
function cambiarPagina() {
  const hash = location.hash.slice(1)
  pagina = Object.hasOwn(titulos, hash) ? hash : "promociones"
  document.querySelectorAll("header a:not(.marca)").forEach(a=>{
    if (a.hash === "#"+pagina) a.setAttribute("aria-current","page")
    else a.removeAttribute("aria-current")
  })
  $("portada").hidden = pagina!=="promociones"
  $("titulo").textContent = titulos[pagina]
  reiniciar()
  window.scrollTo(0,0)
}
function reiniciar() {
  categoria = ""
  $("texto").value = $("presentacion").value = ""
  $("orden").value = pagina==="productos" ? "az" : pagina==="comparar" ? "unidad" : "original"
  pintar()
}
function pintar(){
  $("total").textContent = ofertas.filter(o=>favoritos.has(o.id)).length
  for (const b of $("categorias").children) {
    b.classList.toggle("activo",b.dataset.cat===categoria)
    b.setAttribute("aria-pressed",String(b.dataset.cat===categoria))
  }
  const q = limpiar($("texto").value.trim())
  const unidad = $("presentacion").value
  const comparar = pagina==="comparar"
  let lista = ofertas.filter(o=>
    (!categoria || categoria===o.categoria) && (!unidad || unidad===o.presentacion) &&
    limpiar([o.nombre,o.categoria,descripcion(o),o.precio].join(" ")).includes(q) &&
    (pagina!=="guardados" || favoritos.has(o.id)) &&
    (!comparar || !comparados.size || comparados.has(o.id)))
  const ordenar = $("orden").value
  if (ordenar==="az") lista.sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"))
  if (ordenar==="precio") lista.sort((a,b)=>a.precio-b.precio)
  if (ordenar==="unidad") lista.sort((a,b)=>porUnidad(a)-porUnidad(b))
  const caja = $("resultados")
  caja.className = comparar ? "comparacion" : pagina==="flyers" ? "grilla afiches" : "grilla"
  caja.replaceChildren()
  const ayuda = $("ayuda")
  ayuda.replaceChildren()
  if (!window.POPEYE) ayuda.textContent="Revisá la sintaxis de productos.js."
  else if (comparar) {
    ayuda.textContent = "El precio unitario se calcula dividiendo cada precio por las unidades del envase. "
    if (comparados.size) ayuda.append(boton("Ver todas","",()=>{ comparados.clear(); reiniciar() }))
  } else if (comparados.size) {
    ayuda.append(boton("Comparar selección ("+comparados.size+")","principal",()=>location.hash="comparar"))
  } else if (datos.ejemplo) ayuda.textContent="Catálogo de muestra · Precios e imágenes ilustrativos"
  if (!lista.length) {
    const vacio = nodo("div","vacio")
    const sinFavoritos = pagina==="guardados" && +$("total").textContent===0
    vacio.append(nodo("h3","",sinFavoritos?"Tocá el corazón de un producto para guardarlo.":ofertas.length?"No hay coincidencias":"Todavía no hay ofertas disponibles."))
    if (ofertas.length) vacio.append(boton(sinFavoritos?"Ver productos":"Limpiar filtros","",()=>sinFavoritos?location.hash="productos":reiniciar()))
    caja.append(vacio)
  }
  for(const o of lista) caja.append(comparar ? fila(o) : tarjeta(o))
}
function fila(o) {
  const el = nodo("div","fila")
  el.append(foto(o),nodo("h3","",o.nombre))
  for (const [k,v] of [["Presentación",descripcion(o)],["Precio",pesos(o.precio)],["Por unidad",pesos(porUnidad(o))]]) {
    const campo = nodo("div")
    campo.append(nodo("small","",k),nodo("strong","",v))
    if (k==="Presentación") campo.append(nodo("small","",condicion(o)))
    el.append(campo)
  }
  el.append(boton("Ver ficha de "+o.nombre,"",()=>abrir(o,true),"foto"))
  return el
}
function tarjeta(o) {
  const el = nodo("article","tarjeta")
  const esFlyer = pagina==="flyers"
  const visual = boton("Ver "+o.nombre,"visual",()=>abrir(o, pagina==="productos"))
  visual.setAttribute("aria-label","Ver "+o.nombre)
  visual.replaceChildren()
  if (esFlyer) {
    const canvas = nodo("canvas")
    visual.append(canvas)
    dibujar(canvas,o,1,false,true).catch(()=>visual.replaceChildren(foto(o)))
  } else {
    const [a,b] = Arte.colors[o.color] || Arte.colors[5]
    visual.style.background = "radial-gradient(ellipse at 50% 70%, "+a+", "+b+")"
    visual.append(foto(o))
  }
  const corazon = boton("Guardar "+o.nombre,"favorito",()=>alternar(favoritos,o.id),"corazon")
  corazon.setAttribute("aria-pressed",String(favoritos.has(o.id)))
  const cuerpo = nodo("div","cuerpo")
  cuerpo.append(nodo("h3","",o.nombre),nodo("p","presentacion",descripcion(o)))
  if (o.minimo>1) cuerpo.append(nodo("p","leyenda",condicion(o)))
  const precio = nodo("div","precio",pesos(o.precio))
  precio.append(nodo("small",""," / "+o.presentacion.toLowerCase()))
  cuerpo.append(precio)
  if (pagina==="productos") cuerpo.append(nodo("p","leyenda",pesos(porUnidad(o))+" por unidad"))
  const acciones = nodo("div","acciones")
  const comparar = boton("Comparar "+o.nombre,"",()=>alternar(comparados,o.id),"balanza")
  comparar.setAttribute("aria-pressed",String(comparados.has(o.id)))
  acciones.append(boton(pagina==="productos"?"Ver ficha":"Ver flyer","",()=>abrir(o,pagina==="productos")),comparar)
  el.append(visual,nodo("span","unidad",o.presentacion),corazon,cuerpo,acciones)
  return el
}
// Los únicos datos que recibe el generador son los publicados.
function modelo(o,formato,ficha) {
  return [
    {name:o.nombre,size:o.contenido,img:o.foto,stock:null},
    {unit:o.presentacion,qty:o.unidades,min:o.minimo||1,price:o.precio,color:o.color??5,
     brand:o.marca||datos.marca,title:o.titulo||"Súper oferta",season:o.temporada||"",
     note:o.mensaje??"¡Consultá disponibilidad!",style:o.estilo||"Impacto",sheet:ficha,format:formato}
  ]
}
function dibujar(canvas,o,formato,ficha,mini=false) {
  return Arte.renderArt(canvas,...modelo(o,formato,ficha),mini)
}
let actual, formato, ficha, revision=0
function abrir(o,verFicha) {
  actual=o
  formato=o.formato??0
  ficha=verFicha
  $("nombre").textContent=o.nombre
  $("info").textContent=[descripcion(o),pesos(o.precio),condicion(o)].filter(Boolean).join(" · ")
  $("detalle").showModal()
  refrescar()
}
async function refrescar() {
  const numero = ++revision
  $("estado").textContent=""
  $("pdf").hidden=formato!==2
  ;[...$("tipo").children].forEach((b,i)=>b.classList.toggle("activo",!!i===ficha))
  ;[...$("formatos").children].forEach((b,i)=>b.classList.toggle("activo",i===formato))
  const canvas = nodo("canvas")
  canvas.id="afiche"
  canvas.setAttribute("aria-label","Vista previa de "+actual.nombre)
  try {
    await dibujar(canvas,actual,formato,ficha)
    if (numero===revision) $("afiche").replaceWith(canvas)
  } catch {
    if(numero===revision) {
      $("afiche").replaceWith(canvas)
      $("estado").textContent="Revisá la ruta de la foto del producto."
    }
  }
}
async function descargar(pdf) {
  try {
    $("estado").textContent="Preparando archivo…"
    await Arte.download(...modelo(actual,formato,ficha),pdf)
    $("estado").textContent="Descarga iniciada."
  } catch { $("estado").textContent="No se pudo generar el archivo. Verificá la foto." }
}
Array.from($("tipo").children).forEach((b,i)=>b.onclick=()=>{ ficha=!!i; refrescar() })
Array.from($("formatos").children).forEach((b,i)=>b.onclick=()=>{ formato=i; refrescar() })
$("cerrar").onclick=()=>$("detalle").close()
$("png").onclick=()=>descargar(false)
$("pdf").onclick=()=>descargar(true)
$("copiar").onclick=async()=>{
  const texto=[actual.nombre,descripcion(actual),pesos(actual.precio),condicion(actual),actual.marca||datos.marca].filter(Boolean).join("\n")
  try { await navigator.clipboard.writeText(texto); $("estado").textContent="Texto copiado." }
  catch { window.prompt("Copiá el texto de la oferta",texto) }
}
$("texto").oninput=pintar
$("orden").onchange=$("presentacion").onchange=pintar
$("inicio").onclick=()=>window.scrollTo(0,0)
window.addEventListener("hashchange",cambiarPagina)
cambiarPagina()
