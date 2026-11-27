import LineScope from "@/components/LineScope";

// Every /order page belongs to the food line. A future sweet-treats section gets its own folder
// and layout with <LineScope line="sweet">.
export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return <LineScope line="food">{children}</LineScope>;
}
