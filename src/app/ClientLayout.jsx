"use client";

import localFont from "next/font/local";
import { AuthContextProvider } from '../context/AuthContext';
import { store } from "../redux";
import { Provider } from "react-redux";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export default function ClientLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
        <Provider store={store}>
          <AuthContextProvider>
            {children}
          </AuthContextProvider>
        </Provider>
      </body>
    </html>
  );
}
