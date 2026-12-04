import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { areSubmissionsOpen, getImportantDates } from "@/lib/event-config";
import { AccountDashboard } from "@/components/account/AccountDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your GES 2027 paper submissions, registrations, and profile.",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/account");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      title: true,
      phone: true,
      organisation: true,
      designation: true,
      city: true,
      country: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  const [submissions, registrations, dates] = await Promise.all([
    prisma.submission.findMany({
      where: { userId: user.id },
      orderBy: { submittedAt: "desc" },
      include: {
        topic: { select: { trackCode: true, title: true } },
        files: { orderBy: { uploadedAt: "desc" }, take: 1 },
      },
    }),
    prisma.registration.findMany({
      where: {
        OR: [{ userId: user.id }, { email: user.email.toLowerCase() }],
      },
      orderBy: { createdAt: "desc" },
      include: { feeCategory: { select: { name: true } } },
    }),
    getImportantDates(),
  ]);

  const submissionsOpen = areSubmissionsOpen(dates).open;

  return (
    <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 py-12 sm:py-16">
      <AccountDashboard
        user={user}
        submissions={submissions.map((s) => ({
          id: s.id,
          submissionCode: s.submissionCode,
          title: s.title,
          type: s.type,
          status: s.status,
          adminComment: s.adminComment,
          submittedAt: s.submittedAt.toISOString(),
          topic: s.topic,
          files: s.files.map((f) => ({
            id: f.id,
            fileName: f.fileName,
            fileUrl: f.fileUrl,
          })),
        }))}
        registrations={registrations.map((r) => ({
          id: r.id,
          registrationCode: r.registrationCode,
          eventType: r.eventType,
          status: r.status,
          totalAmount: r.totalAmount,
          currency: r.currency,
          participantCount: r.participantCount,
          feeCategoryName: r.feeCategory?.name ?? null,
          createdAt: r.createdAt.toISOString(),
        }))}
        submissionsOpen={submissionsOpen}
      />
    </div>
  );
}
