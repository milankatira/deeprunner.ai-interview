# Database Schema Documentation

This document outlines the Mongoose schemas used in the backend application, describing the structure and relationships of the data models.

## 1. User Model

Represents a user in the system, which can be either a 'Buyer' or a 'Supplier'.

| Field        | Type     | Description                                     | Attributes                               |
| :----------- | :------- | :---------------------------------------------- | :--------------------------------------- |
| `_id`        | ObjectId | Unique identifier for the user                  | Auto-generated                           |
| `email`      | String   | User's email address                            | Required, Unique, Lowercase              |
| `password`   | String   | Hashed password for authentication              | Required, Hashed (pre-save hook)         |
| `role`       | String   | Role of the user (Buyer or Supplier)            | Required, Enum: ['Buyer', 'Supplier']    |
| `createdAt`  | Date     | Timestamp when the user was created             | Auto-generated (timestamps: true)        |
| `updatedAt`  | Date     | Timestamp when the user was last updated        | Auto-generated (timestamps: true)        |

**Methods:**
*   `comparePassword(candidatePassword: string)`: Compares a candidate password with the stored hashed password.

## 2. RFP (Request for Proposal) Model

Represents a Request for Proposal created by a buyer.

| Field             | Type       | Description                                     | Attributes                                                              |
| :---------------- | :--------- | :---------------------------------------------- | :---------------------------------------------------------------------- |
| `_id`             | ObjectId   | Unique identifier for the RFP                   | Auto-generated                                                          |
| `title`           | String     | Title of the RFP                                | Required                                                                |
| `description`     | String     | Detailed description of the RFP                 | Required                                                                |
| `status`          | String     | Current status of the RFP                       | Enum: ['Draft', 'Published', 'Response Submitted', 'Under Review', 'Approved', 'Rejected'], Default: 'Draft' |
| `buyer`           | ObjectId   | Reference to the User who created the RFP       | Required, Ref: 'User'                                                   |
| `documentUrl`     | String     | URL to the associated RFP document              | Required                                                                |
| `documentUpdatedAt` | Date       | Timestamp when the document was last updated    | Default: Date.now                                                       |
| `documentVersion` | Number     | Version of the associated document              | Default: 1                                                              |
| `esDocId`         | String     | Elasticsearch document ID (if indexed)          | Optional                                                                |
| `createdAt`       | Date       | Timestamp when the RFP was created              | Default: Date.now                                                       |
| `updatedAt`       | Date       | Timestamp when the RFP was last updated         | Default: Date.now (pre-save hook)                                       |
| `responses`       | Array      | Array of ObjectIds referencing submitted responses | Optional, Ref: 'Response'                                               |

**Indexes:**
*   Text index on `title` and `description` for full-text search.

## 3. Response Model

Represents a response submitted by a supplier to an RFP.

| Field         | Type       | Description                                     | Attributes                               |
| :------------ | :--------- | :---------------------------------------------- | :--------------------------------------- |
| `_id`         | ObjectId   | Unique identifier for the response              | Auto-generated                           |
| `rfp`         | ObjectId   | Reference to the RFP this response is for       | Required, Ref: 'RFP'                     |
| `supplier`    | ObjectId   | Reference to the User who submitted the response | Required, Ref: 'User'                    |
| `documentUrl` | String     | URL to the associated response document         | Required                                 |
| `notes`       | String     | Additional notes from the supplier              | Optional                                 |
| `esDocId`     | String     | Elasticsearch document ID (if indexed)          | Optional                                 |
| `createdAt`   | Date       | Timestamp when the response was created         | Auto-generated (timestamps: true)        |
| `updatedAt`   | Date       | Timestamp when the response was last updated    | Auto-generated (timestamps: true)        |