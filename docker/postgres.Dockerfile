FROM postgres:15-alpine

# Set environment variables
ENV POSTGRES_DB=pricing_db
ENV POSTGRES_USER=pricing_user
ENV POSTGRES_PASSWORD=pricing_password

# Copy initialization scripts
COPY ../database/migrations/*.sql /docker-entrypoint-initdb.d/

# Expose port
EXPOSE 5432

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD pg_isready -U pricing_user -d pricing_db