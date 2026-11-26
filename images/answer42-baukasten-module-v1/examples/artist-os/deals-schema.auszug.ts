  | 'artist'
  | 'rapper_singer'
  | 'producer'
  | 'label'
  | 'manager'
  | 'supervisor'
  | 'agency'
  | 'game_studio'
  | 'film_production'
  | 'podcast'
  | 'club'
  | 'curator'
  | 'press';

export type DealStage =
  | 'lead'
  | 'first_contact'
  | 'track_sent'
  | 'feedback'
  | 'negotiation'
  | 'contract'
  | 'approval'
  | 'delivery'
  | 'invoice'
  | 'paid'
  | 'live'
  | 'reporting';

export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull(),
  name: text('name').notNull(),
  company: text('company').notNull().default(''),
  role: text('role').notNull().default('supervisor'), // ContactRole
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  city: text('city').notNull().default('Berlin'),
  socialsJson: jsonb('socials_json').notNull().default({}),
  tags: jsonb('tags').notNull().default([]),
  budgetRange: text('budget_range').notNull().default('1.500 € – 5.000 €'),
  preferredGenres: text('preferred_genres').notNull().default('Rare Funk, Soul, Hip Hop'),
  lastInteractionAt: timestamp('last_interaction_at', { withTimezone: true }).defaultNow(),
  lastContactedAt: timestamp('last_contacted_at', { withTimezone: true }).defaultNow(),
  nextTask: text('next_task').notNull().default(''),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const deals = pgTable('deals', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull(),
  title: text('title').notNull(),
  contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'set null' }),
  contactName: text('contact_name').notNull().default(''),
  company: text('company').notNull().default(''),
  trackId: uuid('track_id').references(() => tracks.id, { onDelete: 'set null' }),
  trackTitle: text('track_title').notNull().default(''),
  stage: text('stage').notNull().default('lead'), // DealStage (12 stages)
  valueCents: integer('value_cents').notNull().default(150000),
  feeCents: integer('fee_cents').notNull().default(150000),
  currency: text('currency').notNull().default('EUR'),
  licenseType: text('license_type').notNull().default('sync_license'),
  dealType: text('deal_type').notNull().default('sync_license'),
  territory: text('territory').notNull().default('Weltweit (World)'),
  termDuration: text('term_duration').notNull().default('2 Jahre + Option'),
  projectToken: text('project_token').unique(),
  shareToken: text('share_token').notNull().default(''),
  dueDate: text('due_date').notNull().default(''),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const rightsSplits = pgTable('rights_splits', {
  id: uuid('id').primaryKey().defaultRandom(),
