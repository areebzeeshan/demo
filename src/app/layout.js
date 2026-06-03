import "./globals.css";
import ClientLayout from "./ClientLayout";

export const metadata = {
  title: 'Maxon Enterprises - ERP System',
  description: 'Pharmaceutical Inventory Management System',
};

export default function RootLayout({ children }) {
  return (
    <ClientLayout>
      {children}
    </ClientLayout>
  );
}
