import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { resourcesTable, roomsTable, roomMessagesTable, usersTable } from "@workspace/db/schema";
import { sql, count } from "drizzle-orm";

const router: IRouter = Router();

router.get("/analytics/dashboard", async (req, res) => {
  const [resourceCount] = await db.select({ count: count() }).from(resourcesTable);
  const [roomCount] = await db.select({ count: count() }).from(roomsTable);
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [messageCount] = await db.select({ count: count() }).from(roomMessagesTable);

  const resourcesByLevelRaw = await db.execute(sql`
    SELECT level, COUNT(*)::int as count FROM resources GROUP BY level
  `);
  const resourcesByTypeRaw = await db.execute(sql`
    SELECT type, COUNT(*)::int as count FROM resources GROUP BY type
  `);
  const resourcesBySubjectRaw = await db.execute(sql`
    SELECT subject, COUNT(*)::int as count FROM resources GROUP BY subject ORDER BY count DESC LIMIT 10
  `);
  const recentActivityRaw = await db.execute(sql`
    SELECT 
      DATE(created_at)::text as date,
      COUNT(*)::int as resources,
      0 as messages
    FROM resources 
    WHERE created_at >= NOW() - INTERVAL '7 days'
    GROUP BY DATE(created_at)
    ORDER BY date
  `);
  const topSubjectsRaw = await db.execute(sql`
    SELECT 
      r.subject,
      COUNT(r.id)::int as resources,
      COUNT(DISTINCT rm.id)::int as rooms
    FROM resources r
    LEFT JOIN rooms rm ON rm.subject = r.subject
    GROUP BY r.subject
    ORDER BY resources DESC
    LIMIT 8
  `);

  res.json({
    totalResources: resourceCount.count,
    totalRooms: roomCount.count,
    totalUsers: userCount.count,
    totalMessages: messageCount.count,
    resourcesByLevel: resourcesByLevelRaw.rows as { level: string; count: number }[],
    resourcesByType: resourcesByTypeRaw.rows as { type: string; count: number }[],
    resourcesBySubject: resourcesBySubjectRaw.rows as { subject: string; count: number }[],
    recentActivity: recentActivityRaw.rows as { date: string; resources: number; messages: number }[],
    topSubjects: topSubjectsRaw.rows as { subject: string; resources: number; rooms: number }[],
  });
});

export default router;
