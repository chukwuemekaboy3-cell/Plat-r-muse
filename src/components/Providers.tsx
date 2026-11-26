"use client";

import { CartProvider } from "@/context/CartContext";
import { TransitionProvider } from "./PageTransition";
import SmoothScroll from "./SmoothScroll";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <TransitionProvider>
        <SmoothScroll />
        {children}
      </TransitionProvider>
    </CartProvider>
  );
}
