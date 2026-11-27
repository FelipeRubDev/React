# Pastelería 1000 Sabores

Tienda de pastelería con catálogo dinámico, carrito, checkout, registro/login y
panel de administración. Frontend React (Vite) + backend Spring Boot + MariaDB.

## Funcionalidades

### Cliente
- Catálogo de 16 productos en 8 categorías, con imágenes.
- Ficha de producto en `/producto/:id`.
- Filtro por categoría y vista de ofertas (`precioOferta`).
- Carrito persistente en `localStorage` (agregar, cambiar cantidad, eliminar, total en CLP).
- Checkout con validación de nombre, correo y dirección; descuenta stock y genera boleta.
- Registro e inicio de sesión con JWT; la sesión dura hasta cerrar el navegador.

### Administración
- Acceso solo para rol Administrador.
- Alerta roja de stock crítico.
- Agregar productos (selector de categoría y stock crítico), reabastecer stock y eliminar.

## Stack

- Frontend: React 19, Vite, React Bootstrap, React Router, Jasmine + Karma.
- Backend: Spring Boot 3.5, Spring Data JPA, Spring Security + JWT, MariaDB, springdoc.
- Pruebas backend: JUnit + H2.

## Estructura

```
frontend/   React + Vite (proxy /api -> backend)
backend/    Spring Boot (API en /api/v1, Swagger incluido)
```

## Requisitos

- Node 20+ (probado con 26)
- JDK 21+ y Maven (probado con JDK 27)
- Docker, o MariaDB local en `localhost:3306`

## Levantar el proyecto

### 1. Base de datos

```bash
docker run -d --name pasteleria-db \
  -e MARIADB_ROOT_PASSWORD=root \
  -e MARIADB_DATABASE=pasteleria \
  -p 3306:3306 mariadb:11
```

Hibernate crea las tablas y luego se carga el seed de
`backend/src/main/resources/data.sql` (16 productos y 8 categorías).

### 2. Backend (`http://localhost:8080`)

```bash
cd backend
mvn spring-boot:run
```

También puedes empaquetar y ejecutar el jar:

```bash
mvn -DskipTests package
java -jar target/pasteleria-backend-0.0.1-SNAPSHOT.jar
```

Variables opcionales (con estos valores por defecto):
`DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRETO`.

Swagger: `http://localhost:8080/swagger-ui/index.html`

### 3. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

Vite hace proxy de `/api` al backend. Para apuntar a otro backend:
`API_PROXY=http://otro-host:8080 npm run dev`.

## Cuentas de prueba

| Rol           | Correo              | Clave  |
| ------------- | ------------------- | ------ |
| Administrador | admin@tienda.cl     | 123456 |
| Vendedor      | vendedor@tienda.cl  | 123456 |
| Cliente       | cliente@tienda.cl   | 123456 |

El registro público crea usuarios con rol Cliente.

## Pruebas

```bash
# frontend (necesita Brave o Chrome; CHROME_BIN permite indicar otro binario)
cd frontend && npm test

# backend
cd backend && mvn test
```

## Notas

- El checkout exige sesión: la boleta queda asociada al usuario. Sin sesión se
  muestra un aviso con enlace al login.
- El pago es simulado (incluye un checkbox "simular pago rechazado").
- La API valida stock y lo descuenta dentro de una transacción al crear la boleta.
