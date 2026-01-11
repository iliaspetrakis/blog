import { body } from "express-validator";

export const createPostValidator = [
  body("title")
    .notEmpty()
    .withMessage("Title is required"),
  body("content")
    .notEmpty()
    .withMessage("Content is required"),
];

export const updatePostValidator = [
  body("title").optional(),
  body("content").optional(),
];
