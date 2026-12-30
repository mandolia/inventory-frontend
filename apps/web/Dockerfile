# syntax=docker/dockerfile:1
# ShopEase storefront (Next.js, standalone output). Build from the repository root:
#   docker build -f apps/web/Dockerfile -t shopease-web .
ARG NODE_IMAGE=node:22-alpine

FROM ${NODE_IMAGE} AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- Dependencies of the web workspace ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace @shopease/web

# ---- Build ----
FROM base AS builder
COPY --from=deps /app ./
COPY packages/shared ./packages/shared
COPY apps/web ./apps/web
# NEXT_PUBLIC_API_URL is written into the browser code at build time: the API address as the
# visitor's browser sees it. API_URL is only used during the build (the site still builds if the
# API is unreachable) and is set again at runtime.
ARG NEXT_PUBLIC_API_URL=http://localhost:8080
ARG API_URL=http://api:8080
# Cloudinary account the images are in (public), also written into the browser code.
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    API_URL=${API_URL} \
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=${NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME} \
    NEXT_STANDALONE=1
RUN npm run build --workspace @shopease/web

# ---- Runtime: only the standalone server, static files and public/ ----
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
