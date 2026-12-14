# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Next.js (App Router) + Supabase (auth, Postgres, row-level security per firm) + Vercel. Code on GitHub. Payments for subscriptions (Stripe) planned, not built yet.

## Users
Two primary audiences, weighted equally:
- **Patronul** (owner of a small Romanian firm, roughly 5–50 employees) who sells on invoice with payment terms and loses money and time chasing late payers. Checks things mostly from the phone, between other work.
- **Contabilul** (accountant) who manages dozens of client firms, works mostly at a desk, and wants one place to see which of their clients have money stuck in overdue invoices. Recommends tools to clients; earns 20–30% commission on subscriptions they bring.

## Product Purpose
Incasio gets invoices paid. It holds a firm's clients and invoices (created in-app or imported), and sends staged reminders (email, SMS, WhatsApp) from friendly nudge to formal somație, stopping automatically when the invoice is paid. Success = more money collected sooner, with less awkward chasing by the owner.

## Positioning
- Self-serve: sign up and start in minutes, no demo or contract (Blamix requires both).
- Price 49–149 lei/month by invoice volume.
- Invoices come in automatically from ANAF e-Factura (planned; needs a qualified digital certificate the founder doesn't have yet), regardless of invoicing software.
- Reminders stop by themselves when the client pays.
- Escalation partners (DEBTOR, QuickLegal) are partners, not competitors.
- Free accountant panel + commission.

## Operating Context
Romanian B2B: invoices with CUI, due dates (scadență), e-Factura obligation, somație as the formal last step before legal recovery. Competitors and context in `../PROIECT.md`.

## Capabilities and Constraints
- In scope: clients, light invoicing (create/edit invoices, mark paid, partial payments), reminder sequences, somații, overdue dashboard, accountant multi-firm panel.
- Out of scope for now: legal e-Factura submission of in-app invoices, stock, receipts, full accounting.
- Real sending of SMS/WhatsApp needs provider accounts (not set up); email sending needs a provider. Until then sending is simulated and logged.
- The founder has no SRL/PFA yet: no real billing of customers.
- Language: Romanian UI, RON currency, Romanian date and number formats.

## Brand Commitments
Name: **Incasio** (domain incasio.ro free on 2026-11-27, not yet registered).
Visual direction (user decision, 2026-12-14): **the category standard, played straight** — the clean SaaS look of Stripe, Linear, Chaser and SmartBill/Oblio, executed at their craft level. White ground, near-black ink, solid blue accent (no gradients). No ticket/stamp metaphor anywhere. The user chooses design directions personally; present options, never pick for them.

## Evidence on Hand
No customers, testimonials, logos, or measured results yet. Research stats (≈29% of B2B invoices paid late, EOS) may be cited with source. Never invent reviews, customer counts, or results.

## Product Principles
1. Money first: every screen answers "who owes me what, and what happens next".
2. The firm stays polite; Incasio does the awkward part.
3. Works from a phone in under a minute.
4. Nothing is sent without the owner seeing the sequence first.
5. Honest: no fake urgency, no invented numbers.

## Accessibility & Inclusion
Many users are older owners on phones: text never under 16px, large tap targets, high contrast, reduced-motion respected.
