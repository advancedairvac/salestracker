"use server";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFollowUpDateTime, isValidFollowUpTime } from "@/lib/date/follow-up-time";
import { getDateValueInTimeZone } from "@/lib/date/pacific-time";
import { revalidatePath } from "next/cache";

export async function saveFollowUpPreference(time) {
  const user = await getAuthenticatedUser();
  if (!user || !isValidFollowUpTime(time)) return { success: false, error: "Select a valid notification time." };
  try {
    await prisma.$transaction(async tx => {
      const updated = await tx.user.updateMany({
        where: { id: user.id, status: "ACTIVE" },
        data: { followUpNotificationTime: time },
      });
      if (updated.count !== 1) throw new Error("UNAUTHORIZED");
      const schedules = await tx.followUpSchedule.findMany({
        where: { isActive: true, opportunity: { assignedToId: user.id, status: "OPEN" } },
        select: { id: true, followUps: {
          where: { isActive: true, status: "PENDING", dueAt: { gt: new Date() }, notificationAttempts: 0,
            notificationLogs: { none: { status: "PROCESSING" } } },
          select: { id: true, dueAt: true },
        } },
      });
      for (const schedule of schedules) {
        for (const followUp of schedule.followUps) {
          const dueAt = getFollowUpDateTime(getDateValueInTimeZone(followUp.dueAt), time);
          if (!dueAt) throw new Error("INVALID_LOCAL_TIME");
          await tx.followUp.updateMany({
            where: { id: followUp.id, status: "PENDING", isActive: true, notificationAttempts: 0,
              notificationLogs: { none: { status: "PROCESSING" } } },
            data: { dueAt },
          });
        }
        await tx.followUpSchedule.update({ where: { id: schedule.id }, data: { notificationTime: time } });
      }
    }, { timeout: 30000 });
  } catch (error) {
    if (error.message === "INVALID_LOCAL_TIME") return { success: false, error: "This time does not exist on a scheduled date due to daylight saving time. Choose another time." };
    return { success: false, error: "Unable to save preference." };
  }
  revalidatePath("/admin/settings");
  revalidatePath("/salesperson/settings");
  revalidatePath("/admin/opportunities", "layout");
  revalidatePath("/salesperson/opportunities", "layout");
  return { success: true };
}
