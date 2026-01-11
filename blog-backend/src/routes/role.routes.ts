
import { Router } from "express";
import { RoleController } from "../controllers/role.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { adminOnly } from "../middlewares/role.middleware";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { createRoleValidator, updateRoleValidator } from "../validators/role.validator";

const router = Router();
const controller = new RoleController();

const wrap = (fn: Function) => (req: any, res: any, next: any) => fn(req, res).catch(next);


router.post("/", authMiddleware, adminOnly, createRoleValidator, validateRequest, wrap(controller.createRole.bind(controller)));
router.get("/", authMiddleware, adminOnly, wrap(controller.getRoles.bind(controller)));
router.get("/:id", authMiddleware, adminOnly, wrap(controller.getRoleById.bind(controller)));
router.put("/:id", authMiddleware, adminOnly, updateRoleValidator, validateRequest, wrap(controller.updateRole.bind(controller)));
router.delete("/:id", authMiddleware, adminOnly, wrap(controller.deleteRole.bind(controller)));

export default router;

// Swagger is excluded from this file because the roles are only 'user' and 'admin',for now we do not want to create or delete some  role.The role update(promote user to admin) is handled in user.routes.ts