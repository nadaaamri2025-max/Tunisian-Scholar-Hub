import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import resourcesRouter from "./resources";
import roomsRouter from "./rooms";
import supportRouter from "./openai/support";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(resourcesRouter);
router.use(roomsRouter);
router.use(supportRouter);
router.use(analyticsRouter);

export default router;
