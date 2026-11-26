"use client";

import { CartProvider } from "@/context/CartContext";
import SmoothScroll from "./SmoothScroll";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <SmoothScroll />
      {children}
    </CartProvider>
  );
}
