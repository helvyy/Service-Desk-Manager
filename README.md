# IT Service Desk Ticket Management System

## Overview

This project is a web-based IT Service Desk Ticket Management System developed as an academic and practical project to demonstrate first-line IT support operations. The system enables users to report IT issues, allows IT support staff to track and resolve those issues, and provides basic reporting to support IT decision-making.

The application reflects real-world IT service desk workflows commonly used in organizational environments such as healthcare institutions, where timely and accurate IT support is critical.

## Problem Statement

In many organizations, IT issues are reported through informal channels such as phone calls or emails. This approach makes it difficult to track issues, prioritize support requests, and measure IT performance. As a result, issues may be delayed, repeated, or left unresolved without accountability.

## Project Objective

The objective of this project is to:

- Provide a centralized platform for logging IT support requests
- Enable tracking of issue status from submission to resolution
- Improve accountability and visibility of IT support activities
- Generate basic reports to support operational and management decisions

## Key Features

### User Support

- Users can submit IT support tickets with a title, description, and priority level
- Users can view the status of their submitted tickets

### IT Support (Admin)

- View all submitted tickets
- Update ticket status (Open, In Progress, Resolved)
- Add resolution notes
- Monitor ticket workload and status summary

### Reporting

- View total number of tickets
- View ticket distribution by status and priority

## System Workflow

1. A user logs into the system
2. The user submits an IT issue as a support ticket
3. The ticket is logged with a priority and status
4. IT support staff review and update the ticket status
5. Resolved issues are documented for future reference and reporting

## Technology Stack

- **Frontend:** Web-based user interface
- **Backend:** Server-side application logic
- **Database:** PostgreSQL (hosted on a managed PostgreSQL service)
- **Version Control:** GitHub

The choice of technologies supports standard web application development and database management concepts applicable across IT environments.

## Database Design (High-Level)

### Users Table

Stores system users and their roles.

Key fields:

- User ID
- Username
- Role (Admin or User)

### Tickets Table

Stores IT support requests.

Key fields:

- Ticket ID
- Title and description
- Priority level
- Status
- Resolution notes
- Date and time of submission

The database design supports traceability, accountability, and reporting of IT support activities.

## Setup and Execution

This system is developed as a prototype for demonstration purposes.

To run the application locally:

- Configure the environment variables using the provided example file
- Apply the database schema
- Start the application server
- Access the system through a web browser

## Assumptions and Limitations

- The system is a prototype and not a production-ready healthcare system
- Security features are basic and intended for academic demonstration
- No integration with live hospital or clinical systems

## Future Improvements

- Email notifications for ticket updates
- Service Level Agreement (SLA) tracking
- Advanced reporting and analytics
- Audit logs for compliance and accountability

## Relevance to IT Support and Healthcare Environments

This project demonstrates core IT support competencies, including issue logging, prioritization, documentation, and reporting. These functions are critical in healthcare environments where IT system reliability directly impacts service delivery and patient care.

## Source Code

The source code for this project is available on GitHub for review.
