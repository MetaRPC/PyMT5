# Place SELL STOP Order (`sell_stop`)

> **Método Sugar:** Coloca uma ordem pendente SELL STOP para vender abaixo do preço atual (entrada em rompimento de baixa).

**Informações da API:**

* **Método:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Retorna:** Número do ticket da ordem (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def sell_stop(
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
| `price` | `float` | Sim | `0.0` | Preço stop (deve estar ABAIXO do BID atual) |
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

- Cria uma ordem pendente SELL STOP
- A ordem dispara quando o preço BID cai até o nível especificado
- Converte-se automaticamente em posição SELL quando disparada
- A ordem permanece pendente até ser disparada ou cancelada

**Comportamentos principais:**

- O preço do SELL STOP deve estar ABAIXO do BID atual
- Usado para trading de rompimento de baixa (vender quando o preço rompe um suporte)
- Executa a mercado assim que o preço stop é atingido (não ao preço exato)
- Útil para estratégias de seguimento de tendência e de rompimento de suporte

---

## ⚡ Nos Bastidores

```
MT5Sugar.sell_stop()
    ↓ monta OrderSendRequest
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_SELL_STOP
2. O Sugar chama Service.place_order() com a solicitação
3. O Service repassa para Account.order_send()
4. O Account envia a solicitação gRPC ao terminal
5. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
6. Retorna o ticket da ordem a partir de result.order
7. A ordem permanece pendente até o preço atingir o nível stop

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `sell_stop()` quando:**

- Operar rompimentos de baixa abaixo de um suporte
- Seguir uma tendência de baixa (vender o momentum)
- Quiser entrar apenas se o preço confirmar a direção
- Implementar estratégias de rompimento de baixa

**Não use quando:**

- Precisar de uma posição imediata (use `sell_market()`)
- Quiser vender a um preço maior (use `sell_limit()`)
- O preço pode reverter antes de atingir o stop
- Em mercado lateral (rompimentos de baixa falsos)

---

## 🔗 Exemplos

### Exemplo 1: Entrada de Rompimento de Baixa Básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID atual: 1.0850
    # Suporte em 1.0830
    # Coloca SELL STOP abaixo do suporte
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"ordem SELL STOP colocada: #{ticket}")

# Saída:
# ordem SELL STOP colocada: #123456794
```

### Exemplo 2: Múltiplos Níveis de Suporte

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Preço atual: 1.0850
    # Níveis de suporte importantes
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Coloca o SELL STOP um pouco abaixo de cada suporte
        stop_price = support - 0.0005  # 5 pips abaixo

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP em {stop_price}: #{ticket}")

    print(f"Total de ordens de rompimento de baixa: {len(tickets)}")
```

### Exemplo 3: Seguimento de Tendência com SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtém a mínima atual
    bid = await sugar.get_bid()

    # Coloca o SELL STOP 20 pips abaixo do preço atual
    # (entra apenas se a tendência de baixa continuar)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips abaixo

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP em {stop_price} (confirma a tendência de baixa)")
    print(f"Ordem: #{ticket}")
```

---

## Armadilhas Comuns

**Armadilha 1: Preço acima do BID atual**
```python
# ERRO: o SELL STOP deve estar ABAIXO do preço atual
# BID atual: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Acima do preço atual
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Solução:** Garanta que o preço stop esteja abaixo do BID atual
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (abaixo do atual)
ticket = await sugar.sell_stop(price=stop_price)
```

**Armadilha 2: Confundir SELL STOP com SELL LIMIT**
```python
# SELL LIMIT: Vender ACIMA do preço atual (preço melhor)
# SELL STOP: Vender ABAIXO do preço atual (rompimento de baixa)

# Preço atual: 1.0850

# LIMIT: Vende se o preço subir para 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Vende se o preço cair para 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Armadilha 3: Rompimentos de baixa falsos**
```python
# O preço toca o nível stop e então reverte
# A ordem dispara em 1.0830, depois o preço sobe para 1.0850
# Resultado: Prejuízo imediato

# Ordem stop colocada em 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# O preço cai bruscamente para 1.0829 (aciona a ordem)
# O preço volta a subir para 1.0850 (prejuízo)
```

**Solução:** Coloque o stop além de um nível relevante, com margem de folga
```python
# Adiciona uma margem além do suporte
support = 1.0830
buffer = 0.0005  # 5 pips de folga

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Dicas Profissionais

**Dica 1: Use com a mínima diária**
```python
# Estratégia de rompimento de baixa: vender abaixo da mínima de ontem
yesterday_low = 1.0835

# Coloca o SELL STOP 5 pips abaixo
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**Dica 2: Combine com múltiplos timeframes**
```python
# Coloca o SELL STOP abaixo do suporte em múltiplos timeframes
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Usa o suporte mais forte (mais baixo)
main_support = min(h4_support, h1_support, m15_support)

# Coloca abaixo do suporte mais forte
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 Veja Também

- [buy_stop](buy_stop.md) - Colocar ordem pendente BUY STOP
- [sell_limit](sell_limit.md) - Colocar ordem pendente SELL LIMIT
- [sell_market](sell_market.md) - Abrir posição SELL imediatamente
