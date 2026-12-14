"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Icon } from "@/components/icon";
import { InvoiceForm } from "@/components/invoice-form";
import { useActive } from "@/lib/use";

export default function Editeaza() {
  const { id } = useParams<{ id: string }>();
  const { invoices } = useActive();
  const inv = invoices.find((i) => i.id === id);
  if (!inv) return <div className="empty"><b>Factura nu există.</b><Link href="/app/facturi">Înapoi la facturi</Link></div>;
  return (
    <>
      <Link href={`/app/facturi/${id}`} className="back"><Icon name="inapoi" size={18} /> {inv.series}-{inv.number}</Link>
      <div className="page-head"><h1>Editează factura</h1></div>
      <InvoiceForm initial={inv} />
    </>
  );
}
