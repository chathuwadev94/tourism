import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_blocks_trip_types_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_featured_tours_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_featured_tours_source" AS ENUM('featured', 'manual', 'tripType');
  CREATE TYPE "public"."enum_home_page_blocks_destinations_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_destinations_source" AS ENUM('manual', 'all');
  CREATE TYPE "public"."enum_home_page_blocks_destinations_layout" AS ENUM('mosaic', 'grid');
  CREATE TYPE "public"."enum_home_page_blocks_offers_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_why_us_items_icon" AS ENUM('star', 'map', 'car', 'heart', 'shield', 'chat', 'leaf', 'calendar');
  CREATE TYPE "public"."enum_home_page_blocks_why_us_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_reviews_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_blocks_content_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_home_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_page_v_blocks_trip_types_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_featured_tours_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_featured_tours_source" AS ENUM('featured', 'manual', 'tripType');
  CREATE TYPE "public"."enum__home_page_v_blocks_destinations_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_destinations_source" AS ENUM('manual', 'all');
  CREATE TYPE "public"."enum__home_page_v_blocks_destinations_layout" AS ENUM('mosaic', 'grid');
  CREATE TYPE "public"."enum__home_page_v_blocks_offers_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_why_us_items_icon" AS ENUM('star', 'map', 'car', 'heart', 'shield', 'chat', 'leaf', 'calendar');
  CREATE TYPE "public"."enum__home_page_v_blocks_why_us_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_reviews_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_blocks_content_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__home_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_page_v_published_locale" AS ENUM('en', 'fr', 'de', 'hi');
  CREATE TABLE "offers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"tour_id" integer,
  	"link" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"active" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "offers_locales" (
  	"title" varchar NOT NULL,
  	"badge" varchar,
  	"price_note" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_hero_slider_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"video_id" integer,
  	"cta_link" varchar
  );
  
  CREATE TABLE "home_page_blocks_hero_slider_slides_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_hero_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"interval" numeric DEFAULT 7,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_trip_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_trip_types_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_trip_types_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_featured_tours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_featured_tours_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum_home_page_blocks_featured_tours_source" DEFAULT 'featured',
  	"limit" numeric DEFAULT 6,
  	"show_view_all" boolean DEFAULT true,
  	"trip_type_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_featured_tours_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_destinations_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum_home_page_blocks_destinations_source" DEFAULT 'manual',
  	"limit" numeric DEFAULT 6,
  	"layout" "enum_home_page_blocks_destinations_layout" DEFAULT 'mosaic',
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_destinations_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_offers_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_offers_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_why_us_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_home_page_blocks_why_us_items_icon" DEFAULT 'star'
  );
  
  CREATE TABLE "home_page_blocks_why_us_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_why_us" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_why_us_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_why_us_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_reviews_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_reviews_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"button_link" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_call_to_action_locales" (
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_blocks_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_home_page_blocks_content_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_page_blocks_content_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_home_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tours_id" integer,
  	"destinations_id" integer,
  	"offers_id" integer
  );
  
  CREATE TABLE "_home_page_v_blocks_hero_slider_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"video_id" integer,
  	"cta_link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_hero_slider_slides_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_hero_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"interval" numeric DEFAULT 7,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_trip_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_trip_types_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_trip_types_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_featured_tours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_featured_tours_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum__home_page_v_blocks_featured_tours_source" DEFAULT 'featured',
  	"limit" numeric DEFAULT 6,
  	"show_view_all" boolean DEFAULT true,
  	"trip_type_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_featured_tours_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_destinations_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum__home_page_v_blocks_destinations_source" DEFAULT 'manual',
  	"limit" numeric DEFAULT 6,
  	"layout" "enum__home_page_v_blocks_destinations_layout" DEFAULT 'mosaic',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_destinations_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_offers_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_offers_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_why_us_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__home_page_v_blocks_why_us_items_icon" DEFAULT 'star',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_why_us_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_why_us" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_why_us_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_why_us_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_reviews_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_reviews_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"button_link" varchar,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_call_to_action_locales" (
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v_blocks_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__home_page_v_blocks_content_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_page_v_blocks_content_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_home_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__home_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__home_page_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_home_page_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tours_id" integer,
  	"destinations_id" integer,
  	"offers_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "offers_id" integer;
  ALTER TABLE "offers" ADD CONSTRAINT "offers_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "offers" ADD CONSTRAINT "offers_tour_id_tours_id_fk" FOREIGN KEY ("tour_id") REFERENCES "public"."tours"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "offers_locales" ADD CONSTRAINT "offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_slider_slides" ADD CONSTRAINT "home_page_blocks_hero_slider_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_slider_slides" ADD CONSTRAINT "home_page_blocks_hero_slider_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_slider_slides" ADD CONSTRAINT "home_page_blocks_hero_slider_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_hero_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_slider_slides_locales" ADD CONSTRAINT "home_page_blocks_hero_slider_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_hero_slider_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_hero_slider" ADD CONSTRAINT "home_page_blocks_hero_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trip_types" ADD CONSTRAINT "home_page_blocks_trip_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_trip_types_locales" ADD CONSTRAINT "home_page_blocks_trip_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_trip_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_featured_tours" ADD CONSTRAINT "home_page_blocks_featured_tours_trip_type_id_trip_types_id_fk" FOREIGN KEY ("trip_type_id") REFERENCES "public"."trip_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_featured_tours" ADD CONSTRAINT "home_page_blocks_featured_tours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_featured_tours_locales" ADD CONSTRAINT "home_page_blocks_featured_tours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_featured_tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_destinations" ADD CONSTRAINT "home_page_blocks_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_destinations_locales" ADD CONSTRAINT "home_page_blocks_destinations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_offers" ADD CONSTRAINT "home_page_blocks_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_offers_locales" ADD CONSTRAINT "home_page_blocks_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_why_us_items" ADD CONSTRAINT "home_page_blocks_why_us_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_why_us_items_locales" ADD CONSTRAINT "home_page_blocks_why_us_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_why_us_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_why_us" ADD CONSTRAINT "home_page_blocks_why_us_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_why_us_locales" ADD CONSTRAINT "home_page_blocks_why_us_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_reviews" ADD CONSTRAINT "home_page_blocks_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_reviews_locales" ADD CONSTRAINT "home_page_blocks_reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_call_to_action" ADD CONSTRAINT "home_page_blocks_call_to_action_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_blocks_call_to_action" ADD CONSTRAINT "home_page_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_call_to_action_locales" ADD CONSTRAINT "home_page_blocks_call_to_action_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_content" ADD CONSTRAINT "home_page_blocks_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_blocks_content_locales" ADD CONSTRAINT "home_page_blocks_content_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page_blocks_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_tours_fk" FOREIGN KEY ("tours_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_rels" ADD CONSTRAINT "home_page_rels_offers_fk" FOREIGN KEY ("offers_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides" ADD CONSTRAINT "_home_page_v_blocks_hero_slider_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides" ADD CONSTRAINT "_home_page_v_blocks_hero_slider_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides" ADD CONSTRAINT "_home_page_v_blocks_hero_slider_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_hero_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides_locales" ADD CONSTRAINT "_home_page_v_blocks_hero_slider_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_hero_slider_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_hero_slider" ADD CONSTRAINT "_home_page_v_blocks_hero_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_trip_types" ADD CONSTRAINT "_home_page_v_blocks_trip_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_trip_types_locales" ADD CONSTRAINT "_home_page_v_blocks_trip_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_trip_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_featured_tours" ADD CONSTRAINT "_home_page_v_blocks_featured_tours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_featured_tours" ADD CONSTRAINT "_home_page_v_blocks_featured_tours_trip_type_id_tri_f9d3347f_fk" FOREIGN KEY ("trip_type_id") REFERENCES "public"."trip_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_featured_tours_locales" ADD CONSTRAINT "_home_page_v_blocks_featured_tours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_featured_tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_destinations" ADD CONSTRAINT "_home_page_v_blocks_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_destinations_locales" ADD CONSTRAINT "_home_page_v_blocks_destinations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_offers" ADD CONSTRAINT "_home_page_v_blocks_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_offers_locales" ADD CONSTRAINT "_home_page_v_blocks_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_why_us_items" ADD CONSTRAINT "_home_page_v_blocks_why_us_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_why_us_items_locales" ADD CONSTRAINT "_home_page_v_blocks_why_us_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_why_us_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_why_us" ADD CONSTRAINT "_home_page_v_blocks_why_us_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_why_us_locales" ADD CONSTRAINT "_home_page_v_blocks_why_us_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_reviews" ADD CONSTRAINT "_home_page_v_blocks_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_reviews_locales" ADD CONSTRAINT "_home_page_v_blocks_reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_call_to_action" ADD CONSTRAINT "_home_page_v_blocks_call_to_action_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_call_to_action" ADD CONSTRAINT "_home_page_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_call_to_action_locales" ADD CONSTRAINT "_home_page_v_blocks_call_to_action_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_content" ADD CONSTRAINT "_home_page_v_blocks_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_blocks_content_locales" ADD CONSTRAINT "_home_page_v_blocks_content_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_page_v_blocks_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_rels" ADD CONSTRAINT "_home_page_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_rels" ADD CONSTRAINT "_home_page_v_rels_tours_fk" FOREIGN KEY ("tours_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_rels" ADD CONSTRAINT "_home_page_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_page_v_rels" ADD CONSTRAINT "_home_page_v_rels_offers_fk" FOREIGN KEY ("offers_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "offers_image_idx" ON "offers" USING btree ("image_id");
  CREATE INDEX "offers_tour_idx" ON "offers" USING btree ("tour_id");
  CREATE INDEX "offers_updated_at_idx" ON "offers" USING btree ("updated_at");
  CREATE INDEX "offers_created_at_idx" ON "offers" USING btree ("created_at");
  CREATE UNIQUE INDEX "offers_locales_locale_parent_id_unique" ON "offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "offers_locales_parent_id_idx" ON "offers_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_slider_slides_order_idx" ON "home_page_blocks_hero_slider_slides" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_slider_slides_parent_id_idx" ON "home_page_blocks_hero_slider_slides" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_slider_slides_image_idx" ON "home_page_blocks_hero_slider_slides" USING btree ("image_id");
  CREATE INDEX "home_page_blocks_hero_slider_slides_video_idx" ON "home_page_blocks_hero_slider_slides" USING btree ("video_id");
  CREATE UNIQUE INDEX "home_page_blocks_hero_slider_slides_locales_locale_parent_id" ON "home_page_blocks_hero_slider_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_hero_slider_slides_locales_parent_id_idx" ON "home_page_blocks_hero_slider_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_slider_order_idx" ON "home_page_blocks_hero_slider" USING btree ("_order");
  CREATE INDEX "home_page_blocks_hero_slider_parent_id_idx" ON "home_page_blocks_hero_slider" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_hero_slider_path_idx" ON "home_page_blocks_hero_slider" USING btree ("_path");
  CREATE INDEX "home_page_blocks_trip_types_order_idx" ON "home_page_blocks_trip_types" USING btree ("_order");
  CREATE INDEX "home_page_blocks_trip_types_parent_id_idx" ON "home_page_blocks_trip_types" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_trip_types_path_idx" ON "home_page_blocks_trip_types" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_trip_types_locales_locale_parent_id_unique" ON "home_page_blocks_trip_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_trip_types_locales_parent_id_idx" ON "home_page_blocks_trip_types_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_featured_tours_order_idx" ON "home_page_blocks_featured_tours" USING btree ("_order");
  CREATE INDEX "home_page_blocks_featured_tours_parent_id_idx" ON "home_page_blocks_featured_tours" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_featured_tours_path_idx" ON "home_page_blocks_featured_tours" USING btree ("_path");
  CREATE INDEX "home_page_blocks_featured_tours_trip_type_idx" ON "home_page_blocks_featured_tours" USING btree ("trip_type_id");
  CREATE UNIQUE INDEX "home_page_blocks_featured_tours_locales_locale_parent_id_uni" ON "home_page_blocks_featured_tours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_featured_tours_locales_parent_id_idx" ON "home_page_blocks_featured_tours_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_destinations_order_idx" ON "home_page_blocks_destinations" USING btree ("_order");
  CREATE INDEX "home_page_blocks_destinations_parent_id_idx" ON "home_page_blocks_destinations" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_destinations_path_idx" ON "home_page_blocks_destinations" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_destinations_locales_locale_parent_id_uniqu" ON "home_page_blocks_destinations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_destinations_locales_parent_id_idx" ON "home_page_blocks_destinations_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_offers_order_idx" ON "home_page_blocks_offers" USING btree ("_order");
  CREATE INDEX "home_page_blocks_offers_parent_id_idx" ON "home_page_blocks_offers" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_offers_path_idx" ON "home_page_blocks_offers" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_offers_locales_locale_parent_id_unique" ON "home_page_blocks_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_offers_locales_parent_id_idx" ON "home_page_blocks_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_why_us_items_order_idx" ON "home_page_blocks_why_us_items" USING btree ("_order");
  CREATE INDEX "home_page_blocks_why_us_items_parent_id_idx" ON "home_page_blocks_why_us_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "home_page_blocks_why_us_items_locales_locale_parent_id_uniqu" ON "home_page_blocks_why_us_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_why_us_items_locales_parent_id_idx" ON "home_page_blocks_why_us_items_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_why_us_order_idx" ON "home_page_blocks_why_us" USING btree ("_order");
  CREATE INDEX "home_page_blocks_why_us_parent_id_idx" ON "home_page_blocks_why_us" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_why_us_path_idx" ON "home_page_blocks_why_us" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_why_us_locales_locale_parent_id_unique" ON "home_page_blocks_why_us_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_why_us_locales_parent_id_idx" ON "home_page_blocks_why_us_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_reviews_order_idx" ON "home_page_blocks_reviews" USING btree ("_order");
  CREATE INDEX "home_page_blocks_reviews_parent_id_idx" ON "home_page_blocks_reviews" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_reviews_path_idx" ON "home_page_blocks_reviews" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_reviews_locales_locale_parent_id_unique" ON "home_page_blocks_reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_reviews_locales_parent_id_idx" ON "home_page_blocks_reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_call_to_action_order_idx" ON "home_page_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "home_page_blocks_call_to_action_parent_id_idx" ON "home_page_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_call_to_action_path_idx" ON "home_page_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "home_page_blocks_call_to_action_image_idx" ON "home_page_blocks_call_to_action" USING btree ("image_id");
  CREATE UNIQUE INDEX "home_page_blocks_call_to_action_locales_locale_parent_id_uni" ON "home_page_blocks_call_to_action_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_call_to_action_locales_parent_id_idx" ON "home_page_blocks_call_to_action_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_content_order_idx" ON "home_page_blocks_content" USING btree ("_order");
  CREATE INDEX "home_page_blocks_content_parent_id_idx" ON "home_page_blocks_content" USING btree ("_parent_id");
  CREATE INDEX "home_page_blocks_content_path_idx" ON "home_page_blocks_content" USING btree ("_path");
  CREATE UNIQUE INDEX "home_page_blocks_content_locales_locale_parent_id_unique" ON "home_page_blocks_content_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "home_page_blocks_content_locales_parent_id_idx" ON "home_page_blocks_content_locales" USING btree ("_parent_id");
  CREATE INDEX "home_page__status_idx" ON "home_page" USING btree ("_status");
  CREATE INDEX "home_page_rels_order_idx" ON "home_page_rels" USING btree ("order");
  CREATE INDEX "home_page_rels_parent_idx" ON "home_page_rels" USING btree ("parent_id");
  CREATE INDEX "home_page_rels_path_idx" ON "home_page_rels" USING btree ("path");
  CREATE INDEX "home_page_rels_tours_id_idx" ON "home_page_rels" USING btree ("tours_id");
  CREATE INDEX "home_page_rels_destinations_id_idx" ON "home_page_rels" USING btree ("destinations_id");
  CREATE INDEX "home_page_rels_offers_id_idx" ON "home_page_rels" USING btree ("offers_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_slides_order_idx" ON "_home_page_v_blocks_hero_slider_slides" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_hero_slider_slides_parent_id_idx" ON "_home_page_v_blocks_hero_slider_slides" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_slides_image_idx" ON "_home_page_v_blocks_hero_slider_slides" USING btree ("image_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_slides_video_idx" ON "_home_page_v_blocks_hero_slider_slides" USING btree ("video_id");
  CREATE UNIQUE INDEX "_home_page_v_blocks_hero_slider_slides_locales_locale_parent" ON "_home_page_v_blocks_hero_slider_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_slides_locales_parent_id_idx" ON "_home_page_v_blocks_hero_slider_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_order_idx" ON "_home_page_v_blocks_hero_slider" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_hero_slider_parent_id_idx" ON "_home_page_v_blocks_hero_slider" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_hero_slider_path_idx" ON "_home_page_v_blocks_hero_slider" USING btree ("_path");
  CREATE INDEX "_home_page_v_blocks_trip_types_order_idx" ON "_home_page_v_blocks_trip_types" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_trip_types_parent_id_idx" ON "_home_page_v_blocks_trip_types" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_trip_types_path_idx" ON "_home_page_v_blocks_trip_types" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_trip_types_locales_locale_parent_id_uniq" ON "_home_page_v_blocks_trip_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_trip_types_locales_parent_id_idx" ON "_home_page_v_blocks_trip_types_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_featured_tours_order_idx" ON "_home_page_v_blocks_featured_tours" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_featured_tours_parent_id_idx" ON "_home_page_v_blocks_featured_tours" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_featured_tours_path_idx" ON "_home_page_v_blocks_featured_tours" USING btree ("_path");
  CREATE INDEX "_home_page_v_blocks_featured_tours_trip_type_idx" ON "_home_page_v_blocks_featured_tours" USING btree ("trip_type_id");
  CREATE UNIQUE INDEX "_home_page_v_blocks_featured_tours_locales_locale_parent_id_" ON "_home_page_v_blocks_featured_tours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_featured_tours_locales_parent_id_idx" ON "_home_page_v_blocks_featured_tours_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_destinations_order_idx" ON "_home_page_v_blocks_destinations" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_destinations_parent_id_idx" ON "_home_page_v_blocks_destinations" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_destinations_path_idx" ON "_home_page_v_blocks_destinations" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_destinations_locales_locale_parent_id_un" ON "_home_page_v_blocks_destinations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_destinations_locales_parent_id_idx" ON "_home_page_v_blocks_destinations_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_offers_order_idx" ON "_home_page_v_blocks_offers" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_offers_parent_id_idx" ON "_home_page_v_blocks_offers" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_offers_path_idx" ON "_home_page_v_blocks_offers" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_offers_locales_locale_parent_id_unique" ON "_home_page_v_blocks_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_offers_locales_parent_id_idx" ON "_home_page_v_blocks_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_why_us_items_order_idx" ON "_home_page_v_blocks_why_us_items" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_why_us_items_parent_id_idx" ON "_home_page_v_blocks_why_us_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_home_page_v_blocks_why_us_items_locales_locale_parent_id_un" ON "_home_page_v_blocks_why_us_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_why_us_items_locales_parent_id_idx" ON "_home_page_v_blocks_why_us_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_why_us_order_idx" ON "_home_page_v_blocks_why_us" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_why_us_parent_id_idx" ON "_home_page_v_blocks_why_us" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_why_us_path_idx" ON "_home_page_v_blocks_why_us" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_why_us_locales_locale_parent_id_unique" ON "_home_page_v_blocks_why_us_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_why_us_locales_parent_id_idx" ON "_home_page_v_blocks_why_us_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_reviews_order_idx" ON "_home_page_v_blocks_reviews" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_reviews_parent_id_idx" ON "_home_page_v_blocks_reviews" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_reviews_path_idx" ON "_home_page_v_blocks_reviews" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_reviews_locales_locale_parent_id_unique" ON "_home_page_v_blocks_reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_reviews_locales_parent_id_idx" ON "_home_page_v_blocks_reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_call_to_action_order_idx" ON "_home_page_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_call_to_action_parent_id_idx" ON "_home_page_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_call_to_action_path_idx" ON "_home_page_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_home_page_v_blocks_call_to_action_image_idx" ON "_home_page_v_blocks_call_to_action" USING btree ("image_id");
  CREATE UNIQUE INDEX "_home_page_v_blocks_call_to_action_locales_locale_parent_id_" ON "_home_page_v_blocks_call_to_action_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_call_to_action_locales_parent_id_idx" ON "_home_page_v_blocks_call_to_action_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_content_order_idx" ON "_home_page_v_blocks_content" USING btree ("_order");
  CREATE INDEX "_home_page_v_blocks_content_parent_id_idx" ON "_home_page_v_blocks_content" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_blocks_content_path_idx" ON "_home_page_v_blocks_content" USING btree ("_path");
  CREATE UNIQUE INDEX "_home_page_v_blocks_content_locales_locale_parent_id_unique" ON "_home_page_v_blocks_content_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_home_page_v_blocks_content_locales_parent_id_idx" ON "_home_page_v_blocks_content_locales" USING btree ("_parent_id");
  CREATE INDEX "_home_page_v_version_version__status_idx" ON "_home_page_v" USING btree ("version__status");
  CREATE INDEX "_home_page_v_created_at_idx" ON "_home_page_v" USING btree ("created_at");
  CREATE INDEX "_home_page_v_updated_at_idx" ON "_home_page_v" USING btree ("updated_at");
  CREATE INDEX "_home_page_v_snapshot_idx" ON "_home_page_v" USING btree ("snapshot");
  CREATE INDEX "_home_page_v_published_locale_idx" ON "_home_page_v" USING btree ("published_locale");
  CREATE INDEX "_home_page_v_latest_idx" ON "_home_page_v" USING btree ("latest");
  CREATE INDEX "_home_page_v_rels_order_idx" ON "_home_page_v_rels" USING btree ("order");
  CREATE INDEX "_home_page_v_rels_parent_idx" ON "_home_page_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_page_v_rels_path_idx" ON "_home_page_v_rels" USING btree ("path");
  CREATE INDEX "_home_page_v_rels_tours_id_idx" ON "_home_page_v_rels" USING btree ("tours_id");
  CREATE INDEX "_home_page_v_rels_destinations_id_idx" ON "_home_page_v_rels" USING btree ("destinations_id");
  CREATE INDEX "_home_page_v_rels_offers_id_idx" ON "_home_page_v_rels" USING btree ("offers_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_offers_fk" FOREIGN KEY ("offers_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_offers_id_idx" ON "payload_locked_documents_rels" USING btree ("offers_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_hero_slider_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_hero_slider_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_hero_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_trip_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_trip_types_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_featured_tours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_featured_tours_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_destinations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_destinations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_why_us_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_why_us_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_why_us" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_why_us_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_reviews_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_call_to_action_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_content" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_blocks_content_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_hero_slider_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_hero_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_trip_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_trip_types_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_featured_tours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_featured_tours_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_destinations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_destinations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_why_us_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_why_us_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_why_us" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_why_us_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_reviews_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_call_to_action_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_content" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_blocks_content_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_page_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "offers" CASCADE;
  DROP TABLE "offers_locales" CASCADE;
  DROP TABLE "home_page_blocks_hero_slider_slides" CASCADE;
  DROP TABLE "home_page_blocks_hero_slider_slides_locales" CASCADE;
  DROP TABLE "home_page_blocks_hero_slider" CASCADE;
  DROP TABLE "home_page_blocks_trip_types" CASCADE;
  DROP TABLE "home_page_blocks_trip_types_locales" CASCADE;
  DROP TABLE "home_page_blocks_featured_tours" CASCADE;
  DROP TABLE "home_page_blocks_featured_tours_locales" CASCADE;
  DROP TABLE "home_page_blocks_destinations" CASCADE;
  DROP TABLE "home_page_blocks_destinations_locales" CASCADE;
  DROP TABLE "home_page_blocks_offers" CASCADE;
  DROP TABLE "home_page_blocks_offers_locales" CASCADE;
  DROP TABLE "home_page_blocks_why_us_items" CASCADE;
  DROP TABLE "home_page_blocks_why_us_items_locales" CASCADE;
  DROP TABLE "home_page_blocks_why_us" CASCADE;
  DROP TABLE "home_page_blocks_why_us_locales" CASCADE;
  DROP TABLE "home_page_blocks_reviews" CASCADE;
  DROP TABLE "home_page_blocks_reviews_locales" CASCADE;
  DROP TABLE "home_page_blocks_call_to_action" CASCADE;
  DROP TABLE "home_page_blocks_call_to_action_locales" CASCADE;
  DROP TABLE "home_page_blocks_content" CASCADE;
  DROP TABLE "home_page_blocks_content_locales" CASCADE;
  DROP TABLE "home_page" CASCADE;
  DROP TABLE "home_page_rels" CASCADE;
  DROP TABLE "_home_page_v_blocks_hero_slider_slides" CASCADE;
  DROP TABLE "_home_page_v_blocks_hero_slider_slides_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_hero_slider" CASCADE;
  DROP TABLE "_home_page_v_blocks_trip_types" CASCADE;
  DROP TABLE "_home_page_v_blocks_trip_types_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_featured_tours" CASCADE;
  DROP TABLE "_home_page_v_blocks_featured_tours_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_destinations" CASCADE;
  DROP TABLE "_home_page_v_blocks_destinations_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_offers" CASCADE;
  DROP TABLE "_home_page_v_blocks_offers_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_why_us_items" CASCADE;
  DROP TABLE "_home_page_v_blocks_why_us_items_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_why_us" CASCADE;
  DROP TABLE "_home_page_v_blocks_why_us_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_reviews" CASCADE;
  DROP TABLE "_home_page_v_blocks_reviews_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_home_page_v_blocks_call_to_action_locales" CASCADE;
  DROP TABLE "_home_page_v_blocks_content" CASCADE;
  DROP TABLE "_home_page_v_blocks_content_locales" CASCADE;
  DROP TABLE "_home_page_v" CASCADE;
  DROP TABLE "_home_page_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_offers_fk";
  
  DROP INDEX "payload_locked_documents_rels_offers_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "offers_id";
  DROP TYPE "public"."enum_home_page_blocks_trip_types_background";
  DROP TYPE "public"."enum_home_page_blocks_featured_tours_background";
  DROP TYPE "public"."enum_home_page_blocks_featured_tours_source";
  DROP TYPE "public"."enum_home_page_blocks_destinations_background";
  DROP TYPE "public"."enum_home_page_blocks_destinations_source";
  DROP TYPE "public"."enum_home_page_blocks_destinations_layout";
  DROP TYPE "public"."enum_home_page_blocks_offers_background";
  DROP TYPE "public"."enum_home_page_blocks_why_us_items_icon";
  DROP TYPE "public"."enum_home_page_blocks_why_us_background";
  DROP TYPE "public"."enum_home_page_blocks_reviews_background";
  DROP TYPE "public"."enum_home_page_blocks_content_background";
  DROP TYPE "public"."enum_home_page_status";
  DROP TYPE "public"."enum__home_page_v_blocks_trip_types_background";
  DROP TYPE "public"."enum__home_page_v_blocks_featured_tours_background";
  DROP TYPE "public"."enum__home_page_v_blocks_featured_tours_source";
  DROP TYPE "public"."enum__home_page_v_blocks_destinations_background";
  DROP TYPE "public"."enum__home_page_v_blocks_destinations_source";
  DROP TYPE "public"."enum__home_page_v_blocks_destinations_layout";
  DROP TYPE "public"."enum__home_page_v_blocks_offers_background";
  DROP TYPE "public"."enum__home_page_v_blocks_why_us_items_icon";
  DROP TYPE "public"."enum__home_page_v_blocks_why_us_background";
  DROP TYPE "public"."enum__home_page_v_blocks_reviews_background";
  DROP TYPE "public"."enum__home_page_v_blocks_content_background";
  DROP TYPE "public"."enum__home_page_v_version_status";
  DROP TYPE "public"."enum__home_page_v_published_locale";`)
}
