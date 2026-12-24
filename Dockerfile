FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8787 \
    KINGDOM_DATA=/data

RUN mkdir -p /data && chown node:node /app /data
COPY --chown=node:node package*.json ./
USER node
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else node -e "const p=require('./package.json');if(Object.keys(p.dependencies||{}).length)throw Error('Use a lockfile for runtime dependencies')"; fi
COPY --chown=node:node . .

EXPOSE 8787
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "server.mjs"]
