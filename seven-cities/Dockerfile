FROM node:24-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8793 WONDERS_DB=/data/rooms.sqlite
WORKDIR /srv/wonders
RUN mkdir -p /data && chown node:node /data
COPY --chown=node:node . .
USER node
EXPOSE 8793
HEALTHCHECK --interval=60s --timeout=6s --start-period=12s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.mjs"]
