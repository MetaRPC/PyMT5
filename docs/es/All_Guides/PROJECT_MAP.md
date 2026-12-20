# 🗺️ Mapa del proyecto PyMT5

> Vista del proyecto en forma de árbol anotado, con enlaces. **Los enlaces llevan a las páginas de descripción general de cada capa, no a páginas de métodos individuales**; desde cada índice puedes consultar sus métodos.

---

## 🧱 Las tres capas

PyMT5 se organiza en tres capas desacopladas. Tu código puede empezar en cualquiera de ellas.

| Capa | Código fuente | Función | Descripción general |
|---|---|---|---|
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Métodos de conveniencia sobre Service: cálculo de volumen según riesgo, normalización de precio y volumen, utilidades de distancias en puntos y cierres/cancelaciones por lotes. | [Descripción de MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Fachada tipada con firmas sencillas que devuelve datos Python listos para usar, sin protobuf sin procesar. Es la capa que utiliza la mayoría del código. | [Descripción de MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC de bajo nivel: solicitudes y respuestas protobuf, conexión y sesión, reconexión automática y streaming. Las demás capas se apoyan en ella. | [Descripción de MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Tu código → MT5Sugar → MT5Service → MT5Account → gRPC → pasarela MetaRPC → terminal MT5
```


---

## 🌳 Árbol del repositorio

- **`PyMT5/`**: raíz del repositorio (incluye ejemplos y un proyecto demo; el SDK se importa como paquete `pymt5`).
  - **`src/pymt5/`**: paquete que se importa desde Python.
    - `mt5_service.py`: código fuente de la **capa 2** → [descripción de MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).
    - `mt5_sugar.py`: código fuente de la **capa 3** → [descripción de MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).
  - **`package/MetaRpcMT5/`**: capa gRPC de bajo nivel.
    - `mt5_account.py`: código fuente de la **capa 1** → [descripción de MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).
    - **`helpers/`**: `errors.py` y utilidades de conexión y reintentos.
    - `*_pb2.py` / `*_pb2_grpc.py`: stubs gRPC/protobuf generados que definen el protocolo.
  - **`examples/`**: demos ejecutables del menú numerado, iniciados desde `main.py`.
    - `main.py`: menú interactivo y ejecutor de CLI → [Introducción](GETTING_STARTED.md).
    - **`0_common/`**: utilidades compartidas (`demo_helpers.py`, `progress_bar.py`), `settings.json` (credenciales de MT5) e inspector protobuf (16) → [Guía del inspector protobuf](PROTOBUF_INSPECTOR_GUIDE.md).
    - **`1_lowlevel/`**: ejemplos `01`–`03` → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).
    - **`2_service/`**: ejemplos `04`–`05` → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).
    - **`3_sugar/`**: ejemplos `06`–`10` → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).
    - **`4_orchestrators/`**: ejemplos `11`–`15` → [descripción de Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/).
    - **`5_usercode/`**: ejemplo `17` → [guía del sandbox UserCode](USERCODE_SANDBOX_GUIDE.md).
  - **`docs/`**: documentación del sitio (consulta el árbol de abajo).
  - **`tests/`**: pruebas unitarias.
  - `mkdocs.yml`: configuración del sitio; `.github/workflows/`: integración continua.

---

## 📚 Árbol de documentación

- **`docs/`**
  - [Inicio](../index.md): página principal.
  - **`All_Guides/`**: guías de introducción, primer proyecto, glosario, async/sync, streaming gRPC, enums, códigos de retorno y más. Están en el menú lateral y en el [sitio de documentación](https://metarpc.github.io/PyMT5/).
  - **`MT5Account/`**: documentación gRPC de bajo nivel → [índice](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).
  - **`MT5Service/`**: documentación de la fachada tipada → [índice](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).
  - **`MT5Sugar/`**: API de conveniencia → [índice](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).
  - **`Strategies/`**: los cinco orquestadores → [índice](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/).
  - `Guide_Images/`, `styles/`, `javascripts/`, `includes/`: recursos y tema del sitio.

> Las carpetas `MT5Account/`, `MT5Service/`, `MT5Sugar/` y `Strategies/` contienen páginas detalladas de métodos o estrategias. Este mapa enlaza solo a sus índices, que a su vez llevan a las páginas de detalle.

---

## 🎯 ¿Qué capa conviene usar?

- **La mayoría de las aplicaciones de trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Incluye utilidades para calcular volúmenes según riesgo y normalizar precios y volúmenes.
- **Ejecución personalizada → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Ofrece llamadas tipadas si gestionas por tu cuenta el tamaño y la normalización.
- **Control a nivel de protocolo → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Da acceso directo a estructuras protobuf y streams.
