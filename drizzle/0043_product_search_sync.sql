ALTER TYPE "public"."outbox_event_type" ADD VALUE 'product.search.sync';
--> statement-breakpoint
CREATE FUNCTION capture_product_search_change() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  product_id uuid;
  event_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'published' THEN RETURN NULL; END IF;
    product_id := OLD.id;
  ELSIF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'published' THEN RETURN NULL; END IF;
    product_id := NEW.id;
  ELSE
    IF OLD.status <> 'published' AND NEW.status <> 'published' THEN
      RETURN NULL;
    END IF;
    IF (OLD.status, OLD.name, OLD.description, OLD.store_id)
        IS NOT DISTINCT FROM (NEW.status, NEW.name, NEW.description, NEW.store_id) THEN
      RETURN NULL;
    END IF;
    product_id := NEW.id;
  END IF;

  event_id := gen_random_uuid();
  INSERT INTO outbox_events (id, event_type, aggregate_id, payload, deduplication_key)
  VALUES (event_id, 'product.search.sync', product_id::text, '{}'::jsonb, event_id::text);
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER product_search_change
AFTER INSERT OR UPDATE OF status, name, description, store_id OR DELETE ON products
FOR EACH ROW EXECUTE FUNCTION capture_product_search_change();
--> statement-breakpoint
CREATE FUNCTION capture_store_product_search_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO outbox_events (id, event_type, aggregate_id, payload, deduplication_key)
  SELECT event_id, 'product.search.sync', product_id::text, '{}'::jsonb, event_id::text
  FROM (
    SELECT products.id AS product_id, gen_random_uuid() AS event_id
    FROM products
    WHERE store_id = NEW.id AND status = 'published'
  ) AS events;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER store_product_search_change
AFTER UPDATE OF status ON store
FOR EACH ROW WHEN ((OLD.status = 'active') IS DISTINCT FROM (NEW.status = 'active'))
EXECUTE FUNCTION capture_store_product_search_change();
