FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY server/arena.mjs ./server/arena.mjs
COPY server/deduction.mjs ./server/deduction.mjs
COPY src/game/arenaSimulation.js ./src/game/arenaSimulation.js
COPY src/game/deduction/pursuitMode.js ./src/game/deduction/pursuitMode.js
COPY src/game/deduction/matchConfig.js ./src/game/deduction/matchConfig.js
COPY src/game/deduction/specialRoles.js ./src/game/deduction/specialRoles.js
COPY src/game/deduction/meetingMessages.js ./src/game/deduction/meetingMessages.js
COPY src/game/deduction/rules.js ./src/game/deduction/rules.js
COPY src/game/deduction/legacyMap.js src/game/deduction/maps.js src/game/deduction/taskChallenges.js src/game/deduction/signalEvents.js src/game/deduction/roomConfig.js ./src/game/deduction/
COPY src/game/deduction/workshopTasks.js src/game/deduction/workshopSabotage.js src/game/deduction/workshopDiscovery.js ./src/game/deduction/
ENV NODE_ENV=production PORT=8080
USER node
EXPOSE 8080
CMD ["node", "server/arena.mjs"]
