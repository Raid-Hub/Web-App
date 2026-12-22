set -e

if [ "$VERCEL_ENV" = "preview" ] && [ "$VERCEL_GIT_COMMIT_REF" != "main" ]; then
    echo "Pull request preview builds are paused; skipping the build."
    exit 0
fi

# Vercel-compat: the Vercel project's build command still runs this script, so
# translate its build variables into the host-neutral ones used below. Nothing
# after this block reads VERCEL_*.
if [ -n "$VERCEL_ENV" ] && [ "$VERCEL_ENV" != "production" ]; then
    export DEPLOY_URL="https://$VERCEL_URL"
    if [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then
        export APP_ENV="staging"
        export DEPLOY_URL="https://staging.raidhub.io"
    fi
    export APP_VERSION=$(date '+%Y%m%d')-$VERCEL_GIT_COMMIT_SHA
fi

echo "Building ${APP_ENV:-production} ${APP_VERSION:+(version $APP_VERSION)}"

bun prisma generate
bun next build
