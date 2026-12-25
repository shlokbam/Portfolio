![Inventory System Hero Banner](inventory-hero)

# Before We Start — The Problem with Traditional Inventory Software

Managing inventory for small and medium retail businesses is deceptively complex. Most existing software solutions either fall into two extremes:
1. **Overly bloated ERP systems**: Costing thousands of dollars with complex interfaces that require weeks of staff training.
2. **Fragile Excel spreadsheets**: Prone to accidental overwrites, missing real-time stock deductions, zero concurrency control, and zero automated customer billing.

The biggest operational headaches stem from three real-world challenges:
- **Managing Batch Expiry & Stock Deduction**: Products arrive in different shipment batches with different cost prices and expiration dates. Deducting stock manually leads to expired goods sitting on shelves.
- **Customer Ledger & Pending Debt ("Udhari")**: Tracking partial payments and outstanding balances across regular customers without payment disputes.
- **Instant Receipts**: Generating professional PDF invoices on the fly and sending them immediately to customer mobile devices.

To solve this, I designed and built the **Inventory Management System (IMS)** — a full-stack platform built with **FastAPI**, **SQLAlchemy**, **PostgreSQL (Neon.tech)**, **React (Vite + TailwindCSS)**, **ReportLab**, and **Telegram Bot API**.

This post dives deep into the architecture, FIFO stock reduction algorithm, transactional concurrency locks, PDF generation, and automated Telegram webhooks.

---

## 1. System Architecture & Entity Relationships

The core architecture follows a decoupled model:

```text
┌────────────────────────────────────────────────────────────────────────┐
│               React + Vite Frontend (TailwindCSS + Recharts)           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    │ HTTP REST API (JWT Auth)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   FastAPI Backend (Python 3.12)                        │
│  ├── /routers/products.py     ├── /services/stock_service.py           │
│  ├── /routers/transactions.py ├── /services/telegram_service.py        │
│  └── /routers/invoices.py     └── /auth.py (JWT & Passlib)            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
               ┌────────────────────┴────────────────────┐
               ▼                                         ▼
┌──────────────────────────────┐        ┌────────────────────────────────┐
│  PostgreSQL (Neon Cloud)     │        │  Telegram Bot API (@BotFather) │
│  Products, Batches, Customers│        │  Dispatches PDFs & Notifications│
└──────────────────────────────┘        └────────────────────────────────┘
```

### Database Entity-Relationship (ER) Model

The database schema is designed to enforce relational integrity and auditability:

```text
  ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
  │  Categories  │1        N│   Products   │1        N│   Batches    │
  │──────────────│──────────│──────────────│──────────│──────────────│
  │ id (PK)      │          │ id (PK)      │          │ id (PK)      │
  │ name         │          │ category_id  │          │ product_id   │
  └──────────────┘          │ min_stock    │          │ qty_remaining│
                            └──────────────┘          │ expiry_date  │
                                   │1                 └──────────────┘
                                   │
                                   │N
                            ┌──────────────┐
                            │ Transaction  │
                            │    Items     │
                            └──────────────┘
```

---

## 2. The FIFO (First-In-First-Out) Stock Reduction Engine

When a customer buys 50 units of a product, those 50 units shouldn't be deducted arbitrarily. To prevent inventory spoilage, the system must deduct stock from the **oldest available batch** first (**FIFO**). If the oldest batch only has 20 units, the system must exhaust those 20 units, close the batch, and deduct the remaining 30 units from the next oldest batch.

Here is the implementation in `app/services/stock_service.py`:

```python
def deduct_stock_fifo(db: Session, product_id: int, quantity_to_deduct: int) -> list[dict]:
    # 1. Query active batches ordered by oldest creation / expiration date
    # Lock rows for update to prevent concurrent race conditions
    batches = (
        db.query(Batch)
        .filter(Batch.product_id == product_id, Batch.quantity_remaining > 0)
        .order_by(Batch.created_at.asc())
        .with_for_update()
        .all()
    )
    
    total_available = sum(b.quantity_remaining for b in batches)
    if total_available < quantity_to_deduct:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient stock! Requested: {quantity_to_deduct}, Available: {total_available}"
        )
        
    deductions = []
    remaining_needed = quantity_to_deduct
    
    for batch in batches:
        if remaining_needed <= 0:
            break
            
        take_amount = min(batch.quantity_remaining, remaining_needed)
        batch.quantity_remaining -= take_amount
        remaining_needed -= take_amount
        
        deductions.append({
            "batch_id": batch.id,
            "quantity_deducted": take_amount,
            "cost_price": batch.cost_price
        })
        
    db.flush() # Persist state within current transaction block
    return deductions
```

> 💡 **Simple Version:** Imagine a grocery store shelf with milk cartons. The FIFO engine forces the cashier to sell milk with the earliest expiration date first. If a customer buys 3 cartons and only 1 carton remains in the front row, the engine takes 1 carton from the front and 2 cartons from the new shipment behind it.

---

## 3. Customer Ledger & Pending Debt ("Udhari") Tracking

In real-world retail, regular business customers rarely pay 100% upfront. They make partial payments, accumulating pending balances.

