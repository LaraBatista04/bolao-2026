"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rankingRoutes = void 0;
const express_1 = require("express");
const ranking_controller_1 = require("../controllers/ranking.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const rankingRoutes = (0, express_1.Router)();
exports.rankingRoutes = rankingRoutes;
rankingRoutes.get('/', auth_middleware_1.authMiddleware, ranking_controller_1.RankingController.getRanking);
