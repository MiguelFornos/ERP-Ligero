# ERP-Ligero

Sistema web de gestión empresarial desarrollado como proyecto de portafolio, usando ASP.NET Core Web API, React y SQL Server.

ERP-Ligero permite administrar productos, clientes y ventas desde una interfaz web. La autenticación se realiza mediante JWT y hay control de acceso basado en roles.

## Tecnologías utilizadas

### Backend
- C#
- ASP.NET Core Web API
- Entity Framework Core
- SQL Server
- JWT (JSON Web Tokens)
- BCrypt para el manejo seguro de contraseñas

### Frontend
- React
- Vite
- JavaScript
- React Router
- Tailwind CSS
- Flowbite
- Sonner para notificaciones

### Base de datos
- Microsoft SQL Server

## Funcionalidades principales

### Autenticación y seguridad
- Inicio de sesión.
- Autenticación mediante JWT.
- Protección de rutas.
- Control de acceso según el rol del usuario.
- Contraseñas protegidas mediante BCrypt.

### Gestión de productos
- Registrar productos.
- Editar productos.
- Consultar productos.
- Desactivar y reactivar productos.
- Filtrar productos activos e inactivos.
- Control de existencias.

### Gestión de clientes
- Registrar clientes.
- Editar información.
- Consultar clientes.
- Desactivar y reactivar clientes.
- Filtrar clientes activos e inactivos.

### Gestión de ventas
- Registrar ventas.
- Seleccionar clientes y productos.
- Validar existencias disponibles.
- Calcular subtotales y total de la venta.
- Descontar automáticamente las existencias.
- Consultar ventas y sus detalles.
- Cancelar ventas.
- Restaurar automáticamente las existencias al cancelar una venta.

### Panel principal
- Visualización de estadísticas de productos.
- Consulta de existencias.
- Indicadores de productos activos e inactivos.

### Interfaz de usuario
- Diseño adaptable.
- Navegación entre módulos.
- Formularios con validaciones.
- Ventanas modales.
- Notificaciones de éxito y error.
- Paginación y filtros.

## Roles y permisos

El sistema implementa tres roles:

| Rol | Permisos |
|---|---|
| Admin | Administración de productos, clientes y ventas. |
| Seller | Gestión de clientes y operaciones de venta. |
| Viewer | Consulta de información autorizada. |

Los permisos se controlan desde el backend mediante autorización basada en roles.

## Estructura del proyecto

```text
ERP-Ligero/
│
├── ERP.API/
│   └── ERP.API/
│       ├── Controllers/
│       ├── Data/
│       ├── DTOs/
│       ├── Middlewares/
│       ├── Models/
│       ├── Services/
│       ├── Properties/
│       ├── Program.cs
│       └── appsettings.json
│
├── erp-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Instalación y ejecución

### Requisitos previos

- .NET SDK compatible con el proyecto.
- Node.js y npm.
- Microsoft SQL Server.
- Git.

### 1. Clonar el repositorio

```bash
git clone https://github.com/MiguelFornos/ERP-Ligero.git
```

Entrar en la carpeta:

```bash
cd ERP-Ligero
```

### 2. Configurar el backend

Abrir la solución del backend desde Visual Studio.

Configurar la conexión a SQL Server y los parámetros JWT en el archivo local `appsettings.Development.json`.

No publicar las credenciales ni las claves secretas en GitHub.

Crear o actualizar la base de datos mediante las migraciones de Entity Framework Core:

```bash
dotnet ef database update
```

Ejecutar el backend desde Visual Studio o desde la carpeta del proyecto:

```bash
dotnet run
```

### 3. Configurar el frontend

Abrir una terminal dentro de la carpeta `erp-frontend`:

```bash
cd erp-frontend
```

Instalar las dependencias:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador la dirección local que indique Vite.

## Capturas de pantalla

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Gestión de productos
![Productos](screenshots/products.png)

### Gestión de clientes
![Clientes](screenshots/customers.png)

### Gestión de ventas
![Ventas](screenshots/sales.png)

---

## Objetivo del proyecto

Este proyecto fue desarrollado para aplicar conocimientos de desarrollo web, programación orientada a objetos, diseño de bases de datos, consumo de API REST, autenticación, autorización y gestión de operaciones empresariales.

También representa una práctica de integración entre tecnologías backend y frontend en una aplicación con arquitectura separada.

## Autor

**Miguel Fornos**

GitHub: [MiguelFornos](https://github.com/MiguelFornos)

## Repositorio

[ERP-Ligero en GitHub](https://github.com/MiguelFornos/ERP-Ligero)
