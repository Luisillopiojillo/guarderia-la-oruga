# Guardería La Oruga

Sistema web para administrar una guardería: registra el día completo de cada niño, de la entrada a la salida, y cada persona del equipo ve solo lo que le corresponde.



## Qué hace

| Módulo | Para qué sirve |
| --- | --- |
| Panel general | Resumen de inscritos, alertas médicas, próximos a preescolar y usuarios |
| Admisión | Expediente por pasos: datos, documentos y tres personas autorizadas con código |
| Estado | Inscritos, recién inscritos y egresados, con su tiempo en la guardería |
| Recepción | Entrada y salida con código, kit que dejan los papás, resumen impreso del día |
| Salud | Perfil médico, alergias, recetas, dosis, incidentes y visitas a Enfermería |
| Comedor | Menú y consumo con semáforo (Todo, A medias, Nada, Pidió más) |
| Cuidado del peso | IMC con tablas de la OMS y control de porciones |
| Lactarios | Tomas de biberón por bebé |
| Hidratación | Agua que dejan en la entrada y si el niño tomó o se terminó su agua |
| Kit del día | Pañales y artículos usados; comprobante cuando la guardería repone algo |
| Pagos | Cuota general y especial, abonos, prórrogas y estado del mes |
| Historial del menor | Todo lo registrado de un niño en una línea de tiempo |
| Directorio | Búsqueda rápida de niños, cuidadores y autorizados |

## Perfiles

Administrador, Recepción, Nutrición, Docente y Enfermería. Cada perfil ve solo sus secciones y el servidor bloquea el resto (respuesta 403). Las docentes solo ven a sus alumnos.

## Seguridad

- Contraseñas cifradas con bcrypt.
- Sesión con JWT que vence a las 10 horas.
- Permisos por perfil revisados en el servidor en cada petición.
- Bloqueo de 10 minutos tras 5 intentos fallidos.
- Fotos y documentos solo accesibles con sesión iniciada.
- Consultas SQL con parámetros (sin inyección SQL).

Más detalle en [docs/REQUISITOS.md](docs/REQUISITOS.md).

## Tecnologías

Node.js 20, Express, MySQL 8, bcryptjs, jsonwebtoken, multer y Docker. La página es HTML, CSS y JavaScript sin framework, con diseño tipo vidrio líquido, tema claro y oscuro, y adaptable a celular.

## Cómo ejecutarlo

Requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
Abre powersehell y ubica la ruta donde instalarás el proyecto usando cd (y la ruta), debes tener GitHub previamente instalado. 
git clone https://github.com/Luisillopiojillo/guarderia-la-oruga
cd guarderia-la-oruga
docker compose up -d --build
```

Abre http://localhost:3000.

Usuarios de prueba (contraseña `123456`):

- `admin@ugto.mx`: Administrador
- `recepcion@ugto.mx`: Recepción

Los demás usuarios se crean desde el Panel general con el perfil de Administrador.

> Las contraseñas de MySQL en `docker-compose.yml` son de ejemplo. Cámbialas antes de usar el sistema con datos reales.

Abre http://localhost:8080.

Si se crea una base de datos llamada guardería o guarderia_db elimínalas ya que estas son meramente de prueba. Una vez eliminadas crea nuevamente una también llamada guarderia_db. Posterior a esto, en el apartado de importar, con la base de datos que se acaba de crear seleccionada, se importa el archivo guarderia_db, cargada en este mismo repositorio, ya que de lo contrario el sistema no funcionará correctamente al carecer de tablas y columnas necesarias.

## Estructura

```
src/index.js        Servidor: seguridad, permisos, tablas y rutas de la API
public/index.html   Página: estilos, íconos, pantallas y lógica de cada módulo
public/fonts/       Tipografía Inter (funciona sin internet)
init.sql            Tablas base y usuarios de prueba
guarderia_db.sql    Base de datos completa
docs/               Requisitos y capturas
```

