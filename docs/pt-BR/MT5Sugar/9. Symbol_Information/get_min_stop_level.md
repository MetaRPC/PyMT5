# Obter nível mínimo de stop (`get_min_stop_level`)

> **Método Sugar:** Retorna a distância mínima permitida para Stop Loss e Take Profit em points.

**Informações da API:**

* **Método:** `sugar.get_min_stop_level(symbol)`
* **Retorna:** Nível mínimo de stop em points (inteiro)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (por exemplo, "EURUSD") |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Nível mínimo de stop em points (0 significa sem restrição) |

---

## 🏛️ Essencial

**O que faz:**

- Obtém a distância mínima permitida entre o preço e o SL/TP
- Retorna o valor em points (não em pips)
- Usado para validar o posicionamento do SL/TP
- Restrição definida pelo broker

**Comportamentos principais:**

- Retorna 0 se não houver restrição mínima
- O valor é em points (EURUSD: 1 point = 0.00001)
- O mesmo mínimo se aplica tanto ao SL quanto ao TP
- Medido a partir do preço atual, não do preço de abertura
- Violar isso causa a rejeição da ordem

---

## ⚡ Nos bastidores

```
MT5Sugar.get_min_stop_level()
    ↓ chama
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ chama
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ retorna o nível mínimo de stop
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_integer() com a propriedade SYMBOL_TRADE_STOPS_LEVEL
2. O Service encaminha para Account.symbol_info_integer()
3. O Account envia a solicitação gRPC com o enum da propriedade
4. O terminal recupera o nível mínimo de stop do símbolo
5. Retorna o valor inteiro em points

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quando usar

**Use `get_min_stop_level()` quando:**

- Validar o SL/TP antes de posicionar a ordem
- Calcular distâncias seguras de SL/TP
- Construir a lógica de validação de ordens
- Prevenir erros no trading automatizado
- Ajustar o SL/TP aos requisitos do broker

**Não use quando:**

- O broker não tem restrições (retorna 0 de qualquer forma)
- Você já conhece o nível mínimo
- Não está usando SL/TP nas ordens
- Está fazendo apenas ordens a mercado sem SL/TP

---

## 🔗 Exemplos

### Exemplo 1: Verificar o nível mínimo de stop

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obter o nível mínimo de stop
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Sem restrição de nível mínimo de stop")
    else:
        print(f"{symbol}: Nível mínimo de stop = {min_level} points")

        # Obter as informações do símbolo para converter points em preço
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Distância mínima de SL/TP: {min_distance:.{info.digits}f}")

# Saída:
# EURUSD: Nível mínimo de stop = 20 points
# Distância mínima de SL/TP: 0.00020
```

### Exemplo 2: Validar o SL/TP antes da ordem

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obter o preço atual e o nível mínimo
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL desejado a 10 points do preço
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validar
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERRO: SL muito próximo do preço")
        print(f"Desejado: {desired_sl_points} points")
        print(f"Mínimo: {min_level} points")

        # Ajustar para o mínimo
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL ajustado: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Validação do SL aprovada")

        # Seguro para posicionar a ordem
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Saída:
# ERRO: SL muito próximo do preço
# Desejado: 10 points
# Mínimo: 20 points
# SL ajustado: 1.08412
```

### Exemplo 3: Calculadora segura de SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obter os requisitos
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # O usuário quer SL/TP de 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Comparar com o mínimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Ajustado de {desired_pips} para {actual_points/10} pips (mínimo do broker)")

    # Calcular SL/TP para ordem de BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entrada: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Posicionar a ordem
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ordem posicionada: {ticket}")
```

---

## Armadilhas comuns

**Armadilha 1: Confundir points e pips**
```python
# ERRO: min_level está em points, não em pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Retorna 20 (points), não 2 (pips)

# Definir o SL 20 pips de distância em vez de 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # ERRADO! Muito longe
```

**Solução:** Use os points diretamente
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correto: min_level já está em points
sl = bid - (min_level * info.point)
```

**Armadilha 2: Não verificar o valor zero**
```python
# Presumir que o mínimo sempre existe
min_level = await sugar.get_min_stop_level("EURUSD")

# Se retornar 0, nenhum mínimo é exigido
# Sua lógica de validação pode falhar
if desired_points < min_level:  # Sempre False se min_level=0
    print("Muito próximo")
```

**Solução:** Verifique o valor zero explicitamente
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Muito próximo, o mínimo é {min_level} points")
```

**Armadilha 3: Usar o preço de abertura em vez do preço atual**
```python
# ERRO: O mínimo é a partir do preço ATUAL, não do preço de abertura
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Se o preço atual se moveu, esse SL pode violar o mínimo
```

**Solução:** Sempre use o preço de mercado atual
```python
# Para posição de BUY (comparar com o BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Para posição de SELL (comparar com o ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Dicas de especialista

**Dica 1: Função auxiliar de validação de SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validar se o SL/TP atende ao requisito de distância mínima."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Sem restrição

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Verificar SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL muito próximo: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Verificar TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP muito próximo: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Uso
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Dica 2: Ajustar automaticamente para o mínimo**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Garantir que o SL/TP atenda ao requisito mínimo."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Usar o maior entre o desejado e o mínimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Ajustado de {desired_points} para {actual_points} points (mínimo do broker)")

    return actual_points

# Uso
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Dica 3: Função auxiliar para converter points em preço**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calcular os preços de SL/TP garantindo a distância mínima."""
    # Obter o mínimo e ajustar
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Uso
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entrada: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Veja também

- [get_symbol_info](get_symbol_info.md) - Obter os parâmetros do símbolo, incluindo o valor do point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir BUY com SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar o SL/TP de uma posição
