## market_book_release — Cómo funciona

---

## 📌 Descripción general

El método `market_book_release()` sirve para **finalizar explícitamente el trabajo con la profundidad de mercado (DOM)** de un símbolo.

No se utiliza para obtener datos ni analizar el mercado, sino para **gestionar correctamente el ciclo de vida de la DOM como recurso**.

Este método debe llamarse siempre que se termine de trabajar con el libro de órdenes.

---

## Por qué existe market_book_release

La DOM **no es una solicitud puntual**, sino un recurso activo:

* se abre al llamar a `market_book_add()`;
* el servidor y el terminal la mantienen;
* consume recursos;
* permanece activa durante un período de tiempo.

`market_book_release()` sirve para indicarle explícitamente al sistema:

> «Este libro de órdenes ya no se necesita; se pueden liberar los recursos».

Si no se llama a este método, la DOM se considera activa.

---

## Firma del método

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono.
* Se utiliza dentro de una conexión ya establecida.
* No devuelve datos de mercado.
* No cierra la conexión con el servidor.

---

## 🧩 Ejemplo de código — Garantizar la cancelación de la suscripción con un administrador de contexto

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"No se pudo suscribir a la DOM de {symbol}")

        print(f"[SUBSCRIBED] DOM de {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM de {symbol}")
```

Este ejemplo muestra el patrón de uso recomendado de `market_book_release()`.

---

## 🟢 Explicación detallada

---

### 1️⃣ Abrir la DOM

```python
await account.market_book_add(symbol)
```

La DOM pasa a estar activa:

* el terminal empieza a mantener el libro de órdenes;
* los datos quedan disponibles mediante `market_book_get()`.

---

### 2️⃣ Trabajar con el libro de órdenes dentro del contexto

```python
yield
```

En este bloque:

* se garantiza que la DOM permanezca abierta;
* se puede solicitar su estado de forma segura;
* el código de la aplicación puede terminar de distintas maneras.

---

### 3️⃣ Cancelar la suscripción automáticamente

```python
await account.market_book_release(symbol)
```

Este código se ejecuta siempre:

* al salir normalmente;
* al ejecutar `return`;
* si se produce una excepción.

Así se garantiza la liberación correcta del recurso.

---

## Qué hace y qué no hace market_book_release

**Sí hace:**

* cierra la DOM del símbolo;
* libera los recursos del terminal y del servidor;
* finaliza la suscripción al libro de órdenes.

**No hace:**

* no cierra la conexión;
* no finaliza la sesión de trading;
* no afecta a otros símbolos;
* no devuelve datos.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`market_book_release()`**:

* gestiona el ciclo de vida de la DOM;
* pone fin al uso del recurso.

**Código de la aplicación:**

* decide cuándo deja de necesitar la DOM;
* garantiza que se llame al método;
* define cómo organizar la limpieza (por ejemplo, con `try/finally` o un administrador de contexto).

---

## Resumen

`market_book_release()` tiene un propósito concreto:

> **finalizar el trabajo con el libro de órdenes de forma explícita y segura**

No es opcional: debe considerarse un paso obligatorio al trabajar con DOM.

Patrón de uso correcto:

> **abrir la DOM → trabajar → liberar siempre el recurso**