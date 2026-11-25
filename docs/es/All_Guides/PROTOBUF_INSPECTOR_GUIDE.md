# Inspector protobuf: explorador interactivo de tipos

> Utilidad interactiva de desarrollo para explorar los tipos, campos, ENUMs y estructuras protobuf de la API gRPC de MT5.

---

## 🏛️ Qué hace esta herramienta

El **Protobuf Inspector** es una herramienta interactiva de línea de comandos que permite explorar la estructura de la API MT5:

- Buscar tipos, campos y ENUMs.
- Inspeccionar estructuras de mensajes protobuf.
- Encontrar qué tipos contienen un campo concreto.
- Buscar campos por tipo de dato (`double`, `string`, ENUM, etc.).
- Consultar los valores de un ENUM y dónde se utiliza.
- Explorar tipos por categoría.
- Exportar estructuras a JSON.
- Consultar estadísticas de campos, ENUMs y tipos.

> Los recuentos y las salidas de ejemplo de esta guía son una instantánea del paquete protobuf de `MetaRpcMT5` al prepararla. Pueden cambiar al evolucionar la API; ejecuta `stats` y los comandos para ver los datos de tu instalación.

## 🏁 Inicio

### Ejecutar el inspector

```bash
cd examples
python main.py inspect
```

El inspector muestra un prompt interactivo. En una captura de ejemplo se detectaron 216 tipos de mensaje protobuf y 60 tipos ENUM; los valores actuales pueden ser distintos.

```text
===========================================================
INSPECTOR DE TIPOS PROTOBUF DE MT5
===========================================================

  Tipos de mensaje detectados: 216
  Tipos ENUM detectados: 60

  Escribe 'help' para ver los comandos
  Escribe 'list' para listar los tipos
===========================================================

>
```

## 🧰 Comandos disponibles

| Comando | Descripción | Ejemplo |
|---|---|---|
| `list` o `ls` | Mostrar todos los tipos protobuf | `list` |
| `list --request` | Mostrar solo tipos Request | `list --request` |
| `list --reply` | Mostrar solo tipos Reply | `list --reply` |
| `list --data` | Mostrar solo tipos Data | `list --data` |
| `list --info` | Mostrar solo tipos Info | `list --info` |
| `<TypeName>` | Inspeccionar un tipo | `PositionInfo` |
| `search <text>` o `find <text>` | Buscar tipos por texto | `search Order` |
| `field <name>` | Encontrar tipos con un campo | `field ticket` |
| `findtype <type>` | Encontrar campos de un tipo de dato | `findtype double` |
| `enum <name>` | Mostrar valores de un ENUM | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Encontrar dónde se usa un ENUM | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exportar la estructura a JSON | `export PositionInfo` |
| `stats` | Mostrar estadísticas | `stats` |
| `help` o `?` | Mostrar ayuda | `help` |
| `exit` o `quit` | Salir del inspector | `exit` |

---

## Ejemplos prácticos

### Ejemplo 1: consultar los campos de `PositionInfo`

Escribe:

```text
> PositionInfo
```

La salida enumera campos, números y tipos. Ejemplo:

```text
TIPO: PositionInfo
CAMPOS:
  1 index                          : uint32
  2 ticket                         : uint64
  3 open_time                      : Timestamp
  4 volume                         : double
  5 price_open                     : double
  6 stop_loss                      : double
  7 take_profit                    : double
  8 price_current                  : double
  9 swap                           : double
 10 profit                         : double
 11 last_update_time               : Timestamp
 12 type                           : BMT5_ENUM_POSITION_TYPE
 13 magic_number                   : int64
 14 identifier                     : int64
 15 reason                         : BMT5_ENUM_POSITION_REASON
 16 symbol                         : string
 17 comment                        : string
 18 external_id                    : string
 19 position_commission            : double
 20 account_login                  : int64
```

### Ejemplo 2: buscar tipos que tengan el campo `ticket`

```text
> field ticket
```

El inspector muestra las coincidencias exactas y parciales para ese nombre de campo. Esto ayuda a localizar los objetos que contienen identificadores de tickets.

### Ejemplo 3: ver los valores de un ENUM de tipos de orden

```text
> enum ENUM_ORDER_TYPE_TF
```

Ejemplo de valores:

