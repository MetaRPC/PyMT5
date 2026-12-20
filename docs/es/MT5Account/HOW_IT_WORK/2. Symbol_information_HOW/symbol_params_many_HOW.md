## symbol_params_many — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbol_params_many()` para obtener **los parámetros de todos los símbolos mediante paginación**.

El método está diseñado para recuperar información de varios símbolos en una sola operación. Como puede haber muchos símbolos, la API divide los resultados en **páginas**.

---

## Firma del método

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* Los parámetros de la solicitud se pasan mediante un objeto `SymbolParamsManyRequest`.
* La solicitud especifica la configuración de paginación.
* Cada llamada devuelve una página de datos.

---

## 🧩 Ejemplo de código — Recorrer todas las páginas

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Página {page_number}: se obtuvieron {len(data.symbol_infos)} símbolos")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total de símbolos obtenidos: {len(all_symbols)}")
    return all_symbols
```

En este ejemplo, `symbol_params_many()` se utiliza dentro de un bucle para obtener todas las páginas secuencialmente.

---

## 🟢 Explicación detallada

---

### 1️⃣ Inicializar los parámetros de paginación

```python
page_number = 0
items_per_page = 100
```

* `page_number` indica el número de página (empieza en `0`).
* `items_per_page` establece la cantidad máxima de símbolos por página.

El usuario elige el tamaño de página buscando un equilibrio entre la velocidad y el volumen de datos.

---

### 2️⃣ Crear la solicitud

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

En cada iteración del bucle:

* se crea un objeto de solicitud nuevo;
* se establecen en él los parámetros de la página actual.

El método no conserva el estado de paginación; el código de la aplicación gestiona todas las páginas.

---

### 3️⃣ Obtener una página de datos

```python
data = await account.symbol_params_many(request)
```

En este paso:

* se realiza una llamada asíncrona;
* el servidor devuelve una página de símbolos;
* la respuesta contiene:

  * la lista de parámetros de los símbolos de la página actual;
  * la cantidad total de símbolos (`symbols_total`).

---

### 4️⃣ Acumular los resultados

```python
all_symbols.extend(data.symbol_infos)
```

Los datos obtenidos se añaden a la lista general.

La API no combina las páginas automáticamente; el código de la aplicación lo hace de forma explícita.

---

### 5️⃣ Condiciones para salir del bucle

```python
if len(all_symbols) >= data.symbols_total:
    break
```

El bucle termina cuando:

* la cantidad de símbolos recopilados alcanza el total.

---

También se aplica una comprobación de seguridad adicional:
```python
if len(data.symbol_infos) == 0:
    break

```

* si el servidor devuelve una página vacía;
* no tiene sentido seguir solicitando páginas.

---

### 6️⃣ Pasar a la página siguiente

```python
page_number += 1
```

Después de procesar la página actual, se incrementa el número y continúa el bucle.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`symbol_params_many()`:**

* devuelve una página de parámetros de símbolos;
* informa de la cantidad total;
* no gestiona la paginación;
* no combina los datos.

**`get_all_symbols()`:**

* gestiona los números de página;
* acumula los resultados;
* determina cuándo terminar;
* construye la lista final.

---

## Resumen

Este ejemplo muestra el patrón habitual para trabajar con métodos de bajo nivel paginados:

> **solicitar una página → procesar los datos → comprobar las condiciones → solicitar la siguiente**

`symbol_params_many()` proporciona acceso página por página; el código de la aplicación se encarga de recorrerlas y combinar los resultados.
