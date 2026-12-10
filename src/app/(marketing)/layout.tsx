import "../globals.css";

export const metadata = {
  title: "MamaSure",
  description: "Plan for motherhood before pregnancy begins.",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}