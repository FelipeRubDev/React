// Ahora los datos vienen del backend Spring Boot (por el proxy de Vite: /api -> localhost:8080/api)
const API = "/api/v1"

function getSesion() {
  return JSON.parse(sessionStorage.getItem("usuarioSesion"))
}

function opciones(metodo, cuerpo) {
  const sesion = getSesion()
  const headers = { "Content-Type": "application/json" }
  if (sesion && sesion.token) headers.Authorization = "Bearer " + sesion.token
  return { method: metodo, headers, body: cuerpo ? JSON.stringify(cuerpo) : undefined }
}

// El backend usa "imagen" y "categoria" como objeto; el frontend usa "img" y categoria como texto
function delBackend(p) {
  return {
    ...p,
    img: p.imagen,
    desc: p.descripcion,
    categoria: p.categoria ? p.categoria.nombre : "",
    categoriaId: p.categoria ? p.categoria.id : null,
  }
}

function alBackend(p) {
  return {
    nombre: p.nombre,
    descripcion: p.desc,
    precio: p.precio,
    precioOferta: p.precioOferta ?? null,
    stock: p.stock,
    stockCritico: p.stockCritico ?? null,
    imagen: p.img,
    categoria: { id: Number(p.categoriaId) },
  }
}

export async function iniciarDatos() {}

// Categorias
export async function listarCategorias() {
  const respuesta = await fetch(API + "/categorias")
  return respuesta.json()
}

// Productos
export async function listarProductos() {
  const respuesta = await fetch(API + "/productos")
  const productos = await respuesta.json()
  return productos.map(delBackend)
}

export async function obtenerProducto(id) {
  const respuesta = await fetch(API + "/productos/" + id)
  if (!respuesta.ok) return null
  return delBackend(await respuesta.json())
}

export async function crearProducto(producto) {
  const respuesta = await fetch(API + "/productos", opciones("POST", alBackend(producto)))
  return respuesta.json()
}

export async function actualizarProducto(productoEditado) {
  const respuesta = await fetch(API + "/productos/" + productoEditado.id,
    opciones("PUT", alBackend(productoEditado)))
  return respuesta.json()
}

export async function eliminarProducto(id) {
  await fetch(API + "/productos/" + id, opciones("DELETE"))
}

// Usuarios
export async function iniciarSesionApi(email, password) {
  const respuesta = await fetch(API + "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!respuesta.ok) return null
  return respuesta.json()
}

export async function crearUsuario(usuario) {
  const respuesta = await fetch(API + "/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(usuario),
  })
  return respuesta.ok
}

// Carrito (persiste en la tabla carrito del backend)
function itemDeCarrito({ producto, cantidad }) {
  return {
    id: producto.id,
    nombre: producto.nombre,
    precio: producto.precioOferta || producto.precio,
    img: producto.imagen,
    cantidad,
  }
}

export async function listarCarrito() {
  const respuesta = await fetch(API + "/carrito")
  const items = await respuesta.json()
  return items.map(itemDeCarrito)
}

export async function agregarAlCarritoApi(productoId, cantidad = 1) {
  await fetch(API + "/carrito", opciones("POST", { productoId, cantidad }))
  return listarCarrito()
}

export async function cambiarCantidadApi(productoId, cantidad) {
  if (cantidad <= 0) return quitarDelCarritoApi(productoId)
  await fetch(API + "/carrito/" + productoId, opciones("PUT", { productoId, cantidad }))
  return listarCarrito()
}

export async function quitarDelCarritoApi(productoId) {
  await fetch(API + "/carrito/" + productoId, opciones("DELETE"))
  return listarCarrito()
}

export async function vaciarCarritoApi() {
  await fetch(API + "/carrito", opciones("DELETE"))
  return []
}

// Pedidos (boletas)
export async function crearPedido(pedido) {
  const items = pedido.items.map((item) => ({ productoId: item.id, cantidad: item.cantidad }))
  const respuesta = await fetch(API + "/boletas", opciones("POST", { items }))
  if (!respuesta.ok) throw new Error("No se pudo crear la boleta")
  return respuesta.json()
}
