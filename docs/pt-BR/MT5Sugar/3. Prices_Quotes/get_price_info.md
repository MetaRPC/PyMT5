# Obter informações completas de preço (`get_price_info`)

> **Método Sugar:** Retorna dados de preço completos (BID, ASK, spread, timestamp) em uma única chamada.

**Informações da API:**

* **Método:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Retorna:** dataclass `PriceInfo` com bid, ask, spread, time, symbol
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Nome do símbolo (usa o padrão se não especificado) |

---

## Valor de retorno

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `symbol` | `str` | Nome do símbolo |
| `bid` | `float` | Preço BID atual (preço de venda) |
| `ask` | `float` | Preço ASK atual (preço de compra) |
| `spread` | `float` | Spread atual (ask - bid) |
| `time` | `datetime` | Timestamp do preço |

---

## 🏛️ Essencial

**O que faz:**

- Busca dados de tick completos do terminal MT5
- Calcula o spread automaticamente
- Retorna o dataclass PriceInfo estruturado
- Usa o símbolo padrão se não especificado

**Comportamentos principais:**

- Lança `ValueError` se nenhum símbolo for especificado e nenhum padrão estiver definido
- Retorna dados de mercado em tempo real
- O spread é calculado (não vem do campo spread do terminal)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_price_info()
    ↓ chama
MT5Service.get_symbol_tick()
    ↓ chama
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Cadeia de chamadas:**

1. O Sugar valida o símbolo (usa o padrão ou lança um erro)
2. O Service recupera o tick pela camada Account
3. O Account envia a solicitação gRPC ao terminal
4. O Sugar envolve o resultado no dataclass PriceInfo com o spread calculado

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Quando usar

**Use `get_price_info()` quando:**

- Você precisar de um snapshot de preço completo com timestamp
- Estiver construindo sistemas de monitoramento de preço
- Precisar registrar dados de preço com o horário exato
- Quiser dados estruturados em vez de chamadas separadas

**Não use quando:**

- Você só precisar do BID ou do ASK (use `get_bid()` ou `get_ask()`)
- Você só precisar do spread (use `get_spread()`)
- Precisar de atualizações via streaming (use o streaming de lucro de posição)

---

## 🔗 Exemplos

### Exemplo 1: Informações básicas de preço

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obter informações de preço completas
    price = await sugar.get_price_info()

    print(f"Símbolo: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Horário: {price.time}")

    await sugar.disconnect()

# Saída:
# Símbolo: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Horário: 2026-02-03 14:23:15
```

### Exemplo 2: Preço de um símbolo específico

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Obter preços de vários símbolos
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"Spread do EURUSD: {eurusd.spread:.5f}")
    print(f"Spread do GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Exemplo 3: Sistema de registro de preços

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Registrar preços a cada 5 segundos
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Armadilhas comuns

**Armadilha 1: Nenhum símbolo padrão definido**
```python
# ERRO: Nenhum símbolo especificado
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Lança ValueError
```

**Solução:** Sempre especifique o símbolo ou defina um padrão
```python
# Opção 1: Definir um padrão
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opção 2: Passar explicitamente
price = await sugar.get_price_info("EURUSD")
```

**Armadilha 2: Usar dados de preço desatualizados**
```python
# O preço é um snapshot, não é atualizado ao vivo
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Mostra o preço antigo de 60 segundos atrás
```

**Solução:** Sempre busque dados novos antes de usar
```python
# Obtenha um novo snapshot quando necessário
price = await sugar.get_price_info()
print(price.bid)  # Preço atual
```

---

## Dicas de especialista

**Dica 1: Dados estruturados para acesso fácil**

```python
price = await sugar.get_price_info()

# Acesso limpo a todos os campos
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Dica 2: Use para validação de preço**

```python
price = await sugar.get_price_info()

# Verifique se o spread está muito largo
if price.spread > 0.0005:  # 5 pips para EURUSD
    print(f"Aviso: spread largo detectado ({price.spread})")
```

**Dica 3: Combine com informações do símbolo**

```python
# Obter o preço e calcular na moeda da conta
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Usar o preço com os dígitos do símbolo para formatação adequada
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Veja também

- [get_bid](get_bid.md) - Obter apenas o preço BID
- [get_ask](get_ask.md) - Obter apenas o preço ASK
- [get_spread](get_spread.md) - Obter apenas o spread
- [wait_for_price](wait_for_price.md) - Aguardar atualização de preço com timeout
