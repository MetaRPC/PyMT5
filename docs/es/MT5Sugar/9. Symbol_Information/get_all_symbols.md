# Obtener todos los símbolos (`get_all_symbols`)

> **Método de Sugar:** devuelve la lista completa de todos los símbolos de trading disponibles.

**Información de la API:**

* **Método:** `sugar.get_all_symbols()`
* **Devuelve:** una lista de nombres de símbolos (cadenas)
* **Capa:** HIGH (MT5Sugar)

---

## Firma del método

```python
async def get_all_symbols(self) -> List[str]
```


---

## 🔽 Parámetros de entrada

No requiere parámetros.

---

## Valor devuelto

| Tipo | Descripción |
|------|-------------|
| `List[str]` | Lista con los nombres de todos los símbolos disponibles (por ejemplo, ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Conceptos esenciales

**Qué hace:**

- Obtiene la lista completa de símbolos que ofrece el bróker.
- Usa consultas por lotes optimizadas y paginación.
- Devuelve 100 símbolos por página.
- Es más eficiente que consultar cada símbolo por separado.

**Comportamiento:**

- Gestiona la paginación automáticamente.
- Devuelve todos los símbolos, no solo los visibles en Market Watch.
- Solicita 100 símbolos en cada petición.
- Puede devolver cientos de símbolos.
- Devuelve solo los nombres, no la información completa de cada símbolo.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_all_symbols()
    ↓ recorre las páginas (100 por página)
    ↓ llama a
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ llama a
MT5Account.symbol_params_many()
    ↓ solicitud gRPC con protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminal MT5
    ↓ extrae los nombres de los objetos SymbolParams
```


**Secuencia de llamadas:**

1. Sugar inicia la paginación (página 1, tamaño 100).
2. Sugar llama a `Service.get_symbol_params_many()` sin filtro.
3. Service reenvía la solicitud a `Account.symbol_params_many()`.
4. Account envía una solicitud gRPC al terminal.
5. Sugar extrae el nombre de cada objeto `SymbolParams`.
6. Continúa la paginación hasta obtener todos los símbolos.
7. Devuelve la lista completa de nombres.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Cuándo usarlo

**Usa `get_all_symbols()` cuando:**

- Quieras crear una interfaz para seleccionar símbolos.
- Necesites recorrer todos los símbolos en busca de oportunidades.
- Quieras validar listas de símbolos.
- Necesites descubrir los instrumentos disponibles.
- Quieras implementar el autocompletado de símbolos.

**No lo uses cuando:**

- Solo necesites símbolos concretos; puedes indicarlos directamente.
- Solo necesites pares de divisas; usa un filtro adecuado.
- Necesites toda la información de un símbolo; usa `get_symbol_info()`.
- Solo quieras comprobar si existe un símbolo; usa `is_symbol_available()`.

---

## 🔗 Ejemplos

### Ejemplo 1: enumerar todos los símbolos disponibles

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene todos los símbolos
    symbols = await sugar.get_all_symbols()

    print(f"Total de símbolos disponibles: {len(symbols)}")
    print(f"Primeros 10 símbolos: {symbols[:10]}")

# Salida:
# Total de símbolos disponibles: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```


### Ejemplo 2: encontrar solo pares de divisas

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene todos los símbolos
    all_symbols = await sugar.get_all_symbols()

    # Códigos de divisa habituales
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtra los pares cuyas dos divisas aparecen en la lista habitual
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Pares de divisas: {len(forex_pairs)}")
    print(forex_pairs)

# Salida:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```


### Ejemplo 3: buscar símbolos concretos

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtiene todos los símbolos
    all_symbols = await sugar.get_all_symbols()

    # Busca símbolos de oro
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Símbolos de oro: {gold_symbols}")

    # Busca pares con EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Pares con EUR ({len(eur_pairs)}): {eur_pairs}")

    # Busca criptomonedas
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Criptomonedas: {crypto}")
```


---

## Errores frecuentes

**Error 1: dar por hecho que los resultados están ordenados**
```python
# Los símbolos pueden no estar en orden alfabético
symbols = await sugar.get_all_symbols()
# El orden depende de la respuesta del bróker
```


**Solución:** ordénalos manualmente si lo necesitas
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```


**Error 2: no guardar los resultados en caché**
```python
# Volver a solicitar todos los símbolos puede ser lento
for i in range(10):
    symbols = await sugar.get_all_symbols()  # ¡Lento!
    # Procesa los símbolos
```


**Solución:** guarda la lista en caché
```python
# Obtiene la lista una sola vez
symbols_cache = await sugar.get_all_symbols()

# Reutiliza la lista guardada
for i in range(10):
    # Usa symbols_cache
    pass
```


**Error 3: suponer que todos los símbolos se pueden negociar**
```python
# Puede que algunos símbolos no estén disponibles para operar
symbols = await sugar.get_all_symbols()

# Algunos pueden estar deshabilitados o sujetos a restricciones
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # ¡Puede fallar!
```


**Solución:** comprueba primero si el símbolo está disponible para operar
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Comprueba la disponibilidad
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Ahora se puede intentar operar
        pass
```


---

## Consejos avanzados

**Consejo 1: guardar los símbolos en caché con un TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Obtiene los símbolos y los conserva en caché durante una hora."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Uso
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```


**Consejo 2: agrupar símbolos por tipo**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Agrupa los símbolos en categorías."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metales'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Criptomonedas'].append(symbol)
        elif len(symbol) == 6:  # Probablemente un par de divisas
            groups['Divisas'].append(symbol)
        else:
            groups['Otros'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} símbolos")
```


**Consejo 3: crear un autocompletado de símbolos**
```python
async def autocomplete_symbol(prefix: str):
    """Completa nombres de símbolos."""
    all_symbols = await sugar.get_all_symbols()

    # Busca coincidencias
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Devuelve como máximo 10 coincidencias

# Uso
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```


---

## 📚 Véase también

- [get_symbol_info](get_symbol_info.md) - Obtener todos los parámetros de un símbolo
- [is_symbol_available](is_symbol_available.md) - Comprobar si existe un símbolo
- [get_symbol_digits](get_symbol_digits.md) - Consultar los decimales del símbolo
