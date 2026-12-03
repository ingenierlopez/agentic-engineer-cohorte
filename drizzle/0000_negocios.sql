CREATE TABLE "negocios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"nombre_corto" text NOT NULL,
	CONSTRAINT "negocios_nombre_corto_unique" UNIQUE("nombre_corto")
);
