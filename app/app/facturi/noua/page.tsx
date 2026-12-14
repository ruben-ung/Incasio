"use client";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { InvoiceForm } from "@/components/invoice-form";

export default function FacturaNoua() {
  return (
    <>
      <Link href="/app/facturi" className="back"><Icon name="inapoi" size={18} /> Facturi</Link>
      <div className="page-head"><h1>Factură nouă</h1></div>
      <InvoiceForm />
    </>
  );
}
