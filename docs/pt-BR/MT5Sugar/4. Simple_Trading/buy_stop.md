# Place BUY STOP Order (`buy_stop`)

> **Método Sugar:** Coloca uma ordem pendente BUY STOP para comprar acima do preço atual (entrada em rompimento).

**Informações da API:**

* **Método:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def buy_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da ordem em lots |
| `price` | `float` | Sim | `0.0` | Preço stop (deve estar ACIMA do ASK atual) |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da ordem (identificador único) |

**Levanta:**

- `ValueError` se o símbolo não for especificado e nenhum padrão estiver definido
- `RuntimeError` se a colocação da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Cria uma ordem pendente BUY STOP
- A ordem dispara quando o preço ASK sobe até o nível especificado
- Converte-se automaticamente em posição BUY quando disparada
- A ordem permanece pendente até ser disparada ou cancelada

**Comportamentos principais:**

- O preço do BUY STOP deve estar ACIMA do ASK atual
- Usado para trading de rompimento (comprar quando o preço rompe uma resistência)
- Executa a mercado assim que o preço stop é atingido (não ao preço exato)
- Útil para estratégias de seguimento de tendência

---

## ⚡ Nos Bastidores

```
MT5Sugar.buy_stop()
    ↓ monta OrderSendRequest
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_BUY_STOP
2. O Sugar chama Service.place_order() com a solicitação
3. O Service repassa para Account.order_send()
4. O Account envia a solicitação gRPC ao terminal
5. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retorna o ticket da ordem a partir de result.order
7. A ordem permanece pendente até o preço atingir o nível stop

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `buy_stop()` quando:**

- Operar rompimentos acima de uma resistência
- Seguir uma tendência de alta (comprar o momentum)
- Quiser entrar apenas se o preço confirmar a direção
- Implementar estratégias de rompimento

**Não use quando:**

- Precisar de uma posição imediata (use `buy_market()`)
- Quiser comprar a um preço menor (use `buy_limit()`)
- O preço pode reverter antes de atingir o stop
- Em mercado lateral (rompimentos falsos)

---

## 🔗 Exemplos

### Exemplo 1: Entrada de Rompimento Básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK atual: 1.0850
    # Resistência em 1.0870
    # Coloca BUY STOP acima da resistência
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"ordem BUY STOP colocada: #{ticket}")

# Saída:
# ordem BUY STOP colocada: #123456793
```

### Exemplo 2: Múltiplos Níveis de Rompimento

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Preço atual: 1.0850
    # Níveis de resistência importantes
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Coloca o BUY STOP um pouco acima de cada resistência
        stop_price = resistance + 0.0005  # 5 pips acima

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP em {stop_price}: #{ticket}")

    print(f"Total de ordens de rompimento: {len(tickets)}")
```

### Exemplo 3: Seguimento de Tendência com BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtém a máxima atual
    ask = await sugar.get_ask()

    # Coloca o BUY STOP 20 pips acima do preço atual
    # (entra apenas se a tendência de alta continuar)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips acima

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP em {stop_price} (confirma a tendência de alta)")
    print(f"Ordem: #{ticket}")
```

---

## Armadilhas Comuns

**Armadilha 1: Preço abaixo do ASK atual**
```python
# ERRO: o BUY STOP deve estar ACIMA do preço atual
# ASK atual: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Abaixo do preço atual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Solução:** Garanta que o preço stop esteja acima do ASK atual
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (acima do atual)
ticket = await sugar.buy_stop(price=stop_price)
```

**Armadilha 2: Confundir BUY STOP com BUY LIMIT**
```python
# BUY LIMIT: Comprar ABAIXO do preço atual (preço melhor)
# BUY STOP: Comprar ACIMA do preço atual (rompimento)

# Preço atual: 1.0850

# LIMIT: Compra se o preço cair para 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Compra se o preço subir para 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Armadilha 3: Rompimentos falsos**
```python
# O preço toca o nível stop e então reverte
# A ordem dispara em 1.0870, depois o preço cai para 1.0850
# Resultado: Prejuízo imediato

# Ordem stop colocada em 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# O preço dispara para 1.0871 (aciona a ordem)
# O preço volta a cair para 1.0850 (prejuízo)
```

**Solução:** Coloque o stop além de um nível relevante, com margem de folga
```python
# Adiciona uma margem além da resistência
resistance = 1.0870
buffer = 0.0005  # 5 pips de folga

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Dicas Profissionais

**Dica 1: Combine com Stop Loss**
```python
# Coloca o BUY STOP com um plano de SL imediato
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips abaixo da entrada

# Coloca a ordem
ticket = await sugar.buy_stop(price=stop_price)

# Depois que a ordem é preenchida (torna-se posição), adiciona o SL
# Monitore e modifique assim que a posição abrir
```

**Dica 2: Use com a máxima diária**
```python
# Estratégia de rompimento: comprar acima da máxima de ontem
yesterday_high = 1.0865

# Coloca o BUY STOP 5 pips acima
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 Veja Também

- [sell_stop](sell_stop.md) - Colocar ordem pendente SELL STOP
- [buy_limit](buy_limit.md) - Colocar ordem pendente BUY LIMIT
- [buy_market](buy_market.md) - Abrir posição BUY imediatamente
