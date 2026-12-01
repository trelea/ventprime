# Vent Prime AI RAG System

An AI agent that answers Vent Prime's customers on Facebook and Messenger 24/7, in Romanian and Russian, and books appointments directly from the chat.

## Platforms

- Facebook
- Messenger

Integration is built on the **Meta Graph API**.

## Features

1. **Comment replies.** The bot replies to comments on the Page's posts, with concrete and simple answers to human users.
2. **Public-to-private conversations.** The bot moves public users into private chat and answers questions about Vent Prime, its services, and how the company can help.
3. **Real-time booking.** Users book from the private chat, and the bot shows live availability so they can pick an open slot.
4. **Calendar integration.** Bookings are saved in Google Calendar (or another calendar), and the bot emails the user a confirmation to verify the details.

## Knowledge Base

Answers are based on Vent Prime's own data:

- Company data
- Website data
- Services data
- Dates and availability
- HVAC information and tips for Moldova, plus industry blog content

## Languages

Romanian and Russian.

## Infrastructure (Google Cloud Platform)

| Layer                  | Service                             | Role                                        |
| ---------------------- | ----------------------------------- | ------------------------------------------- |
| AI                     | Vertex AI                           | Understands questions and generates answers |
| Deployment and hosting | Cloud Run                           | Runs the application, scales automatically  |
| Knowledge base         | Cloud Storage buckets               | Data, info, blogs, contacts                 |
| Sessions               | SQL data store                      | Stores conversations and replies            |
| Integrations           | Meta Graph API, Google Calendar API | Facebook, Messenger, bookings               |
