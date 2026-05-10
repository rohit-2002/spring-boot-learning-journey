INSERT INTO inventory (id, product_id, quantity) VALUES
  (1, 1, 10),
  (2, 2, 5),
  (3, 3, 0)
ON CONFLICT (id) DO NOTHING;