```text
ENUM: ENUM_ORDER_TYPE_TF
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

### Ejemplo 3a: consultar ENUMs de eventos de streaming

```text
> enum SUB_ENUM_ORDER_TYPE
```

Los eventos de streaming pueden utilizar tipos `SUB_ENUM_*`; las funciones de trading, como `order_send` u `order_modify`, pueden usar ENUMs `ENUM_*_TF`. Comprueba siempre el tipo esperado por el mensaje o método concreto.

### Ejemplo 4: buscar tipos relacionados con posiciones

```text
> search Position
```

Busca tipos cuyo nombre contenga `Position`; también puedes inspeccionar los resultados uno por uno.

### Ejemplo 5: mostrar todos los tipos disponibles

```text
> list
```

Para limitar la salida, usa filtros como `list --request`, `list --reply`, `list --data` o `list --info`.

### Ejemplo 6: localizar campos `double`

```text
> findtype double
```

Devuelve los tipos y campos cuyo tipo protobuf es `double`.

### Ejemplo 7: averiguar dónde se usa un ENUM

```text
> whereenum ENUM_ORDER_TYPE_TF
```

Úsalo para encontrar los mensajes y estructuras que hacen referencia al ENUM.

### Ejemplo 8: exportar un tipo a JSON

```text
> export PositionInfo
```

El inspector exporta la estructura del tipo en formato JSON para documentarla o procesarla con otra herramienta.

### Ejemplo 9: consultar estadísticas

```text
> stats
```

Muestra métricas como el número de tipos y ENUMs y el recuento de campos agrupados por tipo.

### Ejemplo 10: listar solo tipos Request

```text
> list --request
```

Filtra los mensajes de solicitud, útiles para identificar el cuerpo que requiere un método gRPC.

---

## 📦 Casos de uso habituales

1. **Error “field not found”:** inspecciona el tipo de respuesta y confirma el nombre exacto del campo.
2. **Consultar los campos de un tipo:** ejecuta el nombre, por ejemplo `PositionInfo`.
3. **Encontrar valores ENUM válidos:** usa `enum <nombre>`.
4. **Localizar estructuras relacionadas:** usa `search Position` u otro texto.
5. **Explorar los tipos disponibles:** usa `list` y sus filtros.
6. **Encontrar campos de precio:** prueba `findtype double` y revisa los resultados.
7. **Localizar el uso de un ENUM:** usa `whereenum <nombre>`.
8. **Generar documentación externa:** exporta tipos con `export <TypeName>`.

## ℹ️ Estadísticas

El comando `stats` informa sobre los tipos protobuf descubiertos, los ENUMs y los campos. Los resultados dependen de la versión instalada del paquete.

## ENUMs importantes

Entre los ENUMs que suelen consultarse están `ENUM_ORDER_TYPE_TF` para órdenes y los ENUMs de posición, estado, ejecución y eventos de streaming. El inspector permite comprobar sus valores exactos y dónde se usan.

## Funcionalidades

- Navegación interactiva por tipos protobuf.
- Búsqueda de tipos y campos.
- Inspección de ENUMs y de sus usos.
- Filtrado por categorías de mensajes.
- Exportación de estructuras a JSON.
- Estadísticas del esquema detectado.

## Ejemplo de sesión interactiva

```text
> help
> list --request
> PositionInfo
> field ticket
> enum ENUM_ORDER_TYPE_TF
> whereenum ENUM_ORDER_TYPE_TF
> export PositionInfo
> stats
> exit
```

## Detalles de implementación

El inspector examina los módulos protobuf generados que se incluyen en el paquete `MetaRpcMT5`. Sus resultados reflejan el esquema protobuf disponible en esa instalación, no necesariamente una versión remota distinta.

## Notas técnicas

- Los nombres de tipos, campos y ENUMs son identificadores de API; se mantienen en inglés y distinguen mayúsculas y minúsculas.
- La salida puede variar según la versión del SDK.
- Usa los nombres descubiertos en el código Python y consulta la firma de la API antes de construir solicitudes.

## Cuándo usar esta herramienta

Úsala al desarrollar con MT5Account, al inspeccionar respuestas protobuf, al buscar campos o valores ENUM y al preparar documentación técnica. Para uso diario de alto nivel, quizá baste con las dataclasses y métodos de MT5Service o MT5Sugar.

## Consejos

- Empieza con `help` o `list`.
- Usa búsquedas específicas como `field ticket` o `findtype double`.
- Confirma los nombres exactos antes de acceder a campos desde Python.
- Usa `export` para guardar la estructura y `stats` para consultar el esquema detectado.

## Flujo rápido de trabajo

1. Ejecuta `python main.py inspect` desde `examples/`.
2. Busca el tipo con `search` o `list`.
3. Inspecciona sus campos y tipos.
4. Consulta ENUMs con `enum` y `whereenum`.
5. Exporta la estructura si necesitas documentarla.

## Aprendizaje guiado

Prueba con `PositionInfo`, localiza `ticket`, consulta `BMT5_ENUM_POSITION_TYPE` y exporta el tipo. Así puedes ver cómo se relacionan los campos protobuf con los objetos de la API.

## Solución de problemas

- **No encuentra un tipo:** usa `list` o busca una parte del nombre con `search`.
- **No encuentra un campo:** revisa la ortografía con la inspección del tipo; los nombres distinguen mayúsculas y minúsculas.
- **La salida difiere de esta guía:** consulta la versión instalada; los recuentos de ejemplo son una instantánea.
- **No se reconoce un comando:** escribe `help` o `?`.

## Referencia rápida de comandos

| Necesitas… | Comando |
|---|---|
| Listar todos los tipos | `list` |
| Ver solicitudes | `list --request` |
| Inspeccionar un mensaje | `PositionInfo` |
| Buscar tipos | `search Order` |
| Buscar un campo | `field ticket` |
| Buscar por tipo de campo | `findtype double` |
| Ver valores ENUM | `enum ENUM_ORDER_TYPE_TF` |
| Localizar uso de ENUM | `whereenum ENUM_ORDER_TYPE_TF` |
| Exportar a JSON | `export PositionInfo` |
| Ver estadísticas | `stats` |
