import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { roomsTable, roomMessagesTable, usersTable } from "@workspace/db/schema";
import { CreateRoomBody, SendRoomMessageBody, ListRoomsQueryParams, GetRoomMessagesQueryParams } from "@workspace/api-zod";
import { eq, and, SQL, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/rooms", async (req, res) => {
  const query = ListRoomsQueryParams.safeParse(req.query);
  const { level, subject } = query.success ? query.data : {};

  const conditions: SQL[] = [];
  if (level) conditions.push(eq(roomsTable.level, level));
  if (subject) conditions.push(eq(roomsTable.subject, subject));

  const rooms = await db.select().from(roomsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(roomsTable.createdAt);

  const roomIds = rooms.map(r => r.id);
  const messageCounts: Record<number, number> = {};
  for (const room of rooms) {
    const msgs = await db.select().from(roomMessagesTable).where(eq(roomMessagesTable.roomId, room.id));
    messageCounts[room.id] = msgs.length;
  }

  res.json(rooms.map(r => ({ ...r, messageCount: messageCounts[r.id] ?? 0 })));
});

router.post("/rooms", async (req, res) => {
  const username = req.headers["x-username"] as string;
  if (!username) return res.status(401).json({ error: "Not authenticated" });

  const parsed = CreateRoomBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const [created] = await db.insert(roomsTable).values(parsed.data).returning();
  res.status(201).json({ ...created, messageCount: 0 });
});

router.get("/rooms/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, id)).limit(1);
  if (!room) return res.status(404).json({ error: "Not found" });
  const msgs = await db.select().from(roomMessagesTable).where(eq(roomMessagesTable.roomId, id));
  res.json({ ...room, messageCount: msgs.length });
});

router.get("/rooms/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const queryParsed = GetRoomMessagesQueryParams.safeParse(req.query);
  const limit = queryParsed.success && queryParsed.data.limit ? queryParsed.data.limit : 100;

  const messages = await db.select().from(roomMessagesTable)
    .where(eq(roomMessagesTable.roomId, id))
    .orderBy(desc(roomMessagesTable.createdAt))
    .limit(limit);

  res.json(messages.reverse());
});

router.post("/rooms/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id);
  const username = req.headers["x-username"] as string;
  if (!username) return res.status(401).json({ error: "Not authenticated" });

  const parsed = SendRoomMessageBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const users = await db.select().from(usersTable).where(eq(usersTable.username, username)).limit(1);
  const authorId = users.length ? users[0].id : 0;
  const authorName = users.length ? users[0].displayName : username;

  const [message] = await db.insert(roomMessagesTable).values({
    roomId: id,
    authorId,
    authorName,
    content: parsed.data.content,
  }).returning();

  res.status(201).json(message);
});

export default router;