The system maintains a real-time ledger on the `Customer` model:
- `total_purchased`: Cumulative financial value of all orders.
- `total_paid`: Total payments collected.
- `pending_balance`: `total_purchased - total_paid`.

When a new transaction occurs:
```python
customer = db.query(Customer).filter(Customer.id == customer_id).with_for_update().first()
customer.total_purchased += grand_total
customer.total_paid += amount_paid
customer.pending_balance = customer.total_purchased - customer.total_paid
db.commit()
```

If `pending_balance > 0`, the customer's profile is tagged with a warning badge on the React UI, displaying their pending balance and past payment history.

---

## 4. Automated PDF Invoices & Telegram Webhook Alerts

### 1. PDF Invoice Generation (`invoices.py`)
Using **ReportLab**, the system generates clean, formatted PDF invoices directly in memory (`io.BytesIO`) without writing temporary files to disk:

```python
def generate_invoice_pdf(transaction: Transaction) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, leftMargin=36, rightMargin=36)
    story = []
    
    # Invoice Header & Customer Info Table
    story.append(Paragraph(f"INVOICE #{transaction.id}", title_style))
    story.append(Spacer(1, 12))
    
    # Items Table (Product, Quantity, Unit Price, Total)
    table_data = [["Product", "Qty", "Price", "Total"]]
    for item in transaction.items:
        table_data.append([
            item.product.name,
            str(item.quantity),
            f"${item.unit_price:.2f}",
            f"${item.subtotal:.2f}"
        ])
        
    story.append(Table(table_data, style=table_grid_style))
    doc.build(story)
    buffer.seek(0)
    return buffer
```

### 2. Telegram Bot Integration (`telegram_service.py`)
When a sale completes, FastAPI triggers a background task that sends a text summary and PDF attachment directly to the customer's or manager's Telegram chat:

```python
async def send_telegram_invoice(chat_id: str, pdf_bytes: io.BytesIO, caption: str):
    url = f"https://api.telegram.org/bot{os.getenv('TELEGRAM_BOT_TOKEN')}/sendDocument"
    files = {"document": ("invoice.pdf", pdf_bytes, "application/pdf")}
    data = {"chat_id": chat_id, "caption": caption}
    
    async with httpx.AsyncClient() as client:
        await client.post(url, data=data, files=files)
```

---

## 5. Real Engineering Bugs & Hard Lessons

### Bug 1 — Concurrent Race Condition on Low Stock
- **Symptom**: Two cashiers checking out at the exact same second for a product with 10 remaining units both succeeded. Stock dropped to `-10`.
- **Root Cause**: Default `db.query(Batch)` execution did not lock database rows. Both API requests read `quantity_remaining = 10` simultaneously before either commit finished.
- **Fix**: Added `.with_for_update()` to SELECT queries in `stock_service.py`. This forces PostgreSQL to acquire a pessimistic row lock until the transaction commits.

### Bug 2 — Floating Point Currency Rounding Errors
- **Symptom**: An invoice subtotal calculated as `$19.990000000000002` instead of `$19.99`.
- **Root Cause**: Standard Python IEEE 754 floating-point arithmetic imprecision.
- **Fix**: Standardized all currency models to `Decimal` in Python and `NUMERIC(10, 2)` in PostgreSQL schema, rounding explicit totals with `ROUND(val, 2)`.

### Bug 3 — ReportLab Text Table Overflow
- **Symptom**: Long product titles (e.g. *"Heavy Duty Industrial Galvanized Steel Pipe 20mm"*) overflowed table columns and got truncated outside the PDF page boundary.
- **Root Cause**: Plain string cells inside ReportLab `Table` do not auto-wrap.
- **Fix**: Wrapped string values inside `Paragraph(text, cell_style)` flowable objects with explicit column width constraints.

---

## 6. Summary of Bugs & Resolutions

| Problem | Root Cause | Engineering Solution |
| :--- | :--- | :--- |
| **Negative inventory stock** | Unlocked concurrent DB queries | Applied `.with_for_update()` pessimistic row locks |
| **Currency `$19.99000002` error** | Python float arithmetic | Converted database & schemas to `Decimal` / `NUMERIC(10,2)` |
| **PDF table text truncation** | ReportLab Table plain text cells | Wrapped text strings inside `Paragraph` flowables |
| **Telegram API timeout** | Synchronous HTTP calls blocking main thread | Offloaded Telegram send routine to FastAPI `BackgroundTasks` |

---

## 7. Key Takeaways & Resources

- **Pessimistic locking is essential for stock management**: Never rely on application-level checks alone for shared inventory quantities. Use database row locks (`FOR UPDATE`).
- **Use exact decimal types for money**: Never store financial amounts as floating-point numbers.
- **In-memory PDF generation saves disk I/O**: Generating PDFs using `io.BytesIO` avoids temporary file cleanup and disk write bottlenecks.

- **GitHub Repository**: [github.com/shlokbam/Inventory_Management_System](https://github.com/shlokbam/Inventory_Management_System)
- **FastAPI Documentation**: [fastapi.tiangolo.com](https://fastapi.tiangolo.com)
- **ReportLab User Guide**: [reportlab.com](https://www.reportlab.com)
