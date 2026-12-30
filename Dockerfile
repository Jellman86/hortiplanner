FROM node:26-bookworm-slim@sha256:4a5807762790d6e489c993634938788d597859e636be4c5219f4f3690119ba2f AS web
WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0@sha256:fe0fd4e93bd2fbb47c883b7a6369e5c8d3db8bf01cdc5981f6ee35fbdf3ff4fb AS api
WORKDIR /src
ENV NUGET_PACKAGES=/root/.nuget/packages
COPY global.json Directory.Build.props Directory.Packages.props .editorconfig ./
COPY src/ src/
COPY docs/index.md docs/index.md
COPY docs/usage/ docs/usage/
COPY docs/setup/configuration.md docs/setup/configuration.md
COPY docs/setup/backups-and-updates.md docs/setup/backups-and-updates.md
RUN dotnet publish src/Hortiplanner.Api/Hortiplanner.Api.csproj --configuration Release --output /app

# Makes label PDFs. Update the version and checksum together.
FROM alpine:3.25.0@sha256:69447917796609cfd4bc55d0e4989e311549510ca3c5ee4eb768e25dce5f78bc AS typst
ADD --checksum=sha256:a6d077d0a95eed5a2eba715b2dae06be954f624ccbf85758a03f389ded33118c https://github.com/typst/typst/releases/download/v0.15.1/typst-x86_64-unknown-linux-musl.tar.xz /tmp/typst.tar.xz
RUN tar -xJf /tmp/typst.tar.xz -C /tmp --strip-components=1

# Generates third-party licence notices for bundled npm, NuGet, and Typst components.
FROM web AS notices
COPY src/Hortiplanner.Api/Hortiplanner.Api.csproj src/Hortiplanner.Api/packages.lock.json /src/src/Hortiplanner.Api/
COPY --from=api /root/.nuget/packages /tmp/nuget-packages
COPY --from=typst /tmp/LICENSE /tmp/NOTICE /tmp/typst/
RUN node scripts/generate-third-party-notices.mjs \
  --out /tmp/THIRD-PARTY-NOTICES.txt \
  --nuget-dir /tmp/nuget-packages \
  --typst-dir /tmp/typst \
  --require-npm --require-nuget --require-typst

# Chiseled: no shell or package manager. "extra" keeps ICU and time zones for UK dates.
FROM mcr.microsoft.com/dotnet/aspnet:10.0-noble-chiseled-extra@sha256:ec3eec864c197dc642d95cb0c5439cf4c8b8b2d12a1de3d93438580f3dace63e
WORKDIR /app
COPY --from=api /app ./
COPY --from=web /src/web/dist ./wwwroot
COPY --from=notices /tmp/THIRD-PARTY-NOTICES.txt ./wwwroot/THIRD-PARTY-NOTICES.txt
COPY --from=notices /tmp/THIRD-PARTY-NOTICES.txt /usr/share/licenses/hortiplanner/THIRD-PARTY-NOTICES.txt
COPY --from=typst /tmp/typst /usr/local/bin/typst
COPY --from=typst /tmp/LICENSE /tmp/NOTICE /usr/share/licenses/typst/
ENV Typst__Path=/usr/local/bin/typst
ENV ASPNETCORE_HTTP_PORTS=8080
# Shown under Settings, About Hortiplanner, with a link to this exact source. Set by the publish workflow.
ARG HORTIPLANNER_VERSION=development
ARG HORTIPLANNER_COMMIT=
ARG HORTIPLANNER_BUILT=
ENV Build__Version=$HORTIPLANNER_VERSION Build__Commit=$HORTIPLANNER_COMMIT Build__Date=$HORTIPLANNER_BUILT
LABEL org.opencontainers.image.title="Hortiplanner" \
      org.opencontainers.image.description="Self-hosted nursery record keeping, seed stock, plant label printing and UK plant passport software for small plant nurseries." \
      org.opencontainers.image.licenses="AGPL-3.0-or-later" \
      org.opencontainers.image.source="https://github.com/Jellman86/hortiplanner"
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "Hortiplanner.Api.dll"]
