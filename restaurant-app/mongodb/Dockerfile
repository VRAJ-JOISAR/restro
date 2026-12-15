FROM mongo:6.0

# Copy custom MongoDB configuration
COPY mongod.conf /etc/mongod.conf

# Copy initialization script
COPY init.js /docker-entrypoint-initdb.d/

# Create directory for MongoDB data
RUN mkdir -p /data/db && chown -R mongodb:mongodb /data/db

# Switch to mongodb user
USER mongodb

# Expose MongoDB port
EXPOSE 27017

# Start MongoDB with custom configuration
CMD ["mongod", "--config", "/etc/mongod.conf"]
