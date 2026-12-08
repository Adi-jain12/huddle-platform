import HostDashboardLayout from "@/components/host-dashboard/host-dashboard-layout";

export default function HostLayout({ children }: LayoutProps<"/host">) {
  return <HostDashboardLayout>{children}</HostDashboardLayout>;
}
