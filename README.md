# RFP Contract Management System

## Project Overview and Requirements
This project implements a comprehensive Request for Proposal (RFP) contract management system.

## Setup

### Backend

1.  Navigate to the `backend` directory.
2.  Install dependencies: `npm install`
3.  Create a `.env` file and add the following environment variables:
    ```
    PORT=8000
    MONGO_URI=mongodb+srv://milan:Milan%4026@cluster0.bvjixce.mongodb.net/rfp_management?retryWrites=true&w=majority
    JWT_SECRET=supersecretjwtkey
    ELASTICSEARCH_NODE=https://my-elasticsearch-project-ae7b4f.es.us-central1.gcp.elastic.cloud:443
    ELASTICSEARCH_API_KEY=OVF0NjFwZ0JoUkxhbWxYeEVPd3g6MW9JVGZUc2NOVExfUnRYckEzQUdvZw==
    API_BASE_URL=https://your-production-backend-url.com
    ```
4.  Start the server: `npm start`

### Frontend

1.  Navigate to the `frontend` directory.
2.  Install dependencies: `npm install`
3.  Create a `.env.local` file and add the following environment variable:
    ```
    NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
    ```
4.  Start the development server: `npm run dev`

## Database Schema

Here's an Entity-Relationship (ER) diagram illustrating the core database models and their relationships:

![Entity Relationship Diagram](docs/e-r_diagram.png)

## Core Workflows

This flow diagram illustrates the key process of RFP Creation and Response within the system:

![RFP Workflow Diagram](docs/flow-diagram.png)

## Deployment

The application can be deployed to any platform that supports Node.js and React applications, such as Vercel, Netlify, or Heroku.

## Demo Accounts

For testing purposes, you can use the following demo accounts:

*   **Buyer Account:**
    *   Email: `buyer@test.com`
    *   Password: `password123`

*   **Supplier Account:**
    *   Email: `supplier@test.com`
    *   Password: `password123`
