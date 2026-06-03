"use client";
import { Button } from "../../components/ui/button";
import { auth } from "../../config/firebase";
import { useSidebar } from "../../context/SidebarContext";
import { signOut } from "@firebase/auth";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { IoLogOutOutline as LogoutIcon } from "react-icons/io5";
import { blueColor } from "../constants/color";
import Image from "next/image";
import { menuItems } from "../../constants/dashboardTabs";

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { openSections, toggleSection } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();

  const logoutHandler = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center pb-3 pt-2 shadow-md">
            <Image
              src="/images/pos-logo.png"
              alt="Logo"
              width={100}
              height={100}
              className="w-10 h-10 mr-2"
            />
            <h1
              className="text-xl font-bold cursor-pointer text-primary"
              onClick={() => router.push("/")}
            >
              Maxon Enterprises
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 overflow-y-auto custom-scrollbar">
            {menuItems.map((section, index) => {
              const isActive = section.items.some((item) => item.href === pathname);
              return (
                <div key={index} className="relative">
                  <button
                    type="button"
                    className={`flex relative items-center justify-between w-full px-3 py-2 text-sm font-normal text-gray-600 uppercase tracking-wider focus:outline-none focus-visible:ring-2 rounded-md hover:bg-gray-100 focus-visible:ring-gray-500 transition-all duration-300 ease-in-out ${
                      isActive ? "bg-gray-50" : ""
                    }`}
                    onClick={() => toggleSection(section.title)}
                  >
                    <div className="flex items-center gap-2">
                      {section.icon}
                      <span>{section.title}</span>
                    </div>
                    <svg
                      className={`w-4 h-4 ml-2 absolute top-2 right-2 transform transition-transform duration-200 ${
                        openSections[section.title] ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  <div
                    id={`section-${section.title}`}
                    className={`mt-2 pl-4 space-y-1 transition-all duration-300 ease-in-out ${
                      openSections[section.title]
                        ? "block opacity-100 translate-y-0"
                        : "hidden opacity-0 translate-y-4"
                    }`}
                  >
                    {section.items.map((item, itemIndex) => (
                      <Link
                        key={itemIndex}
                        href={item.href}
                        className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-colors duration-200 ${
                          pathname === item.href
                            ? "text-blue-600 bg-blue-50"
                            : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                        }`}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      <div
        className={`flex-1 ${
          isSidebarOpen ? "ml-64" : "ml-0"
        } transition-margin duration-300 ease-in-out`}
      >
        {/* Top Navigation */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-gray-500 hover:text-gray-600 focus:outline-none"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <Button
              variant="default"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: blueColor,
              }}
              onClick={logoutHandler}
            >
              <LogoutIcon />
              Logout
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="h-[90vh] overflow-y-auto custom-scrollbar">
          <main className="p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
