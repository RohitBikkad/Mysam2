import { PhoneFrameShell } from "@/components/shell/PhoneFrameShell";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PhoneFrameShell>{children}</PhoneFrameShell>;
}

