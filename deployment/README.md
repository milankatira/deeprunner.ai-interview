# Deployment Information

This project consists of a frontend deployed on Vercel and a backend hosted on Google Cloud Platform (GCP).

## Frontend
The frontend is deployed on Vercel and can be accessed at: [https://deeprunner-ai-interview.vercel.app/](https://deeprunner-ai-interview.vercel.app/)

## Backend
The backend is hosted on Google Cloud Platform (GCP). It handles real-time updates and socket communication.

- **Backend URL:** [https://deeprunner-ai-interview-1000351079719.europe-west1.run.app](https://deeprunner-ai-interview-1000351079719.europe-west1.run.app)
- **API Documentation:** [https://deeprunner-ai-interview-1000351079719.europe-west1.run.app/api-docs](https://deeprunner-ai-interview-1000351079719.europe-west1.run.app/api-docs)

## External Services
- **Elasticsearch:** Used for search functionalities.
- **MongoDB:** Used as the primary database.

Both Elasticsearch and MongoDB are externally hosted services.

## Future Improvements and Architectural Considerations

To further enhance the system, the following improvements can be considered:

- **Event-Driven Architecture:** Implement Kafka or RabbitMQ for robust event streaming and an event-driven architecture.
- **Caching:** Integrate Redis for efficient data caching to improve response times and reduce database load.
- **API Monitoring:** Utilize multiple GCP slops to monitor API response times and set up alerts for performance deviations.
- **Polyglot Persistence:** Adopt a polyglot persistence strategy by using MongoDB for historical or past data and PostgreSQL for account-related and transactional data.