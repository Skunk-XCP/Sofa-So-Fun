CREATE TABLE "round_results" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "round_results_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"room_code" text NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL,
	"scores" jsonb NOT NULL
);
