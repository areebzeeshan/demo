"use client";
import { createContext, useContext, useState, useEffect } from "react";

const SidebarContext = createContext();

export const useSidebar = () => useContext(SidebarContext);

export const SidebarContextProvider = ({ children }) => {
  const [openSections, setOpenSections] = useState(() => {
    // Try to get initial state from localStorage
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('sidebarState');
        if (saved) return JSON.parse(saved);
      } catch (err) {
        console.error('Error reading from localStorage:', err);
      }
    }
    return {};
  });

  useEffect(() => {
    // Save state to localStorage whenever it changes
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sidebarState', JSON.stringify(openSections));
      } catch (err) {
        console.error('Error saving to localStorage:', err);
      }
    }
  }, [openSections]);

  const toggleSection = (sectionTitle) => {
    setOpenSections((prev) => {
      const newState = {
        ...prev,
        [sectionTitle]: !prev[sectionTitle]
      };
      return newState;
    });
  };

  return (
    <SidebarContext.Provider value={{ openSections, toggleSection }}>
      {children}
    </SidebarContext.Provider>
  );
};
