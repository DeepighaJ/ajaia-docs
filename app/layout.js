import "./globals.css";
import UserSwitcher from "@/components/UserSwitcher";

export const metadata = { title: "Ajaia Docs", description: "Lightweight collaborative document editor" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <a href="/" className="brand">📝 Ajaia Docs</a>
          <UserSwitcher />
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
