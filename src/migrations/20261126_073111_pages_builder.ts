import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_trip_types_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_featured_tours_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_featured_tours_source" AS ENUM('featured', 'manual', 'tripType');
  CREATE TYPE "public"."enum_pages_blocks_destinations_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_destinations_source" AS ENUM('manual', 'all');
  CREATE TYPE "public"."enum_pages_blocks_destinations_layout" AS ENUM('mosaic', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_offers_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_why_us_items_icon" AS ENUM('star', 'map', 'car', 'heart', 'shield', 'chat', 'leaf', 'calendar');
  CREATE TYPE "public"."enum_pages_blocks_why_us_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_reviews_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum_pages_blocks_content_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_trip_types_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_tours_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_tours_source" AS ENUM('featured', 'manual', 'tripType');
  CREATE TYPE "public"."enum__pages_v_blocks_destinations_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_destinations_source" AS ENUM('manual', 'all');
  CREATE TYPE "public"."enum__pages_v_blocks_destinations_layout" AS ENUM('mosaic', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_offers_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_why_us_items_icon" AS ENUM('star', 'map', 'car', 'heart', 'shield', 'chat', 'leaf', 'calendar');
  CREATE TYPE "public"."enum__pages_v_blocks_why_us_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_reviews_background" AS ENUM('default', 'white', 'tinted');
  CREATE TYPE "public"."enum__pages_v_blocks_content_background" AS ENUM('default', 'white', 'tinted');
  CREATE TABLE "pages_blocks_hero_slider_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"video_id" integer,
  	"cta_link" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_slider_slides_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_hero_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"interval" numeric DEFAULT 7,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_trip_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_trip_types_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_trip_types_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_featured_tours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_featured_tours_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum_pages_blocks_featured_tours_source" DEFAULT 'featured',
  	"limit" numeric DEFAULT 6,
  	"show_view_all" boolean DEFAULT true,
  	"trip_type_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_featured_tours_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_destinations_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum_pages_blocks_destinations_source" DEFAULT 'manual',
  	"limit" numeric DEFAULT 6,
  	"layout" "enum_pages_blocks_destinations_layout" DEFAULT 'mosaic',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_destinations_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_offers_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_offers_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_why_us_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_pages_blocks_why_us_items_icon" DEFAULT 'star'
  );
  
  CREATE TABLE "pages_blocks_why_us_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_why_us" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_why_us_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_why_us_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_reviews_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_reviews_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"button_link" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_call_to_action_locales" (
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"background" "enum_pages_blocks_content_background" DEFAULT 'default',
  	"hidden" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_content_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tours_id" integer,
  	"destinations_id" integer,
  	"offers_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero_slider_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"video_id" integer,
  	"cta_link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_slider_slides_locales" (
  	"title" varchar,
  	"subtitle" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_hero_slider" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"interval" numeric DEFAULT 7,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_trip_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_trip_types_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_trip_types_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_featured_tours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_featured_tours_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum__pages_v_blocks_featured_tours_source" DEFAULT 'featured',
  	"limit" numeric DEFAULT 6,
  	"show_view_all" boolean DEFAULT true,
  	"trip_type_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_featured_tours_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_destinations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_destinations_background" DEFAULT 'default',
  	"hidden" boolean,
  	"source" "enum__pages_v_blocks_destinations_source" DEFAULT 'manual',
  	"limit" numeric DEFAULT 6,
  	"layout" "enum__pages_v_blocks_destinations_layout" DEFAULT 'mosaic',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_destinations_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_offers_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_offers_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_why_us_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__pages_v_blocks_why_us_items_icon" DEFAULT 'star',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_why_us_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_why_us" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_why_us_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_why_us_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_reviews_background" DEFAULT 'default',
  	"hidden" boolean,
  	"limit" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_reviews_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_call_to_action" (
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
  
  CREATE TABLE "_pages_v_blocks_call_to_action_locales" (
  	"title" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_content" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"background" "enum__pages_v_blocks_content_background" DEFAULT 'default',
  	"hidden" boolean,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_content_locales" (
  	"heading" varchar,
  	"subheading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"tours_id" integer,
  	"destinations_id" integer,
  	"offers_id" integer
  );
  
  ALTER TABLE "_pages_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "pages_blocks_hero_slider_slides" ADD CONSTRAINT "pages_blocks_hero_slider_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slider_slides" ADD CONSTRAINT "pages_blocks_hero_slider_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slider_slides" ADD CONSTRAINT "pages_blocks_hero_slider_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slider_slides_locales" ADD CONSTRAINT "pages_blocks_hero_slider_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_slider_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_slider" ADD CONSTRAINT "pages_blocks_hero_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trip_types" ADD CONSTRAINT "pages_blocks_trip_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_trip_types_locales" ADD CONSTRAINT "pages_blocks_trip_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_trip_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_tours" ADD CONSTRAINT "pages_blocks_featured_tours_trip_type_id_trip_types_id_fk" FOREIGN KEY ("trip_type_id") REFERENCES "public"."trip_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_tours" ADD CONSTRAINT "pages_blocks_featured_tours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_tours_locales" ADD CONSTRAINT "pages_blocks_featured_tours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_featured_tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_destinations" ADD CONSTRAINT "pages_blocks_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_destinations_locales" ADD CONSTRAINT "pages_blocks_destinations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_offers" ADD CONSTRAINT "pages_blocks_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_offers_locales" ADD CONSTRAINT "pages_blocks_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_why_us_items" ADD CONSTRAINT "pages_blocks_why_us_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_why_us_items_locales" ADD CONSTRAINT "pages_blocks_why_us_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_why_us_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_why_us" ADD CONSTRAINT "pages_blocks_why_us_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_why_us_locales" ADD CONSTRAINT "pages_blocks_why_us_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_reviews" ADD CONSTRAINT "pages_blocks_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_reviews_locales" ADD CONSTRAINT "pages_blocks_reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_call_to_action" ADD CONSTRAINT "pages_blocks_call_to_action_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_call_to_action" ADD CONSTRAINT "pages_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_call_to_action_locales" ADD CONSTRAINT "pages_blocks_call_to_action_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content" ADD CONSTRAINT "pages_blocks_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_content_locales" ADD CONSTRAINT "pages_blocks_content_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_tours_fk" FOREIGN KEY ("tours_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_offers_fk" FOREIGN KEY ("offers_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slider_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slider_slides_video_id_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slider_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_slider"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides_locales" ADD CONSTRAINT "_pages_v_blocks_hero_slider_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_slider_slides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_slider" ADD CONSTRAINT "_pages_v_blocks_hero_slider_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_trip_types" ADD CONSTRAINT "_pages_v_blocks_trip_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_trip_types_locales" ADD CONSTRAINT "_pages_v_blocks_trip_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_trip_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_tours" ADD CONSTRAINT "_pages_v_blocks_featured_tours_trip_type_id_trip_types_id_fk" FOREIGN KEY ("trip_type_id") REFERENCES "public"."trip_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_tours" ADD CONSTRAINT "_pages_v_blocks_featured_tours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_tours_locales" ADD CONSTRAINT "_pages_v_blocks_featured_tours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_featured_tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_destinations" ADD CONSTRAINT "_pages_v_blocks_destinations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_destinations_locales" ADD CONSTRAINT "_pages_v_blocks_destinations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_offers" ADD CONSTRAINT "_pages_v_blocks_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_offers_locales" ADD CONSTRAINT "_pages_v_blocks_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_why_us_items" ADD CONSTRAINT "_pages_v_blocks_why_us_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_why_us_items_locales" ADD CONSTRAINT "_pages_v_blocks_why_us_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_why_us_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_why_us" ADD CONSTRAINT "_pages_v_blocks_why_us_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_why_us_locales" ADD CONSTRAINT "_pages_v_blocks_why_us_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_why_us"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_reviews" ADD CONSTRAINT "_pages_v_blocks_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_reviews_locales" ADD CONSTRAINT "_pages_v_blocks_reviews_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD CONSTRAINT "_pages_v_blocks_call_to_action_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD CONSTRAINT "_pages_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_call_to_action_locales" ADD CONSTRAINT "_pages_v_blocks_call_to_action_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_call_to_action"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content" ADD CONSTRAINT "_pages_v_blocks_content_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_content_locales" ADD CONSTRAINT "_pages_v_blocks_content_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_content"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_tours_fk" FOREIGN KEY ("tours_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_destinations_fk" FOREIGN KEY ("destinations_id") REFERENCES "public"."destinations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_offers_fk" FOREIGN KEY ("offers_id") REFERENCES "public"."offers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_slider_slides_order_idx" ON "pages_blocks_hero_slider_slides" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_slider_slides_parent_id_idx" ON "pages_blocks_hero_slider_slides" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_slider_slides_image_idx" ON "pages_blocks_hero_slider_slides" USING btree ("image_id");
  CREATE INDEX "pages_blocks_hero_slider_slides_video_idx" ON "pages_blocks_hero_slider_slides" USING btree ("video_id");
  CREATE UNIQUE INDEX "pages_blocks_hero_slider_slides_locales_locale_parent_id_uni" ON "pages_blocks_hero_slider_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_hero_slider_slides_locales_parent_id_idx" ON "pages_blocks_hero_slider_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_slider_order_idx" ON "pages_blocks_hero_slider" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_slider_parent_id_idx" ON "pages_blocks_hero_slider" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_slider_path_idx" ON "pages_blocks_hero_slider" USING btree ("_path");
  CREATE INDEX "pages_blocks_trip_types_order_idx" ON "pages_blocks_trip_types" USING btree ("_order");
  CREATE INDEX "pages_blocks_trip_types_parent_id_idx" ON "pages_blocks_trip_types" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_trip_types_path_idx" ON "pages_blocks_trip_types" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_trip_types_locales_locale_parent_id_unique" ON "pages_blocks_trip_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_trip_types_locales_parent_id_idx" ON "pages_blocks_trip_types_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_featured_tours_order_idx" ON "pages_blocks_featured_tours" USING btree ("_order");
  CREATE INDEX "pages_blocks_featured_tours_parent_id_idx" ON "pages_blocks_featured_tours" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_featured_tours_path_idx" ON "pages_blocks_featured_tours" USING btree ("_path");
  CREATE INDEX "pages_blocks_featured_tours_trip_type_idx" ON "pages_blocks_featured_tours" USING btree ("trip_type_id");
  CREATE UNIQUE INDEX "pages_blocks_featured_tours_locales_locale_parent_id_unique" ON "pages_blocks_featured_tours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_featured_tours_locales_parent_id_idx" ON "pages_blocks_featured_tours_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_destinations_order_idx" ON "pages_blocks_destinations" USING btree ("_order");
  CREATE INDEX "pages_blocks_destinations_parent_id_idx" ON "pages_blocks_destinations" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_destinations_path_idx" ON "pages_blocks_destinations" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_destinations_locales_locale_parent_id_unique" ON "pages_blocks_destinations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_destinations_locales_parent_id_idx" ON "pages_blocks_destinations_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offers_order_idx" ON "pages_blocks_offers" USING btree ("_order");
  CREATE INDEX "pages_blocks_offers_parent_id_idx" ON "pages_blocks_offers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_offers_path_idx" ON "pages_blocks_offers" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_offers_locales_locale_parent_id_unique" ON "pages_blocks_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_offers_locales_parent_id_idx" ON "pages_blocks_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_why_us_items_order_idx" ON "pages_blocks_why_us_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_why_us_items_parent_id_idx" ON "pages_blocks_why_us_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_why_us_items_locales_locale_parent_id_unique" ON "pages_blocks_why_us_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_why_us_items_locales_parent_id_idx" ON "pages_blocks_why_us_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_why_us_order_idx" ON "pages_blocks_why_us" USING btree ("_order");
  CREATE INDEX "pages_blocks_why_us_parent_id_idx" ON "pages_blocks_why_us" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_why_us_path_idx" ON "pages_blocks_why_us" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_why_us_locales_locale_parent_id_unique" ON "pages_blocks_why_us_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_why_us_locales_parent_id_idx" ON "pages_blocks_why_us_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_reviews_order_idx" ON "pages_blocks_reviews" USING btree ("_order");
  CREATE INDEX "pages_blocks_reviews_parent_id_idx" ON "pages_blocks_reviews" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_reviews_path_idx" ON "pages_blocks_reviews" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_reviews_locales_locale_parent_id_unique" ON "pages_blocks_reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_reviews_locales_parent_id_idx" ON "pages_blocks_reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_call_to_action_order_idx" ON "pages_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "pages_blocks_call_to_action_parent_id_idx" ON "pages_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_call_to_action_path_idx" ON "pages_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "pages_blocks_call_to_action_image_idx" ON "pages_blocks_call_to_action" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_call_to_action_locales_locale_parent_id_unique" ON "pages_blocks_call_to_action_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_call_to_action_locales_parent_id_idx" ON "pages_blocks_call_to_action_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_content_order_idx" ON "pages_blocks_content" USING btree ("_order");
  CREATE INDEX "pages_blocks_content_parent_id_idx" ON "pages_blocks_content" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_content_path_idx" ON "pages_blocks_content" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_content_locales_locale_parent_id_unique" ON "pages_blocks_content_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_content_locales_parent_id_idx" ON "pages_blocks_content_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_tours_id_idx" ON "pages_rels" USING btree ("tours_id");
  CREATE INDEX "pages_rels_destinations_id_idx" ON "pages_rels" USING btree ("destinations_id");
  CREATE INDEX "pages_rels_offers_id_idx" ON "pages_rels" USING btree ("offers_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_slides_order_idx" ON "_pages_v_blocks_hero_slider_slides" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_slider_slides_parent_id_idx" ON "_pages_v_blocks_hero_slider_slides" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_slides_image_idx" ON "_pages_v_blocks_hero_slider_slides" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_slides_video_idx" ON "_pages_v_blocks_hero_slider_slides" USING btree ("video_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_hero_slider_slides_locales_locale_parent_id_" ON "_pages_v_blocks_hero_slider_slides_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_slides_locales_parent_id_idx" ON "_pages_v_blocks_hero_slider_slides_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_order_idx" ON "_pages_v_blocks_hero_slider" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_slider_parent_id_idx" ON "_pages_v_blocks_hero_slider" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_slider_path_idx" ON "_pages_v_blocks_hero_slider" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_trip_types_order_idx" ON "_pages_v_blocks_trip_types" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_trip_types_parent_id_idx" ON "_pages_v_blocks_trip_types" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_trip_types_path_idx" ON "_pages_v_blocks_trip_types" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_trip_types_locales_locale_parent_id_unique" ON "_pages_v_blocks_trip_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_trip_types_locales_parent_id_idx" ON "_pages_v_blocks_trip_types_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_tours_order_idx" ON "_pages_v_blocks_featured_tours" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_featured_tours_parent_id_idx" ON "_pages_v_blocks_featured_tours" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_tours_path_idx" ON "_pages_v_blocks_featured_tours" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_featured_tours_trip_type_idx" ON "_pages_v_blocks_featured_tours" USING btree ("trip_type_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_featured_tours_locales_locale_parent_id_uniq" ON "_pages_v_blocks_featured_tours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_tours_locales_parent_id_idx" ON "_pages_v_blocks_featured_tours_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_destinations_order_idx" ON "_pages_v_blocks_destinations" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_destinations_parent_id_idx" ON "_pages_v_blocks_destinations" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_destinations_path_idx" ON "_pages_v_blocks_destinations" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_destinations_locales_locale_parent_id_unique" ON "_pages_v_blocks_destinations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_destinations_locales_parent_id_idx" ON "_pages_v_blocks_destinations_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offers_order_idx" ON "_pages_v_blocks_offers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_offers_parent_id_idx" ON "_pages_v_blocks_offers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_offers_path_idx" ON "_pages_v_blocks_offers" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_offers_locales_locale_parent_id_unique" ON "_pages_v_blocks_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_offers_locales_parent_id_idx" ON "_pages_v_blocks_offers_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_why_us_items_order_idx" ON "_pages_v_blocks_why_us_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_why_us_items_parent_id_idx" ON "_pages_v_blocks_why_us_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_why_us_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_why_us_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_why_us_items_locales_parent_id_idx" ON "_pages_v_blocks_why_us_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_why_us_order_idx" ON "_pages_v_blocks_why_us" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_why_us_parent_id_idx" ON "_pages_v_blocks_why_us" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_why_us_path_idx" ON "_pages_v_blocks_why_us" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_why_us_locales_locale_parent_id_unique" ON "_pages_v_blocks_why_us_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_why_us_locales_parent_id_idx" ON "_pages_v_blocks_why_us_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_reviews_order_idx" ON "_pages_v_blocks_reviews" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_reviews_parent_id_idx" ON "_pages_v_blocks_reviews" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_reviews_path_idx" ON "_pages_v_blocks_reviews" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_reviews_locales_locale_parent_id_unique" ON "_pages_v_blocks_reviews_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_reviews_locales_parent_id_idx" ON "_pages_v_blocks_reviews_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_call_to_action_order_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_call_to_action_parent_id_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_call_to_action_path_idx" ON "_pages_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_call_to_action_image_idx" ON "_pages_v_blocks_call_to_action" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_call_to_action_locales_locale_parent_id_uniq" ON "_pages_v_blocks_call_to_action_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_call_to_action_locales_parent_id_idx" ON "_pages_v_blocks_call_to_action_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_content_order_idx" ON "_pages_v_blocks_content" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_content_parent_id_idx" ON "_pages_v_blocks_content" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_content_path_idx" ON "_pages_v_blocks_content" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_content_locales_locale_parent_id_unique" ON "_pages_v_blocks_content_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_content_locales_parent_id_idx" ON "_pages_v_blocks_content_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_tours_id_idx" ON "_pages_v_rels" USING btree ("tours_id");
  CREATE INDEX "_pages_v_rels_destinations_id_idx" ON "_pages_v_rels" USING btree ("destinations_id");
  CREATE INDEX "_pages_v_rels_offers_id_idx" ON "_pages_v_rels" USING btree ("offers_id");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_slider_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_hero_slider_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_hero_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_trip_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_trip_types_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_featured_tours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_featured_tours_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_destinations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_destinations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_why_us_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_why_us_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_why_us" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_why_us_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_reviews_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_call_to_action_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_content" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_content_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero_slider_slides_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero_slider" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_trip_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_trip_types_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_featured_tours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_featured_tours_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_destinations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_destinations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_why_us_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_why_us_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_why_us" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_why_us_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_reviews_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_call_to_action_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_content" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_content_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero_slider_slides" CASCADE;
  DROP TABLE "pages_blocks_hero_slider_slides_locales" CASCADE;
  DROP TABLE "pages_blocks_hero_slider" CASCADE;
  DROP TABLE "pages_blocks_trip_types" CASCADE;
  DROP TABLE "pages_blocks_trip_types_locales" CASCADE;
  DROP TABLE "pages_blocks_featured_tours" CASCADE;
  DROP TABLE "pages_blocks_featured_tours_locales" CASCADE;
  DROP TABLE "pages_blocks_destinations" CASCADE;
  DROP TABLE "pages_blocks_destinations_locales" CASCADE;
  DROP TABLE "pages_blocks_offers" CASCADE;
  DROP TABLE "pages_blocks_offers_locales" CASCADE;
  DROP TABLE "pages_blocks_why_us_items" CASCADE;
  DROP TABLE "pages_blocks_why_us_items_locales" CASCADE;
  DROP TABLE "pages_blocks_why_us" CASCADE;
  DROP TABLE "pages_blocks_why_us_locales" CASCADE;
  DROP TABLE "pages_blocks_reviews" CASCADE;
  DROP TABLE "pages_blocks_reviews_locales" CASCADE;
  DROP TABLE "pages_blocks_call_to_action" CASCADE;
  DROP TABLE "pages_blocks_call_to_action_locales" CASCADE;
  DROP TABLE "pages_blocks_content" CASCADE;
  DROP TABLE "pages_blocks_content_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_slider_slides" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_slider_slides_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_slider" CASCADE;
  DROP TABLE "_pages_v_blocks_trip_types" CASCADE;
  DROP TABLE "_pages_v_blocks_trip_types_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_featured_tours" CASCADE;
  DROP TABLE "_pages_v_blocks_featured_tours_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_destinations" CASCADE;
  DROP TABLE "_pages_v_blocks_destinations_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_offers" CASCADE;
  DROP TABLE "_pages_v_blocks_offers_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_why_us_items" CASCADE;
  DROP TABLE "_pages_v_blocks_why_us_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_why_us" CASCADE;
  DROP TABLE "_pages_v_blocks_why_us_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_reviews" CASCADE;
  DROP TABLE "_pages_v_blocks_reviews_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_pages_v_blocks_call_to_action_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_content" CASCADE;
  DROP TABLE "_pages_v_blocks_content_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP INDEX "_pages_v_autosave_idx";
  ALTER TABLE "_pages_v" DROP COLUMN "autosave";
  DROP TYPE "public"."enum_pages_blocks_trip_types_background";
  DROP TYPE "public"."enum_pages_blocks_featured_tours_background";
  DROP TYPE "public"."enum_pages_blocks_featured_tours_source";
  DROP TYPE "public"."enum_pages_blocks_destinations_background";
  DROP TYPE "public"."enum_pages_blocks_destinations_source";
  DROP TYPE "public"."enum_pages_blocks_destinations_layout";
  DROP TYPE "public"."enum_pages_blocks_offers_background";
  DROP TYPE "public"."enum_pages_blocks_why_us_items_icon";
  DROP TYPE "public"."enum_pages_blocks_why_us_background";
  DROP TYPE "public"."enum_pages_blocks_reviews_background";
  DROP TYPE "public"."enum_pages_blocks_content_background";
  DROP TYPE "public"."enum__pages_v_blocks_trip_types_background";
  DROP TYPE "public"."enum__pages_v_blocks_featured_tours_background";
  DROP TYPE "public"."enum__pages_v_blocks_featured_tours_source";
  DROP TYPE "public"."enum__pages_v_blocks_destinations_background";
  DROP TYPE "public"."enum__pages_v_blocks_destinations_source";
  DROP TYPE "public"."enum__pages_v_blocks_destinations_layout";
  DROP TYPE "public"."enum__pages_v_blocks_offers_background";
  DROP TYPE "public"."enum__pages_v_blocks_why_us_items_icon";
  DROP TYPE "public"."enum__pages_v_blocks_why_us_background";
  DROP TYPE "public"."enum__pages_v_blocks_reviews_background";
  DROP TYPE "public"."enum__pages_v_blocks_content_background";`)
}
