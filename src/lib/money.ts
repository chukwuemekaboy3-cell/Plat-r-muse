const fmt = new Intl.NumberFormat("en-NG");

/** Same output as the legacy money(): "₦85,000". */
export function money(n: number): string {
  return "₦" + fmt.format(n);
}
