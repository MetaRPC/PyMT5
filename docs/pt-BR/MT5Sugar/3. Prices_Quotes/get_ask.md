# Obter preço ASK (`get_ask`)

> **Método Sugar:** Retorna o preço ASK atual de um símbolo.

**Informações da API:**

* **Método:** `sugar.get_ask(symbol)`
* **Retorna:** preço ASK como `float`
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por exemplo, "EURUSD"). Usa default_symbol se None |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `ask` | `float` | Preço ASK atual |

---

## 🏛️ Essencial

* **O que é:** preço ASK - o preço pelo qual você pode COMPRAR (abrir long / fechar short).
* **Por que você precisa dele:** abrir posições long, fechar posições short, verificar o preço de execução.
* **Lembre-se:** ASK > BID sempre (você paga o spread)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_ask(symbol)
    ↓ chama
MT5Service.get_symbol_tick(symbol)
    ↓ chama
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usar

**Abrir posições long** - Comprar ao preço ASK

**Fechar posições short** - Preço de saída para shorts

**Calcular o custo de entrada** - ASK + spread

**Monitoramento de spread** - ASK - BID

**Validação de ordem** - Verificar preço favorável

---

## 🔗 Exemplos de uso

### 1) Abrir posição long ao ASK atual

```python
ask = await sugar.get_ask("EURUSD")
print(f"Abrindo long ao ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# A posição abre ao preço ASK
```

---

### 2) Calcular o custo total de entrada com o spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Custo:  ASK + spread = {ask:.5f}")
```

---

### 3) Aguardar um preço ASK favorável

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Bom preço! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Métodos relacionados

**Métodos de preço:**

* `get_bid()` - Preço BID (preço de venda)
* `get_spread()` - Spread em points
* `get_price_info()` - Dados de preço completos
* `wait_for_price()` - Aguardar atualização de preço

**Relações entre preços:**
```python
# ASK = preço pelo qual você COMPRA
ask = await sugar.get_ask("EURUSD")

# BID = preço pelo qual você VENDE
bid = await sugar.get_bid("EURUSD")

# Sempre verdadeiro:
assert ask > bid
```

---

## Armadilhas comuns

### 1) Usar ASK quando você precisa do BID

```python
# ERRADO - usar ASK para fechar um long
ask = await sugar.get_ask("EURUSD")
# Posições long fecham no BID, não no ASK!

# CORRETO - fechar longs no BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Esquecer o custo do spread

```python
# ERRADO - não considerar o spread
ask = await sugar.get_ask("EURUSD")
# Para empatar, o preço precisa se mover pelo valor do spread!

# CORRETO - considerar o spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Precisa de {spread_pips:.1f} pips só para empatar")
```

---

## Dicas de especialista

1. **ASK para abrir longs** - Você compra ao preço ASK

2. **ASK para fechar shorts** - Saída de short no ASK

3. **Sempre maior que o BID** - ASK = BID + spread

4. **O spread é o seu custo** - Você precisa superar o spread para lucrar

5. **Use get_price_info()** - Obtenha BID e ASK juntos

---

## 📚 Veja também

- [get_bid](get_bid.md) - Obter o preço BID
- [get_spread](get_spread.md) - Obter o spread bid-ask
- [get_price_info](get_price_info.md) - Obter BID, ASK e spread juntos
