import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  json,
  customType,
  pgEnum,
  index,
  integer,
  numeric,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

// Custom vector type for pgvector extension
const vector = customType<{ data: number[]; driverData: string }>({
  dataType() {
    return "vector(1536)";
  },
  toDriver(value: number[]): string {
    return JSON.stringify(value);
  },
  fromDriver(value: string): number[] {
    return JSON.parse(value);
  },
});

// Define role enum
export const roleEnum = pgEnum("role", ["user", "admin"]);
export const messageRoleEnum = pgEnum("message_role", [
  "user",
  "assistant",
  "system",
]);
export const thumbEnum = pgEnum("thumb", ["up", "down"]);

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").unique().notNull(),
  name: text("name"),
  image: text("image"),
  emailVerified: timestamp("email_verified"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  password: text("password"),
  role: text("role").default("user").notNull(),
  department: text("department"),
  organization: text("organization"),
});

// User Files table
export const userFiles = pgTable("user_files", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  filename: text("filename").notNull(),
  storagePath: text("storage_path").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Prompts table
export const prompts = pgTable("prompts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  isActive: boolean("is_active").default(false),
  name: text("name"),
});

// Conversations table
export const conversations = pgTable("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").default("New Chat"),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  userFileId: uuid("user_file_id").references(() => userFiles.id, {
    onDelete: "cascade",
  }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  sources: json("sources"),
});

// KB Access table
export const kbAccess = pgTable("kb_accesses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .unique()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  hasAccessToDefaultKB: boolean("has_access_to_default_kb").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table with vector embedding
export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  metadata: json("metadata"),
  embedding: vector("embedding").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  fileId: uuid("file_id").references(() => userFiles.id, {
    onDelete: "cascade",
  }),
});

// Feedback table
export const feedbacks = pgTable("feedbacks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  convMsgId: text("conv_msg_id").notNull(),
  aiResponse: text("ai_response").notNull(),
  userQuery: text("user_query"),
  thumb: text("thumb").default("up").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Leads table
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email"),
  source: text("source"),
  linkedinUrl: text("linkedin_url"),
  sdrMessage: text("sdr_message"),
  leadMessage: text("lead_message"),
  conversationId: uuid("conversation_id").references(() => conversations.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userModelUsage = pgTable("user_model_usage", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  userName: text("user_name"),
  department: text("department"),
  organization: text("organization"),
  aiResponse: text("ai_response"),
  userQuery: text("user_query"),
  modelName: text("model_name").notNull(),
  inputTokens: integer("input_tokens").default(0),
  outputTokens: integer("output_tokens").default(0),
  estimatedCost: numeric("estimated_cost", { precision: 10, scale: 6 }).default(
    "0",
  ),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define all relations
export const usersRelations = relations(users, ({ one, many }) => ({
  files: many(userFiles),
  prompts: many(prompts),
  conversations: many(conversations),
  kbAccess: one(kbAccess, {
    fields: [users.id],
    references: [kbAccess.userId],
  }),
  messages: many(messages),
  documents: many(documents),
  feedbacks: many(feedbacks),
  modelUsages: many(userModelUsage),
  leads: many(leads),
}));

export const userFilesRelations = relations(userFiles, ({ one, many }) => ({
  user: one(users, {
    fields: [userFiles.userId],
    references: [users.id],
  }),
  messages: many(messages),
  documents: many(documents),
}));

export const promptsRelations = relations(prompts, ({ one }) => ({
  user: one(users, {
    fields: [prompts.userId],
    references: [users.id],
  }),
}));

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [conversations.userId],
      references: [users.id],
    }),
    messages: many(messages),
    feedbacks: many(feedbacks),
    leads: many(leads),
  }),
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  user: one(users, {
    fields: [messages.userId],
    references: [users.id],
  }),
  userFile: one(userFiles, {
    fields: [messages.userFileId],
    references: [userFiles.id],
  }),
}));

export const kbAccessRelations = relations(kbAccess, ({ one }) => ({
  user: one(users, {
    fields: [kbAccess.userId],
    references: [users.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
  file: one(userFiles, {
    fields: [documents.fileId],
    references: [userFiles.id],
  }),
}));

export const feedbacksRelations = relations(feedbacks, ({ one }) => ({
  user: one(users, {
    fields: [feedbacks.userId],
    references: [users.id],
  }),
  conversation: one(conversations, {
    fields: [feedbacks.conversationId],
    references: [conversations.id],
  }),
}));

export const userModelUsageRelations = relations(userModelUsage, ({ one }) => ({
  user: one(users, {
    fields: [userModelUsage.userId],
    references: [users.id],
  }),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  user: one(users, {
    fields: [leads.userId],
    references: [users.id],
  }),
  conversation: one(conversations, {
    fields: [leads.conversationId],
    references: [conversations.id],
  }),
}));

// Export types for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type UserFile = typeof userFiles.$inferSelect;
export type NewUserFile = typeof userFiles.$inferInsert;

export type Prompt = typeof prompts.$inferSelect;
export type NewPrompt = typeof prompts.$inferInsert;

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;

export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;

export type KBAccess = typeof kbAccess.$inferSelect;
export type NewKBAccess = typeof kbAccess.$inferInsert;

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;

export type Feedback = typeof feedbacks.$inferSelect;
export type NewFeedback = typeof feedbacks.$inferInsert;

export type UserModelUsage = typeof userModelUsage.$inferSelect;

export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type NewUserModelUsage = typeof userModelUsage.$inferInsert;
