# Guardería La Oruga: cumplimiento de requisitos

Versión `2026.12.04-seguridad`

## 1. Perfiles

El perfil sale del rol del usuario (tabla `roles`) y viaja dentro del token JWT. El servidor lo vuelve a validar en cada petición.

| Perfil | Secciones a las que entra |
|---|---|
| Administrador | Todas: Panel general, Admisión, Estado, Recepción, Salud, Comedor, Lactarios, Hidratación, Kit del día, Pagos, Historial, Directorio y Usuarios |
| Recepción | Recepción, Estado, Pagos (registrar pagos y abonos; no cambia cuotas ni prórrogas), Historial, Directorio |
| Nutrición | Comedor, Lactarios, Hidratación, Kit del día, Historial, Directorio |
| Docente | Salud (consulta, dosis e incidentes), Comedor, Lactarios, Hidratación, Kit del día, Recepción (consulta), Historial, Directorio. **Solo ve a sus alumnos.** |
| Enfermería | Salud (completa), Historial, Directorio |

## 2. Secciones (más de 5)

Usuarios, Admisión de menores (expedientes), Personas autorizadas, Recepción (entradas y salidas), Estado (inscritos y egresados), Salud (perfil médico, recetas, dosis, incidentes, visitas a enfermería, crecimiento), Comedor, Lactarios, Hidratación, Kit del día, Pagos, Historial del menor y Directorio.

## 3. Login y contraseña cifrada

- La pantalla de acceso pide correo y contraseña (`POST /api/login`).
- Las contraseñas se guardan con **bcrypt** (10 rondas de sal). Nunca se guardan ni se devuelven en texto plano.
  - Al crear un usuario se cifra la contraseña (mínimo 6 caracteres).
  - Al arrancar, el servidor cifra cualquier contraseña que siga en texto plano, como las de una base anterior.
  - `init.sql` ya trae los usuarios de prueba con su hash.
- Tras 5 intentos fallidos con el mismo correo e IP, el acceso se bloquea 10 minutos.

## 4. Seguridad de acceso con JWT

- Con un acceso correcto, el servidor firma un **JWT** (HS256) con `{ sub: id, nombre, rol }`, que vence a las **10 horas**.
- La página envía el token en cada petición: `Authorization: Bearer <token>`.
- El servidor también lo guarda en una cookie `HttpOnly; SameSite=Strict`, para que los documentos y fotos (`/uploads`) solo se abran con sesión iniciada.
- Todo `/api/*` exige un token válido, salvo `/api/login`, `/api/logout` y `/api/version`.
  - Sin token, o con un token vencido o alterado, la respuesta es **401** y la página vuelve al login.
- Clave de firma: la variable `JWT_SECRET` de `docker-compose.yml`. Si se deja vacía, el servidor genera una aleatoria y la guarda en `.jwt_secret`.
- Al recargar la página, el perfil se pide al servidor (`/api/sesion`). Cambiar el rol guardado en el navegador no da acceso a nada.
- Quién hizo cada acción (bitácora, pagos y demás) se toma del token, no de datos que envíe el navegador.

## 5. Cada perfil solo accede a su información

- **Lista de permisos por ruta** (`PERMISOS` en `src/index.js`): cada ruta y método dice qué perfiles pueden usarla.
  - Si un perfil no está en la lista, recibe **403**.
  - Una ruta que no está en la lista se rechaza por defecto.
- **Docente:** solo ve y registra datos de sus alumnos asignados. Las listas se recortan en el servidor; pedir un menor ajeno da 403.
- **Historial del menor:** el servidor solo devuelve las categorías de la sección que el perfil puede ver. Por ejemplo, Nutrición no recibe Pagos ni Salud.
- **Notificaciones y bitácora:** cada usuario solo lee y cambia lo suyo y lo de los módulos de su perfil.
- **Menú:** la página solo muestra las secciones del perfil. Aunque alguien llame a una ruta a mano, el servidor la bloquea.

## 6. Base de datos en 3FN

- Cada tabla tiene llave primaria.
- Los atributos dependen de toda la llave y de nada más que la llave.
- Los catálogos y relaciones van en tablas propias: `roles`, `usuarios`, `menores`, `autorizados`, `alergias_menor`, `condiciones_medicas`, `menor_kit`, `pagos`, `abonos` y demás.

Cambios hechos para cumplir 3FN (el servidor migra los datos existentes solo, al arrancar):

| Antes | Problema | Ahora |
|---|---|---|
| `perfil_medico.porciones_reglas` = "sin_pan,solo_ligero" | Lista en una columna (1FN) | Tabla `plan_comedor_reglas (menor_id, regla)` |
| `raciones_extra.items` (JSON) y `resumen` | Lista en una columna (1FN) y campo derivado | Tabla `raciones_extra_detalle`; el resumen se calcula en la vista `v_raciones_extra` |
| `kit_devoluciones.detalle` (JSON) y `resumen` | Lista en una columna (1FN) y campo derivado | Tabla `kit_devoluciones_detalle (devolucion_id, articulo, entregado, usado)`; lo devuelto y lo que puso la guardería se calculan |
| `perfil_medico.alergias` = "Leche, Nuez" | Copia en texto de `alergias_menor` | Se elimina; el texto se calcula desde `alergias_menor` |
| `menores.tutor_nombre`, `tutor_telefono` y demás | Copia de la persona autorizada 1 | Se eliminan; el tutor es `autorizados.es_tutor = 1` |
| `menores.estatus_pago` | Dato que ya sale de `pagos` y `abonos` | Se elimina |

Decisiones de diseño:

- `actividad.usuario_nombre` y los campos `registrado_por` guardan el nombre **al momento del registro**. Son una constancia histórica (si el usuario cambia de nombre o se borra, la bitácora no cambia), no una copia de `usuarios`.
- `perfil_medico.alerta_activa` es un indicador que el personal puede activar a mano, además del automático por alergia o condición grave.

## 7. Diseño e imagen responsive

- Se usa CSS propio (sin framework) con la misma paleta, tipografía e iconos en todas las secciones.
- Se revisó con pruebas automáticas en celular (390 px) y tableta (820 px) con los 5 perfiles. Ninguna sección se desborda de la pantalla.
- En celular, el menú se desplaza horizontalmente y las filas de Comedor e Hidratación pasan a varias líneas.

## 8. Instalación

```
docker compose up -d --build -V
```

`-V` renueva `node_modules` para instalar `bcryptjs` y `jsonwebtoken`.

Usuarios de prueba: `admin@ugto.mx` y `recepcion@ugto.mx`, contraseña `123456`.
