import { Router } from "express";
import {
  deleteSessionController,
  getAllSessionsController,
  getSessionController,
} from "../controllers/session.controller";

const sessionRoutes = Router();

// prefix: /session
sessionRoutes.get("/all", getAllSessionsController);
sessionRoutes.get("/", getSessionController);
sessionRoutes.delete("/:id", deleteSessionController);

export default sessionRoutes;
