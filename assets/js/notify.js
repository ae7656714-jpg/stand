/* إشعار الطلب: رسالة واتساب مجهزة + نسخة على الإيميل (اختياري) */
import { CFG, money, waLink } from "./util.js";

export function buildOrderMessage(p) {
  const lines = [];
  lines.push("طلب جديد من ستاند 🛍️");
  lines.push("");
  lines.push(`الاسم: ${p.customer.name}`);
  lines.push(`الموبايل: ${p.customer.phone}`);
  lines.push(`المحافظة: ${p.customer.city}${p.customer.area ? " - " + p.customer.area : ""}`);
  lines.push(`العنوان: ${p.customer.address}`);
  lines.push("");
  p.orders.forEach((o) => {
    lines.push(`— طلب ${o.order_number} · ${o.store_name}`);
    (o.items || []).forEach((it) => {
      const variant = [it.size, it.color].filter(Boolean).join(" / ");
      lines.push(`• ${it.title}${variant ? ` (${variant})` : ""} × ${it.qty} = ${money(it.price * it.qty)}`);
    });
    lines.push(`إجمالي الطلب: ${money(o.total)}`);
    lines.push("");
  });
  lines.push(`الإجمالي الكلي: ${money(p.total)}`);
  lines.push("طريقة الدفع: عند الاستلام");
  if (p.notes) lines.push(`ملاحظات: ${p.notes}`);
  return lines.join("\n");
}

export const whatsappOrderLink = (p) => waLink(CFG.adminWhatsapp, buildOrderMessage(p));

/* نسخة على الإيميل عبر FormSubmit (مجاني، محتاج تفعيل مرة واحدة) */
export async function sendEmailCopy(p) {
  if (!CFG.notifyEmail) return false;
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CFG.notifyEmail)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `طلب جديد ${p.orders.map((o) => o.order_number).join(" / ")}`,
        _template: "table",
        name: p.customer.name,
        phone: p.customer.phone,
        city: `${p.customer.city}${p.customer.area ? " - " + p.customer.area : ""}`,
        address: p.customer.address,
        orders: p.orders.map((o) => `${o.order_number} (${o.store_name}) — ${money(o.total)}`).join(" | "),
        items: p.orders.flatMap((o) => (o.items || []).map((it) => `${it.title} × ${it.qty} ${[it.size, it.color].filter(Boolean).join("/")}`)).join(" | "),
        total: money(p.total),
        notes: p.notes || "-"
      })
    });
    return res.ok;
  } catch {
    return false;
  }
}
