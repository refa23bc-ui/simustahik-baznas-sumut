import { requireActiveStaff } from "@/lib/queries/staff";
import { StaffSidebar } from "@/components/staff/StaffSidebar";

export default async function ProtectedStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireActiveStaff();

  return (
    <div className="min-h-screen bg-[#ECECEB] p-3 sm:p-5">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 lg:flex-row">
        <StaffSidebar staff={staff} />
        <main className="flex-1 min-w-0 space-y-5">{children}</main>
      </div>
    </div>
  );
}
