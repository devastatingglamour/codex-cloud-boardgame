FROM node:24-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8787 SKULL_DB=/srv/game/data/rooms.sqlite
WORKDIR /srv/game
COPY --chown=node:node server.mjs container.mjs ./
COPY --chown=node:node public ./public
COPY --chown=node:node src ./src
COPY --chown=node:node drizzle ./drizzle
RUN mkdir -p data && chown node:node data
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/api/health',{signal:AbortSignal.timeout(3500)}).then(async r=>process.exit(r.ok&&(await r.json()).ok===true?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "container.mjs"]
