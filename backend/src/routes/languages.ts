import { Router } from "express";
import { getCulture, getLanguage, getPlacementTest, getRoadmap, listLanguages } from "../services/contentService.js";

export const languageRouter = Router();

languageRouter.get("/", async (_request, response, next) => {
  try {
    response.json(await listLanguages());
  } catch (error) {
    next(error);
  }
});

languageRouter.get("/:languageId", async (request, response, next) => {
  try {
    response.json(await getLanguage(request.params.languageId));
  } catch (error) {
    next(error);
  }
});

languageRouter.get("/:languageId/roadmap", async (request, response, next) => {
  try {
    response.json(await getRoadmap(request.params.languageId));
  } catch (error) {
    next(error);
  }
});

languageRouter.get("/:languageId/culture", async (request, response, next) => {
  try {
    response.json(await getCulture(request.params.languageId));
  } catch (error) {
    next(error);
  }
});

languageRouter.get("/:languageId/placement-test", async (request, response, next) => {
  try {
    response.json(await getPlacementTest(request.params.languageId));
  } catch (error) {
    next(error);
  }
});
