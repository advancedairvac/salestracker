import { prisma } from "@/lib/prisma";

const opportunityDetailsSelect = {
  id: true,
  status: true,
  assignedToId: true,
  customerSource: true,
  source: true,
  customerId: true,
  customerSnapshot: true,
  opportunityDate: true,
  jobType: true,
  textMessage: true,
  notes: true,
  noteToSelf: true,
  titanJobId: true,
  value: true,
  customer: {
    select: {
      stCustomerId: true,
      businessName: true,
      pocName: true,
      phone: true,
      email: true,
      location: true,
    },
  },
  followUpSchedule: {
    select: {
      id: true,
      mode: true,
      notificationTime: true,
      isActive: true,
    },
  },
  followUps: {
    where: { status: "PENDING" },
    orderBy: [{ dueAt: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      scheduleType: true,
      status: true,
      dueAt: true,
      createdAt: true,
      isActive: true,
    },
  },
};

export function getOpportunityDetails(where) {
  return prisma.opportunity.findFirst({
    where,
    select: opportunityDetailsSelect,
  });
}
