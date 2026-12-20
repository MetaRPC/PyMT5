# Place BUY LIMIT Order (`buy_limit`)

> **Método Sugar:** Coloca uma ordem pendente BUY LIMIT para comprar abaixo do preço atual.

**Informações da API:**

* **Método:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def buy_limit(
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
| `price` | `float` | Sim | `0.0` | Preço limit (deve estar ABAIXO do ASK atual) |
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

- Cria uma ordem pendente BUY LIMIT
- A ordem dispara quando o preço ASK cai até o nível especificado
- Converte-se automaticamente em posição BUY quando disparada
- A ordem permanece pendente até ser disparada ou cancelada

**Comportamentos principais:**

- O preço do BUY LIMIT deve estar ABAIXO do ASK atual
- A ordem executa apenas ao preço especificado ou melhor
- Usado para comprar a um preço menor (comprar na queda)
- Não usa slippage (a ordem limit é preenchida ao preço exato)

---

## ⚡ Nos Bastidores

```
MT5Sugar.buy_limit()
    ↓ monta OrderSendRequest
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_BUY_LIMIT
2. O Sugar chama Service.place_order() com a solicitação
3. O Service repassa para Account.order_send()
4. O Account envia a solicitação gRPC ao terminal
5. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retorna o ticket da ordem a partir de result.order
7. A ordem permanece pendente no terminal até o preço ser atingido

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `buy_limit()` quando:**

- Quiser comprar a um preço menor (aguardar uma correção)
- Planejar a entrada antes de o preço atingir o nível
- Evitar pagar o spread na execução imediata
- Implementar a estratégia de comprar na queda

**Não use quando:**

- Precisar de uma posição imediata (use `buy_market()`)
- Quiser comprar acima do preço atual (use `buy_stop()`)
- O preço pode nunca atingir o nível limit (considere uma ordem a mercado)

---

## 🔗 Exemplos

### Exemplo 1: Ordem Buy Limit Básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK atual: 1.0850
    # Coloca BUY LIMIT em 1.0840 (abaixo do preço atual)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"ordem BUY LIMIT colocada: #{ticket}")

# Saída:
# ordem BUY LIMIT colocada: #123456791
```

### Exemplo 2: Múltiplas Ordens Limit (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Preço atual: 1.0850
    # Coloca ordens BUY LIMIT em múltiplos níveis
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Ordem #{ticket} em {price}")

    print(f"Total de ordens colocadas: {len(tickets)}")
```

### Exemplo 3: Ordem Limit Condicional

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtém o preço atual
    ask = await sugar.get_ask()

    # Coloca o limit 20 pips abaixo do preço atual
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips abaixo

    # Garante que o preço é razoável
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT definido em {limit_price}")
    else:
        print("Preço limit calculado inválido")
```

---

## Armadilhas Comuns

**Armadilha 1: Preço acima do ASK atual**
```python
# ERRO: o BUY LIMIT deve estar ABAIXO do preço atual
# ASK atual: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Acima do preço atual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Solução:** Garanta que o preço limit esteja abaixo do ASK atual
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (abaixo do atual)
ticket = await sugar.buy_limit(price=limit_price)
```

**Armadilha 2: Formato de preço errado**
```python
# ERRO: Usando pips em vez de preço
ticket = await sugar.buy_limit(price=20)  # ERRADO: 20 não é um preço
```

**Solução:** Use o preço real, não pips
```python
# Obtém o preço atual primeiro
ask = await sugar.get_ask()  # 1.0850

# Calcula o preço alvo
target = ask - 0.0020  # 20 pips abaixo para EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Dicas Profissionais

**Dica 1: Use os digits do símbolo para a precisão do preço**
```python
# Garante que o preço tem as casas decimais corretas
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Arredonda o preço limit para os digits do símbolo
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Dica 2: Monitore as ordens pendentes**
```python
# Coloca a ordem limit
ticket = await sugar.buy_limit(price=1.0840)

# Verifica se a ordem ainda está pendente ou foi preenchida
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Ordem {ticket} ainda pendente")
        break
else:
    print(f"Ordem {ticket} preenchida (tornou-se posição)")
```

**Dica 3: Combine com Stop Loss**
```python
# Coloca a ordem limit, depois modifica com SL assim que preenchida
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Aguarda a ordem ser preenchida (torna-se posição)
# Depois adiciona o stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL de 20 pips
    )
except ValueError:
    print("Ordem ainda não preenchida")
```

---

## 📚 Veja Também

- [sell_limit](sell_limit.md) - Colocar ordem pendente SELL LIMIT
- [buy_stop](buy_stop.md) - Colocar ordem pendente BUY STOP
- [buy_market](buy_market.md) - Abrir posição BUY imediatamente
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT com SL/TP
