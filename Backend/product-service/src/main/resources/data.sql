INSERT INTO product (id, name, price) VALUES
  (1, 'Keyboard', 1200.0),
  (2, 'Mouse', 700.0),
  (3, 'Monitor', 8500.0)
ON CONFLICT (id) DO NOTHING;
