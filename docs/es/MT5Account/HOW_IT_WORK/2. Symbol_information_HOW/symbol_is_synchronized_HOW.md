## symbol_is_synchronized — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbol_is_synchronized()` para determinar **si un símbolo está listo para usarse** y cómo esperar a que se sincronice con el servidor.

La sincronización de un símbolo significa que:

* el terminal ha cargado los datos del instrumento;
* el símbolo está disponible para consultar cotizaciones, sesiones y ticks.

Antes de que termine la sincronización, muchos métodos de mercado pueden devolver datos vacíos o incorrectos.

---

## Firma del método

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `symbol`: nombre del símbolo de trading.
* El método devuelve un objeto con el indicador de sincronización.
* El método no inicia la sincronización; solo informa del estado actual.

---

## 🧩 Ejemplo de código — Esperar a que se sincronice el símbolo

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ya está sincronizado")
        return True

    print(f"Añadiendo {symbol} a Observación del mercado...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} se sincronizó tras {attempt + 1} intento(s)")
            return True

        print(f"Intento {attempt + 1}/{max_retries}: esperando...")

    print(f"No se pudo sincronizar {symbol} tras {max_retries} intentos")
    return False
```

Este ejemplo muestra un patrón habitual: **comprobar → iniciar → esperar → volver a comprobar**.

---

## 🟢 Explicación detallada

---

### 1️⃣ Comprobar el estado actual de sincronización

```python
result = await account.symbol_is_synchronized(symbol)
```

En este paso:

* se realiza una llamada asíncrona;
* el servidor informa de si el símbolo está sincronizado;
* el resultado está disponible en el campo `result.synchronized`.

Si el valor es `True`, no hace falta hacer nada más.

---

### 2️⃣ Seleccionar el símbolo en el terminal

```python
await account.symbol_select(symbol, True)
```

Si el símbolo aún no está sincronizado:

* se selecciona de forma explícita (se añade a Observación del mercado);
* así se inicia la carga de sus datos.

Ten en cuenta que la sincronización no es instantánea.

---

### 3️⃣ Volver a comprobar tras una espera

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Se aplica una espera con una demora creciente:

* el primer intento se realiza tras 0,5 segundos;
* después, la demora aumenta gradualmente.

Esto da tiempo al servidor para cargar los datos.

---

### 4️⃣ Comprobar el resultado después de esperar

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Después de cada pausa:

* se vuelve a comprobar el estado;
* si la sincronización ha terminado, la función devuelve `True`.

---

### 5️⃣ Gestionar una sincronización fallida

```python
print(f"No se pudo sincronizar {symbol} tras {max_retries} intentos")
return False
```

Si, después de todos los intentos, el símbolo sigue sin sincronizarse:

* se considera que no está disponible;
* no se continúa trabajando con él.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`symbol_is_synchronized()`**:

* informa del estado de sincronización actual del símbolo;
* no inicia la carga de datos;
* no espera a que termine la sincronización.

**`ensure_symbol_synchronized()`**:

* decide qué hacer si el símbolo no está sincronizado;
* inicia la selección del símbolo;
* implementa las esperas y los reintentos;
* toma la decisión final.

---

## Resumen

Este ejemplo muestra un patrón habitual para gestionar estados mediante una API de bajo nivel:

> **comprobar el estado → iniciar una acción → volver a comprobar → decidir**

`symbol_is_synchronized()` solo informa del estado actual; el código de la aplicación implementa la espera y la gestión de la sincronización.
