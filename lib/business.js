export const BUSINESS = {
  name: process.env.NEXT_PUBLIC_BUSINESS_NAME || "NAVEEN NET CENTER",
  address:
    process.env.NEXT_PUBLIC_BUSINESS_ADDRESS ||
    "S. Rayavaram Village, S. Rayavaram Mandal, Anakapalli District, Andhra Pradesh - 531060",
  phone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "9703333921",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919703333921",
  whatsappDisplay: process.env.NEXT_PUBLIC_BUSINESS_PHONE || "9703333921",
  email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || "9703333921n@gmail.com",
  upiId: process.env.NEXT_PUBLIC_UPI_ID || "9703333921@upi",
};

export function buildUpiLink({ amount, note, upiId, businessName }) {
  const params = new URLSearchParams({
    pa: upiId || BUSINESS.upiId,
    pn: businessName || BUSINESS.name,
    cu: "INR",
  });
  if (amount && Number(amount) > 0) params.set("am", String(amount));
  if (note) params.set("tn", note);
  return `upi://pay?${params.toString()}`;
}

export function buildWhatsAppLink({ number, text }) {
  const clean = (number || "919703333921").replace(/[^0-9]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(text || "")}`;
}

export function buildTaskWhatsAppMessage({ token, customerName, phone, service, details }) {
  const lines = [
    `*New job request*${token ? " - " + token : ""}`,
    customerName ? `Name: ${customerName}` : null,
    phone ? `Phone: ${phone}` : null,
    service ? `Service: ${service}` : null,
    details ? `Details: ${details}` : null,
    "",
    "(Attaching the photo/PDF of the document here.)",
  ].filter(Boolean);
  return lines.join("\n");
}
