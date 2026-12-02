import "./globals.css";

export const metadata = {
  title: "RD Arrival Plan · Irving",
  description:
    "What to do after landing in the Dominican Republic: learner's permit in Moca, cédula in Jarabacoa, practical driving test.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#002D62",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
