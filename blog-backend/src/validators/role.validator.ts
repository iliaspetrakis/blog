import { body } from "express-validator";

export const createRoleValidator = [
  body("role")
    .notEmpty()
    .withMessage("Role name is required")
    .isString()
    .withMessage("Role name must be a string"),
  body("permissions")
    .isArray()
    .withMessage("Permissions must be an array")
    .optional(),
];

export const updateRoleValidator = [
  body("role")
    .optional()
    .isString()
    .withMessage("Role name must be a string"),
  body("permissions")
    .optional()
    .isArray()
    .withMessage("Permissions must be an array"),
];
