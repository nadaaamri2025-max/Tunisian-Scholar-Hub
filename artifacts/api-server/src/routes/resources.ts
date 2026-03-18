import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { resourcesTable, usersTable } from "@workspace/db/schema";
import { CreateResourceBody, ListResourcesQueryParams } from "@workspace/api-zod";
import { eq, ilike, and, SQL } from "drizzle-orm";

const router: IRouter = Router();

router.get("/resources", async (req, res) => {
  const query = ListResourcesQueryParams.safeParse(req.query);
  const { level, subject, type, search } = query.success ? query.data : {};

  const conditions: SQL[] = [];
  if (level) conditions.push(eq(resourcesTable.level, level));
  if (subject) conditions.push(eq(resourcesTable.subject, subject));
  if (type) conditions.push(eq(resourcesTable.type, type));
  if (search) conditions.push(ilike(resourcesTable.title, `%${search}%`));

  const resources = await db.select().from(resourcesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(resourcesTable.createdAt);
  res.json(resources);
});

router.post("/resources", async (req, res) => {
  const username = req.headers["x-username"] as string;
  if (!username) return res.status(401).json({ error: "Not authenticated" });

  const parsed = CreateResourceBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const users = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  const authorId = users.length ? users[0].id : 0;
  const authorName = users.length ? users[0].displayName : username;

  const [created] = await db.insert(resourcesTable).values({
    ...parsed.data,
    authorId,
    authorName,
    fileUrl: parsed.data.fileUrl ?? null,
    likedBy: [],
  }).returning();
  res.status(201).json(created);
});

router.get("/resources/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [resource] = await db.select().from(resourcesTable).where(eq(resourcesTable.id, id)).limit(1);
  if (!resource) return res.status(404).json({ error: "Not found" });
  res.json(resource);
});

router.delete("/resources/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(resourcesTable).where(eq(resourcesTable.id, id));
  res.status(204).send();
});

router.post("/resources/:id/like", async (req, res) => {
  const id = parseInt(req.params.id);
  const username = req.headers["x-username"] as string;

  const [resource] = await db.select().from(resourcesTable).where(eq(resourcesTable.id, id)).limit(1);
  if (!resource) return res.status(404).json({ error: "Not found" });

  const users = await db.select().from(usersTable).where(eq(usersTable.username, username || "")).limit(1);
  const userId = users.length ? users[0].id : -1;

  const likedBy: number[] = (resource.likedBy as number[]) || [];
  const alreadyLiked = likedBy.includes(userId);

  const newLikedBy = alreadyLiked ? likedBy.filter(uid => uid !== userId) : [...likedBy, userId];
  const newLikes = alreadyLiked ? resource.likes - 1 : resource.likes + 1;

  await db.update(resourcesTable)
    .set({ likes: newLikes, likedBy: newLikedBy })
    .where(eq(resourcesTable.id, id));

  res.json({ likes: newLikes, liked: !alreadyLiked });
});

export default router;
