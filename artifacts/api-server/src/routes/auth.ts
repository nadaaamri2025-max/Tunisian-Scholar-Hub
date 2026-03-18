import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { CreateOrUpdateProfileBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/auth/me", async (req, res) => {
  const username = req.headers["x-username"] as string;
  if (!username) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const user = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (!user.length) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(user[0]);
});

router.post("/auth/profile", async (req, res) => {
  const username = req.headers["x-username"] as string;
  if (!username) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const parsed = CreateOrUpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.message });
  }
  const data = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  if (existing.length) {
    const [updated] = await db.update(usersTable)
      .set({
        displayName: data.displayName,
        schoolLevel: data.schoolLevel,
        grade: data.grade,
        school: data.school,
        subjects: data.subjects,
        language: data.language,
      })
      .where(eq(usersTable.username, username))
      .returning();
    return res.json(updated);
  }
  const [created] = await db.insert(usersTable).values({
    username,
    displayName: data.displayName,
    schoolLevel: data.schoolLevel,
    grade: data.grade,
    school: data.school,
    subjects: data.subjects,
    language: data.language,
  }).returning();
  res.json(created);
});

export default router;
