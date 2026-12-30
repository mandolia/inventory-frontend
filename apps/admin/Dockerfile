# syntax=docker/dockerfile:1
# ShopEase admin panel (Next.js, standalone output). Build from the repository root:
#   docker build -f apps/admin/Dockerfile -t shopease-admin .
ARG NODE_IMAGE=node:22-alpine

FROM ${NODE_IMAGE} AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- Dependencies of the admin workspace ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace @shopease/admin

# ---- Build ----
FROM base AS builder
COPY --from=deps /app ./
COPY packages/shared ./packages/shared
COPY apps/admin ./apps/admin
# Cloudinary account the images are in (public). Written into the browser code at build time.
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
ENV NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=${NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME} \
    NEXT_STANDALONE=1
RUN npm run build --workspace @shopease/admin

# ---- Runtime: only the standalone server, static files and public/ ----
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3001 \
    HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/apps/admin/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/admin/.next/static ./apps/admin/.next/static
COPY --from=builder --chown=node:node /app/apps/admin/public ./apps/admin/public
USER node
EXPOSE 3001
CMD ["node", "apps/admin/server.js"]
