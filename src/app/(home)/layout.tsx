import { AppLayout } from "@/components/app-layout";

export default function RootHomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppLayout>{children}</AppLayout>;
}
