# Colocar SELL LIMIT con SL/TP (`sell_limit_with_sltp`)

> **Método de Sugar:** coloca una orden pendiente SELL LIMIT con Stop Loss y Take Profit.

**API:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)` devuelve el ticket de la orden (`int`). Capa: HIGH (MT5Sugar).

## Firma

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

## 🔽 Parámetros

| Parámetro | Tipo | Obligatorio | Predeterminado | Descripción |
|---|---|---|---|---|
| `symbol` | `Optional[str]` | No | `None` | Símbolo; usa el predeterminado si se omite |
| `volume` | `float` | No | `0.01` | Volumen en lotes |
| `price` | `float` | Sí | `0.0` | Precio SELL LIMIT; debe estar por encima del BID actual |
| `sl` / `tp` | `Optional[float]` | No | `None` | Precios absolutos de SL y TP |
| `sl_pips` / `tp_pips` | `Optional[float]` | No | `None` | Distancias en pips desde la entrada |
| `comment` | `str` | No | `""` | Comentario visible en el terminal |
| `magic` | `int` | No | `0` | Número mágico para identificar la orden |

Devuelve el ticket de la orden. Genera `ValueError` si falta el símbolo y no hay uno predeterminado, o `RuntimeError` si falla la colocación (`returned_code != 10009`).

## 🏛️ Conceptos esenciales

- Coloca una orden SELL LIMIT por encima del BID actual.
- Envía SL/TP junto con la orden pendiente; los niveles se calculan respecto al precio de entrada indicado.
- En SELL, normalmente SL queda por encima de la entrada y TP por debajo.
- Puedes indicar precios absolutos o distancias en pips.
- La orden queda pendiente hasta que se ejecute o se cancele.

## ⚡ Qué ocurre internamente

Si se indican pips, obtiene los datos del símbolo y calcula SL/TP desde `price`. Después construye `OrderSendRequest` con `TMT5_ORDER_TYPE_SELL_LIMIT` y envía la solicitud mediante Service y Account al terminal.

## Cuándo usarlo

Úsalo para preparar una entrada SELL por encima del precio actual con niveles SL/TP definidos. Para abrir una posición inmediatamente, usa `sell_market_with_sltp()`.

## 🔗 Ejemplos

### Orden con distancias en pips

```python
ticket = await sugar.sell_limit_with_sltp(
    price=1.0860,
    volume=0.1,
    sl_pips=50,
    tp_pips=100,
    comment="Sell rally with protection"
)
print(f"SELL LIMIT colocada: #{ticket}")
```

### Orden con precios absolutos

```python
entry_price = 1.0860
ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl=entry_price + 0.0050,
    tp=entry_price - 0.0100
)
```

### Comprobar si ya se convirtió en posición

```python
orders = await sugar._service.get_opened_orders()
is_open = any(pos.ticket == ticket for pos in orders.position_infos)
print("Aparece entre las posiciones abiertas" if is_open else "Aún no aparece como posición abierta")
```

## Errores frecuentes

- **Calcular SL/TP desde el precio actual:** las distancias en pips se calculan desde el precio de entrada de la orden.
- **Poner la entrada por debajo del BID:** SELL LIMIT debe estar por encima del BID actual.
- **Invertir SL y TP:** para SELL, el SL suele estar por encima de la entrada y el TP por debajo.
- **Confundir una orden pendiente con una posición:** el ticket puede seguir asociado a una orden no ejecutada.

## Consejos

Comprueba el estado de la orden por separado; si el ticket no aparece entre posiciones abiertas, no concluyas por sí solo que la orden se ejecutó.

## 📚 Véase también

- [buy_limit_with_sltp](buy_limit_with_sltp.md): BUY LIMIT con SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md): SELL a mercado con SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md): SELL LIMIT sin SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md): modificar SL/TP de una posición abierta
