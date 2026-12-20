import "./globals.css";

export const metadata = {
  title: "Buy Together — Import smarter, save together",
  description:
    "Join group buying campaigns and make international bulk importing more accessible in Bangladesh."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
