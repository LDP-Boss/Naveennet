import "./globals.css";
import SettingsProvider from "@/components/SettingsProvider";
import PwaRegister from "@/components/PwaRegister";

export const metadata = {
  title: "Naveen Net Center",
  description: "Xerox, printing, DTP and online services - S. Rayavaram, Anakapalli District",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Naveen Net Center",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#22262B",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body">
        <PwaRegister />
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}
