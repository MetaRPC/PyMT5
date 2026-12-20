## symbol_info_string — Cómo funciona (SYMBOL_PATH)

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `symbol_info_string()` para obtener una propiedad de tipo cadena de un símbolo y analizarla en el código de la aplicación.

El ejemplo utiliza la propiedad `SYMBOL_PATH`, que describe la ubicación del símbolo dentro de la jerarquía de Observación del mercado (Market Watch) del terminal MetaTrader.

---

## Firma del método

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* `symbol`: nombre del símbolo de trading.
* `property` indica qué propiedad de tipo cadena del símbolo se quiere obtener.
* El método devuelve un objeto que contiene el valor de esa propiedad.

---

## 🧩 Ejemplo de código — Obtener y analizar la ruta del símbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Ruta del símbolo: {path}")
print(f"Jerarquía: {' > '.join(folders)}")
```

En este ejemplo, `symbol_info_string()` obtiene la ruta del símbolo y luego divide la cadena en niveles independientes.

---

## 🟢 Explicación detallada

---

### 1️⃣ Solicitar una propiedad de tipo cadena del símbolo

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

En este paso:

* se realiza una llamada asíncrona;
* se pasan al terminal el nombre del símbolo y el tipo de propiedad de cadena;
* se devuelve un objeto de respuesta.

El método no interpreta el valor: solo devuelve la cadena asociada al símbolo.

---

### 2️⃣ Extraer el valor

```python
path = result.value
```

Aquí:

* `result.value` es una cadena normal de Python;
* un ejemplo de valor es:

```
Forex\\Majors\\EURUSD
```

Después de esta línea, la interacción con la API ha terminado y solo se utiliza el valor local.

---

### 3️⃣ Dividir la cadena en niveles

```python
folders = path.split("\\")
```

El separador entre niveles es el carácter `\\`.

El resultado es una lista de cadenas:

```python
["Forex", "Majors", "EURUSD"]
```

El análisis de la cadena se realiza íntegramente en el código de la aplicación.

---

### 4️⃣ Mostrar la jerarquía de forma legible

```python
print(f"Jerarquía: {' > '.join(folders)}")
```

Este paso no está relacionado con la API.

Solo sirve para:

* mostrar visualmente la jerarquía;
* depurar;
* presentar los datos en una interfaz.

---

## Qué significa SYMBOL_PATH

`SYMBOL_PATH` es una cadena que describe **dónde se encuentra el símbolo en el árbol de Observación del mercado (Market Watch)** del terminal MetaTrader.

El último elemento de la ruta siempre corresponde al símbolo. Los elementos anteriores son los grupos en los que aparece.

Por ejemplo:

```
Forex\\Majors\\EURUSD
```

Significa que:

> el símbolo `EURUSD` está en el grupo `Majors`, que a su vez está dentro del grupo `Forex`.

---

## Nota importante

La estructura de `SYMBOL_PATH`:

* no está estandarizada;
* puede variar según el bróker;
* puede tener distintos niveles de profundidad.

Por eso, la ruta debe considerarse **metadato descriptivo**, no un formato fijo.

---

## Resumen

En este ejemplo, `symbol_info_string()` obtiene una propiedad de tipo cadena de un símbolo y el código de la aplicación la analiza.

El método devuelve la cadena sin interpretarla; toda la lógica para analizar y utilizar el valor corresponde a la aplicación.
